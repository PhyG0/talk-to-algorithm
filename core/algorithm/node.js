export class Node {
    constructor(config) {
        this.config = config
        this.action = config.action || function() {}
        this.description = config.description || ""
        this.final = config.final || false
        this.id = config.id
        this.ran = false
        this.next = null
    }
}
