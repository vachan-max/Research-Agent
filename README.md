# DeepResearch AI

DeepResearch AI is a web app for researching a question with sources you can review. The React dashboard sends a query to a FastAPI service, which searches the web, pauses for your source selections, reads the approved pages, and generates a Markdown report with Groq. Reports can be copied or exported as PDF, Word, or Markdown files.

## How it works

1. Enter a research question and choose a brief, standard, or deep dive report.
2. The backend searches Google through SerpApi and streams progress to the browser using server-sent events.
3. Review the search results, select the pages to use, and optionally add URLs.
4. The backend fetches approved pages through Firecrawl and asks the Groq model to synthesize a report.
5. Read, copy, or export the report from the dashboard.

## Requirements

- Python 3.11 or newer
- Node.js and npm
- API keys for [Groq](https://console.groq.com/), [SerpApi](https://serpapi.com/), and [Firecrawl](https://www.firecrawl.dev/)

## Setup

### Backend

From the project root, create `backend/.env` with your service keys:

```dotenv
GROQ_API_KEY=your_groq_api_key
SERPAPI_API_KEY=your_serpapi_api_key
FIRECRAWL_API_KEY=your_firecrawl_api_key
```

Install the Python project with [uv](https://docs.astral.sh/uv/):

```bash
uv sync
```

Start the API server:

```bash
uv run research-agent
```

The API listens on `http://localhost:8000`. Its interactive OpenAPI documentation is available at `http://localhost:8000/docs`; the health endpoint is `http://localhost:8000/health`.

### Frontend

In another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`). To point the dashboard at a different API host, set `VITE_API_BASE_URL` in the frontend environment before starting Vite. The default is an empty base URL, so API requests use the same origin as the dashboard.

## Build the frontend

```bash
cd frontend
npm run build
```

To serve the production build locally with Vite:

```bash
npm run preview
```

## API endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/health` | Check that the API is running. |
| `POST` | `/api/research/stream` | Start research and receive progress as a server-sent event stream. Request JSON: `{"query":"...","target_pages":"standard"}`. `target_pages` can be `brief`, `standard`, or `deep_dive`. |
| `POST` | `/api/research/{run_id}/sources` | Submit reviewed sources to resume a paused run. Request JSON: `{"sources":[{"title":"...","link":"https://...","snippet":"..."}]}`. |
| `POST` | `/api/export/pdf` | Export Markdown as a PDF. |
| `POST` | `/api/export/docx` | Export Markdown as a Word document. |

Export endpoints accept `{"report_markdown":"...","title":"Research Report"}`. Markdown downloads are created directly by the frontend.

## Project structure

```text
backend/          FastAPI API, LangGraph workflow, integrations, and exports
frontend/         React dashboard built with Vite
DESIGN.md         Project interface and visual design notes
pyproject.toml    Python project configuration
uv.lock           Python dependency lockfile
```

## Notes

- The workflow uses LangGraph's in-memory checkpointer. Active runs and their source review state are held in server memory; restarting the backend clears them.
- The dashboard's Word and PDF export requests currently use `http://localhost:8000` directly. If you run the API on a different host, update those export URLs in `frontend/src/components/ReportView.jsx` as well as setting `VITE_API_BASE_URL` for research requests.
- Generated reports depend on the quality and availability of search results, scraped pages, and the configured external APIs. Review source material and verify important claims independently.
