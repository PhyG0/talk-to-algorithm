import Vector from "../../common/vector.js";
import { Entity } from "../entity.js";

export class Box extends Entity {
  constructor(value, position = new Vector(0, 0), config = {}) {
    super(position);
    this.value = value;
    
    this.width = config.width || 40;
    this.height = config.height || 40;

    this.backgroundColor = config.backgroundColor || "#5b21b6"; 
    this.borderColor = config.borderColor || "#7c3aed";
    this.borderSize = config.borderSize || 2;
    
    this.text = config.text || value.toString();
    this.textSize = config.textSize || 22;
    this.textColor = config.textColor || "#f3e8ff"; 
    
    this.shadowColor = config.shadowColor || "rgba(124, 58, 237, 0.4)";
    this.shadowBlur = config.shadowBlur || 10;
    
    this.highlight = null;
    this.labels = []; // Changed from single label to array
    this.pulseTime = 0;
    this.disabled = false;
    this.index = config.index !== undefined ? config.index : null;
    this.showIndex = config.showIndex !== false; // default true
  }

  draw(ctx) {
    const halfWidth = this.width / 2;
    const halfHeight = this.height / 2;
    const x = this.position.x - halfWidth;
    const y = this.position.y - halfHeight;

    // Background gradient (behind the box)
    if (this.highlight?.type === 'gradient') {
      const gradientSize = 20;
      const gx = x - gradientSize;
      const gy = y - gradientSize;
      const gw = this.width + gradientSize * 2;
      const gh = this.height + gradientSize * 2;
      
      const gradient = ctx.createRadialGradient(
        this.position.x, this.position.y, 0,
        this.position.x, this.position.y, this.width
      );
      gradient.addColorStop(0, this.highlight.color + '80');
      gradient.addColorStop(1, this.highlight.color + '00');
      
      ctx.fillStyle = gradient;
      ctx.fillRect(gx, gy, gw, gh);
    }

    // Calculate pulse values
    let pulseScale = 1;
    let pulseBorderWidth = this.borderSize;
    let pulseAlpha = 1;
    
    if (this.highlight?.type === 'pulse-color') {
      pulseAlpha = 0.5 + Math.sin(this.pulseTime * 4) * 0.5;
    } else if (this.highlight?.type === 'pulse-border') {
      pulseBorderWidth = this.borderSize + Math.sin(this.pulseTime * 4) * 3;
    }

    // Solid background
    let bgColor = this.highlight?.color || this.backgroundColor;
    let borderColor = this.highlight?.borderColor || this.borderColor;
    let textColor = this.textColor;
    
    // Apply disabled styling
    if (this.disabled) {
      bgColor = "#4b5563"; // gray-600
      borderColor = "#6b7280"; // gray-500
      textColor = "#9ca3af"; // gray-400
    }
    
    if (this.highlight?.type === 'pulse-color') {
      ctx.fillStyle = bgColor + Math.floor(pulseAlpha * 255).toString(16).padStart(2, '0');
    } else {
      ctx.fillStyle = bgColor;
    }

    ctx.shadowColor = this.shadowColor;
    ctx.shadowBlur = this.shadowBlur;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 3;

    ctx.fillRect(x, y, this.width, this.height);

    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;

    // Border
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = pulseBorderWidth;
    ctx.strokeRect(x, y, this.width, this.height);

    // Text
    ctx.fillStyle = textColor;
    ctx.font = `${this.textSize}px 'Poppins', sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(this.text, this.position.x, this.position.y);

    // Draw index below the box
    if (this.showIndex && this.index !== null) {
      ctx.fillStyle = this.disabled ? "#6b7280" : "#a78bfa";
      ctx.font = `12px 'Poppins', sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.fillText(this.index, this.position.x, y + this.height + 5);
    }

    // Draw all labels
    this.labels.forEach((label) => {
      this.drawLabel(ctx, label, x, y);
    });
  }

  drawLabel(ctx, label, boxX, boxY) {
    const position = label.position || 'top';
    const offset = label.offset || 25;
    const color = label.color || "#a78bfa";
    const size = label.size || 14;
    const showArrow = label.arrow !== false; // default true
    const arrowColor = label.arrowColor || color;
    
    let labelX = this.position.x;
    let labelY = this.position.y;
    let arrowStartX, arrowStartY, arrowEndX, arrowEndY;
    
    // Calculate label position and arrow endpoints
    switch (position) {
      case 'top':
        labelY = boxY - offset;
        ctx.textAlign = "center";
        ctx.textBaseline = "bottom";
        arrowStartX = labelX;
        arrowStartY = labelY + 2;
        arrowEndX = labelX;
        arrowEndY = boxY - 2;
        break;
      case 'bottom':
        labelY = boxY + this.height + offset;
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        arrowStartX = labelX;
        arrowStartY = labelY - 2;
        arrowEndX = labelX;
        arrowEndY = boxY + this.height + 2;
        break;
      case 'left':
        labelX = boxX - offset;
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        arrowStartX = labelX - 2;
        arrowStartY = labelY;
        arrowEndX = boxX - 2;
        arrowEndY = labelY;
        break;
      case 'right':
        labelX = boxX + this.width + offset;
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        arrowStartX = labelX + 2;
        arrowStartY = labelY;
        arrowEndX = boxX + this.width + 2;
        arrowEndY = labelY;
        break;
      case 'top-left':
        labelX = boxX - offset;
        labelY = boxY - offset;
        ctx.textAlign = "right";
        ctx.textBaseline = "bottom";
        arrowStartX = labelX;
        arrowStartY = labelY + 2;
        arrowEndX = boxX + 5;
        arrowEndY = boxY;
        break;
      case 'top-right':
        labelX = boxX + this.width + offset;
        labelY = boxY - offset;
        ctx.textAlign = "left";
        ctx.textBaseline = "bottom";
        arrowStartX = labelX;
        arrowStartY = labelY + 2;
        arrowEndX = boxX + this.width - 5;
        arrowEndY = boxY;
        break;
      case 'bottom-left':
        labelX = boxX - offset;
        labelY = boxY + this.height + offset;
        ctx.textAlign = "right";
        ctx.textBaseline = "top";
        arrowStartX = labelX;
        arrowStartY = labelY - 2;
        arrowEndX = boxX + 5;
        arrowEndY = boxY + this.height;
        break;
      case 'bottom-right':
        labelX = boxX + this.width + offset;
        labelY = boxY + this.height + offset;
        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        arrowStartX = labelX;
        arrowStartY = labelY - 2;
        arrowEndX = boxX + this.width - 5;
        arrowEndY = boxY + this.height;
        break;
    }
    
    // Draw arrow
    if (showArrow) {
      ctx.strokeStyle = arrowColor;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(arrowStartX, arrowStartY);
      ctx.lineTo(arrowEndX, arrowEndY);
      ctx.stroke();
      
      // Draw arrowhead
      const angle = Math.atan2(arrowEndY - arrowStartY, arrowEndX - arrowStartX);
      const headLength = 6;
      ctx.beginPath();
      ctx.moveTo(arrowEndX, arrowEndY);
      ctx.lineTo(
        arrowEndX - headLength * Math.cos(angle - Math.PI / 6),
        arrowEndY - headLength * Math.sin(angle - Math.PI / 6)
      );
      ctx.moveTo(arrowEndX, arrowEndY);
      ctx.lineTo(
        arrowEndX - headLength * Math.cos(angle + Math.PI / 6),
        arrowEndY - headLength * Math.sin(angle + Math.PI / 6)
      );
      ctx.stroke();
    }
    
    // Draw label text
    ctx.fillStyle = color;
    ctx.font = `${size}px 'Poppins', sans-serif`;
    ctx.fillText(label.text, labelX, labelY);
  }

  update(dt) {
    super.update(dt);
    if (this.highlight?.type.startsWith('pulse')) {
      this.pulseTime += dt;
    } else {
      this.pulseTime = 0;
    }
  }
}

export class ArrayVisualizer {
  constructor(array = [], position = new Vector(0, 0), config = {}) {
    this.array = array;
    this.position = position;
    this.config = config;
    this.boxes = [];
    this.gap = config.gap || 50;
    this.init();
  }

  isAnimating() {
    return this.boxes.some(box => box.animationQueue.length > 0);
  }

  init() {
    this.boxes = this.array.map((value, index) => {
      const boxPosition = new Vector(
        this.position.x + index * this.gap,
        this.position.y
      );
      const boxConfig = { ...this.config, index: index };
      return new Box(value, boxPosition, boxConfig);
    });
  }

  swap(i, j, speed = 1) {
    const boxA = this.boxes[i];
    const boxB = this.boxes[j];

    const posA = boxA.position.clone();
    const posB = boxB.position.clone();

    let p1 = boxA.moveTo(posB, speed);
    let p2 = boxB.moveTo(posA, speed);

    this.boxes[i] = boxB;
    this.boxes[j] = boxA;

    return new Promise((resolve) => {
      Promise.all([p1, p2]).then(() => {
        resolve();
      });
    })
  }

  move(position) {
    let promises = [];
    this.position = position;
    this.boxes.forEach((box, index) => {
      const boxPosition = new Vector(
        this.position.x + index * this.gap,
        this.position.y
      );
      promises.push(box.moveTo(boxPosition, 1));
    });
    return Promise.all(promises);
  }

  draw(ctx) {
    this.boxes.forEach((box) => {
      box.draw(ctx);
    }); 
  }

  update(dt) {
    this.boxes.forEach((box) => {
      box.update(dt);
    });
  }

  // Solid color highlight
  highlight(index, color = "#ef4444", borderColor = null) {
    if (index >= 0 && index < this.boxes.length) {
      this.boxes[index].highlight = {
        type: 'solid',
        color: color,
        borderColor: borderColor
      };
    }
  }

  highlightRange(start, end, color = "#ef4444", borderColor = null) {
    if(start > end || start < 0 || end >= this.boxes.length) return;
    for(let i = start; i <= end; i++) 
      this.boxes[i].highlight = {
        type: 'solid', 
        color: color,
        borderColor: borderColor
      }
  }

  // Gradient glow behind the box
  highlightGradient(index, color = "#ef4444") {
    if (index >= 0 && index < this.boxes.length) {
      this.boxes[index].highlight = {
        type: 'gradient',
        color: color
      };
    }
  }

  highlightGradientRange(start, end, color = "#ef4444") {
    if(start > end || start < 0 || end >= this.boxes.length) return;
    for(let i = start; i <= end; i++) 
      this.boxes[i].highlight = {
        type: 'gradient', 
        color: color,
      }
  }

  // Pulsing color effect
  highlightPulseColor(index, color = "#ef4444") {
    if (index >= 0 && index < this.boxes.length) {
      this.boxes[index].highlight = {
        type: 'pulse-color',
        color: color
      };
      this.boxes[index].pulseTime = 0;
    }
  }

highlightPulseColorRange(start, end, color = "#ef4444") {
    if(start > end || start < 0 || end >= this.boxes.length) return;
    for(let i = start; i <= end; i++) 
      this.boxes[i].highlight = {
        type: 'pulse-color', 
        color: color,
      }
  }  

  // Pulsing border effect
  highlightPulseBorder(index, color = "#ef4444", borderColor = "#f87171") {
    if (index >= 0 && index < this.boxes.length) {
      this.boxes[index].highlight = {
        type: 'pulse-border',
        color: color,
        borderColor: borderColor
      };
      this.boxes[index].pulseTime = 0;
    }
  }

highlightPulseBorderRange(start, end, color = "#ef4444", borderColor = null) {
    if(start > end || start < 0 || end >= this.boxes.length) return;
    for(let i = start; i <= end; i++) 
      this.boxes[i].highlight = {
        type: 'pulse-border', 
        color: color,
        borderColor: borderColor
      }
  }

  // Add a label with optional arrow
  addLabel(index, text, options = {}) {
    if (index >= 0 && index < this.boxes.length) {
      const label = {
        text: text,
        position: options.position || 'top', // 'top', 'bottom', 'left', 'right', 'top-left', 'top-right', 'bottom-left', 'bottom-right'
        color: options.color || "#a78bfa",
        size: options.size || 20,
        offset: options.offset || 45,
        arrow: options.arrow !== false, // default true
        arrowColor: options.arrowColor || options.color || "#a78bfa"
      };
      this.boxes[index].labels.push(label);
    }
  }

  setLabel(index, text, color = "#a78bfa", size = 14) {
    if (index >= 0 && index < this.boxes.length) {
      this.boxes[index].labels = [{
        text: text,
        position: 'top',
        color: color,
        size: size,
        offset: 25,
        arrow: false
      }];
    }
  }

  clearLabel(index) {
    if (index >= 0 && index < this.boxes.length) {
      this.boxes[index].labels = [];
    }
  }

  clearHighlight(index) {
    if (index >= 0 && index < this.boxes.length) {
      this.boxes[index].highlight = null;
      this.boxes[index].pulseTime = 0;
    }
  }

  clearAllHighlights() {
    this.boxes.forEach((box) => {
      box.highlight = null;
      box.pulseTime = 0;
    });
  }

  clearAllLabels() {
    this.boxes.forEach((box) => {
      box.labels = [];
    });
  }

  // Disable/enable boxes
  disable(index) {
    if (index >= 0 && index < this.boxes.length) {
      this.boxes[index].disabled = true;
    }
  }

  disableRange(start, end) {
    if(start > end || start < 0 || end >= this.boxes.length) return;
    for(let i = start; i <= end; i++) {
      this.boxes[i].disabled = true;
    }
  }

  enable(index) {
    if (index >= 0 && index < this.boxes.length) {
      this.boxes[index].disabled = false;
    }
  }

  enableRange(start, end) {
    if(start > end || start < 0 || end >= this.boxes.length) return;
    for(let i = start; i <= end; i++) {
      this.boxes[i].disabled = false;
    }
  }

  enableAll() {
    this.boxes.forEach((box) => {
      box.disabled = false;
    });
  }
}