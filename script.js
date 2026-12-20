const bars = [30, 70, 45, 90, 55];

function analyzeArray(arr) {
    const safeArr = Array.isArray(arr) ? arr : [];
    const stats = {
        arraySize: safeArr.length,
        comparisons: 0,
        swapsNeeded: 0,
        equalPairs: 0,
        isSorted: true
    };

    if (safeArr.length < 2) {
        return stats;
    }

    for (let i = 0; i < safeArr.length - 1; i++) {
        const l = safeArr[i];
        const r = safeArr[i + 1];

        stats.comparisons++;

        if (l > r) {
            stats.swapsNeeded++;
            stats.isSorted = false;
        } else if (l === r) {
            stats.equalPairs++;
        }
    }

    return stats;
}
const statsResult = analyzeArray(bars);

const arraySizeEl = document.getElementById("stat-array-size");
const comparisonsEl = document.getElementById("stat-comparisons");
const swapsNeededEl = document.getElementById("stat-swaps-needed");
const equalPairsEl = document.getElementById("stat-equal-pairs");
const sortedEl = document.getElementById("stat-sorted");


arraySizeEl.textContent = statsResult.arraySize;
comparisonsEl.textContent = statsResult.comparisons;
swapsNeededEl.textContent = statsResult.swapsNeeded;
equalPairsEl.textContent = statsResult.equalPairs;
sortedEl.textContent = statsResult.isSorted ? "Yes" : "No";


sortedEl.classList.toggle("status-sorted", statsResult.isSorted);
sortedEl.classList.toggle("status-unsorted", !statsResult.isSorted);