const bars = [30, 70, 45, 90, 55];

function compareAdjacent(arr) {
    if (!Array.isArray(arr) || arr.length < 2) {
        return 0;
    }
    let comparisonCount = 0;

    for (let i = 0; i < arr.length - 1; i++) {
        const l = arr[i];
        const r = arr[i + 1];
        comparisonCount++;
        if (l > r) {
            console.log(`Index ${i} & ${i + 1}: ${l} vs ${r}  Swap needed (ascending)`);
        } else if (l < r) {
            console.log(`Index ${i} & ${i + 1}: ${l} vs ${r}  No swap needed`);
        } else {
            console.log(`Index ${i} & ${i + 1}: ${l} vs ${r} Equal (no swap)`);
        }
    }
    return comparisonCount;
}

console.log("Total comparisons:", compareAdjacent(bars));
console.log("Original array preserved:", bars);
console.log("Single element:", compareAdjacent([42]));
console.log("Empty array:", compareAdjacent([]));
