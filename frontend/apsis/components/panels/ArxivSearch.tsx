'use client'

import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArxivPaper } from '@/lib/types'
import { searchArxiv } from '@/lib/api'
import { formatDate, truncate, estimateReadTime } from '@/lib/utils'
import { Search, ExternalLink, FileText, Users, Calendar, Tag, Loader2, ChevronDown, ChevronUp, BookOpen, Zap } from 'lucide-react'

interface Props {
  selectedPaper: ArxivPaper | null
  onSelectPaper: (paper: ArxivPaper) => void
}

const SUGGESTIONS = [
  'Attention is all you need',
  'BERT language model',
  'Diffusion models image generation',
  'Retrieval augmented generation',
  'Graph neural networks',
  'LoRA fine-tuning',
]

export default function ArxivSearch({ selectedPaper, onSelectPaper }: Props) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<ArxivPaper[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [hasSearched, setHasSearched] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleSearch = async (searchQuery?: string) => {
    const q = searchQuery || query
    if (!q.trim()) return

    setIsLoading(true)
    setError(null)
    setHasSearched(true)

    try {
      const papers = await searchArxiv(q, 8)
      setResults(papers)
    } catch (err) {
      console.log('Error searching arXiv:', err)
      setError('Failed to search arXiv. Check your connection and try again.')
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSearch()
  }

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id)
  }

  return (
    <div className="flex flex-col h-full">
      {/* Search bar */}
      <div className="p-6 border-b border-white/5">
        <div className="relative flex gap-3">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Search arXiv — e.g. 'attention mechanisms transformer'"
              className="cosmic-input w-full pl-11 pr-4 py-3.5 rounded-xl text-sm"
            />
          </div>
          <button
            onClick={() => handleSearch()}
            disabled={isLoading || !query.trim()}
            className="btn-primary px-5 py-3 rounded-xl text-sm font-medium text-white flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? <Loader2 size={15} className="animate-spin" /> : <Search size={15} />}
            Search
          </button>
        </div>

        {/* Suggestion chips */}
        {!hasSearched && (
          <div className="flex flex-wrap gap-2 mt-3">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                onClick={() => { setQuery(s); handleSearch(s) }}
                className="px-3 py-1 rounded-full text-xs bg-white/5 border border-white/10 text-white/40 hover:text-white/70 hover:border-astro-violet/40 transition-all"
              >
                {s}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Selected paper banner */}
      {selectedPaper && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="mx-6 mt-4 p-3 rounded-xl bg-cosmic-emerald/10 border border-cosmic-emerald/30"
        >
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-cosmic-emerald/20 flex items-center justify-center flex-shrink-0">
              <Zap size={14} className="text-cosmic-emerald" />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-cosmic-emerald font-semibold uppercase tracking-wide mb-0.5">Selected for Analysis</p>
              <p className="text-xs text-white/70 truncate">{selectedPaper.title}</p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Results */}
      <div className="flex-1 overflow-y-auto p-6 space-y-3">
        {error && (
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
            {error}
          </div>
        )}

        {!hasSearched && !error && (
          <div className="flex flex-col items-center justify-center h-48 text-center">
            <div className="w-16 h-16 rounded-2xl bg-astro-violet/10 flex items-center justify-center mb-4">
              <BookOpen size={24} className="text-astro-violet/50" />
            </div>
            <p className="text-white/30 text-sm">Search 2M+ research papers on arXiv</p>
            <p className="text-white/20 text-xs mt-1">Select one to fast-track into your codebase</p>
          </div>
        )}

        {isLoading && (
          <div className="space-y-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="glass rounded-xl p-4 animate-pulse">
                <div className="h-4 bg-white/10 rounded w-3/4 mb-2" />
                <div className="h-3 bg-white/5 rounded w-1/2 mb-3" />
                <div className="h-3 bg-white/5 rounded w-full mb-1" />
                <div className="h-3 bg-white/5 rounded w-4/5" />
              </div>
            ))}
          </div>
        )}

        <AnimatePresence>
          {results.map((paper, idx) => {
            const isSelected = selectedPaper?.id === paper.id
            const isExpanded = expandedId === paper.id

            return (
              <motion.div
                key={paper.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04 }}
                className={`glass rounded-xl overflow-hidden transition-all cursor-pointer ${
                  isSelected ? 'border-cosmic-emerald/50 glow-emerald' : 'hover:border-astro-violet/30'
                }`}
              >
                <div className="p-4">
                  {/* Title row */}
                  <div className="flex items-start gap-3 mb-2">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 ${
                      isSelected ? 'bg-cosmic-emerald/20' : 'bg-astro-violet/10'
                    }`}>
                      <FileText size={14} className={isSelected ? 'text-cosmic-emerald' : 'text-astro-violet'} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-semibold text-white leading-snug line-clamp-2">
                        {paper.title}
                      </h3>
                    </div>
                  </div>

                  {/* Meta */}
                  <div className="flex items-center gap-3 text-xs text-white/30 mb-3 ml-11">
                    <span className="flex items-center gap-1">
                      <Users size={10} />
                      {paper.authors.slice(0, 2).join(', ')}{paper.authors.length > 2 ? ` +${paper.authors.length - 2}` : ''}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar size={10} />
                      {formatDate(paper.published)}
                    </span>
                    <span className="text-white/20">{estimateReadTime(paper.abstract)}</span>
                  </div>

                  {/* Categories */}
                  <div className="flex flex-wrap gap-1 mb-3 ml-11">
                    {paper.categories.slice(0, 3).map((cat) => (
                      <span key={cat} className="px-2 py-0.5 rounded-full text-xs bg-astro-violet/10 text-astro-violet/70 border border-astro-violet/20 font-mono">
                        {cat}
                      </span>
                    ))}
                  </div>

                  {/* Abstract preview */}
                  <div className="ml-11 mb-3">
                    <p className="text-xs text-white/40 leading-relaxed">
                      {isExpanded ? paper.abstract : truncate(paper.abstract, 200)}
                    </p>
                    <button
                      onClick={(e) => { e.stopPropagation(); toggleExpand(paper.id) }}
                      className="flex items-center gap-1 text-xs text-astro-violet/60 hover:text-astro-violet mt-1 transition-colors"
                    >
                      {isExpanded ? <><ChevronUp size={12} /> Less</> : <><ChevronDown size={12} /> More</>}
                    </button>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 ml-11">
                    <button
                      onClick={() => onSelectPaper(paper)}
                      className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all ${
                        isSelected
                          ? 'bg-cosmic-emerald/20 text-cosmic-emerald border border-cosmic-emerald/40'
                          : 'btn-primary text-white'
                      }`}
                    >
                      {isSelected ? '✓ Selected' : 'Select Paper'}
                    </button>
                    <a
                      href={paper.arxivUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="p-2 rounded-lg btn-secondary text-white/50 hover:text-white"
                    >
                      <ExternalLink size={13} />
                    </a>
                    <a
                      href={paper.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="p-2 rounded-lg btn-secondary text-white/50 hover:text-white"
                    >
                      <FileText size={13} />
                    </a>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </AnimatePresence>

        {hasSearched && !isLoading && results.length === 0 && !error && (
          <div className="text-center py-12 text-white/30 text-sm">
            No papers found for &quot;{query}&quot;
          </div>
        )}
      </div>
    </div>
  )
}
