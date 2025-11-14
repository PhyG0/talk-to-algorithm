export class Node {
    constructor(config) {
        this.config = config;
        this.action = config.action || function() {};
        this.description = config.description || function() { return `No description for this step: ${config.id}`; };
        this.final = config.final || false;
        this.id = config.id;
        this.ran = false;
        this.next = null;
    }

}