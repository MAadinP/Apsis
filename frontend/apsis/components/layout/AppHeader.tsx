'use client'

import { motion } from 'framer-motion'
import { AppSession } from '@/lib/types'
import { Atom, ChevronRight, Circle } from 'lucide-react'

interface Props {
  session: AppSession
}

const PHASE_LABELS: Record<AppSession['phase'], string> = {
  setup: 'Setup',
  research: 'Research',
  analysis: 'Analysis',
  generation: 'Generation',
  review: 'Review',
}

const PHASES: AppSession['phase'][] = ['setup', 'research', 'analysis', 'generation', 'review']

export default function AppHeader({ session }: Props) {
  const currentPhaseIdx = PHASES.indexOf(session.phase)

  return (
    <header className="relative z-20 border-b border-white/5 glass">
      <div className="max-w-screen-2xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-8 h-8 rounded-lg bg-astro-violet/20 flex items-center justify-center">
              <Atom size={18} className="text-astro-violet" />
            </div>
            <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-cosmic-emerald border border-space-obsidian" />
          </div>
          <div>
            <span className="font-black text-white text-sm tracking-tight">Apsis</span>
          </div>
          {session.deployment && (
            <>
              <div className="w-px h-4 bg-white/10" />
              <span className="text-xs text-white/30 font-mono">{session.deployment.projectName}</span>
            </>
          )}
        </div>

        {/* Phase breadcrumb */}
        {session.deployment && (
          <div className="flex items-center gap-1">
            {PHASES.map((phase, idx) => (
              <div key={phase} className="flex items-center gap-1">
                {idx > 0 && <ChevronRight size={12} className="text-white/20" />}
                <div
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs transition-all ${
                    idx === currentPhaseIdx
                      ? 'bg-astro-violet/20 text-astro-violet font-semibold'
                      : idx < currentPhaseIdx
                      ? 'text-cosmic-emerald/60'
                      : 'text-white/20'
                  }`}
                >
                  {idx < currentPhaseIdx && (
                    <div className="w-1.5 h-1.5 rounded-full bg-cosmic-emerald" />
                  )}
                  {idx === currentPhaseIdx && (
                    <div className="w-1.5 h-1.5 rounded-full bg-astro-violet animate-pulse" />
                  )}
                  {PHASE_LABELS[phase]}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Right side */}
        <div className="flex items-center gap-3">
          {/* Session ID */}
          {session.deployment && (
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/3 border border-white/5">
              <div className="status-dot active" />
              <span className="text-xs text-white/30 font-mono">Session Active</span>
            </div>
          )}

          {/* Brand credits */}
          <div className="flex items-center gap-2 text-xs text-white/15 font-mono">
            <span className="text-astro-violet/30">Band</span>
            <span className="text-white/10">·</span>
            <span className="text-cosmic-emerald/30">AIML</span>
            <span className="text-white/10">·</span>
            <span className="text-solar-flare/30">Featherless</span>
          </div>
        </div>
      </div>
    </header>
  )
}
