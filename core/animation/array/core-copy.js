import { getComplementaryColor, getTextColorForBackground } from "../../common/util.js";
import Vector from "../../common/vector.js";
import { IndexHighlight, IndexLabel } from "../highlight.js";

export default class ArrayVisualizer {
  constructor(array, options = {}) {
    this.array = array;
    this.options = options;
    this.boxWidth = options.boxWidth || 60;
    this.boxHeight = options.boxHeight || 60;
    this.gap = options.gap || 20; 
    this.borderSize = options.borderSize || 1;
    this.boxColor = options.boxColor || "#141414ff";
    this.borderColor = options.borderColor || "#ffffff";
    this.center = options.center || new Vector(0, 0);
    this.textSize = options.textSize || 20
    this.textColor = options.textColor || getTextColorForBackground(this.boxColor)

    this.indexHighlights = {}
    this.rangeHighlights = {} 
    this.indexLebels = {}

    this.totalWidth =
      this.array.length * this.boxWidth + (this.array.length - 1) * this.gap;
    this.totalHeight = this.boxHeight;
  }

  highlightIndex(config) {
    let index = config.index
    if(index === null || index === undefined) return;
    let color = config.color || this.boxColor
    let type = config.type || "default"
    console.log(color)
    let pulseColor = config.pulseColor || getComplementaryColor(color)
    let speed = config.speed || 6
    let sizeLimit = config.sizeLimit || 5;
    let heightLimit = config.heightLimit || 60;
    this.indexHighlights[index] = new IndexHighlight(index, color, type, pulseColor, speed, sizeLimit, this.getIndexPosition(index), heightLimit)
  }

  addLabel(config) {
    let index = config.index;
    if(index === null || index === undefined) return;
    let color = config.color || "#d3e344ff"
    let text = config.text || ""
    let size = config.size || 20
    let offset = config.offset || new Vector(0, 0)
    let top = config.top
    let boxHeight = this.boxHeight
    this.indexLebels[index] = new IndexLabel(index, text, color, size, offset, this.getIndexPosition(index), top, boxHeight)
  }

  getIndexPosition(index) {
    return new Vector(this.center.x - this.totalWidth / 2 + index * (this.boxWidth + this.gap), this.center.y - this.boxHeight / 2)
  }

  clearIndexHighlight(index) {
    delete this.indexHighlights[index]
  }

  clearLabel(index) {
    delete this.indexLebels[index]
  }

  highlightRange(config) {
    let start = config.start
    let end = config.end
    if(start === null || start === undefined || end === null || end === undefined) return;
    let color = config.color || this.boxColor
    let type = config.type || "default"
    let pulseColor = config.pulseColor || getComplementaryColor(color)
    let speed = config.speed || 6
    let sizeLimit = config.sizeLimit || 5;
    
    for(let i = start; i <= end; i++) {
      this.rangeHighlights[i] = new IndexHighlight(i, color, type, pulseColor, speed, sizeLimit)
    }
  } 

  clearRangeHighlight(start, end) {
    for(let i = start; i <= end; i++) {
      delete this.rangeHighlights[i]
    }
  }

  clearHighlights() {
    this.indexHighlights = {}
    this.rangeHighlights = {}
  }

  clearLabels() {
    this.indexLebels = {}
  }


  update(dt) {
    for(const index in this.rangeHighlights) {
      this.rangeHighlights[index].update(dt)
    }
    
    for(const index in this.indexHighlights) {
      this.indexHighlights[index].update(dt)
    }

    for(const index in this.indexBounces) {
      this.indexBounces[index].update(dt)
    }
  }

  draw(ctx) {
    const startX = this.center.x - this.totalWidth / 2;
    let y = this.center.y - this.boxHeight / 2;

    for (let i = 0; i < this.array.length; i++) {
      const x = startX + i * (this.boxWidth + this.gap);

      // Check range highlight first 
      let rangeHighlight = this.rangeHighlights[i]
      // Check index highlight second
      let indexHighlight = this.indexHighlights[i]
      
      // Priority: indexHighlight > rangeHighlight > default
      let activeHighlight = indexHighlight || rangeHighlight;
      
      let backgroundColor = this.boxColor;
      let borderColor = this.borderColor;
      let borderSize = this.borderSize;
      let textColor = this.textColor;

      if(activeHighlight) {
        backgroundColor = activeHighlight.color;
        borderColor = activeHighlight.border;
        borderSize = activeHighlight.borderSize;
        textColor = getTextColorForBackground(backgroundColor)
        if(activeHighlight.type === "bounce") {
            y = activeHighlight.currentY;
        }else{
           
        }
      }else{
        y = this.center.y - this.boxHeight / 2;
      }

      ctx.fillStyle = backgroundColor;
      ctx.fillRect(x, y, this.boxWidth, this.boxHeight);
        
      ctx.lineWidth = borderSize;

      ctx.strokeStyle = borderColor;
      ctx.strokeRect(x, y, this.boxWidth, this.boxHeight);

      ctx.fillStyle = textColor;
      ctx.font = `${this.textSize}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(this.array[i], x + this.boxWidth / 2, y + this.boxHeight / 2);

      // show indices at bottom
      ctx.fillStyle = "gray"
      ctx.font = `${this.textSize / 1.2}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(i, x + this.boxWidth / 2, y + this.boxHeight + 20);

      // draw index labels
      if(this.indexLebels[i]) {
        this.indexLebels[i].draw(ctx, new Vector(x, y))
      }
    }
  }
}