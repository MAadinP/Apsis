'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { DeploymentConfig } from '@/lib/types'
import { Rocket, Globe, Building2, Code2, Server, ChevronRight } from 'lucide-react'

interface Props {
  onComplete: (config: DeploymentConfig) => void
}

const ENVIRONMENTS = ['development', 'staging', 'production'] as const
const LANGUAGES = ['Python', 'TypeScript', 'JavaScript', 'Go', 'Rust', 'Java', 'C++']

export default function DeploymentSetup({ onComplete }: Props) {
  const [config, setConfig] = useState<DeploymentConfig>({
    projectName: '',
    projectDescription: '',
    organization: '',
    environment: 'development',
    targetLanguage: 'Python',
    apiBaseUrl: 'http://localhost:8000',
  })
  const [errors, setErrors] = useState<Partial<Record<keyof DeploymentConfig, string>>>({})

  const validate = () => {
    const newErrors: typeof errors = {}
    if (!config.projectName.trim()) newErrors.projectName = 'Project name is required'
    if (!config.organization.trim()) newErrors.organization = 'Organisation is required'
    if (!config.apiBaseUrl.trim()) newErrors.apiBaseUrl = 'API URL is required'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = () => {
    if (validate()) onComplete(config)
  }

  const update = (key: keyof DeploymentConfig, value: string) => {
    setConfig((prev) => ({ ...prev, [key]: value }))
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  return (
    <div className="max-w-2xl mx-auto p-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-10"
      >
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-6 text-xs text-astro-violet font-mono uppercase tracking-widest">
          <div className="w-1.5 h-1.5 rounded-full bg-astro-violet animate-pulse" />
          New Deployment
        </div>
        <h1 className="text-4xl font-black mb-3">
          <span className="gradient-text">Configure</span> Your Session
        </h1>
        <p className="text-white/40 max-w-md mx-auto text-sm leading-relaxed">
          Each deployment is a single run — one research paper, one codebase, one sprint to production.
        </p>
      </motion.div>

      {/* Form */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="glass rounded-2xl p-6 space-y-5"
      >
        {/* Project Name */}
        <div>
          <label className="block text-xs font-medium text-white/60 mb-2 uppercase tracking-wide">
            Project Name *
          </label>
          <div className="relative">
            <Code2 size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
            <input
              type="text"
              value={config.projectName}
              onChange={(e) => update('projectName', e.target.value)}
              placeholder="e.g. transformer-impl-v2"
              className={`cosmic-input w-full pl-9 pr-4 py-3 rounded-xl text-sm font-mono ${errors.projectName ? 'border-red-500/50' : ''}`}
            />
          </div>
          {errors.projectName && <p className="text-red-400 text-xs mt-1">{errors.projectName}</p>}
        </div>

        {/* Organisation */}
        <div>
          <label className="block text-xs font-medium text-white/60 mb-2 uppercase tracking-wide">
            Organisation *
          </label>
          <div className="relative">
            <Building2 size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
            <input
              type="text"
              value={config.organization}
              onChange={(e) => update('organization', e.target.value)}
              placeholder="e.g. Acme Corp Research"
              className={`cosmic-input w-full pl-9 pr-4 py-3 rounded-xl text-sm ${errors.organization ? 'border-red-500/50' : ''}`}
            />
          </div>
          {errors.organization && <p className="text-red-400 text-xs mt-1">{errors.organization}</p>}
        </div>

        {/* Description */}
        <div>
          <label className="block text-xs font-medium text-white/60 mb-2 uppercase tracking-wide">
            Project Description
          </label>
          <textarea
            value={config.projectDescription}
            onChange={(e) => update('projectDescription', e.target.value)}
            placeholder="Brief description of what we're building..."
            rows={3}
            className="cosmic-input w-full px-4 py-3 rounded-xl text-sm resize-none"
          />
        </div>

        {/* Two columns */}
        <div className="grid grid-cols-2 gap-4">
          {/* Environment */}
          <div>
            <label className="block text-xs font-medium text-white/60 mb-2 uppercase tracking-wide">
              Environment
            </label>
            <div className="flex flex-col gap-2">
              {ENVIRONMENTS.map((env) => (
                <button
                  key={env}
                  onClick={() => update('environment', env)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-mono transition-all ${
                    config.environment === env
                      ? 'bg-astro-violet/20 border border-astro-violet/60 text-astro-violet'
                      : 'bg-white/3 border border-white/10 text-white/40 hover:text-white/60 hover:border-white/20'
                  }`}
                >
                  <div className={`w-1.5 h-1.5 rounded-full ${
                    config.environment === env
                      ? env === 'production' ? 'bg-solar-flare' : env === 'staging' ? 'bg-cosmic-emerald' : 'bg-astro-violet'
                      : 'bg-white/20'
                  }`} />
                  {env}
                </button>
              ))}
            </div>
          </div>

          {/* Target Language */}
          <div>
            <label className="block text-xs font-medium text-white/60 mb-2 uppercase tracking-wide">
              Target Language
            </label>
            <div className="flex flex-col gap-2">
              {LANGUAGES.slice(0, 5).map((lang) => (
                <button
                  key={lang}
                  onClick={() => update('targetLanguage', lang)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-mono transition-all ${
                    config.targetLanguage === lang
                      ? 'bg-cosmic-emerald/20 border border-cosmic-emerald/60 text-cosmic-emerald'
                      : 'bg-white/3 border border-white/10 text-white/40 hover:text-white/60 hover:border-white/20'
                  }`}
                >
                  <span className="opacity-60">{'>'}</span>
                  {lang}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* API URL */}
        <div>
          <label className="block text-xs font-medium text-white/60 mb-2 uppercase tracking-wide">
            Backend API URL *
          </label>
          <div className="relative">
            <Server size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
            <input
              type="url"
              value={config.apiBaseUrl}
              onChange={(e) => update('apiBaseUrl', e.target.value)}
              placeholder="http://localhost:8000"
              className={`cosmic-input w-full pl-9 pr-4 py-3 rounded-xl text-sm font-mono ${errors.apiBaseUrl ? 'border-red-500/50' : ''}`}
            />
          </div>
          {errors.apiBaseUrl && <p className="text-red-400 text-xs mt-1">{errors.apiBaseUrl}</p>}
        </div>

        {/* Submit */}
        <button
          onClick={handleSubmit}
          className="btn-primary w-full py-4 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 text-white"
        >
          <Rocket size={16} />
          Initialise Deployment
          <ChevronRight size={16} />
        </button>
      </motion.div>

      {/* Footer brand */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="text-center text-xs text-white/15 mt-6 font-mono"
      >
        Powered by{' '}
        <span className="text-astro-violet/40">Band</span> ·{' '}
        <span className="text-cosmic-emerald/40">AIML API</span> ·{' '}
        <span className="text-solar-flare/40">Featherless</span>
      </motion.p>
    </div>
  )
}
