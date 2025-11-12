import Vector from "../common/vector.js"

class Camera {
  constructor(params) {
    this.pos = params.position || new Vector(0, 0)
    this.zoom = params.zoom || 1
    this.c = params.c
    this.offSet = params.offSet || {
      x: this.c.canvas.width / 2,
      y: this.c.canvas.height / 2,
    }
    this.worldWidth = params.worldWidth || 1000
    this.worldHeight = params.worldHeight || 1000
    this.target = params.target 
    this.lockCamera = params.lockCamera || false
    this.freeLook = params.freeLook || false
    
    // Grid settings
    this.showGrid = params.showGrid !== undefined ? params.showGrid : true
    this.gridSize = params.gridSize || 50
    this.gridColor = params.gridColor || 'rgba(100, 100, 100, 0.3)'
    this.gridLineWidth = params.gridLineWidth || 1
    this.controls = params.controls !== undefined ? params.controls : true
    
    // Axis settings
    this.showAxes = params.showAxes !== undefined ? params.showAxes : true
    this.axisColor = params.axisColor || 'rgba(128, 128, 128, 0.4)'
    this.axisWidth = params.axisWidth || 2

    // Mouse/Touch control state
    this.isDragging = false
    this.dragStart = { x: 0, y: 0 }
    this.lastPos = { x: this.pos.x, y: this.pos.y }
    this.touchDistance = 0
    this.lastZoom = this.zoom
    this.lastTouchZoom = this.zoom
    
    // Zoom limits
    this.minZoom = params.minZoom || 0.1
    this.maxZoom = params.maxZoom || 10

    if (this.controls) {
      this._setupControls()
      this._createControlUI()
    }

    let finalX = this.offSet.x / this.zoom
    let finalY = this.offSet.y / this.zoom

    this.pos = new Vector(finalX, finalY)

  }

  _createControlUI() {
    // Create control panel
    const panel = document.createElement('div')
    panel.style.cssText = `
      position: fixed;
      bottom: 20px;
      right: 20px;
      background: rgb(30, 30, 30);
      border: 1px solid rgba(255, 255, 255, 0.2);
      border-radius: 12px;
      z-index: 1000;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
    `

    // Create header with collapse button
    const header = document.createElement('div')
    header.style.cssText = `
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 8px 10px;
      cursor: pointer;
      user-select: none;
    `

    const headerTitle = document.createElement('span')
    headerTitle.textContent = 'Camera Controls'
    headerTitle.style.cssText = `
      color: rgba(255, 255, 255, 0.9);
      font-size: 12px;
      font-weight: 600;
    `

    const collapseBtn = document.createElement('span')
    collapseBtn.textContent = '−'
    collapseBtn.style.cssText = `
      color: rgba(255, 255, 255, 0.6);
      font-size: 16px;
      line-height: 1;
      transition: transform 0.2s;
    `

    header.appendChild(headerTitle)
    header.appendChild(collapseBtn)

    // Create content container
    const content = document.createElement('div')
    content.style.cssText = `
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding: 0 12px 12px 12px;
      max-height: 500px;
      overflow: hidden;
      transition: max-height 0.3s ease, opacity 0.3s ease;
    `

    let isCollapsed = false
    header.onclick = () => {
      isCollapsed = !isCollapsed
      if (isCollapsed) {
        content.style.maxHeight = '0'
        content.style.opacity = '0'
        content.style.padding = '0 12px'
        collapseBtn.textContent = '+'
      } else {
        content.style.maxHeight = '500px'
        content.style.opacity = '1'
        content.style.padding = '0 12px 12px 12px'
        collapseBtn.textContent = '−'
      }
    }

    // Create buttons
    const createButton = (text, active, onClick) => {
      const btn = document.createElement('button')
      btn.textContent = text
      btn.style.cssText = `
        background: ${active ? 'rgba(59, 130, 246, 0.8)' : 'rgba(255, 255, 255, 0.1)'};
        color: white;
        border: 1px solid rgba(255, 255, 255, 0.2);
        border-radius: 8px;
        padding: 8px 16px;
        cursor: pointer;
        font-size: 14px;
        font-weight: 500;
        transition: all 0.2s;
        white-space: nowrap;
      `
      btn.onmouseenter = () => {
        btn.style.background = active ? 'rgba(59, 130, 246, 1)' : 'rgba(255, 255, 255, 0.2)'
      }
      btn.onmouseleave = () => {
        btn.style.background = active ? 'rgba(59, 130, 246, 0.8)' : 'rgba(255, 255, 255, 0.1)'
      }
      btn.onclick = onClick
      return btn
    }

    // Free Look toggle
    this.freeLookBtn = createButton(
      this.freeLook ? 'Free Look' : 'Follow',
      this.freeLook,
      () => {
        this.freeLook = !this.freeLook
        this.freeLookBtn.textContent = this.freeLook ? 'Free Look' : 'Follow'
        this.freeLookBtn.style.background = this.freeLook ? 'rgba(59, 130, 246, 0.8)' : 'rgba(255, 255, 255, 0.1)'
      }
    )

    // Grid toggle
    this.gridBtn = createButton(
      this.showGrid ? 'Grid On' : 'Grid Off',
      this.showGrid,
      () => {
        this.showGrid = !this.showGrid
        this.gridBtn.textContent = this.showGrid ? 'Grid On' : 'Grid Off'
        this.gridBtn.style.background = this.showGrid ? 'rgba(59, 130, 246, 0.8)' : 'rgba(255, 255, 255, 0.1)'
      }
    )
    
    // Axes toggle
    this.axesBtn = createButton(
      this.showAxes ? 'Axes On' : 'Axes Off',
      this.showAxes,
      () => {
        this.showAxes = !this.showAxes
        this.axesBtn.textContent = this.showAxes ? 'Axes On' : 'Axes Off'
        this.axesBtn.style.background = this.showAxes ? 'rgba(59, 130, 246, 0.8)' : 'rgba(255, 255, 255, 0.1)'
      }
    )

    // Zoom controls container
    const zoomContainer = document.createElement('div')
    zoomContainer.style.cssText = `
      display: flex;
      gap: 8px;
      align-items: center;
    `

    const zoomOutBtn = createButton('−', false, () => {
      this.zoom = Math.max(this.minZoom, this.zoom / 1.2)
    })
    zoomOutBtn.style.padding = '8px 12px'

    const zoomInBtn = createButton('+', false, () => {
      this.zoom = Math.min(this.maxZoom, this.zoom * 1.2)
    })
    zoomInBtn.style.padding = '8px 12px'

    const zoomLabel = document.createElement('span')
    zoomLabel.style.cssText = `
      color: rgba(255, 255, 255, 0.7);
      font-size: 12px;
      min-width: 45px;
      text-align: center;
    `
    
    // Update zoom label periodically
    setInterval(() => {
      zoomLabel.textContent = `${Math.round(this.zoom * 100)}%`
    }, 100)

    zoomContainer.appendChild(zoomOutBtn)
    zoomContainer.appendChild(zoomLabel)
    zoomContainer.appendChild(zoomInBtn)

    content.appendChild(this.freeLookBtn)
    content.appendChild(this.gridBtn)
    content.appendChild(this.axesBtn)
    content.appendChild(zoomContainer)

    panel.appendChild(header)
    panel.appendChild(content)

    document.body.appendChild(panel)
    this.controlPanel = panel
  }

  _setupControls() {
    const canvas = this.c.canvas

    // Mouse wheel zoom
    canvas.addEventListener('wheel', (e) => {
      e.preventDefault()
      const delta = e.deltaY > 0 ? 0.9 : 1.1
      this.zoom = Math.max(this.minZoom, Math.min(this.maxZoom, this.zoom * delta))
    }, { passive: false })

    // Mouse drag to pan (only in free look mode)
    canvas.addEventListener('mousedown', (e) => {
      if (e.button === 0 && this.freeLook) { // Left click only works in free look
        this.isDragging = true
        this.dragStart = { x: e.clientX, y: e.clientY }
        this.lastPos = { x: this.pos.x, y: this.pos.y }
        canvas.style.cursor = 'grabbing'
      }
    })

    canvas.addEventListener('mousemove', (e) => {
      if (this.isDragging) {
        const dx = (e.clientX - this.dragStart.x) / this.zoom
        const dy = (e.clientY - this.dragStart.y) / this.zoom
        this.pos.x = this.lastPos.x + dx
        this.pos.y = this.lastPos.y + dy
      }
    })

    canvas.addEventListener('mouseup', () => {
      if (this.isDragging) {
        this.isDragging = false
        canvas.style.cursor = this.freeLook ? 'grab' : 'default'
      }
    })

    canvas.addEventListener('mouseleave', () => {
      if (this.isDragging) {
        this.isDragging = false
        canvas.style.cursor = this.freeLook ? 'grab' : 'default'
      }
    })

    // Update cursor based on free look mode
    const updateCursor = () => {
      canvas.style.cursor = this.freeLook ? 'grab' : 'default'
    }
    updateCursor()

    // Touch controls
    canvas.addEventListener('touchstart', (e) => {
      e.preventDefault()
      
      if (e.touches.length === 1) {
        // Single touch - pan (only in free look mode)
        if (this.freeLook) {
          this.isDragging = true
          this.dragStart = { x: e.touches[0].clientX, y: e.touches[0].clientY }
          this.lastPos = { x: this.pos.x, y: this.pos.y }
        }
      } else if (e.touches.length === 2) {
        // Two touches - pinch to zoom
        this.isDragging = false
        const touch1 = e.touches[0]
        const touch2 = e.touches[1]
        this.touchDistance = Math.hypot(
          touch2.clientX - touch1.clientX,
          touch2.clientY - touch1.clientY
        )
        this.lastTouchZoom = this.zoom
      }
    }, { passive: false })

    canvas.addEventListener('touchmove', (e) => {
      e.preventDefault()
      
      if (e.touches.length === 1 && this.isDragging) {
        // Pan
        const dx = (e.touches[0].clientX - this.dragStart.x) / this.zoom
        const dy = (e.touches[0].clientY - this.dragStart.y) / this.zoom
        this.pos.x = this.lastPos.x + dx
        this.pos.y = this.lastPos.y + dy
      } else if (e.touches.length === 2) {
        // Pinch zoom with proper sensitivity
        const touch1 = e.touches[0]
        const touch2 = e.touches[1]
        const currentDistance = Math.hypot(
          touch2.clientX - touch1.clientX,
          touch2.clientY - touch1.clientY
        )
        
        if (this.touchDistance > 0) {
          // Calculate zoom change incrementally
          const distanceDelta = currentDistance - this.touchDistance
          const zoomSensitivity = 0.005 // Lower = slower zoom
          const zoomChange = 1 + (distanceDelta * zoomSensitivity)
          
          this.zoom = Math.max(this.minZoom, Math.min(this.maxZoom, this.zoom * zoomChange))
          this.touchDistance = currentDistance // Update for next frame
        }
      }
    }, { passive: false })

    canvas.addEventListener('touchend', (e) => {
      e.preventDefault()
      if (e.touches.length === 0) {
        this.isDragging = false
        this.touchDistance = 0
      } else if (e.touches.length === 1) {
        // Reset for single touch after pinch
        this.touchDistance = 0
        if (this.freeLook) {
          this.isDragging = true
          this.dragStart = { x: e.touches[0].clientX, y: e.touches[0].clientY }
          this.lastPos = { x: this.pos.x, y: this.pos.y }
        }
      }
    }, { passive: false })

  }

  update() {
    if (this.lockCamera) {
      if (this.pos.y > 0) this.pos.y = 0
      if (this.pos.x > 0) this.pos.x = 0
      if (-this.pos.y + (this.offSet.y * 2) / this.zoom > this.worldHeight)
        this.pos.y = -(this.worldHeight - (this.offSet.y * 2) / this.zoom)
      if (-this.pos.x + (this.offSet.x * 2) / this.zoom > this.worldWidth)
        this.pos.x = -(this.worldWidth - (this.offSet.x * 2) / this.zoom)
    }
  }

  setTarget(target) {
    this.target = target
  }

  follow() {
    if (this.freeLook || !this.target) return
    let finalX = -this.target.center.x + this.offSet.x / this.zoom
    let finalY = -this.target.center.y + this.offSet.y / this.zoom
    let tar = new Vector(finalX, finalY)
    let v = tar.sub(this.pos)
    v.x *= 0.05
    v.y *= 0.05
    this.pos = this.pos.add(v)
  }

  drawGrid() {
    if (!this.showGrid) return

    const ctx = this.c
    const canvasWidth = ctx.canvas.width
    const canvasHeight = ctx.canvas.height

    // Calculate visible world bounds
    const startX = Math.floor(-this.pos.x / this.gridSize) * this.gridSize
    const startY = Math.floor(-this.pos.y / this.gridSize) * this.gridSize
    const endX = startX + (canvasWidth / this.zoom) + this.gridSize
    const endY = startY + (canvasHeight / this.zoom) + this.gridSize

    ctx.strokeStyle = this.gridColor
    ctx.lineWidth = this.gridLineWidth
    ctx.beginPath()

    // Vertical lines
    for (let x = startX; x <= endX; x += this.gridSize) {
      const screenX = (x + this.pos.x) * this.zoom
      ctx.moveTo(screenX, 0)
      ctx.lineTo(screenX, canvasHeight)
    }

    // Horizontal lines
    for (let y = startY; y <= endY; y += this.gridSize) {
      const screenY = (y + this.pos.y) * this.zoom
      ctx.moveTo(0, screenY)
      ctx.lineTo(canvasWidth, screenY)
    }

    ctx.stroke()
  }

  drawAxes() {
    if (!this.showAxes) return

    const ctx = this.c
    const canvasWidth = ctx.canvas.width
    const canvasHeight = ctx.canvas.height

    // Calculate axis positions in screen space
    const originX = this.pos.x * this.zoom
    const originY = this.pos.y * this.zoom

    // Scale line width inversely with zoom for consistent appearance
    const scaledWidth = this.axisWidth / Math.sqrt(this.zoom)

    ctx.save()

    // Draw X-axis (horizontal)
    ctx.strokeStyle = this.axisColor
    ctx.lineWidth = Math.max(1, scaledWidth)
    ctx.beginPath()
    ctx.moveTo(0, originY)
    ctx.lineTo(canvasWidth, originY)
    ctx.stroke()

    // Draw Y-axis (vertical)
    ctx.strokeStyle = this.axisColor
    ctx.lineWidth = Math.max(1, scaledWidth)
    ctx.beginPath()
    ctx.moveTo(originX, 0)
    ctx.lineTo(originX, canvasHeight)
    ctx.stroke()

    ctx.restore()
  }

  start(z = 1) {
    this.c.save()
    this.drawGrid()
    this.drawAxes()
    this.c.scale(this.zoom, this.zoom)
    this.c.translate(this.pos.x / z, this.pos.y / z)
  }

  end() {
    this.c.restore()
  }

  toWorldSpace(vector) {
    return vector.add(this.pos).scale(1 / this.zoom)
  }

  toCameraSpace(vector) {
    return vector.scale(this.zoom).sub(this.pos)
  }

  draw(cb, z) {
    this.start(z)
    cb()
    this.end()
  }

  static camDraw(cam, cb, z) {
    cam.start(z)
    cb()
    cam.end()
  }

  destroy() {
    if (this.controlPanel) {
      this.controlPanel.remove()
    }
  }
}

export default Camera