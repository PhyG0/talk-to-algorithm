class Screen {
  constructor(width = 1920, height = 1080, options = {}) {
    this.width = width
    this.height = height
    this.aspectRatio = width / height
    this.options = {
      description:'',
      showDescription: true,
      ...options,
    }

    // Create main container
    this.container = document.createElement('div')
    this.container.className = 'screen-container'
    this._initializeContainer()

    // Create canvas wrapper for better organization
    this.canvasWrapper = document.createElement('div')
    this.canvasWrapper.className = 'canvas-wrapper'
    this._initializeCanvasWrapper()

    // Create canvas
    this.canvas = document.createElement('canvas')
    this.canvas.className = 'screen-canvas'
    this.canvas.width = width
    this.canvas.height = height
    this._initializeCanvas()

    this.canvasWrapper.appendChild(this.canvas)
    this.container.appendChild(this.canvasWrapper)

    // Create description section if enabled (overlay on top)
    if (this.options.showDescription) {
      this.descriptionSection = this._createDescriptionSection()
      this.container.appendChild(this.descriptionSection)
    }

    document.body.appendChild(this.container)

    this._setupResponsive()
    this._resize()
    this._applyBodyStyles()
  }

  _createDescriptionSection() {
    const section = document.createElement('div')
    section.className = 'description-section'

    // Create toggle button
    const toggleBtn = document.createElement('button')
    toggleBtn.className = 'description-toggle'
    toggleBtn.innerHTML = '◀'
    toggleBtn.title = 'Toggle description'
    
    // Create content wrapper
    const contentWrapper = document.createElement('div')
    contentWrapper.className = 'description-content'
    
    const paragraph = document.createElement('p')
    paragraph.textContent = this.options.description
    paragraph.className = 'screen-description'

    contentWrapper.appendChild(paragraph)
    section.appendChild(contentWrapper)
    section.appendChild(toggleBtn)

    // Style the description section as left-side panel
    Object.assign(section.style, {
      position: 'absolute',
      top: '20px',
      left: '20px',
      width: 'min(320px, 25vw)',
      maxHeight: 'calc(100vh - 80px)',
      zIndex: '10',
      pointerEvents: 'auto',
      background: 'linear-gradient(to right, rgba(0, 0, 0, 0.85), rgba(0, 0, 0, 0.4))',
      backdropFilter: 'blur(12px)',
      borderRadius: '12px',
      border: '1px solid rgba(255, 255, 255, 0.06)',
      boxSizing: 'border-box',
      boxShadow: '8px 0 32px rgba(0, 0, 0, 0.5)',
      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      overflow: 'hidden',
    })

    // Style content wrapper
    Object.assign(contentWrapper.style, {
      padding: '20px',
      maxHeight: 'calc(100vh - 120px)',
      overflow: 'auto',
      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    })

    Object.assign(paragraph.style, {
      margin: '0',
      fontSize: 'clamp(0.8rem, 1.5vw, 0.95rem)',
      lineHeight: '1.6',
      color: 'rgba(255, 255, 255, 0.75)',
      textAlign: 'left',
    })

    // Style toggle button
    Object.assign(toggleBtn.style, {
      position: 'absolute',
      top: '12px',
      right: '12px',
      width: '32px',
      height: '32px',
      padding: '0',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      borderRadius: '8px',
      background: 'rgba(0, 0, 0, 0.6)',
      color: 'rgba(255, 255, 255, 0.7)',
      fontSize: '14px',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      transition: 'all 0.2s ease',
      zIndex: '11',
    })

    // Add hover effect to button
    toggleBtn.addEventListener('mouseenter', () => {
      toggleBtn.style.background = 'rgba(255, 255, 255, 0.1)'
      toggleBtn.style.color = 'rgba(255, 255, 255, 0.9)'
    })
    
    toggleBtn.addEventListener('mouseleave', () => {
      toggleBtn.style.background = 'rgba(0, 0, 0, 0.6)'
      toggleBtn.style.color = 'rgba(255, 255, 255, 0.7)'
    })

    // Toggle functionality
    let isCollapsed = false
    toggleBtn.addEventListener('click', () => {
      isCollapsed = !isCollapsed
      
      if (isCollapsed) {
        contentWrapper.style.maxHeight = '0'
        contentWrapper.style.padding = '0 20px'
        contentWrapper.style.opacity = '0'
        section.style.width = '56px'
        section.style.height = '56px'
        section.style.background = 'rgba(0, 0, 0, 0.75)'
        toggleBtn.innerHTML = '▶'
        toggleBtn.style.position = 'relative'
        toggleBtn.style.top = '0'
        toggleBtn.style.right = '0'
        toggleBtn.style.margin = '12px'
      } else {
        contentWrapper.style.maxHeight = 'calc(100vh - 120px)'
        contentWrapper.style.padding = '20px'
        contentWrapper.style.opacity = '1'
        section.style.width = 'min(320px, 25vw)'
        section.style.height = 'auto'
        section.style.background = 'linear-gradient(to right, rgba(0, 0, 0, 0.85), rgba(0, 0, 0, 0.4))'
        toggleBtn.innerHTML = '◀'
        toggleBtn.style.position = 'absolute'
        toggleBtn.style.top = '12px'
        toggleBtn.style.right = '12px'
        toggleBtn.style.margin = '0'
      }
    })

    return section
  }

  _initializeContainer() {
    Object.assign(this.container.style, {
      position: 'fixed',
      top: '0',
      left: '0',
      width: '100vw',
      height: '100vh',
      border: 'none',
      borderRadius: '0',
      boxShadow: 'none',
      background: '#000000',
      overflow: 'hidden',
      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    })
  }

  _initializeCanvasWrapper() {
    Object.assign(this.canvasWrapper.style, {
      position: 'absolute',
      top: '0',
      left: '0',
      width: '100%',
      height: '100%',
    })
  }

  _initializeCanvas() {
    Object.assign(this.canvas.style, {
      position: 'absolute',
      top: '0',
      left: '0',
      width: '100%',
      height: '100%',
      display: 'block',
      backgroundColor: '#000000',
      objectFit: 'cover',
    })
  }

  _applyBodyStyles() {
    Object.assign(document.body.style, {
      margin: '0',
      padding: '0',
      overflow: 'hidden',
      background: '#000000',
      fontFamily:
        '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      minHeight: '100vh',
      touchAction: 'none', // Prevent touch scrolling/zooming
      userSelect: 'none', // Prevent text selection
      webkitUserSelect: 'none',
    })

    // Ensure html also has proper styles
    Object.assign(document.documentElement.style, {
      height: '100%',
      backgroundColor: '#000000',
      overflow: 'hidden',
    })

    // Add viewport meta tag if it doesn't exist
    if (!document.querySelector('meta[name="viewport"]')) {
      const viewport = document.createElement('meta')
      viewport.name = 'viewport'
      viewport.content =
        'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover'
      document.head.appendChild(viewport)
    }
  }

  _setupResponsive() {
    let resizeTimeout
    const handleResize = () => {
      clearTimeout(resizeTimeout)
      resizeTimeout = setTimeout(() => this._resize(), 16)
    }

    window.addEventListener('resize', handleResize)
    window.addEventListener('orientationchange', () => {
      setTimeout(() => this._resize(), 200)
    })

    // Handle mobile viewport changes
    window.addEventListener(
      'scroll',
      (e) => {
        e.preventDefault()
      },
      { passive: false }
    )
  }

  _resize() {
    // Full screen on all devices - no need for complex calculations
    this.container.style.width = '100vw'
    this.container.style.height = '100vh'
    
    // Smooth transition
    this.container.style.opacity = '0.95'
    requestAnimationFrame(() => {
      this.container.style.opacity = '1'
    })
  }

  getContext(type = '2d', options = {}) {
    const defaultOptions = {
      alpha: false,
      desynchronized: true,
      ...options,
    }
    return this.canvas.getContext(type, defaultOptions)
  }

  setDescription(description) {
    this.options.description = description
    if (this.options.showDescription) {
      const descElement = this.container.querySelector('.screen-description')
      if (descElement) {
        descElement.innerHTML = description
      }
    }
  }

  toggleDescription(show = !this.options.showDescription) {
    this.options.showDescription = show
    if (this.descriptionSection) {
      this.descriptionSection.style.display = show ? 'block' : 'none'
      this._resize()
    }
  }

  setFullscreen() {
    if (this.container.requestFullscreen) {
      this.container.requestFullscreen()
    }
  }

  getCanvasDimensions() {
    return {
      width: this.canvas.width,
      height: this.canvas.height,
      displayWidth: this.canvas.offsetWidth,
      displayHeight: this.canvas.offsetHeight,
    }
  }

  destroy() {
    if (this.container && this.container.parentNode) {
      this.container.parentNode.removeChild(this.container)
    }
    window.removeEventListener('resize', this._resize)
    window.removeEventListener('orientationchange', this._resize)
  }
}

export default Screen