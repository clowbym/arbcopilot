import { gsap } from 'gsap'

// Page transition animations
export const pageTransition = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
  transition: { duration: 0.3, ease: 'easeInOut' }
}

// Card animations
export const cardVariants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: { 
    opacity: 1, 
    scale: 1,
    transition: { duration: 0.3, ease: 'easeOut' }
  },
  hover: { 
    scale: 1.02,
    transition: { duration: 0.2 }
  }
}

// List animations
export const listVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.1
    }
  }
}

export const listItemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: { duration: 0.3 }
  }
}

// Button animations
export const buttonVariants = {
  tap: { scale: 0.95 },
  hover: { scale: 1.05 }
}

// Modal animations
export const modalVariants = {
  hidden: { 
    opacity: 0, 
    scale: 0.8,
    transition: { duration: 0.2 }
  },
  visible: { 
    opacity: 1, 
    scale: 1,
    transition: { 
      duration: 0.3, 
      ease: 'easeOut',
      type: 'spring',
      stiffness: 300,
      damping: 30
    }
  }
}

// GSAP Animations
export const gsapAnimations = {
  // Hero section entrance
  heroEntrance: (elements: string[]) => {
    const tl = gsap.timeline()
    
    tl.fromTo(elements[0], 
      { opacity: 0, y: 50 },
      { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' }
    )
    .fromTo(elements[1],
      { opacity: 0, y: 30 },
      { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' },
      '-=0.4'
    )
    .fromTo(elements[2],
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' },
      '-=0.2'
    )
    
    return tl
  },

  // Floating animation for cards
  floatingCards: (selector: string) => {
    gsap.set(selector, { transformOrigin: '50% 50%' })
    
    const tl = gsap.timeline({ repeat: -1, yoyo: true })
    tl.to(selector, {
      y: -10,
      rotation: 1,
      duration: 3,
      ease: 'power2.inOut',
      stagger: {
        each: 0.2,
        from: 'random'
      }
    })
    
    return tl
  },

  // Stats counter animation
  countUp: (element: string, endValue: number, duration: number = 2) => {
    const obj = { value: 0 }
    
    return gsap.to(obj, {
      value: endValue,
      duration,
      ease: 'power2.out',
      onUpdate: () => {
        const el = document.querySelector(element)
        if (el) {
          el.textContent = Math.round(obj.value).toLocaleString()
        }
      }
    })
  },

  // Reveal animation for sections
  revealSection: (element: string, delay: number = 0) => {
    return gsap.fromTo(element,
      { 
        opacity: 0, 
        y: 50,
        clipPath: 'inset(100% 0 0 0)'
      },
      { 
        opacity: 1, 
        y: 0,
        clipPath: 'inset(0% 0 0 0)',
        duration: 0.8,
        delay,
        ease: 'power3.out'
      }
    )
  },

  // Parallax scrolling effect
  parallaxScroll: (elements: { selector: string, speed: number }[]) => {
    elements.forEach(({ selector, speed }) => {
      gsap.to(selector, {
        yPercent: -50 * speed,
        ease: 'none',
        scrollTrigger: {
          trigger: selector,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true
        }
      })
    })
  },

  // Stagger animation for grids
  staggerGrid: (selector: string, delay: number = 0) => {
    return gsap.fromTo(selector,
      { opacity: 0, scale: 0.8, y: 50 },
      {
        opacity: 1,
        scale: 1,
        y: 0,
        duration: 0.6,
        delay,
        ease: 'back.out(1.7)',
        stagger: {
          each: 0.1,
          from: 'start'
        }
      }
    )
  },

  // Loading spinner
  loadingSpinner: (element: string) => {
    return gsap.to(element, {
      rotation: 360,
      duration: 1,
      ease: 'none',
      repeat: -1
    })
  },

  // Pulse animation
  pulse: (element: string, scale: number = 1.1) => {
    return gsap.to(element, {
      scale,
      duration: 0.8,
      ease: 'power2.inOut',
      repeat: -1,
      yoyo: true
    })
  },

  // Typewriter effect
  typewriter: (element: string, text: string, speed: number = 0.05) => {
    const chars = text.split('')
    const tl = gsap.timeline()
    
    gsap.set(element, { text: '' })
    
    chars.forEach((char, index) => {
      tl.to(element, {
        duration: speed,
        text: {
          value: chars.slice(0, index + 1).join(''),
          delimiter: ''
        },
        ease: 'none'
      })
    })
    
    return tl
  },

  // Magnetic effect for buttons
  magnetic: (element: string, strength: number = 0.3) => {
    const btn = document.querySelector(element) as HTMLElement
    if (!btn) return
    
    const handleMouseMove = (e: MouseEvent) => {
      const { left, top, width, height } = btn.getBoundingClientRect()
      const centerX = left + width / 2
      const centerY = top + height / 2
      const deltaX = (e.clientX - centerX) * strength
      const deltaY = (e.clientY - centerY) * strength
      
      gsap.to(btn, {
        x: deltaX,
        y: deltaY,
        duration: 0.3,
        ease: 'power2.out'
      })
    }
    
    const handleMouseLeave = () => {
      gsap.to(btn, {
        x: 0,
        y: 0,
        duration: 0.5,
        ease: 'elastic.out(1, 0.3)'
      })
    }
    
    btn.addEventListener('mousemove', handleMouseMove)
    btn.addEventListener('mouseleave', handleMouseLeave)
    
    return () => {
      btn.removeEventListener('mousemove', handleMouseMove)
      btn.removeEventListener('mouseleave', handleMouseLeave)
    }
  }
}

// Utility functions
export const animationUtils = {
  // Create entrance animation timeline
  createEntranceTimeline: (elements: string[], stagger: number = 0.1) => {
    const tl = gsap.timeline()
    
    elements.forEach((selector, index) => {
      tl.fromTo(selector,
        { opacity: 0, y: 30 },
        { 
          opacity: 1, 
          y: 0, 
          duration: 0.6, 
          ease: 'power2.out' 
        },
        index * stagger
      )
    })
    
    return tl
  },

  // Random float animation
  randomFloat: (selector: string, range: number = 10) => {
    const elements = gsap.utils.toArray(selector)
    
    elements.forEach((el: any) => {
      gsap.to(el, {
        y: `random(-${range}, ${range})`,
        x: `random(-${range/2}, ${range/2})`,
        rotation: `random(-5, 5)`,
        duration: `random(2, 4)`,
        ease: 'power1.inOut',
        repeat: -1,
        yoyo: true,
        delay: `random(0, 2)`
      })
    })
  },

  // Smooth scroll to element
  scrollTo: (target: string, offset: number = 0) => {
    return gsap.to(window, {
      duration: 1,
      scrollTo: {
        y: target,
        offsetY: offset
      },
      ease: 'power2.inOut'
    })
  }
}

export default gsapAnimations