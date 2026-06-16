'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Activity, Cpu, Zap, Clock } from 'lucide-react'

interface TelemetryProps {
  isRunning: boolean
  tokensUsed?: number
  apiCalls?: number
  elapsedSeconds?: number
}

function Sparkline({ values, color }: { values: number[]; color: string }) {
  const max = Math.max(...values, 1)
  const width = 80
  const height = 24
  const points = values.map((v, i) => `${(i / (values.length - 1)) * width},${height - (v / max) * height}`)
  return (
    <svg width={width} height={height} className="opacity-70">
      <polyline
        points={points.join(' ')}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export default function TelemetryWidget({ isRunning, tokensUsed = 0, apiCalls = 0, elapsedSeconds = 0 }: TelemetryProps) {
  const [cpuHistory, setCpuHistory] = useState<number[]>(Array(12).fill(0))
  const [tokenHistory, setTokenHistory] = useState<number[]>(Array(12).fill(0))
  const [currentTokens, setCurrentTokens] = useState(tokensUsed)
  const [currentCalls, setCurrentCalls] = useState(apiCalls)
  const [elapsed, setElapsed] = useState(elapsedSeconds)

  useEffect(() => {
    if (!isRunning) return
    const interval = setInterval(() => {
      const cpu = 20 + Math.random() * 60
      const tokenDelta = Math.floor(Math.random() * 800 + 200)
      setCpuHistory(prev => [...prev.slice(1), cpu])
      setTokenHistory(prev => [...prev.slice(1), tokenDelta])
      setCurrentTokens(prev => prev + tokenDelta)
      setCurrentCalls(prev => prev + (Math.random() > 0.7 ? 1 : 0))
      setElapsed(prev => prev + 1)
    }, 1000)
    return () => clearInterval(interval)
  }, [isRunning])

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60)
    const sec = s % 60
    return `${m}:${String(sec).padStart(2, '0')}`
  }

  const formatTokens = (n: number) => n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n)

  return (
    <div className="glass rounded-xl p-3 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Activity size={12} className={isRunning ? 'text-cosmic-emerald' : 'text-white/20'} />
          <span className="text-xs font-medium text-white/40 uppercase tracking-wide">Telemetry</span>
        </div>
        {isRunning && (
          <span className="flex items-center gap-1 text-xs font-mono text-cosmic-emerald">
            <div className="w-1.5 h-1.5 rounded-full bg-cosmic-emerald animate-pulse" />
            LIVE
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2">
        {/* Tokens */}
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs text-white/25">Tokens</span>
            <span className="text-xs font-mono text-pulsar-neon">{formatTokens(currentTokens)}</span>
          </div>
          <Sparkline values={tokenHistory} color="#A855F7" />
        </div>

        {/* CPU / Activity */}
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs text-white/25">Activity</span>
            <span className="text-xs font-mono text-astro-violet">{Math.round(cpuHistory[cpuHistory.length - 1])}%</span>
          </div>
          <Sparkline values={cpuHistory} color="#6C5CE7" />
        </div>
      </div>

      <div className="flex items-center justify-between pt-1 border-t border-white/5">
        <div className="flex items-center gap-1 text-xs text-white/25">
          <Zap size={10} />
          <span className="font-mono">{currentCalls} calls</span>
        </div>
        <div className="flex items-center gap-1 text-xs text-white/25">
          <Clock size={10} />
          <span className="font-mono">{formatTime(elapsed)}</span>
        </div>
      </div>
    </div>
  )
}
