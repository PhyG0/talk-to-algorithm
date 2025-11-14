import { Network } from "../network.js";

let binarySearch = new Network();

binarySearch.heap = {
    array: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20],
    target: 8, 
    targetIndex: 7
};

// Step 1 — Initialize bounds
binarySearch.addNode({
    id: "init_low_high",
    action: (heap, current) => {
        heap.low = 0;
        heap.high = heap.array.length - 1;
        current.next = "check_condition";
    },
    description: () => `
<div style="font-size:14px; line-height:1.5;">
<b>Step 1: Initialize Search Bounds</b><br><br>

Setting the initial boundaries of the binary search:<br>
• <span style="color:#0077cc;">low = 0</span> (start index)<br>
• <span style="color:#0077cc;">high = ${binarySearch.heap.array.length - 1}</span> (last index)<br><br>

This interval covers the entire array at the beginning.
</div>
`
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
    description: () => `
<div style="font-size:14px; line-height:1.5;">
<b>Step 2: Validate Search Interval</b><br><br>

Check if the current interval is valid:<br>
• Condition: <span style="color:#aa0000;">low ≤ high</span><br>
• Current: <span style="color:#0077cc;">${binarySearch.heap.low}</span> ≤ <span style="color:#0077cc;">${binarySearch.heap.high}</span><br><br>

If true, continue the search.  
If false, the target does not exist in the array.
</div>
`
});

// Step 3 — Calculate midpoint
binarySearch.addNode({
    id: "calculate_mid",
    action: (heap, current) => {
        heap.mid = Math.floor((heap.low + heap.high) / 2);
        current.next = "compare_mid_value";
    },
    description: () => `
<div style="font-size:14px; line-height:1.5;">
<b>Step 3: Compute Midpoint</b><br><br>

Midpoint formula:<br>
<span style="color:#aa0000;">mid = floor((low + high) / 2)</span><br><br>

Substitute values:<br>
(${binarySearch.heap.low} + ${binarySearch.heap.high}) / 2  
= <span style="color:#0077cc;">${binarySearch.heap.mid}</span><br><br>

This midpoint divides the interval into left and right halves.
</div>
`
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
    description: () => `
<div style="font-size:14px; line-height:1.5;">
<b>Step 4: Compare Midpoint Value with Target</b><br><br>

• Mid index: <span style="color:#0077cc;">${binarySearch.heap.mid}</span><br>
• array[mid] = <span style="color:#aa0000;">${binarySearch.heap.array[binarySearch.heap.mid]}</span><br>
• target = <span style="color:#007700;">${binarySearch.heap.target}</span><br><br>

Decision:<br>
1. If array[mid] = target → target found<br>
2. If array[mid] &lt; target → search right half<br>
3. If array[mid] &gt; target → search left half
</div>
`
});

// Step 5 — Adjust low (move right)
binarySearch.addNode({
    id: "move_low",
    action: (heap, current) => {
        heap.low = heap.mid + 1;
        current.next = "check_condition";
    },
    description: () => `
<div style="font-size:14px; line-height:1.5;">
<b>Step 5: Midpoint Value is Too Small</b><br><br>

• mid = <span style="color:#0077cc;">${binarySearch.heap.mid}</span><br>
• array[mid] = <span style="color:#aa0000;">${binarySearch.heap.array[binarySearch.heap.mid]}</span><br>
• target = <span style="color:#007700;">${binarySearch.heap.target}</span><br><br>

Since array[mid] is smaller than the target, the entire left half is discarded.<br>
Update:<br>
<span style="color:#0077cc;">low = mid + 1</span>
</div>
`
});

// Step 6 — Adjust high (move left)
binarySearch.addNode({
    id: "move_high",
    action: (heap, current) => {
        heap.high = heap.mid - 1;
        current.next = "check_condition";
    },
    description: () => `
<div style="font-size:14px; line-height:1.5;">
<b>Step 6: Midpoint Value is Too Large</b><br><br>

• mid = <span style="color:#0077cc;">${binarySearch.heap.mid}</span><br>
• array[mid] = <span style="color:#aa0000;">${binarySearch.heap.array[binarySearch.heap.mid]}</span><br>
• target = <span style="color:#007700;">${binarySearch.heap.target}</span><br><br>

Since array[mid] is larger than the target, the right half is discarded.<br>
Update:<br>
<span style="color:#aa0000;">high = mid - 1</span>
</div>
`
});

// Step 7 — Target found
binarySearch.addNode({
    id: "found",
    final: true,
    action: (heap, current) => {
        console.log(`Found target ${binarySearch.heap.target} at index ${binarySearch.heap.mid}`);
    },
    description: () => `
<div style="font-size:14px; line-height:1.5;">
<b>Step 7: Target Found</b><br><br>

The value at the midpoint matches the target.<br><br>

• target = <span style="color:#007700;">${binarySearch.heap.target}</span><br>
• index = <span style="color:#0077cc;">${binarySearch.heap.mid}</span><br><br>

Binary search terminates successfully.
</div>
`
});

// Step 8 — Target not found
binarySearch.addNode({
    id: "not_found",
    final: true,
    action: (heap, current) => {
        console.log("Target not found in array");
    },
    description: () => `
<div style="font-size:14px; line-height:1.5;">
<b>Step 8: Target Not Found</b><br><br>

The search interval is no longer valid:<br>
<span style="color:#aa0000;">low > high</span><br><br>

Therefore, the target does not exist in the array.
</div>
`
});

// Start execution
binarySearch.startAt("init_low_high");

export default binarySearch;
