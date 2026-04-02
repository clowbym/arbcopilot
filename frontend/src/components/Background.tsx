'use client'

import React, { useEffect, useRef } from 'react'

const Background: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animationId: number
    const particles: Particle[] = []
    const connections: Connection[] = []

    interface Particle {
      x: number
      y: number
      vx: number
      vy: number
      size: number
      opacity: number
      color: string
    }

    interface Connection {
      particle1: Particle
      particle2: Particle
      distance: number
      opacity: number
    }

    const resizeCanvas = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }

    const createParticle = (): Particle => {
      const colors = ['#3B82F6', '#8B5CF6', '#06B6D4', '#10B981']
      return {
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        size: Math.random() * 2 + 1,
        opacity: Math.random() * 0.5 + 0.1,
        color: colors[Math.floor(Math.random() * colors.length)]
      }
    }

    const createConnections = () => {
      connections.length = 0
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const particle1 = particles[i]
          const particle2 = particles[j]
          const distance = Math.sqrt(
            Math.pow(particle1.x - particle2.x, 2) + 
            Math.pow(particle1.y - particle2.y, 2)
          )

          if (distance < 150) {
            connections.push({
              particle1,
              particle2,
              distance,
              opacity: 1 - (distance / 150)
            })
          }
        }
      }
    }

    const updateParticles = () => {
      particles.forEach(particle => {
        particle.x += particle.vx
        particle.y += particle.vy

        // Wrap around edges
        if (particle.x < 0) particle.x = canvas.width
        if (particle.x > canvas.width) particle.x = 0
        if (particle.y < 0) particle.y = canvas.height
        if (particle.y > canvas.height) particle.y = 0

        // Add some randomness
        particle.vx += (Math.random() - 0.5) * 0.02
        particle.vy += (Math.random() - 0.5) * 0.02

        // Limit velocity
        const maxVelocity = 1
        if (Math.abs(particle.vx) > maxVelocity) {
          particle.vx = particle.vx > 0 ? maxVelocity : -maxVelocity
        }
        if (Math.abs(particle.vy) > maxVelocity) {
          particle.vy = particle.vy > 0 ? maxVelocity : -maxVelocity
        }
      })
    }

    const drawParticles = () => {
      particles.forEach(particle => {
        ctx.save()
        ctx.globalAlpha = particle.opacity * 0.6
        ctx.fillStyle = particle.color
        ctx.beginPath()
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2)
        ctx.fill()
        
        // Add glow effect
        ctx.shadowColor = particle.color
        ctx.shadowBlur = 10
        ctx.fill()
        ctx.restore()
      })
    }

    const drawConnections = () => {
      connections.forEach(connection => {
        ctx.save()
        ctx.globalAlpha = connection.opacity * 0.1
        ctx.strokeStyle = '#3B82F6'
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(connection.particle1.x, connection.particle1.y)
        ctx.lineTo(connection.particle2.x, connection.particle2.y)
        ctx.stroke()
        ctx.restore()
      })
    }

    const animate = () => {
      ctx.fillStyle = 'rgba(10, 22, 40, 0.1)'
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      updateParticles()
      createConnections()
      drawConnections()
      drawParticles()

      animationId = requestAnimationFrame(animate)
    }

    const init = () => {
      resizeCanvas()
      
      // Create particles
      const particleCount = Math.floor((canvas.width * canvas.height) / 15000)
      for (let i = 0; i < particleCount; i++) {
        particles.push(createParticle())
      }

      animate()
    }

    init()

    const handleResize = () => {
      resizeCanvas()
      // Recreate particles on resize
      particles.length = 0
      const particleCount = Math.floor((canvas.width * canvas.height) / 15000)
      for (let i = 0; i < particleCount; i++) {
        particles.push(createParticle())
      }
    }

    window.addEventListener('resize', handleResize)

    return () => {
      cancelAnimationFrame(animationId)
      window.removeEventListener('resize', handleResize)
    }
  }, [])

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden">
      <canvas
        ref={canvasRef}
        className="w-full h-full"
        style={{ background: 'radial-gradient(ellipse at center, #0F1419 0%, #0A1628 100%)' }}
      />
      
      {/* Additional gradient overlays */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5" />
      <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent" />
      
      {/* Floating orbs */}
      <div className="absolute top-20 left-20 w-64 h-64 bg-primary/20 rounded-full blur-3xl animate-pulse-slow" />
      <div className="absolute top-40 right-32 w-48 h-48 bg-secondary/15 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '1s' }} />
      <div className="absolute bottom-32 left-1/3 w-56 h-56 bg-primary/10 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '2s' }} />
      <div className="absolute bottom-20 right-20 w-40 h-40 bg-secondary/20 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '3s' }} />
    </div>
  )
}

export default Background