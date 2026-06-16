'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArxivPaper } from '@/lib/types'
import { formatDate, estimateReadTime, truncate } from '@/lib/utils'
import {
  Brain, Lightbulb, Cpu, ChevronRight, ExternalLink, FileText,
  Users, Calendar, Tag, Sparkles, BarChart3, Code2, Loader2, AlertTriangle
} from 'lucide-react'

interface Props {
  paper: ArxivPaper
  onProceed: () => void
}

interface Analysis {
  summary: string
  keyContributions: string[]
  implementationConcepts: string[]
  complexity: 'low' | 'medium' | 'high'
  estimatedArtifacts: number
  suggestedStack: string[]
}

const COMPLEXITY_CONFIG = {
  low: { label: 'Low', color: '#00D2D3', bar: 30 },
  medium: { label: 'Medium', color: '#FF9F43', bar: 60 },
  high: { label: 'High', color: '#A855F7', bar: 90 },
}

// Simulated analysis (replace with BackendClient.analyzePaper)
const MOCK_ANALYSIS: Analysis = {
  summary: 'This paper introduces a novel attention mechanism that fundamentally changes how sequence-to-sequence models process information. By replacing recurrent and convolutional architectures entirely with self-attention, the approach achieves superior parallelisation and captures long-range dependencies more effectively.',
  keyContributions: [
    'Scaled dot-product attention with multi-head projection',
    'Positional encoding scheme for sequence order',
    'Encoder-decoder architecture based purely on attention',
    'Regularisation via dropout and layer normalisation',
  ],
  implementationConcepts: [
    'MultiHeadAttention',
    'PositionalEncoding',
    'TransformerBlock',
    'FeedForwardNetwork',
    'LayerNorm',
    'EncoderStack',
    'DecoderStack',
    'AttentionMask',
  ],
  complexity: 'high',
  estimatedArtifacts: 12,
  suggestedStack: ['PyTorch', 'NumPy', 'einops', 'pytest'],
}

export default function PaperAnalysis({ paper, onProceed }: Props) {
  const [analysis, setAnalysis] = useState<Analysis | null>(null)
  const [isAnalysing, setIsAnalysing] = useState(false)
  const [hasAnalysed, setHasAnalysed] = useState(false)
  const [expanded, setExpanded] = useState(false)

  const runAnalysis = async () => {
    setIsAnalysing(true)
    // Simulate API call
    await new Promise(res => setTimeout(res, 2200))
    setAnalysis(MOCK_ANALYSIS)
    setIsAnalysing(false)
    setHasAnalysed(true)
  }

  const complexity = analysis ? COMPLEXITY_CONFIG[analysis.complexity] : null

  return (
    <div className="p-6 space-y-5">
      {/* Paper header */}
      <div className="glass rounded-2xl p-5">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-pulsar-neon/10 flex items-center justify-center flex-shrink-0">
            <FileText size={20} className="text-pulsar-neon" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-bold text-white mb-1 line-clamp-2">{paper.title}</h3>
            <div className="flex flex-wrap gap-3 text-xs text-white/35">
              <span className="flex items-center gap-1">
                <Users size={11} />
                {paper.authors.slice(0, 2).join(', ')}{paper.authors.length > 2 ? ` +${paper.authors.length - 2}` : ''}
              </span>
              <span className="flex items-center gap-1">
                <Calendar size={11} />
                {formatDate(paper.published)}
              </span>
              <span>{estimateReadTime(paper.abstract)}</span>
            </div>
            <div className="flex flex-wrap gap-1 mt-2">
              {paper.categories.slice(0, 4).map(cat => (
                <span key={cat} className="px-2 py-0.5 rounded-full text-xs bg-astro-violet/10 text-astro-violet/70 border border-astro-violet/20 font-mono">
                  {cat}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Abstract */}
        <div className="mt-4 pt-4 border-t border-white/5">
          <p className="text-xs text-white/45 leading-relaxed">
            {expanded ? paper.abstract : truncate(paper.abstract, 280)}
          </p>
          <button
            onClick={() => setExpanded(!expanded)}
            className="text-xs text-astro-violet/60 hover:text-astro-violet mt-1 transition-colors"
          >
            {expanded ? 'Show less' : 'Read full abstract'}
          </button>
        </div>

        <div className="flex gap-2 mt-4">
          <a href={paper.arxivUrl} target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg btn-secondary text-xs text-white/50 hover:text-white">
            <ExternalLink size={12} /> arXiv
          </a>
          <a href={paper.pdfUrl} target="_blank" rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg btn-secondary text-xs text-white/50 hover:text-white">
            <FileText size={12} /> PDF
          </a>
        </div>
      </div>

      {/* Analysis section */}
      {!hasAnalysed && !isAnalysing && (
        <button
          onClick={runAnalysis}
          className="btn-primary w-full py-4 rounded-2xl font-semibold text-sm text-white flex items-center justify-center gap-2"
        >
          <Brain size={16} />
          Analyse Paper with AI
          <Sparkles size={14} className="text-pulsar-neon" />
        </button>
      )}

      {isAnalysing && (
        <div className="glass rounded-2xl p-8 text-center space-y-4">
          <div className="relative w-16 h-16 mx-auto">
            <div className="absolute inset-0 rounded-full border-2 border-astro-violet/20" />
            <div className="absolute inset-0 rounded-full border-2 border-t-astro-violet animate-spin" />
            <div className="absolute inset-2 rounded-full border border-pulsar-neon/20 animate-spin" style={{ animationDirection: 'reverse', animationDuration: '0.8s' }} />
            <Brain size={18} className="absolute inset-0 m-auto text-astro-violet" />
          </div>
          <div>
            <p className="text-sm font-semibold text-white mb-1">Analysing paper...</p>
            <p className="text-xs text-white/35">Extracting concepts and planning implementation</p>
          </div>
          {['Reading abstract and methodology', 'Identifying key algorithms', 'Planning artifact structure'].map((step, i) => (
            <motion.div
              key={step}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.7 }}
              className="flex items-center gap-2 text-xs text-white/30"
            >
              <Loader2 size={11} className="text-astro-violet animate-spin flex-shrink-0" />
              {step}
            </motion.div>
          ))}
        </div>
      )}

      <AnimatePresence>
        {analysis && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            {/* AI Summary */}
            <div className="glass rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <Sparkles size={14} className="text-pulsar-neon" />
                <span className="text-xs font-semibold text-white/60 uppercase tracking-wide">AI Summary</span>
              </div>
              <p className="text-sm text-white/60 leading-relaxed">{analysis.summary}</p>
            </div>

            {/* Metrics row */}
            <div className="grid grid-cols-2 gap-3">
              {/* Complexity */}
              <div className="glass rounded-xl p-4">
                <div className="flex items-center gap-2 mb-3">
                  <BarChart3 size={13} className="text-white/40" />
                  <span className="text-xs text-white/40 uppercase tracking-wide">Complexity</span>
                </div>
                <div className="flex items-end justify-between mb-2">
                  <span className="text-xl font-bold" style={{ color: complexity?.color }}>{complexity?.label}</span>
                </div>
                <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${complexity?.bar}%` }}
                    transition={{ duration: 1, delay: 0.3, ease: 'easeOut' }}
                    className="h-full rounded-full"
                    style={{ background: complexity?.color }}
                  />
                </div>
              </div>

              {/* Estimated artifacts */}
              <div className="glass rounded-xl p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Code2 size={13} className="text-white/40" />
                  <span className="text-xs text-white/40 uppercase tracking-wide">Artifacts</span>
                </div>
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.5 }}
                  className="text-3xl font-black gradient-text font-mono"
                >
                  ~{analysis.estimatedArtifacts}
                </motion.div>
                <p className="text-xs text-white/25 mt-1">files to generate</p>
              </div>
            </div>

            {/* Key contributions */}
            <div className="glass rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <Lightbulb size={14} className="text-solar-flare" />
                <span className="text-xs font-semibold text-white/60 uppercase tracking-wide">Key Contributions</span>
              </div>
              <div className="space-y-2">
                {analysis.keyContributions.map((c, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.08 }}
                    className="flex items-start gap-2 text-sm text-white/55"
                  >
                    <ChevronRight size={13} className="text-solar-flare/60 flex-shrink-0 mt-0.5" />
                    {c}
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Implementation concepts */}
            <div className="glass rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <Cpu size={14} className="text-cosmic-emerald" />
                <span className="text-xs font-semibold text-white/60 uppercase tracking-wide">Implementation Concepts</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {analysis.implementationConcepts.map((concept, i) => (
                  <motion.span
                    key={concept}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: i * 0.06 }}
                    className="px-3 py-1.5 rounded-lg text-xs font-mono bg-cosmic-emerald/10 text-cosmic-emerald border border-cosmic-emerald/20"
                  >
                    {concept}
                  </motion.span>
                ))}
              </div>
            </div>

            {/* Suggested stack */}
            <div className="glass rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <Tag size={14} className="text-astro-violet" />
                <span className="text-xs font-semibold text-white/60 uppercase tracking-wide">Suggested Stack</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {analysis.suggestedStack.map(tech => (
                  <span key={tech} className="px-3 py-1.5 rounded-lg text-xs font-mono bg-astro-violet/10 text-astro-violet border border-astro-violet/20">
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {/* CTA */}
            <button
              onClick={onProceed}
              className="btn-primary w-full py-4 rounded-2xl font-semibold text-sm text-white flex items-center justify-center gap-2"
            >
              <Cpu size={15} />
              Proceed to Repository Setup
              <ChevronRight size={15} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
