const bars = [30, 70, 45, 90, 55];
const sortedBars = [10, 20, 30, 40, 50];

// Select statistics DOM elements once for reuse
const arraySizeEl = document.getElementById("stat-array-size");
const comparisonsEl = document.getElementById("stat-comparisons");
const swapsNeededEl = document.getElementById("stat-swaps-needed");
const equalPairsEl = document.getElementById("stat-equal-pairs");
const sortedEl = document.getElementById("stat-sorted");

// Select control buttons
const analyzeBtn = document.getElementById("analyze-btn");
const sortedBtn = document.getElementById("sorted-btn");
const resetBtn = document.getElementById("reset-btn");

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

function renderStats(stats) {
    arraySizeEl.textContent = stats.arraySize;
    comparisonsEl.textContent = stats.comparisons;
    swapsNeededEl.textContent = stats.swapsNeeded;
    equalPairsEl.textContent = stats.equalPairs;
    sortedEl.textContent = stats.isSorted ? "Yes" : "No";

    sortedEl.classList.toggle("status-sorted", stats.isSorted);
    sortedEl.classList.toggle("status-unsorted", !stats.isSorted);
}

function handleAnalyze() {
    const stats = analyzeArray(bars);
    renderStats(stats);
}

function handleSortedExample() {
    const stats = analyzeArray(sortedBars);
    renderStats(stats);
}

function handleReset() {
    arraySizeEl.textContent = "-";
    comparisonsEl.textContent = "-";
    swapsNeededEl.textContent = "-";
    equalPairsEl.textContent = "-";
    sortedEl.textContent = "-";

    sortedEl.classList.remove("status-sorted", "status-unsorted");
}

// Register click event listeners
analyzeBtn.addEventListener("click", handleAnalyze);
sortedBtn.addEventListener("click", handleSortedExample);
resetBtn.addEventListener("click", handleReset);