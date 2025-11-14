import { Node } from "./node.js";
import { Logger } from "./logger.js";

export class Network {

    constructor() {
        this.nodes = {};
        this.heap = {};
        this.currentNode = null // stores id of current node
        this.logger = new Logger()
        this.currentStep = 0
    }

    addNode(config) {
        this.nodes[config.id] = new Node(config);
    }

    getNode(id) {
        return this.nodes[id]
    }

    run() {
        let currentNode = this.getNode(this.currentNode)
        currentNode.action(this.heap, currentNode); // heap, currentNode to set next 
        currentNode.ran = true

        if(!currentNode.next && !currentNode.final) {
            throw new Error("Next node should be defined for node " + this.currentNode)
        }

        if(currentNode.final) {
            return
        }

    }

    forward() {

        this.run()

        this.currentStep++

        this.logger.addLog(this.currentStep, this.currentNode, this.heap)

        if(this.getNode(this.currentNode).final) return;

        this.currentNode = this.nodes[this.currentNode].next

    }

    backward() {
        if (this.currentStep <= 1) return;

        this.currentStep--;

        const prevLog = this.logger.getLog(this.currentStep);

        if (!prevLog) return;

        this.currentNode = prevLog.currentNode;

        Object.keys(this.heap).forEach(k => delete this.heap[k]);
        Object.assign(this.heap, prevLog.heap);
    }

    startAt(id) {
        this.currentNode = id
    }

    getCurrentStepDescription() {
        if(this.currentStep >= 1) {
            return this.getNode(this.logger.getLog(this.currentStep).currentNode).description()
        }
        return this.getNode(this.currentNode).description()
    }

    isComplete() {
        return this.getNode(this.currentNode).final
    }

}