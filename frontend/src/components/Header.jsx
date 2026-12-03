import { Moon, Sparkles, Sun } from 'lucide-react'

export default function Header({ theme, onToggleTheme }) {
  return (
    <header className="border-b border-slate-200/80 bg-white/75">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3 sm:px-8">
        <a className="flex items-center gap-2.5" href="#top" aria-label="DeepResearch AI home">
          <span className="flex h-8 w-8 items-center justify-center rounded-md bg-slate-900 text-white">
            <Sparkles size={16} aria-hidden="true" />
          </span>
          <span className="text-sm font-semibold tracking-tight text-slate-900">DeepResearch <span className="font-normal text-slate-500">AI</span></span>
        </a>
        <div className="flex items-center gap-2">
          <span className="hidden font-mono text-[11px] uppercase tracking-wide text-slate-400 sm:inline-flex">Grok agent engine</span>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
          >
            {theme === 'dark' ? <Sun size={15} aria-hidden="true" /> : <Moon size={15} aria-hidden="true" />}
          </button>
        </div>
      </div>
    </header>
  )
}
