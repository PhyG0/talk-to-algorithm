import Vector from "../common/vector.js";
import { Animation } from "./animation.js";

export class Entity {
    constructor(position = new Vector(0, 0)) {
        this.position = position;
        this.animationQueue = [];
        this.vertices = [];
        this.running = false;
    }

    moveTo(position, duration) {
        let distance = this.position.sub(position).length();
        if(distance < 0.01){
            return Promise.resolve();
        }
        return new Promise((resolve) => {
            const animation = new Animation({
                duration,
                type: "position_update",
                finalState: { position },
                body: this,
                onComplete: () => resolve(),
            });
            this.animationQueue.push(animation);
        });
    }

    bounce(amplitude, frequency, duration = Infinity) {
        return new Promise((resolve) => {
            const animation = new Animation({
                duration,
                type: "bounce",
                body: this,
                amplitude,
                frequency,
                onComplete: () => resolve(),
            });
            
            if (duration === Infinity) resolve();
            
            this.animationQueue.push(animation);
        });
    }

    kill() {
        const currentAnimation = this.animationQueue[0];
        if (currentAnimation) {
            currentAnimation.kill();
            currentAnimation.onComplete = () => resolve();
        } 
    }

    update(dt) {
        let currentAnimation = this.animationQueue[0];
        if (currentAnimation) {
            if (!currentAnimation.running && !currentAnimation.startState) {
                currentAnimation.start();
            }
            
            currentAnimation.update(dt);
            
            if (!currentAnimation.running) {
                this.animationQueue.shift();
            }

            if(currentAnimation.isRunning()){
                this.running = true;
            }
        }else{
            this.running = false;
        }
    }
}