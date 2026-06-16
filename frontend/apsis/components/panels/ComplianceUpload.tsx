'use client'

import { useState, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ComplianceRule } from '@/lib/types'
import { formatFileSize } from '@/lib/utils'
import { Upload, FileText, Shield, Trash2, CheckCircle, AlertTriangle, X, Plus } from 'lucide-react'

interface Props {
  rules: ComplianceRule[]
  onRulesChange: (rules: ComplianceRule[]) => void
}

const RULE_TYPES: ComplianceRule['type'][] = ['security', 'style', 'performance', 'compliance', 'custom']

const TYPE_COLORS: Record<ComplianceRule['type'], string> = {
  security: '#FF6B6B',
  style: '#A855F7',
  performance: '#FF9F43',
  compliance: '#00D2D3',
  custom: '#6C5CE7',
}

const TYPE_ICONS: Record<ComplianceRule['type'], string> = {
  security: '🔒',
  style: '🎨',
  performance: '⚡',
  compliance: '✅',
  custom: '⚙️',
}

export default function ComplianceUpload({ rules, onRulesChange }: Props) {
  const [isDragging, setIsDragging] = useState(false)
  const [uploading, setUploading] = useState<string[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFiles = useCallback(async (files: FileList) => {
    const newRules: ComplianceRule[] = []
    const uploadingIds: string[] = []

    for (const file of Array.from(files)) {
      const id = `rule-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
      uploadingIds.push(id)

      const detectedType = detectRuleType(file.name)

      const rule: ComplianceRule = {
        id,
        name: file.name.replace(/\.[^/.]+$/, ''),
        filename: file.name,
        type: detectedType,
        uploadedAt: new Date(),
      }

      // Read file content
      const content = await file.text()
      rule.content = content

      newRules.push(rule)
    }

    setUploading(uploadingIds)
    await new Promise((res) => setTimeout(res, 800))
    setUploading([])
    onRulesChange([...rules, ...newRules])
  }, [rules, onRulesChange])

  const detectRuleType = (filename: string): ComplianceRule['type'] => {
    const lower = filename.toLowerCase()
    if (lower.includes('security') || lower.includes('auth') || lower.includes('owasp')) return 'security'
    if (lower.includes('style') || lower.includes('lint') || lower.includes('format')) return 'style'
    if (lower.includes('perf') || lower.includes('performance')) return 'performance'
    if (lower.includes('compliance') || lower.includes('gdpr') || lower.includes('hipaa')) return 'compliance'
    return 'custom'
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    if (e.dataTransfer.files) handleFiles(e.dataTransfer.files)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const removeRule = (id: string) => {
    onRulesChange(rules.filter((r) => r.id !== id))
  }

  const updateRuleType = (id: string, type: ComplianceRule['type']) => {
    onRulesChange(rules.map((r) => r.id === id ? { ...r, type } : r))
  }

  const typeSummary = RULE_TYPES.reduce((acc, type) => {
    acc[type] = rules.filter((r) => r.type === type).length
    return acc
  }, {} as Record<ComplianceRule['type'], number>)

  return (
    <div className="p-6 space-y-5">
      <div>
        <h3 className="text-sm font-semibold text-white mb-1">Software Rules & Compliance</h3>
        <p className="text-xs text-white/40">Upload rule files, linting configs, security policies, and compliance guidelines</p>
      </div>

      {/* Summary badges */}
      {rules.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {RULE_TYPES.map((type) => typeSummary[type] > 0 && (
            <div
              key={type}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs border"
              style={{
                background: `${TYPE_COLORS[type]}15`,
                borderColor: `${TYPE_COLORS[type]}30`,
                color: TYPE_COLORS[type],
              }}
            >
              <span>{TYPE_ICONS[type]}</span>
              <span className="capitalize">{type}</span>
              <span className="font-mono opacity-60">{typeSummary[type]}</span>
            </div>
          ))}
        </div>
      )}

      {/* Drop zone */}
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={() => setIsDragging(false)}
        onClick={() => fileInputRef.current?.click()}
        className={`relative border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
          isDragging
            ? 'border-astro-violet bg-astro-violet/10 scale-[1.01]'
            : 'border-white/10 hover:border-astro-violet/40 hover:bg-white/2'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".txt,.yaml,.yml,.json,.toml,.ini,.cfg,.md,.xml,.conf"
          className="hidden"
          onChange={(e) => e.target.files && handleFiles(e.target.files)}
        />
        <div className={`w-12 h-12 rounded-2xl mx-auto mb-3 flex items-center justify-center transition-colors ${
          isDragging ? 'bg-astro-violet/20' : 'bg-white/5'
        }`}>
          <Upload size={22} className={isDragging ? 'text-astro-violet' : 'text-white/30'} />
        </div>
        <p className="text-sm text-white/60 mb-1">
          {isDragging ? 'Drop files here' : 'Drop rule files or click to browse'}
        </p>
        <p className="text-xs text-white/25">
          Supports .yaml, .yml, .json, .toml, .txt, .md, .conf, .xml
        </p>

        {uploading.length > 0 && (
          <div className="absolute inset-0 bg-space-obsidian/80 rounded-2xl flex items-center justify-center">
            <div className="text-sm text-astro-violet">Uploading {uploading.length} file{uploading.length > 1 ? 's' : ''}...</div>
          </div>
        )}
      </div>

      {/* Accepted formats */}
      <div className="grid grid-cols-2 gap-2 text-xs text-white/30">
        {[
          'ESLint / Prettier configs',
          'OWASP security rules',
          'GDPR / HIPAA policies',
          'Performance budgets',
          'Custom linting rules',
          'Architecture guidelines',
        ].map((item) => (
          <div key={item} className="flex items-center gap-1.5">
            <div className="w-1 h-1 rounded-full bg-astro-violet/40" />
            {item}
          </div>
        ))}
      </div>

      {/* Rules list */}
      <AnimatePresence>
        {rules.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-2"
          >
            <h4 className="text-xs font-medium text-white/40 uppercase tracking-wide">
              {rules.length} Rule{rules.length !== 1 ? 's' : ''} Loaded
            </h4>
            {rules.map((rule) => (
              <motion.div
                key={rule.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className="flex items-center gap-3 p-3 glass rounded-xl group"
              >
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 text-sm"
                  style={{ background: `${TYPE_COLORS[rule.type]}15` }}
                >
                  {TYPE_ICONS[rule.type]}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-white truncate">{rule.name}</span>
                    {uploading.includes(rule.id) ? (
                      <div className="w-3 h-3 border border-astro-violet/50 border-t-astro-violet rounded-full animate-spin" />
                    ) : (
                      <CheckCircle size={11} className="text-cosmic-emerald flex-shrink-0" />
                    )}
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs text-white/30 font-mono">{rule.filename}</span>
                  </div>
                </div>

                {/* Type selector */}
                <select
                  value={rule.type}
                  onChange={(e) => updateRuleType(rule.id, e.target.value as ComplianceRule['type'])}
                  className="text-xs bg-transparent border border-white/10 rounded-lg px-2 py-1 text-white/50 cursor-pointer hover:border-white/20"
                  style={{ color: TYPE_COLORS[rule.type] }}
                  onClick={(e) => e.stopPropagation()}
                >
                  {RULE_TYPES.map((t) => (
                    <option key={t} value={t} style={{ background: '#1A142E' }}>
                      {t}
                    </option>
                  ))}
                </select>

                <button
                  onClick={() => removeRule(rule.id)}
                  className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-red-500/20 text-white/30 hover:text-red-400 transition-all"
                >
                  <Trash2 size={13} />
                </button>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {rules.length === 0 && (
        <div className="text-center py-4">
          <Shield size={20} className="text-white/15 mx-auto mb-2" />
          <p className="text-xs text-white/25">No rules loaded yet</p>
          <p className="text-xs text-white/15">Compliance checks will use defaults</p>
        </div>
      )}
    </div>
  )
}
