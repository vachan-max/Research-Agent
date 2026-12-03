import { Loader2, Search } from 'lucide-react'

const suggestions = [
  'Latest breakthroughs in quantum computing',
  'Agentic AI trends 2026',
]

export default function SearchBar({ query, setQuery, targetPages, setTargetPages, onSubmit, loading }) {
  return (
    <section className="research-hero mx-auto w-full max-w-3xl text-center">
      <div className="hero-mesh" aria-hidden="true" />
      <div className="relative z-10">
      <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600">
        <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
        Research with sources, not guesses
      </div>
      <h1 className="text-4xl font-semibold tracking-[-0.055em] text-slate-950 sm:text-5xl">
        Research, with <span className="hero-title-accent">receipts.</span>
      </h1>
      <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-slate-500 sm:text-base">
        Ask a question. Follow the evidence. Get a clear report built from sources you approve.
      </p>

      <form className="research-form mt-9 rounded-xl border border-slate-200 bg-white p-2 focus-within:border-slate-300 focus-within:ring-4 focus-within:ring-slate-100" onSubmit={onSubmit}>
        <label className="sr-only" htmlFor="research-query">Research question</label>
        <textarea
          id="research-query"
          className="min-h-20 w-full resize-y border-0 bg-transparent px-3 py-2 text-left text-sm leading-6 text-slate-900 outline-none placeholder:text-slate-400 focus:ring-0"
          placeholder="Ask a question, compare ideas, or investigate a topic..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          maxLength={2000}
          required
        />
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-2 py-2">
          <label className="flex items-center gap-2 text-xs font-medium text-slate-600" htmlFor="target-pages">
            Report length
            <select
              id="target-pages"
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
              value={targetPages}
              onChange={(event) => setTargetPages(event.target.value)}
              disabled={loading}
            >
              <option value="brief">Brief (1–2 pages)</option>
              <option value="standard">Standard (3–5 pages)</option>
              <option value="deep_dive">Deep Dive (6+ pages)</option>
            </select>
          </label>
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-slate-100 px-2 pt-2">
          <span className="hidden text-xs text-slate-400 sm:block">A focused question gets a better report</span>
          <button className="ml-auto inline-flex min-h-11 items-center gap-2 rounded-full bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50" type="submit" disabled={loading || !query.trim()}>
            {loading ? <Loader2 className="animate-spin" size={16} /> : <Search size={16} />}
            {loading ? 'Researching' : 'Start research'}
          </button>
        </div>
      </form>

      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {suggestions.map((suggestion) => (
          <button
            key={suggestion}
            className="rounded-full border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600 transition hover:border-slate-300 hover:text-slate-900 disabled:opacity-50"
            type="button"
            disabled={loading}
            onClick={() => setQuery(suggestion)}
          >
            {suggestion}
          </button>
        ))}
      </div>
      </div>
    </section>
  )
}
