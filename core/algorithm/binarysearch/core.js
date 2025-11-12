import { Network } from "../network.js";

let binarySearch = new Network();

binarySearch.heap = {
    array: [1, 2, 3, 4, 5, 6, 7, 8, 9],
    target: 8
};

// Step 1 — Initialize bounds
binarySearch.addNode({
    id: "init_low_high",
    action: (heap, current) => {
        heap.low = 0;
        heap.high = heap.array.length - 1;
        current.next = "check_condition";
    },
    description: `Initialize low to 0 and high to ${binarySearch.heap.array.length - 1}`
});

// Step 2 — Check loop condition
binarySearch.addNode({
    id: "check_condition",
    action: (heap, current) => {
        if (heap.low <= heap.high) {
            current.next = "calculate_mid";
        } else {
            current.next = "not_found";
        }
    },
    description: `Check if search interval is valid (${binarySearch.heap.low} <= ${binarySearch.heap.high})`
});

// Step 3 — Calculate midpoint
binarySearch.addNode({
    id: "calculate_mid",
    action: (heap, current) => {
        heap.mid = Math.floor((heap.low + heap.high) / 2);
        current.next = "compare_mid_value";
    },
    description: `Compute the midpoint index (${binarySearch.heap.low} + ${binarySearch.heap.high}) / 2 = ${binarySearch.heap.mid}`
});

// Step 4 — Compare array[mid] with target
binarySearch.addNode({
    id: "compare_mid_value",
    action: (heap, current) => {
        const midValue = heap.array[heap.mid];
        if (midValue === heap.target) {
            current.next = "found";
        } else if (midValue < heap.target) {
            current.next = "move_low";
        } else {
            current.next = "move_high";
        }
    },
    description: `Compare array[mid] with target value (${binarySearch.heap.mid} = ${binarySearch.heap.array[binarySearch.heap.mid]})` 
});

// Step 5 — Adjust low if mid value is smaller
binarySearch.addNode({
    id: "move_low",
    action: (heap, current) => {
        heap.low = heap.mid + 1;
        current.next = "check_condition";
    },
    description: `Move low up since mid value < target (${binarySearch.heap.mid} < ${binarySearch.heap.target})`
});

// Step 6 — Adjust high if mid value is larger
binarySearch.addNode({
    id: "move_high",
    action: (heap, current) => {
        heap.high = heap.mid - 1;
        current.next = "check_condition";
    },
    description: `Move high down since mid value > target (${binarySearch.heap.mid} > ${binarySearch.heap.target})`
});

// Step 7 — Target found
binarySearch.addNode({
    id: "found",
    final: true,
    action: (heap, current) => {
        console.log(`Found target ${binarySearch.heap.target} at index ${binarySearch.heap.mid}`);
    },
    description: "Target value found at mid"
});

// Step 8 — Target not found
binarySearch.addNode({
    id: "not_found",
    final: true,
    action: (heap, current) => {
        console.log("Target not found in array");
    },
    description: "Search interval invalid — target not found"
});

// Start execution
binarySearch.startAt("init_low_high");

export default binarySearch;
