'use client'

import { PipelineProgress, PipelineStage } from '@/lib/types'
import { getStatusColor } from '@/lib/utils'
import { CheckCircle, Circle, Loader, AlertCircle, ChevronRight } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useState } from 'react'

interface Props {
  pipeline: PipelineProgress | null
  isRunning: boolean
}

function StageIcon({ status }: { status: PipelineStage['status'] }) {
  switch (status) {
    case 'complete':
      return <CheckCircle size={16} className="text-cosmic-emerald" />
    case 'running':
      return <Loader size={16} className="text-solar-flare animate-spin" />
    case 'error':
      return <AlertCircle size={16} className="text-red-400" />
    default:
      return <Circle size={16} className="text-white/20" />
  }
}

export default function PipelineProgressBar({ pipeline, isRunning }: Props) {
  const [expanded, setExpanded] = useState(true)

  if (!pipeline && !isRunning) return null

  const stages = pipeline?.stages ?? []
  const overall = pipeline?.overallProgress ?? 0

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass rounded-2xl overflow-hidden"
    >
      {/* Header */}
      <div
        className="flex items-center justify-between p-4 cursor-pointer hover:bg-white/5 transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-xl bg-astro-violet/20 flex items-center justify-center">
              <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none">
                <circle cx="12" cy="12" r="10" stroke="#6C5CE7" strokeWidth="2" strokeDasharray="63" strokeDashoffset={63 - (63 * overall) / 100} strokeLinecap="round" className="transition-all duration-700" style={{ transform: 'rotate(-90deg)', transformOrigin: 'center' }} />
                <circle cx="12" cy="12" r="10" stroke="rgba(108,92,231,0.2)" strokeWidth="2" fill="none" />
              </svg>
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-white">Pipeline Progress</span>
              {isRunning && (
                <span className="px-2 py-0.5 rounded-full text-xs bg-solar-flare/20 text-solar-flare font-mono">
                  LIVE
                </span>
              )}
            </div>
            <span className="text-xs text-white/40 font-mono">
              {pipeline?.currentStage ? pipeline.currentStage.replace(/-/g, ' ').toUpperCase() : 'READY'}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-2xl font-bold gradient-text font-mono">{overall}%</span>
          <ChevronRight
            size={16}
            className={`text-white/40 transition-transform ${expanded ? 'rotate-90' : ''}`}
          />
        </div>
      </div>

      {/* Overall progress bar */}
      <div className="px-4 pb-2">
        <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
          <motion.div
            className="h-full rounded-full relative"
            style={{
              background: 'linear-gradient(90deg, #4834D4, #6C5CE7, #A855F7)',
            }}
            initial={{ width: 0 }}
            animate={{ width: `${overall}%` }}
            transition={{ duration: 0.7, ease: 'easeOut' }}
          >
            {isRunning && (
              <div className="absolute right-0 top-0 h-full w-12 bg-gradient-to-r from-transparent to-white/30 shimmer" />
            )}
          </motion.div>
        </div>
      </div>

      {/* Stages list */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 space-y-2">
              {stages.map((stage, idx) => (
                <motion.div
                  key={stage.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className={`flex items-center gap-3 p-3 rounded-xl transition-colors ${
                    stage.status === 'running' ? 'bg-solar-flare/5 border border-solar-flare/20' :
                    stage.status === 'complete' ? 'bg-cosmic-emerald/5' : 'bg-white/2'
                  }`}
                >
                  <StageIcon status={stage.status} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-medium ${
                        stage.status === 'running' ? 'text-solar-flare' :
                        stage.status === 'complete' ? 'text-cosmic-emerald' :
                        'text-white/50'
                      }`}>
                        {stage.name}
                      </span>
                    </div>
                    {stage.status === 'running' && (
                      <div className="mt-1.5 h-1 bg-white/5 rounded-full overflow-hidden">
                        <motion.div
                          className="h-full bg-solar-flare rounded-full"
                          animate={{ width: `${stage.progress}%` }}
                          transition={{ duration: 0.5 }}
                        />
                      </div>
                    )}
                  </div>
                  {stage.status !== 'idle' && (
                    <span className="text-xs font-mono text-white/30 ml-auto">
                      {stage.status === 'complete' ? '100%' : stage.status === 'running' ? `${stage.progress}%` : '—'}
                    </span>
                  )}
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
