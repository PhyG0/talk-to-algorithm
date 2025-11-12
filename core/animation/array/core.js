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
    this.label = null;
    this.pulseTime = 0;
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
    const bgColor = this.highlight?.color || this.backgroundColor;
    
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
    const borderColor = this.highlight?.borderColor || this.borderColor;
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = pulseBorderWidth;
    ctx.strokeRect(x, y, this.width, this.height);

    // Text
    ctx.fillStyle = this.textColor;
    ctx.font = `${this.textSize}px 'Poppins', sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(this.text, this.position.x, this.position.y);

    // Label
    if (this.label) {
      ctx.fillStyle = this.label.color || "#a78bfa";
      ctx.font = `${this.label.size || 14}px 'Poppins', sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillText(this.label.text, this.position.x, y - 8);
    }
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
    this.animating  = false;
  }

  init() {
    this.boxes = this.array.map((value, index) => {
      const boxPosition = new Vector(
        this.position.x + index * this.gap,
        this.position.y
      );
      return new Box(value, boxPosition, this.config);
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

  // Gradient glow behind the box
  highlightGradient(index, color = "#ef4444") {
    if (index >= 0 && index < this.boxes.length) {
      this.boxes[index].highlight = {
        type: 'gradient',
        color: color
      };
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

  // Add label above box
  setLabel(index, text, color = "#a78bfa", size = 14) {
    if (index >= 0 && index < this.boxes.length) {
      this.boxes[index].label = { text, color, size };
    }
  }

  clearLabel(index) {
    if (index >= 0 && index < this.boxes.length) {
      this.boxes[index].label = null;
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
      box.label = null;
    });
  }
}