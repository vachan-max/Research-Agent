"""LangGraph node implementations for the research workflow."""

from __future__ import annotations

from langchain_groq import ChatGroq
from langgraph.types import interrupt

from backend.config import load_settings
from backend.state import AgentState
from backend.tools import google_search_tool, scrape_page_tool

_settings = load_settings()
llm = ChatGroq(model="openai/gpt-oss-120b", temperature=0, api_key=_settings.groq_api_key)


def search_web_node(state: AgentState) -> dict[str, object]:
    """Search the web for the state's query."""
    results = google_search_tool.invoke({"query": state["query"]})
    return {"search_results": results}


def review_sources_node(state: AgentState) -> dict[str, object]:
    """Pause for human approval of the sources to scrape."""
    approved = interrupt(
        {
            "kind": "source_review",
            "query": state["query"],
            "search_results": state["search_results"],
        }
    )
    if not isinstance(approved, list) or not all(
        isinstance(source, dict) and isinstance(source.get("link"), str)
        for source in approved
    ):
        raise ValueError("Source review must resume with a list of source objects containing links.")
    return {"selected_sources": approved}


def scrape_links_node(state: AgentState) -> dict[str, object]:
    """Scrape the user-approved URLs into Markdown content."""
    content: list[str] = []
    for result in state["selected_sources"]:
        url = result.get("link", "")
        if url:
            try:
                content.append(scrape_page_tool.invoke({"url": url}))
            except Exception as exc:
                content.append(f"[Scrape failed for {url}: {exc}]")
    return {"scraped_content": content}


def generate_report_node(state: AgentState) -> dict[str, object]:
    """Synthesize scraped source material into a Markdown research report."""
    sources = "\n\n---\n\n".join(state["scraped_content"])
    COMMON_RULES = """
    RULES:
    - Lead with the most important findings; skip long intros and filler.
    - Support claims with evidence, data, or citations. Never invent statistics, sources, or quotes.
    - Separate verified facts from estimates, assumptions, and speculation.
    - State evidence gaps and uncertainty plainly.
    - Explain why findings matter, not just what they are.
    - Use tables only when they improve clarity.
    - Adapt the structure to the question; drop sections that don't apply.
    - Finish every section and close every table. Never end mid-sentence.
    - Output polished Markdown only, with no commentary about the process.
    """

    length_guidance = {
        "brief": {
            "max_tokens": 1500,
            "instruction": """
    Write a concise executive briefing (~1-2 pages, aim for ~1,300 tokens)
    Make sure to complete every part Do not leave anything incomplete.

    SECTIONS:
    1. Executive Summary: main conclusion plus 3-5 takeaways
    2. Key Findings: top facts and metrics
    3. Summary Table: compact comparison
    4. Recommendations: prioritized next steps
    5. Sources and Limitations

    If space is tight, protect the summary, strongest findings, and recommendations.
    """ + COMMON_RULES,
        },

        "standard": {
            "max_tokens": 3000,
            "instruction": """
    Write a structured analytical report (~3-5 pages, aim for ~2,700 tokens).
    Make sure to complete every part Do not leave anything incomplete.

    SECTIONS:
    1. Title and Scope
    2. Executive Summary
    3. Background and Context
    4. Detailed Analysis
    5. Comparative Analysis (tables where useful)
    6. Risks and Limitations
    7. Recommendations
    8. Conclusion
    9. References

    Include alternatives and counterarguments where relevant.
    Compress secondary details before cutting essential reasoning.
    """ + COMMON_RULES,
        },

        "deep_dive": {
            "max_tokens": 4096,
            "instruction": """
    Write a detailed, research-oriented report (6+ pages where format allows, aim for ~3,800 tokens).
    Plan an outline first, then spend the most depth on the most important topics.Make sure to complete every part Do not leave anything incomplete.

    SECTIONS:
    1. Title and Scope
    2. Executive Summary
    3. Background and Historical Context
    4. Core Concepts and Mechanisms
    5. Thematic Analysis
    6. Evidence and Comparative Evaluation
    7. Technical or Operational Details
    8. Risks, Limitations, and Uncertainties
    9. Recommendations
    10. Future Outlook or Open Questions (only if evidence supports it)
    11. Conclusion
    12. References

    Explain causes and consequences, compare options on consistent criteria,
    and examine counterarguments and conflicting evidence.
    If scope exceeds the budget, prioritize the central questions and consolidate
    the rest without implying exhaustive coverage.
    Reserve space for risks, recommendations, conclusion, and references.
    """ + COMMON_RULES,
        },
    }
    guidance = length_guidance.get(state.get("target_pages", "standard"), length_guidance["standard"])
    prompt = (
        "Write a clear, evidence-based Markdown research report answering the query. "
        f"{guidance['instruction']} "
        "Use a title and clear sections. Include a Table of Contents wrapped exactly in "
        '<section id="toc">...</section>, then place a [PAGE_BREAK] marker immediately after the closing section tag. '
        "Distinguish supported facts from uncertainty and do not invent citations.\n\n"
        f"Query: {state['query']}\n\nSource material:\n{sources or '(No content was successfully scraped.)'}"
    )
    response = llm.bind(max_tokens=guidance["max_tokens"]).invoke(prompt)
    return {"final_report": str(response.content)}
