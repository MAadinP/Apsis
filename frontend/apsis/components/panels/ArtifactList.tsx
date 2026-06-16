'use client'

import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Artifact } from '@/lib/types'
import { getArtifactColor, getStatusColor, getArtifactIcon } from '@/lib/utils'
import {
  LayoutGrid, List, Search, Filter, ChevronDown, Code2,
  Zap, Box, Layers, GitMerge, TestTube, Settings, FileText,
  CheckCircle, Loader, Clock, AlertCircle, ArrowUpDown
} from 'lucide-react'

interface Props {
  artifacts: Artifact[]
  onSelectArtifact: (artifact: Artifact) => void
}

type SortKey = 'name' | 'type' | 'status'
type ViewMode = 'grid' | 'list'

const TYPE_ICON_MAP: Record<Artifact['type'], React.ComponentType<{ size?: number; className?: string }>> = {
  class: Box,
  function: Zap,
  module: Layers,
  interface: Code2,
  test: TestTube,
  config: Settings,
  documentation: FileText,
}

const STATUS_ICON_MAP: Record<Artifact['status'], React.ComponentType<{ size?: number; className?: string }>> = {
  complete: CheckCircle,
  generating: Loader,
  pending: Clock,
  error: AlertCircle,
}

function StatusChip({ status }: { status: Artifact['status'] }) {
  const color = getStatusColor(status)
  const Icon = STATUS_ICON_MAP[status]
  return (
    <span
      className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs border capitalize font-mono"
      style={{ color, borderColor: `${color}40`, background: `${color}10` }}
    >
      <Icon size={10} className={status === 'generating' ? 'animate-spin' : ''} />
      {status}
    </span>
  )
}

export default function ArtifactList({ artifacts, onSelectArtifact }: Props) {
  const [viewMode, setViewMode] = useState<ViewMode>('grid')
  const [search, setSearch] = useState('')
  const [filterType, setFilterType] = useState<Artifact['type'] | 'all'>('all')
  const [filterStatus, setFilterStatus] = useState<Artifact['status'] | 'all'>('all')
  const [sortKey, setSortKey] = useState<SortKey>('status')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')

  const allTypes = useMemo(() => [...new Set(artifacts.map(a => a.type))], [artifacts])
  const allStatuses = useMemo(() => [...new Set(artifacts.map(a => a.status))], [artifacts])

  const filtered = useMemo(() => {
    let list = [...artifacts]
    if (search) list = list.filter(a => a.name.toLowerCase().includes(search.toLowerCase()) || a.description.toLowerCase().includes(search.toLowerCase()))
    if (filterType !== 'all') list = list.filter(a => a.type === filterType)
    if (filterStatus !== 'all') list = list.filter(a => a.status === filterStatus)
    list.sort((a, b) => {
      const va = a[sortKey], vb = b[sortKey]
      const cmp = va < vb ? -1 : va > vb ? 1 : 0
      return sortDir === 'asc' ? cmp : -cmp
    })
    return list
  }, [artifacts, search, filterType, filterStatus, sortKey, sortDir])

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortKey(key); setSortDir('asc') }
  }

  const stats = {
    total: artifacts.length,
    complete: artifacts.filter(a => a.status === 'complete').length,
    generating: artifacts.filter(a => a.status === 'generating').length,
    pending: artifacts.filter(a => a.status === 'pending').length,
  }

  return (
    <div className="flex flex-col h-full">
      {/* Stats row */}
      <div className="px-6 pt-5 pb-3 grid grid-cols-4 gap-3">
        {[
          { label: 'Total', value: stats.total, color: 'text-white/70' },
          { label: 'Complete', value: stats.complete, color: 'text-cosmic-emerald' },
          { label: 'Generating', value: stats.generating, color: 'text-solar-flare' },
          { label: 'Pending', value: stats.pending, color: 'text-astro-violet' },
        ].map(({ label, value, color }) => (
          <div key={label} className="glass rounded-xl p-3 text-center">
            <div className={`text-2xl font-black font-mono ${color}`}>{value}</div>
            <div className="text-xs text-white/30 mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      {/* Controls */}
      <div className="px-6 pb-3 space-y-2">
        {/* Search */}
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Filter artifacts..."
            className="cosmic-input w-full pl-9 pr-4 py-2.5 rounded-xl text-sm"
          />
        </div>

        {/* Filter row */}
        <div className="flex items-center gap-2">
          {/* Type filter */}
          <div className="flex gap-1 flex-1 flex-wrap">
            {(['all', ...allTypes] as const).map(t => (
              <button
                key={t}
                onClick={() => setFilterType(t as typeof filterType)}
                className={`px-2.5 py-1 rounded-lg text-xs font-mono capitalize transition-all ${
                  filterType === t
                    ? 'bg-astro-violet/20 text-astro-violet border border-astro-violet/40'
                    : 'bg-white/3 border border-white/10 text-white/30 hover:text-white/50'
                }`}
                style={filterType === t && t !== 'all' ? { color: getArtifactColor(t as Artifact['type']), borderColor: `${getArtifactColor(t as Artifact['type'])}40`, background: `${getArtifactColor(t as Artifact['type'])}10` } : {}}
              >
                {t}
              </button>
            ))}
          </div>

          {/* Status filter */}
          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value as typeof filterStatus)}
            className="cosmic-input text-xs rounded-lg px-2 py-2 cursor-pointer"
          >
            <option value="all" style={{ background: '#1A142E' }}>All statuses</option>
            {allStatuses.map(s => <option key={s} value={s} style={{ background: '#1A142E' }}>{s}</option>)}
          </select>

          {/* View toggle */}
          <div className="flex rounded-lg overflow-hidden border border-white/10">
            {(['grid', 'list'] as const).map(mode => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={`p-2 transition-colors ${viewMode === mode ? 'bg-astro-violet/20 text-astro-violet' : 'text-white/30 hover:text-white/60'}`}
              >
                {mode === 'grid' ? <LayoutGrid size={14} /> : <List size={14} />}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="flex-1 overflow-y-auto px-6 pb-6">
        <AnimatePresence mode="wait">
          {filtered.length === 0 ? (
            <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center h-40 text-white/20 text-sm gap-2">
              <Filter size={20} />
              No artifacts match your filters
            </motion.div>
          ) : viewMode === 'grid' ? (
            <motion.div
              key="grid"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="grid grid-cols-2 xl:grid-cols-3 gap-3"
            >
              {filtered.map((artifact, i) => {
                const Icon = TYPE_ICON_MAP[artifact.type]
                const color = getArtifactColor(artifact.type)
                return (
                  <motion.div
                    key={artifact.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03 }}
                    onClick={() => onSelectArtifact(artifact)}
                    className="artifact-card glass rounded-xl p-4 cursor-pointer border border-transparent hover:border-white/10 group"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div
                        className="w-9 h-9 rounded-lg flex items-center justify-center"
                        style={{ background: `${color}15` }}
                      >
                        <Icon size={16} style={{ color }} />
                      </div>
                      <StatusChip status={artifact.status} />
                    </div>

                    <h4 className="text-sm font-semibold text-white font-mono mb-1 group-hover:text-astro-violet transition-colors truncate">
                      {artifact.name}
                    </h4>
                    <p className="text-xs text-white/35 line-clamp-2 mb-3">{artifact.description}</p>

                    {artifact.filePath && (
                      <p className="text-xs text-white/20 font-mono truncate">{artifact.filePath}</p>
                    )}

                    {(artifact.dependencies.length > 0 || artifact.dependents.length > 0) && (
                      <div className="flex gap-3 mt-2 text-xs text-white/25">
                        {artifact.dependencies.length > 0 && (
                          <span className="flex items-center gap-1">
                            <GitMerge size={10} />
                            {artifact.dependencies.length} dep{artifact.dependencies.length !== 1 ? 's' : ''}
                          </span>
                        )}
                        {artifact.dependents.length > 0 && (
                          <span>{artifact.dependents.length} used by</span>
                        )}
                      </div>
                    )}
                  </motion.div>
                )
              })}
            </motion.div>
          ) : (
            <motion.div key="list" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-1">
              {/* Table header */}
              <div className="grid grid-cols-12 gap-2 px-3 py-2 text-xs text-white/25 uppercase tracking-wide">
                <button className="col-span-4 flex items-center gap-1 hover:text-white/50 text-left" onClick={() => toggleSort('name')}>
                  Name <ArrowUpDown size={10} />
                </button>
                <button className="col-span-2 flex items-center gap-1 hover:text-white/50" onClick={() => toggleSort('type')}>
                  Type <ArrowUpDown size={10} />
                </button>
                <button className="col-span-2 flex items-center gap-1 hover:text-white/50" onClick={() => toggleSort('status')}>
                  Status <ArrowUpDown size={10} />
                </button>
                <span className="col-span-4">File</span>
              </div>

              {filtered.map((artifact, i) => {
                const Icon = TYPE_ICON_MAP[artifact.type]
                const color = getArtifactColor(artifact.type)
                return (
                  <motion.div
                    key={artifact.id}
                    initial={{ opacity: 0, x: -5 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.02 }}
                    onClick={() => onSelectArtifact(artifact)}
                    className="grid grid-cols-12 gap-2 items-center px-3 py-3 rounded-xl glass hover:border-white/10 border border-transparent cursor-pointer group transition-all"
                  >
                    <div className="col-span-4 flex items-center gap-2 min-w-0">
                      <Icon size={13} style={{ color }} className="flex-shrink-0" />
                      <span className="text-sm text-white/80 font-mono truncate group-hover:text-white transition-colors">
                        {artifact.name}
                      </span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-xs capitalize px-2 py-0.5 rounded-md font-mono" style={{ color, background: `${color}15` }}>
                        {artifact.type}
                      </span>
                    </div>
                    <div className="col-span-2">
                      <StatusChip status={artifact.status} />
                    </div>
                    <div className="col-span-4 text-xs text-white/25 font-mono truncate">
                      {artifact.filePath || '—'}
                    </div>
                  </motion.div>
                )
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
