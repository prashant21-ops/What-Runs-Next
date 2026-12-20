const bars = [5, 3, 8, 1, 2];
const sortedBars = [10, 20, 30, 40, 50];

const ALGORITHM_NAMES = {
    bubble: "Bubble Sort",
    selection: "Selection Sort",
    insertion: "Insertion Sort"
};

let currentArray = [...bars];
let interactionCount = 0;
let animationDelay = 500;
let currentMaxVal = 1;

let isSorting = false;
let isPaused = false;
let stopRequested = false;

const arrayContainer = document.querySelector(".array-container");
const selectedAlgorithmEl = document.getElementById("selected-algorithm");
const executionStatusEl = document.getElementById("execution-status");
const activeTrackerEl = document.getElementById("active-tracker");
const trackerLabelEl = document.getElementById("tracker-label");
const trackerValueEl = document.getElementById("tracker-value");
const arraySizeEl = document.getElementById("stat-array-size");
const comparisonsEl = document.getElementById("stat-comparisons");
const swapsLabelEl = document.getElementById("stat-swaps-label");
const swapsNeededEl = document.getElementById("stat-swaps-needed");
const equalPairsEl = document.getElementById("stat-equal-pairs");
const sortedEl = document.getElementById("stat-sorted");
const interactionCountEl = document.getElementById("interaction-count");

const algorithmSelect = document.getElementById("algorithm-select");
const sortBtn = document.getElementById("sort-btn");
const generateBtn = document.getElementById("generate-btn");
const analyzeBtn = document.getElementById("analyze-btn");
const sortedBtn = document.getElementById("sorted-btn");
const resetBtn = document.getElementById("reset-btn");
const pauseBtn = document.getElementById("pause-btn");
const resumeBtn = document.getElementById("resume-btn");
const stopBtn = document.getElementById("stop-btn");
const speedSlider = document.getElementById("speed-slider");
const speedValueEl = document.getElementById("speed-value");

function delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitWhilePaused() {
    while (isPaused && !stopRequested) {
        await delay(50);
    }
}

async function waitStepDelay() {
    let elapsed = 0;
    const checkInterval = 50;

    while (elapsed < animationDelay) {
        if (stopRequested) {
            return;
        }
        await waitWhilePaused();
        if (stopRequested) {
            return;
        }
        const waitTime = Math.min(checkInterval, animationDelay - elapsed);
        await delay(waitTime);
        elapsed += waitTime;
    }

    await waitWhilePaused();
}

function setExecutionStatus(label, statusClass) {
    executionStatusEl.textContent = label;
    executionStatusEl.className = `status-badge ${statusClass}`;
}

function setActiveTracker(label, value) {
    if (!label) {
        activeTrackerEl.hidden = true;
        return;
    }
    trackerLabelEl.textContent = `${label}:`;
    trackerValueEl.textContent = value;
    activeTrackerEl.hidden = false;
}

function updateSelectedAlgorithmDisplay() {
    const key = algorithmSelect.value;
    selectedAlgorithmEl.textContent = ALGORITHM_NAMES[key] || "Bubble Sort";
}

function updateControlStates() {
    algorithmSelect.disabled = isSorting;
    sortBtn.disabled = isSorting;
    generateBtn.disabled = isSorting;
    analyzeBtn.disabled = isSorting;
    sortedBtn.disabled = isSorting;
    resetBtn.disabled = isSorting;

    pauseBtn.disabled = !isSorting || isPaused || stopRequested;
    resumeBtn.disabled = !isSorting || !isPaused || stopRequested;
    stopBtn.disabled = !isSorting || stopRequested;

    speedSlider.disabled = false;
}

function calculateBarHeight(value, maxVal) {
    const safeMax = maxVal > 0 ? maxVal : 1;
    const scaled = Math.round((value / safeMax) * 200);
    return `${Math.max(scaled, 22)}px`;
}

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
    currentMaxVal = safeArr.length > 0 ? Math.max(...safeArr, 1) : 1;
    arrayContainer.innerHTML = "";

    for (let i = 0; i < safeArr.length; i++) {
        const value = safeArr[i];
        const bar = document.createElement("div");
        bar.classList.add("array-bar");
        bar.style.height = calculateBarHeight(value, currentMaxVal);

        const label = document.createElement("span");
        label.classList.add("bar-value");
        label.textContent = value;

        bar.appendChild(label);
        arrayContainer.appendChild(bar);
    }
}

function updateBarVisual(barEl, value) {
    barEl.style.height = calculateBarHeight(value, currentMaxVal);
    const label = barEl.querySelector(".bar-value");
    if (label) {
        label.textContent = value;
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
    swapsLabelEl.textContent = "Out-of-Order Pairs";
    arraySizeEl.textContent = stats.arraySize;
    comparisonsEl.textContent = stats.comparisons;
    swapsNeededEl.textContent = stats.swapsNeeded;
    equalPairsEl.textContent = stats.equalPairs;
    sortedEl.textContent = stats.isSorted ? "Yes" : "No";

    sortedEl.classList.toggle("status-sorted", stats.isSorted);
    sortedEl.classList.toggle("status-unsorted", !stats.isSorted);
}

function renderSortStats(sortStats) {
    swapsLabelEl.textContent = sortStats.operationLabel;
    arraySizeEl.textContent = sortStats.arraySize;
    comparisonsEl.textContent = sortStats.comparisons;
    swapsNeededEl.textContent = sortStats.operations;
    equalPairsEl.textContent = "-";
    sortedEl.textContent = sortStats.isSorted ? "Yes" : "No";

    sortedEl.classList.toggle("status-sorted", sortStats.isSorted);
    sortedEl.classList.toggle("status-unsorted", !sortStats.isSorted);
}

function clearStatsDisplay() {
    swapsLabelEl.textContent = "Out-of-Order Pairs";
    arraySizeEl.textContent = "-";
    comparisonsEl.textContent = "-";
    swapsNeededEl.textContent = "-";
    equalPairsEl.textContent = "-";
    sortedEl.textContent = "-";

    sortedEl.classList.remove("status-sorted", "status-unsorted");
}

async function bubbleSort(arr, barElements, sortStats) {
    const n = arr.length;

    for (let i = 0; i < n - 1; i++) {
        let swapped = false;

        for (let j = 0; j < n - 1 - i; j++) {
            await waitWhilePaused();
            if (stopRequested) {
                return;
            }

            const leftBar = barElements[j];
            const rightBar = barElements[j + 1];

            leftBar.classList.add("comparing");
            rightBar.classList.add("comparing");

            sortStats.comparisons++;
            renderSortStats(sortStats);

            await waitStepDelay();
            if (stopRequested) {
                return;
            }

            if (arr[j] > arr[j + 1]) {
                swapped = true;

                leftBar.classList.remove("comparing");
                rightBar.classList.remove("comparing");
                leftBar.classList.add("swapping");
                rightBar.classList.add("swapping");

                const temp = arr[j];
                arr[j] = arr[j + 1];
                arr[j + 1] = temp;

                updateBarVisual(leftBar, arr[j]);
                updateBarVisual(rightBar, arr[j + 1]);

                sortStats.operations++;
                renderSortStats(sortStats);

                await waitStepDelay();
                if (stopRequested) {
                    return;
                }

                leftBar.classList.remove("swapping");
                rightBar.classList.remove("swapping");
            } else {
                leftBar.classList.remove("comparing");
                rightBar.classList.remove("comparing");
            }
        }

        barElements[n - 1 - i].classList.add("sorted");

        if (!swapped) {
            break;
        }
    }
}

async function selectionSort(arr, barElements, sortStats) {
    const n = arr.length;

    for (let i = 0; i < n - 1; i++) {
        await waitWhilePaused();
        if (stopRequested) {
            return;
        }

        let minIndex = i;
        barElements[minIndex].classList.add("minimum");
        setActiveTracker("Current Min", arr[minIndex]);

        await waitStepDelay();
        if (stopRequested) {
            return;
        }

        for (let j = i + 1; j < n; j++) {
            await waitWhilePaused();
            if (stopRequested) {
                return;
            }

            const candidateBar = barElements[j];
            candidateBar.classList.add("comparing");

            sortStats.comparisons++;
            renderSortStats(sortStats);

            await waitStepDelay();
            if (stopRequested) {
                return;
            }

            if (arr[j] < arr[minIndex]) {
                barElements[minIndex].classList.remove("minimum");
                minIndex = j;
                candidateBar.classList.remove("comparing");
                candidateBar.classList.add("minimum");
                setActiveTracker("Current Min", arr[minIndex]);

                await waitStepDelay();
                if (stopRequested) {
                    return;
                }
            } else {
                candidateBar.classList.remove("comparing");
            }
        }

        if (minIndex !== i) {
            const startBar = barElements[i];
            const minBar = barElements[minIndex];

            minBar.classList.remove("minimum");
            startBar.classList.add("swapping");
            minBar.classList.add("swapping");

            const temp = arr[i];
            arr[i] = arr[minIndex];
            arr[minIndex] = temp;

            updateBarVisual(startBar, arr[i]);
            updateBarVisual(minBar, arr[minIndex]);

            sortStats.operations++;
            renderSortStats(sortStats);

            await waitStepDelay();
            if (stopRequested) {
                return;
            }

            startBar.classList.remove("swapping");
            minBar.classList.remove("swapping");
        } else {
            barElements[minIndex].classList.remove("minimum");
        }

        barElements[i].classList.add("sorted");
    }
}

async function insertionSort(arr, barElements, sortStats) {
    const n = arr.length;

    if (n > 0) {
        barElements[0].classList.add("sorted");
    }

    for (let i = 1; i < n; i++) {
        await waitWhilePaused();
        if (stopRequested) {
            return;
        }

        const key = arr[i];
        let j = i - 1;

        setActiveTracker("Insertion Key", key);
        barElements[i].classList.add("minimum");

        await waitStepDelay();
        if (stopRequested) {
            return;
        }

        while (j >= 0) {
            await waitWhilePaused();
            if (stopRequested) {
                return;
            }

            barElements[j].classList.remove("sorted");
            barElements[j].classList.add("comparing");

            sortStats.comparisons++;
            renderSortStats(sortStats);

            await waitStepDelay();
            if (stopRequested) {
                return;
            }

            if (arr[j] > key) {
                barElements[j].classList.remove("comparing");
                barElements[j].classList.add("swapping");
                barElements[j + 1].classList.remove("sorted", "minimum");
                barElements[j + 1].classList.add("swapping");

                arr[j + 1] = arr[j];
                updateBarVisual(barElements[j + 1], arr[j + 1]);

                sortStats.operations++;
                renderSortStats(sortStats);

                await waitStepDelay();
                if (stopRequested) {
                    return;
                }

                barElements[j].classList.remove("swapping");
                barElements[j + 1].classList.remove("swapping");
                j--;
            } else {
                barElements[j].classList.remove("comparing");
                barElements[j].classList.add("sorted");
                break;
            }
        }

        arr[j + 1] = key;
        barElements[i].classList.remove("minimum");
        barElements[j + 1].classList.add("minimum");
        updateBarVisual(barElements[j + 1], key);

        await waitStepDelay();
        if (stopRequested) {
            return;
        }

        for (let k = 0; k <= i; k++) {
            barElements[k].classList.remove("comparing", "swapping", "minimum");
            barElements[k].classList.add("sorted");
        }
    }
}

async function runSorting(algorithmKey) {
    if (isSorting || !Array.isArray(currentArray)) {
        return;
    }

    const originalArray = [...currentArray];

    isSorting = true;
    isPaused = false;
    stopRequested = false;
    updateControlStates();
    setExecutionStatus("Sorting", "status-sorting");
    setActiveTracker(null, null);

    const sortStats = {
        arraySize: currentArray.length,
        comparisons: 0,
        operations: 0,
        operationLabel: algorithmKey === "insertion" ? "Shifts" : "Swaps",
        isSorted: false
    };

    try {
        renderBars(currentArray);
        const barElements = arrayContainer.querySelectorAll(".array-bar");
        renderSortStats(sortStats);

        if (algorithmKey === "bubble") {
            await bubbleSort(currentArray, barElements, sortStats);
        } else if (algorithmKey === "selection") {
            await selectionSort(currentArray, barElements, sortStats);
        } else if (algorithmKey === "insertion") {
            await insertionSort(currentArray, barElements, sortStats);
        }

        if (stopRequested) {
            return;
        }

        for (let k = 0; k < barElements.length; k++) {
            barElements[k].classList.remove("comparing", "swapping", "minimum");
            barElements[k].classList.add("sorted");
        }

        sortStats.isSorted = true;
        renderSortStats(sortStats);
        setActiveTracker(null, null);
        setExecutionStatus("Completed", "status-completed");
    } finally {
        const wasStopped = stopRequested;

        isSorting = false;
        isPaused = false;
        stopRequested = false;

        if (wasStopped) {
            currentArray = [...originalArray];
            renderBars(currentArray);
            clearStatsDisplay();
            setActiveTracker(null, null);
            setExecutionStatus("Idle", "status-idle");
        }

        updateControlStates();
    }
}

function incrementInteraction() {
    interactionCount++;
    interactionCountEl.textContent = interactionCount;
}

async function handleSort() {
    if (isSorting) {
        return;
    }
    incrementInteraction();
    await runSorting(algorithmSelect.value);
}

function handleAlgorithmChange() {
    if (isSorting) {
        return;
    }
    updateSelectedAlgorithmDisplay();
}

function handlePause() {
    if (!isSorting || isPaused || stopRequested) {
        return;
    }
    isPaused = true;
    setExecutionStatus("Paused", "status-paused");
    updateControlStates();
    incrementInteraction();
}

function handleResume() {
    if (!isSorting || !isPaused || stopRequested) {
        return;
    }
    isPaused = false;
    setExecutionStatus("Sorting", "status-sorting");
    updateControlStates();
    incrementInteraction();
}

function handleStop() {
    if (!isSorting || stopRequested) {
        return;
    }
    stopRequested = true;
    isPaused = false;
    setExecutionStatus("Stopping", "status-stopping");
    updateControlStates();
    incrementInteraction();
}

function handleSpeedChange() {
    animationDelay = Number(speedSlider.value);
    speedValueEl.textContent = animationDelay;
}

function handleGenerate() {
    if (isSorting) {
        return;
    }
    currentArray = generateRandomArray(5, 10, 100);
    renderBars(currentArray);
    const stats = analyzeArray(currentArray);
    renderStats(stats);
    setActiveTracker(null, null);
    setExecutionStatus("Idle", "status-idle");
    incrementInteraction();
}

function handleAnalyze() {
    if (isSorting) {
        return;
    }
    const stats = analyzeArray(currentArray);
    renderStats(stats);
    incrementInteraction();
}

function handleSortedExample() {
    if (isSorting) {
        return;
    }
    currentArray = [...sortedBars];
    renderBars(currentArray);
    const stats = analyzeArray(currentArray);
    renderStats(stats);
    setActiveTracker(null, null);
    setExecutionStatus("Idle", "status-idle");
    incrementInteraction();
}

function handleReset() {
    if (isSorting) {
        return;
    }
    clearStatsDisplay();
    setActiveTracker(null, null);
    setExecutionStatus("Idle", "status-idle");
    incrementInteraction();
}

algorithmSelect.addEventListener("change", handleAlgorithmChange);
sortBtn.addEventListener("click", handleSort);
pauseBtn.addEventListener("click", handlePause);
resumeBtn.addEventListener("click", handleResume);
stopBtn.addEventListener("click", handleStop);
speedSlider.addEventListener("input", handleSpeedChange);
generateBtn.addEventListener("click", handleGenerate);
analyzeBtn.addEventListener("click", handleAnalyze);
sortedBtn.addEventListener("click", handleSortedExample);
resetBtn.addEventListener("click", handleReset);

updateSelectedAlgorithmDisplay();
renderBars(currentArray);
updateControlStates();