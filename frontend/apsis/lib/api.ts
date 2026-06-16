import { ArxivPaper, Artifact, PipelineProgress } from './types'

// ArXiv API
export async function searchArxiv(query: string, maxResults = 10): Promise<ArxivPaper[]> {
  const encodedQuery = encodeURIComponent(query)
  const url = `https://export.arxiv.org/api/query?search_query=all:${encodedQuery}&start=0&max_results=${maxResults}&sortBy=relevance&sortOrder=descending`
  
  const response = await fetch(url)
  const text = await response.text()
  
  const parser = new DOMParser()
  const xml = parser.parseFromString(text, 'application/xml')
  const entries = xml.querySelectorAll('entry')
  
  const papers: ArxivPaper[] = []
  
  entries.forEach((entry) => {
    const id = entry.querySelector('id')?.textContent || ''
    const arxivId = id.split('/abs/')[1]?.split('v')[0] || id
    
    const authors: string[] = []
    entry.querySelectorAll('author name').forEach((a) => {
      authors.push(a.textContent || '')
    })
    
    const categories: string[] = []
    entry.querySelectorAll('category').forEach((c) => {
      categories.push(c.getAttribute('term') || '')
    })
    
    papers.push({
      id: arxivId,
      title: entry.querySelector('title')?.textContent?.trim().replace(/\s+/g, ' ') || '',
      authors,
      abstract: entry.querySelector('summary')?.textContent?.trim().replace(/\s+/g, ' ') || '',
      published: entry.querySelector('published')?.textContent || '',
      updated: entry.querySelector('updated')?.textContent || '',
      categories,
      pdfUrl: `https://arxiv.org/pdf/${arxivId}`,
      arxivUrl: `https://arxiv.org/abs/${arxivId}`,
    })
  })
  
  return papers
}

// Backend API client
export class BackendClient {
  private baseUrl: string
  
  constructor(baseUrl: string = 'http://localhost:8000') {
    this.baseUrl = baseUrl
  }
  
  private async request<T>(path: string, options?: RequestInit): Promise<T> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
      ...options,
    })
    
    if (!response.ok) {
      throw new Error(`API error: ${response.status} ${response.statusText}`)
    }
    
    return response.json()
  }
  
  async startSession(config: {
    paper_id: string
    github_url: string
    github_branch: string
    project_name: string
    compliance_rules: string[]
  }): Promise<{ session_id: string }> {
    return this.request('/api/session/start', {
      method: 'POST',
      body: JSON.stringify(config),
    })
  }
  
  async getProgress(sessionId: string): Promise<PipelineProgress> {
    return this.request(`/api/session/${sessionId}/progress`)
  }
  
  async getArtifacts(sessionId: string): Promise<Artifact[]> {
    return this.request(`/api/session/${sessionId}/artifacts`)
  }
  
  async getArtifactContent(sessionId: string, artifactId: string): Promise<{ content: string }> {
    return this.request(`/api/session/${sessionId}/artifacts/${artifactId}`)
  }
  
  async validateGithub(url: string, token?: string): Promise<{
    valid: boolean
    repo_name: string
    owner: string
    default_branch: string
    language: string
    stars: number
  }> {
    return this.request('/api/github/validate', {
      method: 'POST',
      body: JSON.stringify({ url, token }),
    })
  }
  
  async uploadCompliance(file: File): Promise<{ rule_id: string; name: string }> {
    const formData = new FormData()
    formData.append('file', file)
    
    const response = await fetch(`${this.baseUrl}/api/compliance/upload`, {
      method: 'POST',
      body: formData,
    })
    
    return response.json()
  }
  
  async analyzePaper(paperId: string): Promise<{
    summary: string
    key_concepts: string[]
    implementation_complexity: 'low' | 'medium' | 'high'
    estimated_artifacts: number
  }> {
    return this.request(`/api/paper/${paperId}/analyze`, {
      method: 'POST',
    })
  }
  
  async healthCheck(): Promise<{ status: string; version: string }> {
    return this.request('/health')
  }
}

// Mock data for demo / development
export const MOCK_ARTIFACTS: Artifact[] = [
  {
    id: 'art-1',
    type: 'class',
    name: 'AttentionMechanism',
    description: 'Multi-head self-attention implementation from the paper',
    filePath: 'src/models/attention.py',
    dependencies: [],
    dependents: ['art-3', 'art-4'],
    status: 'complete',
    x: 0,
    y: 0,
    z: 0,
  },
  {
    id: 'art-2',
    type: 'class',
    name: 'TransformerBlock',
    description: 'Core transformer block with attention and FFN layers',
    filePath: 'src/models/transformer.py',
    dependencies: ['art-1'],
    dependents: ['art-5'],
    status: 'complete',
    x: 150,
    y: 80,
    z: 50,
  },
  {
    id: 'art-3',
    type: 'function',
    name: 'scaled_dot_product',
    description: 'Scaled dot-product attention computation',
    filePath: 'src/models/attention.py',
    dependencies: ['art-1'],
    dependents: ['art-2'],
    status: 'complete',
    x: -150,
    y: 80,
    z: -50,
  },
  {
    id: 'art-4',
    type: 'module',
    name: 'PositionalEncoding',
    description: 'Sinusoidal positional encoding module',
    filePath: 'src/models/encoding.py',
    dependencies: [],
    dependents: ['art-2', 'art-5'],
    status: 'complete',
    x: 200,
    y: -100,
    z: 100,
  },
  {
    id: 'art-5',
    type: 'class',
    name: 'ModelTrainer',
    description: 'Training loop with loss computation and optimization',
    filePath: 'src/training/trainer.py',
    dependencies: ['art-2', 'art-4'],
    dependents: ['art-6'],
    status: 'generating',
    x: 50,
    y: 200,
    z: -80,
  },
  {
    id: 'art-6',
    type: 'test',
    name: 'test_attention',
    description: 'Unit tests for attention mechanism',
    filePath: 'tests/test_attention.py',
    dependencies: ['art-1', 'art-3'],
    dependents: [],
    status: 'pending',
    x: -200,
    y: -150,
    z: 30,
  },
  {
    id: 'art-7',
    type: 'config',
    name: 'ModelConfig',
    description: 'Hyperparameter configuration dataclass',
    filePath: 'src/config.py',
    dependencies: [],
    dependents: ['art-2', 'art-5'],
    status: 'complete',
    x: -80,
    y: 150,
    z: 120,
  },
  {
    id: 'art-8',
    type: 'documentation',
    name: 'API Reference',
    description: 'Auto-generated API documentation',
    filePath: 'docs/api.md',
    dependencies: ['art-1', 'art-2', 'art-4'],
    dependents: [],
    status: 'pending',
    x: 120,
    y: -200,
    z: -100,
  },
]

export const MOCK_PIPELINE: PipelineProgress = {
  sessionId: 'demo-session',
  overallProgress: 62,
  currentStage: 'artifact-generation',
  stages: [
    {
      id: 'paper-analysis',
      name: 'Paper Analysis',
      description: 'Extracting key concepts and architecture from research paper',
      status: 'complete',
      progress: 100,
    },
    {
      id: 'repo-scan',
      name: 'Repository Scan',
      description: 'Analysing existing codebase structure and conventions',
      status: 'complete',
      progress: 100,
    },
    {
      id: 'compliance-check',
      name: 'Compliance Check',
      description: 'Validating against software rules and regulations',
      status: 'complete',
      progress: 100,
    },
    {
      id: 'artifact-planning',
      name: 'Artifact Planning',
      description: 'Planning implementation structure and dependency graph',
      status: 'complete',
      progress: 100,
    },
    {
      id: 'artifact-generation',
      name: 'Code Generation',
      description: 'Generating implementation artifacts via AIML API',
      status: 'running',
      progress: 55,
    },
    {
      id: 'test-generation',
      name: 'Test Generation',
      description: 'Creating unit and integration tests',
      status: 'idle',
      progress: 0,
    },
    {
      id: 'pr-creation',
      name: 'PR Creation',
      description: 'Creating pull request with all generated artifacts',
      status: 'idle',
      progress: 0,
    },
  ],
}
