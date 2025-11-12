import Vector from "../common/vector.js";

export class Animation {
    constructor(config = {}) {
        this.duration = config.duration || 1;
        this.easing = config.easing || ((t) => t);
        this.elapsed = 0;
        this.running = false;
        this.body = config.body;
        this.finalState = config.finalState || {};
        this.type = config.type || "position_update";
        this.onComplete = config.onComplete || function() {};
        
        this.amplitude = config.amplitude || 10;
        this.frequency = config.frequency || 1;
        
        this.startState = null;
    }

    static generateControlPoint(p1, p2, curvature = 0.2) {
        const midX = (p1.x + p2.x) / 2;
        const midY = (p1.y + p2.y) / 2;
        const dx = p2.x - p1.x;
        const dy = p2.y - p1.y;

        const perpX = -dy;
        const perpY = dx;

        const length = Math.sqrt(perpX ** 2 + perpY ** 2);
        const nx = (perpX / length) * curvature * Math.hypot(dx, dy);
        const ny = (perpY / length) * curvature * Math.hypot(dx, dy);

        return { x: midX + nx, y: midY + ny };
    }

    static quadraticBezier(p0, p2, t, curvature = 0.5) {
        const p1 = Animation.generateControlPoint(p0, p2, curvature);
        const x = (1 - t) ** 2 * p0.x + 2 * (1 - t) * t * p1.x + t ** 2 * p2.x;
        const y = (1 - t) ** 2 * p0.y + 2 * (1 - t) * t * p1.y + t ** 2 * p2.y;
        return { x, y };
    }


    start() {
        this.startState = {
            position: this.body.position.clone()
        };
        
        if (this.type === "bounce" && !this.finalState.position) {
            this.finalState.position = this.body.position.clone();
        }
        
        this.running = true;
    }

    kill() {
        if (!this.running) return;
        
        // Skip to the appropriate position based on animation type
        if (this.type === "position_update") {
            this.body.position = this.finalState.position.clone();
        } else if (this.type === "bounce") {
            this.body.position = this.startState.position.clone();
        }
        
        this.running = false;
        this.onComplete();
    }

    isRunning() {
        return this.running;
    }

    update(dt) {
        if (!this.running) return;

        this.elapsed += dt;
        
        const t = this.duration === Infinity 
            ? this.elapsed 
            : Math.min(this.elapsed / this.duration, 1);
        
        const easedT = this.easing(t);

        switch (this.type) {
            case "position_update":
                const startPos = this.startState.position;
                const endPos = this.finalState.position;
                const newPos = Animation.quadraticBezier(startPos, endPos, easedT);
                this.body.position = new Vector(newPos.x, newPos.y);
                break;
            case "bounce":
                const basePos = this.startState.position;
                const bounceOffset = this.amplitude * Math.sin(2 * Math.PI * this.frequency * easedT);
                this.body.position = new Vector(basePos.x, basePos.y - bounceOffset);
                break;
        }

        if (this.duration !== Infinity && this.elapsed >= this.duration) {
            this.body.position = this.finalState.position.clone();
            this.running = false;
            this.onComplete();
        }
    }
}