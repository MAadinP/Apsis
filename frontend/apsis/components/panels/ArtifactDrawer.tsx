'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Artifact } from '@/lib/types'
import { getArtifactColor, getStatusColor } from '@/lib/utils'
import { X, Copy, Check, ExternalLink, ChevronRight, Code2, FileText } from 'lucide-react'

interface Props {
  artifact: Artifact | null
  onClose: () => void
}

const MOCK_CODE: Record<string, string> = {
  class: `class AttentionMechanism(nn.Module):
    """Multi-head self-attention from 'Attention Is All You Need'."""
    
    def __init__(self, d_model: int, num_heads: int, dropout: float = 0.1):
        super().__init__()
        assert d_model % num_heads == 0
        
        self.d_model = d_model
        self.num_heads = num_heads
        self.d_k = d_model // num_heads
        
        self.W_q = nn.Linear(d_model, d_model)
        self.W_k = nn.Linear(d_model, d_model)
        self.W_v = nn.Linear(d_model, d_model)
        self.W_o = nn.Linear(d_model, d_model)
        self.dropout = nn.Dropout(dropout)
    
    def forward(self, query, key, value, mask=None):
        batch_size = query.size(0)
        
        Q = self.W_q(query).view(batch_size, -1, self.num_heads, self.d_k).transpose(1, 2)
        K = self.W_k(key).view(batch_size, -1, self.num_heads, self.d_k).transpose(1, 2)
        V = self.W_v(value).view(batch_size, -1, self.num_heads, self.d_k).transpose(1, 2)
        
        scores = torch.matmul(Q, K.transpose(-2, -1)) / math.sqrt(self.d_k)
        if mask is not None:
            scores = scores.masked_fill(mask == 0, -1e9)
        
        attn_weights = F.softmax(scores, dim=-1)
        attn_weights = self.dropout(attn_weights)
        
        context = torch.matmul(attn_weights, V)
        context = context.transpose(1, 2).contiguous().view(batch_size, -1, self.d_model)
        
        return self.W_o(context)`,

  function: `def scaled_dot_product_attention(
    query: torch.Tensor,
    key: torch.Tensor,
    value: torch.Tensor,
    mask: Optional[torch.Tensor] = None,
    dropout_p: float = 0.0,
) -> Tuple[torch.Tensor, torch.Tensor]:
    """Scaled dot-product attention mechanism.
    
    Args:
        query: Query tensor of shape (batch, heads, seq_len, d_k)
        key: Key tensor of shape (batch, heads, seq_len, d_k)
        value: Value tensor of shape (batch, heads, seq_len, d_k)
        mask: Optional boolean mask
        dropout_p: Dropout probability
    
    Returns:
        Tuple of (output, attention_weights)
    """
    d_k = query.size(-1)
    scores = torch.matmul(query, key.transpose(-2, -1)) / math.sqrt(d_k)
    
    if mask is not None:
        scores = scores.masked_fill(~mask, float('-inf'))
    
    attn_weights = F.softmax(scores, dim=-1)
    
    if dropout_p > 0.0:
        attn_weights = F.dropout(attn_weights, p=dropout_p)
    
    return torch.matmul(attn_weights, value), attn_weights`,
}

export default function ArtifactDrawer({ artifact, onClose }: Props) {
  const [copied, setCopied] = useState(false)
  const [activeTab, setActiveTab] = useState<'code' | 'details'>('code')

  const handleCopy = async () => {
    const code = MOCK_CODE[artifact?.type || 'class'] || '# Code loading...'
    await navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <AnimatePresence>
      {artifact && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 z-40 backdrop-blur-sm"
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-2xl z-50 flex flex-col"
            style={{ background: '#0F0B1F' }}
          >
            {/* Header */}
            <div className="flex items-start gap-4 p-6 border-b border-white/5">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: `${getArtifactColor(artifact.type)}20` }}
              >
                <Code2 size={20} style={{ color: getArtifactColor(artifact.type) }} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h2 className="text-lg font-bold text-white font-mono">{artifact.name}</h2>
                  <span
                    className="px-2 py-0.5 rounded-full text-xs border capitalize"
                    style={{
                      color: getStatusColor(artifact.status),
                      borderColor: `${getStatusColor(artifact.status)}40`,
                      background: `${getStatusColor(artifact.status)}10`,
                    }}
                  >
                    {artifact.status}
                  </span>
                </div>
                <p className="text-sm text-white/40">{artifact.description}</p>
                {artifact.filePath && (
                  <p className="text-xs text-white/25 font-mono mt-1">{artifact.filePath}</p>
                )}
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-lg hover:bg-white/5 text-white/40 hover:text-white transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {/* Type badge */}
            <div className="flex items-center gap-3 px-6 py-3 border-b border-white/5">
              <span
                className="px-3 py-1 rounded-full text-xs font-mono capitalize border"
                style={{
                  color: getArtifactColor(artifact.type),
                  borderColor: `${getArtifactColor(artifact.type)}30`,
                  background: `${getArtifactColor(artifact.type)}10`,
                }}
              >
                {artifact.type}
              </span>

              {/* Dependencies */}
              {artifact.dependencies.length > 0 && (
                <div className="flex items-center gap-1.5 text-xs text-white/30">
                  <span>Depends on</span>
                  <span className="text-white/50 font-mono">{artifact.dependencies.length} artifact{artifact.dependencies.length !== 1 ? 's' : ''}</span>
                </div>
              )}

              {/* Dependents */}
              {artifact.dependents.length > 0 && (
                <div className="flex items-center gap-1.5 text-xs text-white/30">
                  <span>Used by</span>
                  <span className="text-white/50 font-mono">{artifact.dependents.length}</span>
                </div>
              )}
            </div>

            {/* Tabs */}
            <div className="flex gap-1 px-6 pt-4">
              {(['code', 'details'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 rounded-lg text-xs font-medium capitalize transition-all ${
                    activeTab === tab
                      ? 'bg-astro-violet/20 text-astro-violet border border-astro-violet/30'
                      : 'text-white/30 hover:text-white/60'
                  }`}
                >
                  {tab}
                </button>
              ))}
              <div className="ml-auto flex gap-2">
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-lg btn-secondary text-xs text-white/50 hover:text-white"
                >
                  {copied ? <Check size={13} className="text-cosmic-emerald" /> : <Copy size={13} />}
                  {copied ? 'Copied!' : 'Copy'}
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-hidden p-6 pt-3">
              {activeTab === 'code' ? (
                <div className="h-full code-block rounded-xl p-4 overflow-auto">
                  {artifact.status === 'pending' ? (
                    <div className="flex items-center justify-center h-full text-white/20 text-sm">
                      <div className="text-center">
                        <div className="text-2xl mb-3">⏳</div>
                        <p>Pending generation</p>
                        <p className="text-xs text-white/15 mt-1">This artifact is queued</p>
                      </div>
                    </div>
                  ) : artifact.status === 'generating' ? (
                    <div className="space-y-2">
                      {[...Array(12)].map((_, i) => (
                        <div
                          key={i}
                          className="h-4 rounded shimmer"
                          style={{ width: `${40 + Math.random() * 55}%` }}
                        />
                      ))}
                    </div>
                  ) : (
                    <pre className="text-xs leading-relaxed whitespace-pre-wrap">
                      <code>{MOCK_CODE[artifact.type] || `# ${artifact.name}\n# Generated artifact`}</code>
                    </pre>
                  )}
                </div>
              ) : (
                <div className="space-y-4 overflow-auto h-full">
                  {/* Dependency tree */}
                  <div>
                    <h4 className="text-xs font-medium text-white/40 uppercase tracking-wide mb-3">Dependencies</h4>
                    {artifact.dependencies.length === 0 ? (
                      <p className="text-xs text-white/25">No dependencies — root artifact</p>
                    ) : (
                      <div className="space-y-2">
                        {artifact.dependencies.map((depId) => (
                          <div key={depId} className="flex items-center gap-2 p-2 rounded-lg bg-white/3 text-xs text-white/50 font-mono">
                            <ChevronRight size={12} className="text-white/25" />
                            {depId}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <h4 className="text-xs font-medium text-white/40 uppercase tracking-wide mb-3">Used By</h4>
                    {artifact.dependents.length === 0 ? (
                      <p className="text-xs text-white/25">No dependents — leaf artifact</p>
                    ) : (
                      <div className="space-y-2">
                        {artifact.dependents.map((depId) => (
                          <div key={depId} className="flex items-center gap-2 p-2 rounded-lg bg-white/3 text-xs text-white/50 font-mono">
                            <ChevronRight size={12} className="text-white/25" />
                            {depId}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Metadata */}
                  <div>
                    <h4 className="text-xs font-medium text-white/40 uppercase tracking-wide mb-3">Metadata</h4>
                    <div className="space-y-2 text-xs">
                      {[
                        ['Type', artifact.type],
                        ['Status', artifact.status],
                        ['File', artifact.filePath || 'Not yet assigned'],
                        ['ID', artifact.id],
                      ].map(([key, val]) => (
                        <div key={key} className="flex items-center justify-between p-2 rounded-lg bg-white/3">
                          <span className="text-white/30">{key}</span>
                          <span className="text-white/60 font-mono">{val}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
