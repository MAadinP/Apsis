# Apsis — Enterprise Research Accelerator

A next-generation frontend for fast-tracking academic research papers into production codebases, powered by **Band**, **AIML API**, and **Featherless**.

## Stack

- **Next.js 14** (App Router)
- **Tailwind CSS** (custom cosmic palette)
- **Three.js + @react-three/fiber** (3D artifact graph)
- **Framer Motion** (animations)
- **FastAPI** (backend — separate service)

## Colour Palette

| Name | Hex |
|------|-----|
| Space Obsidian | `#0B0813` |
| Nebula Core | `#1A142E` |
| Astro Violet | `#6C5CE7` |
| Quantum Indigo | `#4834D4` |
| Pulsar Neon | `#A855F7` |
| Cosmic Emerald | `#00D2D3` |
| Solar Flare | `#FF9F43` |

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project Structure

```
apsis/
├── app/
│   ├── globals.css         # Custom styles, animations
│   ├── layout.tsx          # Root layout
│   └── page.tsx            # Main workspace
├── components/
│   ├── graph/
│   │   └── ArtifactGraph.tsx    # Three.js 3D graph
│   ├── layout/
│   │   └── AppHeader.tsx        # Top navigation
│   ├── panels/
│   │   ├── ArxivSearch.tsx      # arXiv paper search
│   │   ├── GitHubConnect.tsx    # Repository connection
│   │   ├── ComplianceUpload.tsx # Rule file uploads
│   │   ├── ArtifactDrawer.tsx   # Artifact inspector
│   │   └── DeploymentSetup.tsx  # Session configuration
│   └── ui/
│       ├── ParticleBackground.tsx  # Canvas particle system
│       └── PipelineProgress.tsx    # Progress tracking
├── lib/
│   ├── api.ts     # Backend client + arXiv API
│   ├── types.ts   # TypeScript types
│   └── utils.ts   # Utility functions
└── tailwind.config.js
```

## Backend Integration (FastAPI)

The frontend expects a FastAPI backend at the configured URL. Required endpoints:

```
GET  /health                              → { status, version }
POST /api/session/start                   → { session_id }
GET  /api/session/:id/progress            → PipelineProgress
GET  /api/session/:id/artifacts           → Artifact[]
GET  /api/session/:id/artifacts/:aid      → { content }
POST /api/github/validate                 → { valid, repo_name, ... }
POST /api/compliance/upload               → { rule_id, name }
POST /api/paper/:id/analyze              → { summary, key_concepts, ... }
```

## Features

- **Deployment Setup**: Per-session configuration (project name, org, environment, language, API URL)
- **arXiv Search**: Live search with paper preview, abstract expansion, category tags
- **GitHub Integration**: URL validation, branch selection, secure token input
- **Compliance Upload**: Drag-and-drop rule files with type classification
- **3D Artifact Graph**: Interactive Three.js graph with dependency edges, animated particles, rotation/zoom
- **Pipeline Progress**: Real-time stage tracking with overall progress bar
- **Artifact Drawer**: Slide-in panel with code viewer, dependency tree, metadata
- **Log Console**: Collapsible system log with colour-coded entries
- **Completion Banner**: PR creation notification with merge action

## Powered by

Built for a hackathon with **Band** · **AIML API** · **Featherless**
