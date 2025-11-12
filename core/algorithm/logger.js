export class Logger {
    constructor() {
        this.log = {};
    }

    addLog(stepNo, nodeId, heap) {
        const heapCopy = JSON.parse(JSON.stringify(heap));
        this.log[stepNo] = { heap: heapCopy, currentNode: nodeId };
    }

    getLog(stepNo) {
        return this.log[stepNo];
    }

}