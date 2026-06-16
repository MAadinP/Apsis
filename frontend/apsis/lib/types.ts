// Session / Deployment types
export interface DeploymentConfig {
  projectName: string
  projectDescription: string
  organization: string
  environment: 'development' | 'staging' | 'production'
  targetLanguage: string
  apiBaseUrl: string
}

// ArXiv types
export interface ArxivPaper {
  id: string
  title: string
  authors: string[]
  abstract: string
  published: string
  updated: string
  categories: string[]
  pdfUrl: string
  arxivUrl: string
}

// GitHub types
export interface GitHubRepo {
  url: string
  branch: string
  accessToken?: string
  connected: boolean
  repoName?: string
  repoOwner?: string
  lastCommit?: string
  language?: string
  stars?: number
}

// Artifact types
export interface Artifact {
  id: string
  type: 'class' | 'function' | 'module' | 'interface' | 'test' | 'config' | 'documentation'
  name: string
  description: string
  filePath?: string
  dependencies: string[]
  dependents: string[]
  status: 'pending' | 'generating' | 'complete' | 'error'
  content?: string
  metadata?: Record<string, unknown>
  x?: number
  y?: number
  z?: number
}

// Progress types
export interface PipelineStage {
  id: string
  name: string
  description: string
  status: 'idle' | 'running' | 'complete' | 'error'
  progress: number
  startedAt?: Date
  completedAt?: Date
  logs?: string[]
}

export interface PipelineProgress {
  sessionId: string
  overallProgress: number
  currentStage: string
  stages: PipelineStage[]
  startedAt?: Date
  estimatedCompletion?: Date
}

// Compliance types
export interface ComplianceRule {
  id: string
  name: string
  filename: string
  content?: string
  type: 'security' | 'style' | 'performance' | 'compliance' | 'custom'
  uploadedAt: Date
}

// App State
export interface AppSession {
  id: string
  deployment: DeploymentConfig | null
  selectedPaper: ArxivPaper | null
  githubRepo: GitHubRepo | null
  artifacts: Artifact[]
  complianceRules: ComplianceRule[]
  pipeline: PipelineProgress | null
  phase: 'setup' | 'research' | 'analysis' | 'generation' | 'review'
}
