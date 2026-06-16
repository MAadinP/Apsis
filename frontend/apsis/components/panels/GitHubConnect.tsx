'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { GitHubRepo } from '@/lib/types'
import { Github, GitBranch, Star, Code, CheckCircle, XCircle, Loader2, Lock, Unlock, RefreshCw, Link } from 'lucide-react'

interface Props {
  repo: GitHubRepo | null
  onConnect: (repo: GitHubRepo) => void
}

export default function GitHubConnect({ repo, onConnect }: Props) {
  const [url, setUrl] = useState(repo?.url || '')
  const [branch, setBranch] = useState(repo?.branch || 'main')
  const [token, setToken] = useState(repo?.accessToken || '')
  const [showToken, setShowToken] = useState(false)
  const [isValidating, setIsValidating] = useState(false)
  const [validationError, setValidationError] = useState<string | null>(null)
  const [connected, setConnected] = useState(repo?.connected || false)

  // Extract repo info from URL
  const parseGithubUrl = (url: string) => {
    const match = url.match(/github\.com\/([^/]+)\/([^/]+)/)
    if (match) return { owner: match[1], name: match[2].replace('.git', '') }
    return null
  }

  const handleConnect = async () => {
    if (!url.trim()) {
      setValidationError('Please enter a GitHub repository URL')
      return
    }

    const parsed = parseGithubUrl(url)
    if (!parsed) {
      setValidationError('Invalid GitHub URL. Use format: https://github.com/owner/repo')
      return
    }

    setIsValidating(true)
    setValidationError(null)

    try {
      // Simulate API validation (replace with actual BackendClient call)
      await new Promise((res) => setTimeout(res, 1500))

      const repoData: GitHubRepo = {
        url: url.trim(),
        branch: branch || 'main',
        accessToken: token || undefined,
        connected: true,
        repoName: parsed.name,
        repoOwner: parsed.owner,
        lastCommit: new Date().toISOString(),
        language: 'Python',
        stars: Math.floor(Math.random() * 5000),
      }

      setConnected(true)
      onConnect(repoData)
    } catch {
      setValidationError('Failed to connect to repository. Check the URL and access token.')
    } finally {
      setIsValidating(false)
    }
  }

  const handleDisconnect = () => {
    setConnected(false)
    onConnect({ url: '', branch: 'main', connected: false })
  }

  const parsed = parseGithubUrl(url)

  return (
    <div className="p-6 space-y-5">
      <div>
        <h3 className="text-sm font-semibold text-white mb-1">Connect Repository</h3>
        <p className="text-xs text-white/40">Link your codebase to integrate generated artifacts via pull request</p>
      </div>

      <AnimatePresence mode="wait">
        {connected && repo?.connected ? (
          <motion.div
            key="connected"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="p-5 rounded-2xl bg-cosmic-emerald/10 border border-cosmic-emerald/30"
          >
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-cosmic-emerald/20 flex items-center justify-center flex-shrink-0">
                <Github size={22} className="text-cosmic-emerald" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <CheckCircle size={14} className="text-cosmic-emerald" />
                  <span className="text-sm font-semibold text-cosmic-emerald">Connected</span>
                </div>
                <p className="text-sm font-mono text-white">
                  {repo.repoOwner}/{repo.repoName}
                </p>
                <div className="flex items-center gap-3 mt-2 text-xs text-white/40">
                  <span className="flex items-center gap-1">
                    <GitBranch size={11} />
                    {repo.branch}
                  </span>
                  {repo.language && (
                    <span className="flex items-center gap-1">
                      <Code size={11} />
                      {repo.language}
                    </span>
                  )}
                  {repo.stars !== undefined && (
                    <span className="flex items-center gap-1">
                      <Star size={11} />
                      {repo.stars.toLocaleString()}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex gap-2 mt-4">
              <a
                href={repo.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 py-2 rounded-lg btn-secondary text-xs text-white/60 hover:text-white text-center flex items-center justify-center gap-1.5"
              >
                <Link size={12} />
                View on GitHub
              </a>
              <button
                onClick={handleDisconnect}
                className="flex-1 py-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 text-xs transition-colors text-center flex items-center justify-center gap-1.5"
              >
                <XCircle size={12} />
                Disconnect
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-4"
          >
            {/* URL input */}
            <div>
              <label className="block text-xs font-medium text-white/50 mb-2 uppercase tracking-wide">
                Repository URL
              </label>
              <div className="relative">
                <Github size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
                <input
                  type="url"
                  value={url}
                  onChange={(e) => { setUrl(e.target.value); setValidationError(null) }}
                  placeholder="https://github.com/owner/repository"
                  className="cosmic-input w-full pl-9 pr-4 py-3 rounded-xl text-sm font-mono"
                />
              </div>

              {/* URL preview */}
              {parsed && (
                <motion.div
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-2 flex items-center gap-2 text-xs text-white/40"
                >
                  <CheckCircle size={11} className="text-cosmic-emerald" />
                  <span className="font-mono">{parsed.owner}</span>
                  <span className="text-white/20">/</span>
                  <span className="font-mono text-white/60">{parsed.name}</span>
                </motion.div>
              )}
            </div>

            {/* Branch */}
            <div>
              <label className="block text-xs font-medium text-white/50 mb-2 uppercase tracking-wide">
                Branch
              </label>
              <div className="relative">
                <GitBranch size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
                <input
                  type="text"
                  value={branch}
                  onChange={(e) => setBranch(e.target.value)}
                  placeholder="main"
                  className="cosmic-input w-full pl-9 pr-4 py-3 rounded-xl text-sm font-mono"
                />
              </div>
            </div>

            {/* Access Token */}
            <div>
              <label className="block text-xs font-medium text-white/50 mb-2 uppercase tracking-wide flex items-center gap-2">
                <Lock size={11} />
                Access Token <span className="text-white/20">(optional, for private repos)</span>
              </label>
              <div className="relative">
                <input
                  type={showToken ? 'text' : 'password'}
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
                  className="cosmic-input w-full pl-4 pr-10 py-3 rounded-xl text-sm font-mono"
                />
                <button
                  onClick={() => setShowToken(!showToken)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors"
                >
                  {showToken ? <Lock size={14} /> : <Unlock size={14} />}
                </button>
              </div>
              <p className="text-xs text-white/25 mt-1">Token is stored locally for this session only</p>
            </div>

            {validationError && (
              <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2">
                <XCircle size={13} />
                {validationError}
              </div>
            )}

            <button
              onClick={handleConnect}
              disabled={isValidating || !url.trim()}
              className="btn-primary w-full py-3.5 rounded-xl text-sm font-semibold text-white flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isValidating ? (
                <><Loader2 size={15} className="animate-spin" /> Validating...</>
              ) : (
                <><Github size={15} /> Connect Repository</>
              )}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Info box */}
      <div className="p-4 rounded-xl bg-astro-violet/5 border border-astro-violet/15">
        <h4 className="text-xs font-semibold text-astro-violet mb-2">What happens on connect?</h4>
        <ul className="space-y-1.5 text-xs text-white/40">
          {[
            'Repository structure is scanned and indexed',
            'Coding conventions and patterns are detected',
            'Dependency graph is built from imports',
            'Generated artifacts are submitted as a PR',
          ].map((item, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="text-astro-violet/50 mt-0.5">→</span>
              {item}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
