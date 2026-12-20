const bars = [30, 70, 45, 90, 55];
const sortedBars = [10, 20, 30, 40, 50];


let currentArray = [...bars];
let interactionCount = 0;


const arrayContainer = document.querySelector(".array-container");
const arraySizeEl = document.getElementById("stat-array-size");
const comparisonsEl = document.getElementById("stat-comparisons");
const swapsNeededEl = document.getElementById("stat-swaps-needed");
const equalPairsEl = document.getElementById("stat-equal-pairs");
const sortedEl = document.getElementById("stat-sorted");
const interactionCountEl = document.getElementById("interaction-count");


const generateBtn = document.getElementById("generate-btn");
const analyzeBtn = document.getElementById("analyze-btn");
const sortedBtn = document.getElementById("sorted-btn");
const resetBtn = document.getElementById("reset-btn");

function generateRandomArray(size, min, max) {
    const result = [];

    if (size <= 0 || min > max) {
        return result;
    }

    for (let i = 0; i < size; i++) {
        const value = Math.floor(Math.random() * (max - min + 1)) + min;
        result.push(value);
    }

    return result;
}

function renderBars(arr) {
    const safeArr = Array.isArray(arr) ? arr : [];
    arrayContainer.innerHTML = "";

    for (let i = 0; i < safeArr.length; i++) {
        const value = safeArr[i];
        const bar = document.createElement("div");
        bar.classList.add("array-bar");
        bar.style.height = `${value * 2}px`;

        const label = document.createElement("span");
        label.classList.add("bar-value");
        label.textContent = value;

        bar.appendChild(label);
        arrayContainer.appendChild(bar);
    }
}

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
        const leftvalue = safeArr[i];
        const rightvalue = safeArr[i + 1];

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

function renderStats(stats) {
    arraySizeEl.textContent = stats.arraySize;
    comparisonsEl.textContent = stats.comparisons;
    swapsNeededEl.textContent = stats.swapsNeeded;
    equalPairsEl.textContent = stats.equalPairs;
    sortedEl.textContent = stats.isSorted ? "Yes" : "No";

    sortedEl.classList.toggle("status-sorted", stats.isSorted);
    sortedEl.classList.toggle("status-unsorted", !stats.isSorted);
}

function incrementInteraction() {
    interactionCount++;
    interactionCountEl.textContent = interactionCount;
}

function handleGenerate() {
    currentArray = generateRandomArray(5, 10, 100);
    console.log("Generated array:", currentArray);
    renderBars(currentArray);
    const stats = analyzeArray(currentArray);
    renderStats(stats);
    incrementInteraction();
}

function handleAnalyze() {
    const stats = analyzeArray(currentArray);
    renderStats(stats);
    incrementInteraction();
}

function handleSortedExample() {
    currentArray = [...sortedBars];
    renderBars(currentArray);
    const stats = analyzeArray(currentArray);
    renderStats(stats);
    incrementInteraction();
}

function handleReset() {
    arraySizeEl.textContent = "-";
    comparisonsEl.textContent = "-";
    swapsNeededEl.textContent = "-";
    equalPairsEl.textContent = "-";
    sortedEl.textContent = "-";

    sortedEl.classList.remove("status-sorted", "status-unsorted");
    incrementInteraction();
}

generateBtn.addEventListener("click", handleGenerate);
analyzeBtn.addEventListener("click", handleAnalyze);
sortedBtn.addEventListener("click", handleSortedExample);
resetBtn.addEventListener("click", handleReset);


renderBars(currentArray);