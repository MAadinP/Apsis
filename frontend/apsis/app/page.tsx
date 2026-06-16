'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import dynamic from 'next/dynamic'

import { AppSession, Artifact, DeploymentConfig, GitHubRepo, ComplianceRule, ArxivPaper } from '@/lib/types'
import { generateSessionId } from '@/lib/utils'
import { MOCK_ARTIFACTS, MOCK_PIPELINE, BackendClient } from '@/lib/api'

import ParticleBackground from '@/components/ui/ParticleBackground'
import PipelineProgressBar from '@/components/ui/PipelineProgress'
import TelemetryWidget from '@/components/ui/TelemetryWidget'
import AppHeader from '@/components/layout/AppHeader'
import DeploymentSetup from '@/components/panels/DeploymentSetup'
import ArxivSearch from '@/components/panels/ArxivSearch'
import PaperAnalysis from '@/components/panels/PaperAnalysis'
import GitHubConnect from '@/components/panels/GitHubConnect'
import ComplianceUpload from '@/components/panels/ComplianceUpload'
import ArtifactDrawer from '@/components/panels/ArtifactDrawer'
import ArtifactList from '@/components/panels/ArtifactList'
import ReviewPanel from '@/components/panels/ReviewPanel'

import {
  Search, Github, Shield, GitGraph, ChevronRight, Play, Square,
  Zap, CheckCircle, Terminal, Download, Share2,
  GitPullRequest, LayoutList, Brain
} from 'lucide-react'

// Dynamic import for Three.js (no SSR)
const ArtifactGraph = dynamic(() => import('@/components/graph/ArtifactGraph'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center">
      <div className="text-center">
        <div className="w-16 h-16 border border-astro-violet/30 rounded-2xl flex items-center justify-center mx-auto mb-4 animate-pulse">
          <GitGraph size={24} className="text-astro-violet/50" />
        </div>
        <p className="text-white/30 text-sm">Initialising 3D renderer...</p>
      </div>
    </div>
  ),
})

type WorkspaceTab = 'search' | 'analysis' | 'github' | 'compliance' | 'graph' | 'artifacts' | 'review'

interface TabDef {
  id: WorkspaceTab
  label: string
  icon: React.ComponentType<{ size?: number; className?: string }>
  requiresPhase?: AppSession['phase'][]
}

const ALL_TABS: TabDef[] = [
  { id: 'search', label: 'Research', icon: Search },
  { id: 'analysis', label: 'Analysis', icon: Brain, requiresPhase: ['research', 'analysis', 'generation', 'review'] },
  { id: 'github', label: 'Repository', icon: Github },
  { id: 'compliance', label: 'Compliance', icon: Shield },
  { id: 'graph', label: '3D Graph', icon: GitGraph },
  { id: 'artifacts', label: 'Artifacts', icon: LayoutList, requiresPhase: ['generation', 'review'] },
  { id: 'review', label: 'Review', icon: GitPullRequest, requiresPhase: ['review'] },
]

const INITIAL_SESSION: AppSession = {
  id: generateSessionId(),
  deployment: null,
  selectedPaper: null,
  githubRepo: null,
  artifacts: [],
  complianceRules: [],
  pipeline: null,
  phase: 'setup',
}

export default function Home() {
  const [session, setSession] = useState<AppSession>(INITIAL_SESSION)
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('search')
  const [selectedArtifact, setSelectedArtifact] = useState<Artifact | null>(null)
  const [isRunning, setIsRunning] = useState(false)
  const [showLogs, setShowLogs] = useState(false)
  const [logs, setLogs] = useState<string[]>([])
  const [apiStatus, setApiStatus] = useState<'unknown' | 'online' | 'offline'>('unknown')
  const [elapsedSecs, setElapsedSecs] = useState(0)
  const pollRef = useRef<NodeJS.Timeout | null>(null)
  const elapsedRef = useRef<NodeJS.Timeout | null>(null)
  const clientRef = useRef<BackendClient | null>(null)

  useEffect(() => {
    if (session.deployment?.apiBaseUrl) {
      clientRef.current = new BackendClient(session.deployment.apiBaseUrl)
      clientRef.current.healthCheck()
        .then(() => setApiStatus('online'))
        .catch(() => setApiStatus('offline'))
    }
  }, [session.deployment])

  const addLog = useCallback((msg: string) => {
    const ts = new Date().toLocaleTimeString('en-GB', { hour12: false })
    setLogs((prev) => [...prev.slice(-199), `[${ts}] ${msg}`])
  }, [])

  const handleDeploymentComplete = (config: DeploymentConfig) => {
    setSession((prev) => ({ ...prev, deployment: config, phase: 'research' }))
    addLog(`Session initialised: ${config.projectName}`)
    addLog(`Target: ${config.environment} / ${config.targetLanguage}`)
    addLog(`API: ${config.apiBaseUrl}`)
  }

  const handleSelectPaper = (paper: ArxivPaper) => {
    setSession((prev) => ({
      ...prev,
      selectedPaper: paper,
      phase: prev.phase === 'setup' ? 'research' : prev.phase,
    }))
    addLog(`Paper selected: "${paper.title.slice(0, 60)}..."`)
    // Auto-navigate to analysis after a tick
    setTimeout(() => setActiveTab('analysis'), 300)
  }

  const handleProceedFromAnalysis = () => {
    setActiveTab('github')
  }

  const handleGithubConnect = (repo: GitHubRepo) => {
    setSession((prev) => ({ ...prev, githubRepo: repo }))
    if (repo.connected) {
      addLog(`Repository connected: ${repo.repoOwner}/${repo.repoName}`)
    }
  }

  const handleComplianceChange = (rules: ComplianceRule[]) => {
    setSession((prev) => ({ ...prev, complianceRules: rules }))
  }

  const canRun = !!(session.selectedPaper && session.githubRepo?.connected)

  const handleStartPipeline = async () => {
    if (!canRun || !session.deployment) return

    setIsRunning(true)
    setElapsedSecs(0)
    addLog('🚀 Pipeline started')
    addLog(`→ Paper: ${session.selectedPaper?.id}`)
    addLog(`→ Repo: ${session.githubRepo?.repoOwner}/${session.githubRepo?.repoName}`)
    addLog(`→ Compliance rules: ${session.complianceRules.length}`)
    addLog('→ Submitting to FastAPI backend...')

    // Elapsed timer
    elapsedRef.current = setInterval(() => setElapsedSecs(s => s + 1), 1000)

    const initialPipeline = {
      ...MOCK_PIPELINE,
      overallProgress: 5,
      stages: MOCK_PIPELINE.stages.map((s, i) => ({
        ...s,
        status: (i === 0 ? 'running' : 'idle') as typeof s.status,
        progress: i === 0 ? 5 : 0,
      })),
    }

    setSession((prev) => ({
      ...prev,
      phase: 'analysis',
      pipeline: initialPipeline,
      artifacts: MOCK_ARTIFACTS.map(a => ({ ...a, status: 'pending' as const })),
    }))

    setActiveTab('graph')

    // Simulate stage-by-stage progression
    let progress = 5
    let stageIdx = 0
    const stageProgressions = [20, 38, 52, 65, 88, 96, 100]

    pollRef.current = setInterval(() => {
      progress = Math.min(100, progress + Math.random() * 4 + 1)

      // Advance stage
      if (stageIdx < stageProgressions.length - 1 && progress >= stageProgressions[stageIdx]) {
        stageIdx++
        addLog(`→ Stage complete: ${MOCK_PIPELINE.stages[stageIdx - 1]?.name}`)
      }

      // Update artifacts progressively
      setSession((prev) => {
        const updatedArtifacts = prev.artifacts.map((a, i) => {
          const threshold = 20 + i * 8
          if (progress >= threshold + 12) return { ...a, status: 'complete' as const }
          if (progress >= threshold) return { ...a, status: 'generating' as const }
          return a
        })

        const updatedStages = (prev.pipeline?.stages ?? []).map((s, i) => {
          if (i < stageIdx) return { ...s, status: 'complete' as const, progress: 100 }
          if (i === stageIdx) return { ...s, status: 'running' as const, progress: Math.round(progress % 20 * 5) }
          return s
        })

        return {
          ...prev,
          phase: progress >= 85 ? 'generation' : 'analysis',
          pipeline: prev.pipeline
            ? { ...prev.pipeline, overallProgress: Math.round(progress), stages: updatedStages }
            : null,
          artifacts: updatedArtifacts,
        }
      })

      if (progress >= 100) {
        clearInterval(pollRef.current!)
        clearInterval(elapsedRef.current!)
        setIsRunning(false)

        setSession((prev) => ({
          ...prev,
          phase: 'review',
          artifacts: prev.artifacts.map(a => ({ ...a, status: 'complete' as const })),
          pipeline: prev.pipeline
            ? { ...prev.pipeline, overallProgress: 100, stages: prev.pipeline.stages.map(s => ({ ...s, status: 'complete' as const, progress: 100 })) }
            : null,
        }))

        addLog('✅ Pipeline complete! All artifacts generated.')
        addLog(`→ ${MOCK_ARTIFACTS.length} files ready for review`)
        addLog('→ Pull request #42 created on repository')

        setTimeout(() => setActiveTab('review'), 1200)
      }
    }, 1400)
  }

  const handleStopPipeline = () => {
    if (pollRef.current) clearInterval(pollRef.current)
    if (elapsedRef.current) clearInterval(elapsedRef.current)
    setIsRunning(false)
    addLog('⛔ Pipeline stopped by user')
  }

  useEffect(() => {
    return () => {
      if (pollRef.current) clearInterval(pollRef.current)
      if (elapsedRef.current) clearInterval(elapsedRef.current)
    }
  }, [])

  const checks = [
    { label: 'Deployment configured', ok: !!session.deployment },
    { label: 'Research paper selected', ok: !!session.selectedPaper },
    { label: 'Repository connected', ok: !!session.githubRepo?.connected },
    { label: 'Compliance rules', ok: session.complianceRules.length > 0, optional: true },
  ]

  // Visible tabs based on phase
  const visibleTabs = ALL_TABS.filter(tab => {
    if (!tab.requiresPhase) return true
    return tab.requiresPhase.includes(session.phase)
  })

  // Badge for a tab
  const getBadge = (id: WorkspaceTab): string | null => {
    if (id === 'search' && session.selectedPaper) return '✓'
    if (id === 'github' && session.githubRepo?.connected) return '✓'
    if (id === 'compliance' && session.complianceRules.length > 0) return String(session.complianceRules.length)
    if (id === 'graph' && session.artifacts.length > 0) return String(session.artifacts.length)
    if (id === 'artifacts' && session.artifacts.length > 0) return String(session.artifacts.filter(a => a.status === 'complete').length)
    if (id === 'review' && session.phase === 'review') return '!'
    return null
  }

  if (!session.deployment) {
    return (
      <div className="min-h-screen bg-space-obsidian grid-bg relative">
        <ParticleBackground />
        <div className="relative z-10 flex items-center justify-center min-h-screen">
          <DeploymentSetup onComplete={handleDeploymentComplete} />
        </div>
      </div>
    )
  }

  return (
    <div className="h-screen bg-space-obsidian grid-bg relative flex flex-col overflow-hidden">
      <ParticleBackground />

      <AppHeader session={session} />

      <div className="relative z-10 flex flex-1 overflow-hidden">

        {/* ── LEFT SIDEBAR ── */}
        <aside className="w-72 flex-shrink-0 flex flex-col border-r border-white/5 overflow-y-auto">

          {/* Deployment card */}
          <div className="p-4 border-b border-white/5">
            <div className="glass rounded-xl p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-white/50 uppercase tracking-wide">Deployment</span>
                <div className={`flex items-center gap-1.5 text-xs font-mono ${
                  apiStatus === 'online' ? 'text-cosmic-emerald' :
                  apiStatus === 'offline' ? 'text-red-400' : 'text-white/20'
                }`}>
                  <div className={`w-1.5 h-1.5 rounded-full ${
                    apiStatus === 'online' ? 'bg-cosmic-emerald animate-pulse' :
                    apiStatus === 'offline' ? 'bg-red-400' : 'bg-white/20'
                  }`} />
                  {apiStatus}
                </div>
              </div>

              {[
                ['Project', session.deployment.projectName, 'font-mono'],
                ['Org', session.deployment.organization, ''],
                ['Env', session.deployment.environment, `font-mono ${
                  session.deployment.environment === 'production' ? 'text-solar-flare' :
                  session.deployment.environment === 'staging' ? 'text-cosmic-emerald' : 'text-astro-violet'
                }`],
                ['Lang', session.deployment.targetLanguage, 'font-mono text-cosmic-emerald'],
              ].map(([key, val, cls]) => (
                <div key={key} className="flex items-center justify-between text-xs">
                  <span className="text-white/25">{key}</span>
                  <span className={`text-white/60 ${cls} truncate max-w-[140px] text-right`}>{val}</span>
                </div>
              ))}

              <div className="flex items-center justify-between text-xs pt-1 border-t border-white/5">
                <span className="text-white/20">Session</span>
                <span className="text-white/20 font-mono text-[10px]">{session.id.slice(-10)}</span>
              </div>
            </div>
          </div>

          {/* Readiness */}
          <div className="p-4 border-b border-white/5">
            <h3 className="text-xs font-medium text-white/35 uppercase tracking-wide mb-3">Readiness</h3>
            <div className="space-y-2">
              {checks.map((check) => (
                <div key={check.label} className="flex items-center gap-2">
                  {check.ok ? (
                    <CheckCircle size={13} className="text-cosmic-emerald flex-shrink-0" />
                  ) : (
                    <div className={`w-3.5 h-3.5 rounded-full border flex-shrink-0 ${check.optional ? 'border-white/10' : 'border-white/20'}`} />
                  )}
                  <span className={`text-xs ${check.ok ? 'text-white/55' : check.optional ? 'text-white/20' : 'text-white/35'}`}>
                    {check.label}
                    {check.optional && <span className="text-white/15 ml-1">(opt)</span>}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Pipeline */}
          <div className="p-4 border-b border-white/5">
            <PipelineProgressBar pipeline={session.pipeline} isRunning={isRunning} />
          </div>

          {/* Telemetry */}
          <div className="p-4 border-b border-white/5">
            <TelemetryWidget isRunning={isRunning} elapsedSeconds={elapsedSecs} />
          </div>

          {/* Artifact stats */}
          <AnimatePresence>
            {session.artifacts.length > 0 && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="p-4 border-b border-white/5"
              >
                <h3 className="text-xs font-medium text-white/35 uppercase tracking-wide mb-3">Artifacts</h3>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { label: 'Total', value: session.artifacts.length, color: 'text-white/60' },
                    { label: 'Done', value: session.artifacts.filter(a => a.status === 'complete').length, color: 'text-cosmic-emerald' },
                    { label: 'Active', value: session.artifacts.filter(a => a.status === 'generating').length, color: 'text-solar-flare' },
                    { label: 'Queue', value: session.artifacts.filter(a => a.status === 'pending').length, color: 'text-astro-violet/60' },
                  ].map(({ label, value, color }) => (
                    <div key={label} className="glass rounded-lg p-2.5 text-center">
                      <div className={`text-xl font-black font-mono ${color}`}>{value}</div>
                      <div className="text-xs text-white/20 mt-0.5">{label}</div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex-1" />

          {/* Actions */}
          <div className="p-4 space-y-2">
            <button
              onClick={() => setShowLogs(!showLogs)}
              className="w-full flex items-center gap-2 py-2 px-3 rounded-xl btn-secondary text-xs text-white/35 hover:text-white/60"
            >
              <Terminal size={13} />
              {showLogs ? 'Hide' : 'Show'} Logs
              {logs.length > 0 && (
                <span className="ml-auto text-xs bg-astro-violet/20 text-astro-violet/70 px-1.5 py-0.5 rounded-full font-mono">
                  {logs.length}
                </span>
              )}
            </button>

            {isRunning ? (
              <button
                onClick={handleStopPipeline}
                className="w-full py-3.5 rounded-xl bg-red-500/20 border border-red-500/30 text-red-400 hover:bg-red-500/30 font-semibold text-sm flex items-center justify-center gap-2 transition-all"
              >
                <Square size={15} />
                Stop Pipeline
              </button>
            ) : (
              <button
                onClick={handleStartPipeline}
                disabled={!canRun}
                className="btn-primary w-full py-3.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 text-white disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Play size={15} />
                {session.phase === 'review' ? 'Re-run' : 'Launch Pipeline'}
                <ChevronRight size={15} />
              </button>
            )}

            {!canRun && !isRunning && (
              <p className="text-xs text-white/20 text-center">
                {!session.selectedPaper ? 'Select a paper first' : 'Connect a repository to launch'}
              </p>
            )}
          </div>
        </aside>

        {/* ── MAIN AREA ── */}
        <main className="flex-1 flex flex-col overflow-hidden">

          {/* Tab bar */}
          <div className="flex items-center gap-1 px-4 py-3 border-b border-white/5 overflow-x-auto">
            <AnimatePresence>
              {visibleTabs.map((tab) => {
                const Icon = tab.icon
                const isActive = activeTab === tab.id
                const badge = getBadge(tab.id)

                return (
                  <motion.button
                    key={tab.id}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex-shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                      isActive
                        ? 'bg-astro-violet/20 text-white border border-astro-violet/30'
                        : 'text-white/35 hover:text-white/65 hover:bg-white/3'
                    } ${tab.id === 'review' && session.phase === 'review' ? 'border-cosmic-emerald/30 text-cosmic-emerald hover:text-cosmic-emerald' : ''}`}
                  >
                    <Icon size={15} />
                    <span className="hidden sm:inline">{tab.label}</span>
                    {badge && (
                      <span className={`text-xs px-1.5 py-0.5 rounded-full font-mono ${
                        tab.id === 'review' ? 'bg-cosmic-emerald/20 text-cosmic-emerald' :
                        isActive ? 'bg-astro-violet/40 text-white' : 'bg-white/10 text-white/35'
                      }`}>
                        {badge}
                      </span>
                    )}
                  </motion.button>
                )
              })}
            </AnimatePresence>

            {session.phase === 'review' && (
              <div className="ml-auto flex items-center gap-2 flex-shrink-0">
                <button className="flex items-center gap-1.5 px-3 py-2 rounded-lg btn-secondary text-xs text-white/50 hover:text-white">
                  <Download size={13} />
                  Export
                </button>
                <button className="flex items-center gap-1.5 px-3 py-2 rounded-lg btn-primary text-xs text-white font-semibold">
                  <Share2 size={13} />
                  Share PR
                </button>
              </div>
            )}
          </div>

          {/* Tab content */}
          <div className="flex-1 overflow-hidden">
            <AnimatePresence mode="wait">

              {activeTab === 'search' && (
                <motion.div key="search" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.18 }} className="h-full overflow-y-auto">
                  <ArxivSearch selectedPaper={session.selectedPaper} onSelectPaper={handleSelectPaper} />
                </motion.div>
              )}

              {activeTab === 'analysis' && (
                <motion.div key="analysis" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.18 }} className="h-full overflow-y-auto">
                  {session.selectedPaper ? (
                    <PaperAnalysis paper={session.selectedPaper} onProceed={handleProceedFromAnalysis} />
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full text-white/25 text-sm gap-3">
                      <Brain size={28} className="text-white/15" />
                      Select a research paper first
                    </div>
                  )}
                </motion.div>
              )}

              {activeTab === 'github' && (
                <motion.div key="github" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.18 }} className="h-full overflow-y-auto">
                  <GitHubConnect repo={session.githubRepo} onConnect={handleGithubConnect} />
                </motion.div>
              )}

              {activeTab === 'compliance' && (
                <motion.div key="compliance" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.18 }} className="h-full overflow-y-auto">
                  <ComplianceUpload rules={session.complianceRules} onRulesChange={handleComplianceChange} />
                </motion.div>
              )}

              {activeTab === 'graph' && (
                <motion.div key="graph" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="h-full relative">
                  {session.artifacts.length > 0 ? (
                    <ArtifactGraph artifacts={session.artifacts} onSelectArtifact={setSelectedArtifact} />
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-center p-8">
                      <motion.div
                        animate={{ y: [0, -8, 0] }}
                        transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
                        className="w-24 h-24 rounded-3xl bg-astro-violet/10 border border-astro-violet/20 flex items-center justify-center mb-6"
                      >
                        <GitGraph size={36} className="text-astro-violet/30" />
                      </motion.div>
                      <h3 className="text-lg font-semibold text-white/35 mb-2">Artifact graph will appear here</h3>
                      <p className="text-sm text-white/20 max-w-xs">Launch the pipeline to start generating artifacts from your research paper</p>
                      {canRun && (
                        <button onClick={handleStartPipeline} className="btn-primary mt-6 px-6 py-3 rounded-xl text-sm font-semibold text-white flex items-center gap-2">
                          <Zap size={15} /> Launch Pipeline
                        </button>
                      )}
                    </div>
                  )}
                </motion.div>
              )}

              {activeTab === 'artifacts' && (
                <motion.div key="artifacts" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.18 }} className="h-full">
                  <ArtifactList artifacts={session.artifacts} onSelectArtifact={setSelectedArtifact} />
                </motion.div>
              )}

              {activeTab === 'review' && (
                <motion.div key="review" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.18 }} className="h-full">
                  <ReviewPanel session={session} />
                </motion.div>
              )}

            </AnimatePresence>
          </div>

          {/* Log console */}
          <AnimatePresence>
            {showLogs && (
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: 200 }}
                exit={{ height: 0 }}
                transition={{ duration: 0.25 }}
                className="border-t border-white/5 overflow-hidden flex-shrink-0"
              >
                <div className="h-full flex flex-col">
                  <div className="flex items-center gap-2 px-4 py-2 border-b border-white/5 text-xs text-white/25">
                    <Terminal size={11} />
                    <span>System Log</span>
                    <span className="font-mono text-white/15">({logs.length})</span>
                    <button onClick={() => setLogs([])} className="ml-auto hover:text-white/45 transition-colors text-white/20">Clear</button>
                  </div>
                  <div className="flex-1 overflow-y-auto p-3 font-mono text-xs space-y-0.5 bg-space-obsidian/70">
                    {logs.length === 0 ? (
                      <p className="text-white/15">No log entries yet.</p>
                    ) : (
                      [...logs].reverse().map((log, i) => (
                        <div key={i} className={
                          log.includes('✅') ? 'text-cosmic-emerald' :
                          log.includes('⛔') ? 'text-red-400' :
                          log.includes('🚀') ? 'text-solar-flare' :
                          log.includes('Stage complete') ? 'text-astro-violet' :
                          'text-white/35'
                        }>
                          {log}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>

      {/* Artifact inspector drawer */}
      <ArtifactDrawer artifact={selectedArtifact} onClose={() => setSelectedArtifact(null)} />

      {/* Completion toast */}
      <AnimatePresence>
        {session.phase === 'review' && !isRunning && (
          <motion.div
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 80, opacity: 0 }}
            transition={{ type: 'spring', damping: 22, stiffness: 240 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-30 pointer-events-auto"
          >
            <div className="flex items-center gap-4 px-5 py-3.5 glass rounded-2xl border border-cosmic-emerald/30 glow-emerald">
              <div className="w-8 h-8 rounded-xl bg-cosmic-emerald/20 flex items-center justify-center">
                <CheckCircle size={17} className="text-cosmic-emerald" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">Pipeline Complete</p>
                <p className="text-xs text-white/40">
                  {session.artifacts.filter(a => a.status === 'complete').length} artifacts · PR #42 ready
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setActiveTab('review')}
                  className="btn-primary px-4 py-2 rounded-xl text-xs text-white font-semibold"
                >
                  Review PR
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
