const bars = [30, 70, 45, 90, 55];

function analyzeArray(arr) {
    const SafeArr = Array.isArray(arr) ? arr : [];
    const stats = {
        arraySize: SafeArr.length,
        comparisons: 0,
        swapsNeeded: 0,
        equalPairs: 0,
        isSorted: true
    };

    if (SafeArr.length < 2) {
        return stats;
    }

    for (let i = 0; i < SafeArr.length - 1; i++) {
        const leftvalue = SafeArr[i];
        const rightvalue = SafeArr[i + 1];

        stats.comparisons++;

        if (leftvalue > rightvalue) {
            stats.swapsNeeded++;
            stats.isSorted = false;
        } else if (leftvalue === rightvalue) {
            stats.equalPairs++;
        }
    }

    return stats;
}

console.log("Analysis:", analyzeArray(bars));
console.log("Original array preserved:", bars);
console.log("Single element:", compareAdjacent([]));
console.log("Empty array:", compareAdjacent([]));