'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import * as THREE from 'three'
import { Artifact } from '@/lib/types'
import { getArtifactColor, getStatusColor, buildDependencyGraph } from '@/lib/utils'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Code, FileText, TestTube, Settings, Box, Zap, Layers } from 'lucide-react'

interface Props {
  artifacts: Artifact[]
  onSelectArtifact: (artifact: Artifact) => void
}

const TYPE_ICONS: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  class: Box,
  function: Zap,
  module: Layers,
  interface: Code,
  test: TestTube,
  config: Settings,
  documentation: FileText,
}

export default function ArtifactGraph({ artifacts, onSelectArtifact }: Props) {
  const mountRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<{
    scene: THREE.Scene
    camera: THREE.PerspectiveCamera
    renderer: THREE.WebGLRenderer
    animId: number
    isDragging: boolean
    previousMousePosition: { x: number; y: number }
    sphereGroup: THREE.Group
    meshes: Map<string, THREE.Mesh>
  } | null>(null)
  const [hoveredArtifact, setHoveredArtifact] = useState<Artifact | null>(null)
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 })
  const raycasterRef = useRef(new THREE.Raycaster())
  const mouseRef = useRef(new THREE.Vector2())

  const init = useCallback(() => {
    const mount = mountRef.current
    if (!mount) return

    const width = mount.clientWidth
    const height = mount.clientHeight

    // Scene
    const scene = new THREE.Scene()
    scene.fog = new THREE.FogExp2(0x0b0813, 0.008)

    // Camera
    const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 1000)
    camera.position.set(0, 0, 400)

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setSize(width, height)
    renderer.setPixelRatio(window.devicePixelRatio)
    renderer.setClearColor(0x000000, 0)
    mount.appendChild(renderer.domElement)

    // Lights
    const ambientLight = new THREE.AmbientLight(0x222244, 2)
    scene.add(ambientLight)

    const pointLight1 = new THREE.PointLight(0x6c5ce7, 3, 500)
    pointLight1.position.set(100, 100, 100)
    scene.add(pointLight1)

    const pointLight2 = new THREE.PointLight(0x00d2d3, 2, 500)
    pointLight2.position.set(-100, -100, -100)
    scene.add(pointLight2)

    // Container group for rotation
    const sphereGroup = new THREE.Group()
    scene.add(sphereGroup)

    const { nodes, edges } = buildDependencyGraph(artifacts)
    const meshes = new Map<string, THREE.Mesh>()

    // Spread nodes in 3D space using golden ratio spherical distribution
    const phi = Math.PI * (3 - Math.sqrt(5))
    nodes.forEach((artifact, i) => {
      const y = 1 - (i / (nodes.length - 1 || 1)) * 2
      const radius = Math.sqrt(1 - y * y) * 180
      const theta = phi * i

      const x = artifact.x !== undefined ? artifact.x : Math.cos(theta) * radius
      const z = artifact.z !== undefined ? artifact.z : Math.sin(theta) * radius
      const yPos = artifact.y !== undefined ? artifact.y : y * 180

      const color = new THREE.Color(getArtifactColor(artifact.type))
      const statusColor = new THREE.Color(getStatusColor(artifact.status))

      // Outer glow sphere
      const glowGeo = new THREE.SphereGeometry(14, 16, 16)
      const glowMat = new THREE.MeshBasicMaterial({
        color: color,
        transparent: true,
        opacity: 0.08,
      })
      const glowMesh = new THREE.Mesh(glowGeo, glowMat)
      glowMesh.position.set(x, yPos, z)
      sphereGroup.add(glowMesh)

      // Main node sphere
      const geometry = new THREE.SphereGeometry(10, 32, 32)
      const material = new THREE.MeshPhongMaterial({
        color: color,
        emissive: color,
        emissiveIntensity: artifact.status === 'generating' ? 0.6 : 0.3,
        shininess: 100,
        transparent: true,
        opacity: artifact.status === 'pending' ? 0.5 : 0.9,
      })

      const mesh = new THREE.Mesh(geometry, material)
      mesh.position.set(x, yPos, z)
      mesh.userData = { artifact, glowMesh }
      sphereGroup.add(mesh)
      meshes.set(artifact.id, mesh)

      // Status ring
      const ringGeo = new THREE.TorusGeometry(13, 1.5, 8, 32)
      const ringMat = new THREE.MeshBasicMaterial({
        color: statusColor,
        transparent: true,
        opacity: 0.8,
      })
      const ring = new THREE.Mesh(ringGeo, ringMat)
      ring.position.set(x, yPos, z)
      ring.rotation.x = Math.PI / 2
      sphereGroup.add(ring)
    })

    // Draw edges
    edges.forEach(({ source, target }) => {
      const sourceMesh = meshes.get(source)
      const targetMesh = meshes.get(target)
      if (!sourceMesh || !targetMesh) return

      const points = [sourceMesh.position.clone(), targetMesh.position.clone()]
      const lineGeo = new THREE.BufferGeometry().setFromPoints(points)
      const lineMat = new THREE.LineBasicMaterial({
        color: 0x6c5ce7,
        transparent: true,
        opacity: 0.25,
      })
      const line = new THREE.Line(lineGeo, lineMat)
      sphereGroup.add(line)

      // Animated particle along edge
      const particleGeo = new THREE.SphereGeometry(2, 8, 8)
      const particleMat = new THREE.MeshBasicMaterial({
        color: 0x00d2d3,
        transparent: true,
        opacity: 0.8,
      })
      const particle = new THREE.Mesh(particleGeo, particleMat)
      particle.userData = {
        isParticle: true,
        start: sourceMesh.position.clone(),
        end: targetMesh.position.clone(),
        t: Math.random(),
        speed: 0.003 + Math.random() * 0.004,
      }
      sphereGroup.add(particle)
    })

    // Stars background
    const starGeo = new THREE.BufferGeometry()
    const starPositions: number[] = []
    for (let i = 0; i < 2000; i++) {
      starPositions.push(
        (Math.random() - 0.5) * 2000,
        (Math.random() - 0.5) * 2000,
        (Math.random() - 0.5) * 2000
      )
    }
    starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starPositions, 3))
    const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.8, transparent: true, opacity: 0.3 })
    scene.add(new THREE.Points(starGeo, starMat))

    // Store refs
    sceneRef.current = {
      scene,
      camera,
      renderer,
      animId: 0,
      isDragging: false,
      previousMousePosition: { x: 0, y: 0 },
      sphereGroup,
      meshes,
    }

    // Animation
    let time = 0
    const animate = () => {
      time += 0.01
      const ref = sceneRef.current
      if (!ref) return
      ref.animId = requestAnimationFrame(animate)

      // Slow rotation
      if (!ref.isDragging) {
        ref.sphereGroup.rotation.y += 0.0015
        ref.sphereGroup.rotation.x = Math.sin(time * 0.1) * 0.05
      }

      // Animate particles along edges
      ref.sphereGroup.children.forEach((child) => {
        if (child.userData.isParticle) {
          child.userData.t += child.userData.speed
          if (child.userData.t > 1) child.userData.t = 0
          const t = child.userData.t
          child.position.lerpVectors(child.userData.start, child.userData.end, t)
          const mesh = child as THREE.Mesh;
          if (mesh.material instanceof THREE.MeshBasicMaterial && mesh.material.opacity !== undefined) {
            mesh.material.opacity = Math.sin(t * Math.PI) * 0.8;
          }
        }
      })

      // Pulse generating nodes
      ref.meshes.forEach((mesh) => {
        if (mesh.userData.artifact?.status === 'generating') {
          const scale = 1 + Math.sin(time * 4) * 0.1
          mesh.scale.setScalar(scale)
          mesh.userData.glowMesh?.scale.setScalar(scale * 1.5)
        }
      })

      ref.renderer.render(ref.scene, ref.camera)
    }
    animate()

    // Resize
    const handleResize = () => {
      if (!mount || !sceneRef.current) return
      const w = mount.clientWidth
      const h = mount.clientHeight
      sceneRef.current.camera.aspect = w / h
      sceneRef.current.camera.updateProjectionMatrix()
      sceneRef.current.renderer.setSize(w, h)
    }
    window.addEventListener('resize', handleResize)

    return () => {
      window.removeEventListener('resize', handleResize)
    }
  }, [artifacts])

  useEffect(() => {
    const cleanup = init()
    return () => {
      cleanup?.()
      if (sceneRef.current) {
        cancelAnimationFrame(sceneRef.current.animId)
        sceneRef.current.renderer.dispose()
        if (mountRef.current && sceneRef.current.renderer.domElement.parentNode === mountRef.current) {
          mountRef.current.removeChild(sceneRef.current.renderer.domElement)
        }
        sceneRef.current = null
      }
    }
  }, [init])

  // Mouse interaction
  const handleMouseMove = (e: React.MouseEvent) => {
    const ref = sceneRef.current
    if (!ref || !mountRef.current) return

    const rect = mountRef.current.getBoundingClientRect()
    mouseRef.current.x = ((e.clientX - rect.left) / rect.width) * 2 - 1
    mouseRef.current.y = -((e.clientY - rect.top) / rect.height) * 2 + 1

    if (ref.isDragging) {
      const deltaX = e.clientX - ref.previousMousePosition.x
      const deltaY = e.clientY - ref.previousMousePosition.y
      ref.sphereGroup.rotation.y += deltaX * 0.005
      ref.sphereGroup.rotation.x += deltaY * 0.005
      ref.previousMousePosition = { x: e.clientX, y: e.clientY }
      return
    }

    // Raycasting for hover
    raycasterRef.current.setFromCamera(mouseRef.current, ref.camera)
    const intersects = raycasterRef.current.intersectObjects(
      Array.from(ref.meshes.values())
    )

    if (intersects.length > 0) {
      const mesh = intersects[0].object as THREE.Mesh
      if (mesh.userData.artifact) {
        setHoveredArtifact(mesh.userData.artifact)
        setTooltipPos({ x: e.clientX - rect.left, y: e.clientY - rect.top })
      }
    } else {
      setHoveredArtifact(null)
    }
  }

  const handleMouseDown = (e: React.MouseEvent) => {
    const ref = sceneRef.current
    if (!ref) return
    ref.isDragging = true
    ref.previousMousePosition = { x: e.clientX, y: e.clientY }
  }

  const handleMouseUp = () => {
    const ref = sceneRef.current
    if (!ref) return

    if (!ref.isDragging) return
    ref.isDragging = false

    // Check for click on node
    raycasterRef.current.setFromCamera(mouseRef.current, ref.camera)
    const intersects = raycasterRef.current.intersectObjects(Array.from(ref.meshes.values()))
    if (intersects.length > 0) {
      const mesh = intersects[0].object as THREE.Mesh
      if (mesh.userData.artifact) {
        onSelectArtifact(mesh.userData.artifact)
      }
    }
  }

  const handleWheel = (e: React.WheelEvent) => {
    const ref = sceneRef.current
    if (!ref) return
    ref.camera.position.z = Math.max(100, Math.min(700, ref.camera.position.z + e.deltaY * 0.5))
  }

  const typeStats = artifacts.reduce((acc, a) => {
    acc[a.type] = (acc[a.type] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  return (
    <div className="relative w-full h-full">
      {/* Legend */}
      <div className="absolute top-4 left-4 z-10 space-y-1">
        {Object.entries(typeStats).map(([type, count]) => {
          const Icon = TYPE_ICONS[type] || Box
          return (
            <div key={type} className="flex items-center gap-2 text-xs text-white/60">
              <div className="w-2.5 h-2.5 rounded-full" style={{ background: getArtifactColor(type as Artifact['type']) }} />
              <Icon size={11} />
              <span className="capitalize">{type}</span>
              <span className="text-white/30 font-mono">{count}</span>
            </div>
          )
        })}
      </div>

      {/* Controls hint */}
      <div className="absolute bottom-4 left-4 z-10 text-xs text-white/20 font-mono space-y-0.5">
        <div>Drag to rotate • Scroll to zoom • Click to inspect</div>
      </div>

      {/* Stats */}
      <div className="absolute top-4 right-4 z-10 text-right space-y-1">
        <div className="text-xs text-white/40 font-mono">
          <span className="text-cosmic-emerald">{artifacts.filter(a => a.status === 'complete').length}</span>/{artifacts.length} complete
        </div>
        <div className="text-xs text-white/40 font-mono">
          <span className="text-solar-flare">{artifacts.filter(a => a.status === 'generating').length}</span> generating
        </div>
      </div>

      {/* Three.js mount */}
      <div
        ref={mountRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
        onMouseMove={handleMouseMove}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onMouseLeave={() => {
          const ref = sceneRef.current
          if (ref) ref.isDragging = false
          setHoveredArtifact(null)
        }}
        onWheel={handleWheel}
      />

      {/* Hover tooltip */}
      <AnimatePresence>
        {hoveredArtifact && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.1 }}
            className="absolute pointer-events-none z-20 glass rounded-xl p-3 max-w-[200px]"
            style={{ left: tooltipPos.x + 16, top: tooltipPos.y - 60 }}
          >
            <div className="flex items-center gap-2 mb-1">
              <div className="w-2 h-2 rounded-full" style={{ background: getArtifactColor(hoveredArtifact.type), boxShadow: `0 0 6px ${getArtifactColor(hoveredArtifact.type)}` }} />
              <span className="text-xs font-semibold text-white">{hoveredArtifact.name}</span>
            </div>
            <p className="text-xs text-white/50">{hoveredArtifact.description}</p>
            <div className="mt-1.5 flex items-center gap-2">
              <span className="text-xs font-mono px-1.5 py-0.5 rounded text-white/40 border border-white/10 capitalize">{hoveredArtifact.type}</span>
              <span className="text-xs font-mono" style={{ color: getStatusColor(hoveredArtifact.status) }}>{hoveredArtifact.status}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
