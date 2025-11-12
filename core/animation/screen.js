class Screen {
  constructor(width = 1920, height = 1080, options = {}) {
    this.width = width
    this.height = height
    this.aspectRatio = width / height
    this.options = {
      title: 'Interactive Canvas Display',
      description:
        'This canvas provides a modern, responsive drawing surface with hardware acceleration and optimal rendering performance. Perfect for graphics, games, data visualization, and interactive applications.',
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

    // Create collapsible header
    const header = document.createElement('div')
    header.className = 'description-header'
    
    const heading = document.createElement('h1')
    heading.textContent = this.options.title
    heading.className = 'screen-title'

    const collapseBtn = document.createElement('button')
    collapseBtn.textContent = '−'
    collapseBtn.className = 'collapse-btn'
    collapseBtn.setAttribute('aria-label', 'Toggle description')

    header.appendChild(heading)
    header.appendChild(collapseBtn)

    // Create collapsible content
    const content = document.createElement('div')
    content.className = 'description-content'

    const paragraph = document.createElement('p')
    paragraph.textContent = this.options.description
    paragraph.className = 'screen-description'

    content.appendChild(paragraph)

    section.appendChild(header)
    section.appendChild(content)

    // Track collapse state
    let isCollapsed = false

    // Style the description section as overlay - sleek and minimal
    Object.assign(section.style, {
      position: 'absolute',
      top: '12px',
      left: '50%',
      transform: 'translateX(-50%)',
      padding: '12px 16px',
      zIndex: '10',
      pointerEvents: 'auto',
      background: 'rgba(0, 0, 0, 0.75)',
      backdropFilter: 'blur(16px)',
      border: '1px solid rgba(255, 255, 255, 0.08)',
      borderRadius: '12px',
      maxWidth: 'min(90vw, 600px)',
      boxSizing: 'border-box',
      boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
    })

    Object.assign(header.style, {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: '10px',
      cursor: 'pointer',
      userSelect: 'none',
    })

    Object.assign(heading.style, {
      margin: '0',
      fontSize: 'clamp(0.875rem, 2.5vw, 1.125rem)',
      fontWeight: '500',
      color: '#ffffff',
      letterSpacing: '-0.01em',
      lineHeight: '1.3',
      textAlign: 'left',
      flex: '1',
    })

    Object.assign(collapseBtn.style, {
      background: 'rgba(255, 255, 255, 0.08)',
      border: '1px solid rgba(255, 255, 255, 0.12)',
      borderRadius: '6px',
      color: 'rgba(255, 255, 255, 0.7)',
      fontSize: '16px',
      width: '24px',
      height: '24px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      padding: '0',
      lineHeight: '1',
      flexShrink: '0',
      pointerEvents: 'auto',
    })

    Object.assign(content.style, {
      maxHeight: '120px',
      overflow: 'hidden',
      transition: 'max-height 0.3s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.3s ease, margin-top 0.3s ease',
      opacity: '1',
      marginTop: '8px',
    })

    Object.assign(paragraph.style, {
      margin: '0',
      fontSize: 'clamp(0.75rem, 2vw, 0.875rem)',
      lineHeight: '1.5',
      color: 'rgba(255, 255, 255, 0.7)',
      textAlign: 'left',
    })

    // Hover effect for button
    collapseBtn.addEventListener('mouseenter', () => {
      collapseBtn.style.background = 'rgba(255, 255, 255, 0.15)'
      collapseBtn.style.color = 'rgba(255, 255, 255, 0.9)'
      collapseBtn.style.borderColor = 'rgba(255, 255, 255, 0.2)'
    })

    collapseBtn.addEventListener('mouseleave', () => {
      collapseBtn.style.background = 'rgba(255, 255, 255, 0.08)'
      collapseBtn.style.color = 'rgba(255, 255, 255, 0.7)'
      collapseBtn.style.borderColor = 'rgba(255, 255, 255, 0.12)'
    })

    // Toggle collapse
    const toggleCollapse = () => {
      isCollapsed = !isCollapsed
      if (isCollapsed) {
        content.style.maxHeight = '0'
        content.style.opacity = '0'
        content.style.marginTop = '0'
        collapseBtn.textContent = '+'
      } else {
        content.style.maxHeight = '120px'
        content.style.opacity = '1'
        content.style.marginTop = '8px'
        collapseBtn.textContent = '−'
      }
    }

    header.addEventListener('click', toggleCollapse)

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

  setTitle(title) {
    document.title = title
    if (this.options.showDescription) {
      const titleElement = this.container.querySelector('.screen-title')
      if (titleElement) {
        titleElement.textContent = title
      }
    }
  }

  setDescription(description) {
    this.options.description = description
    if (this.options.showDescription) {
      const descElement = this.container.querySelector('.screen-description')
      if (descElement) {
        descElement.textContent = description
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