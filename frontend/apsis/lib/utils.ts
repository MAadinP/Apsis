import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { Artifact } from './types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr)
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str
  return str.slice(0, maxLength) + '...'
}

export function generateSessionId(): string {
  return `session-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

export function getArtifactColor(type: Artifact['type']): string {
  const colors: Record<Artifact['type'], string> = {
    class: '#A855F7',
    function: '#00D2D3',
    module: '#6C5CE7',
    interface: '#FF9F43',
    test: '#4834D4',
    config: '#A855F7',
    documentation: '#00D2D3',
  }
  return colors[type] || '#6C5CE7'
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    complete: '#00D2D3',
    generating: '#FF9F43',
    pending: '#6C5CE7',
    running: '#FF9F43',
    error: '#FF6B6B',
    idle: 'rgba(255,255,255,0.3)',
  }
  return colors[status] || 'rgba(255,255,255,0.3)'
}

export function getArtifactIcon(type: Artifact['type']): string {
  const icons: Record<Artifact['type'], string> = {
    class: '⬡',
    function: '⚡',
    module: '◈',
    interface: '◇',
    test: '⬢',
    config: '⚙',
    documentation: '📄',
  }
  return icons[type] || '◉'
}

export function buildDependencyGraph(artifacts: Artifact[]): {
  nodes: Artifact[]
  edges: { source: string; target: string }[]
} {
  const edges: { source: string; target: string }[] = []

  artifacts.forEach((artifact) => {
    artifact.dependencies.forEach((depId) => {
      edges.push({ source: depId, target: artifact.id })
    })
  })

  return { nodes: artifacts, edges }
}

export function estimateReadTime(text: string): string {
  const words = text.split(/\s+/).length
  const minutes = Math.ceil(words / 200)
  return `${minutes} min read`
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}
