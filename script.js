const bars = [45, 12, 78, 34, 90];
const sortedBars = [10, 20, 30, 40, 50];

const MIN_ARRAY_SIZE = 1;
const MAX_ARRAY_SIZE = 30;
const MIN_ELEMENT_VALUE = 1;
const MAX_ELEMENT_VALUE = 100;
const DEFAULT_OPERATION_MESSAGE = "Ready — select an algorithm to begin.";

const ALGORITHM_NAMES = {
    bubble: "Bubble Sort",
    selection: "Selection Sort",
    insertion: "Insertion Sort",
    merge: "Merge Sort",
    quick: "Quick Sort",
    linear: "Linear Search",
    binary: "Binary Search"
};

let currentArray = [...bars];
let arraySize = currentArray.length;
let interactionCount = 0;
let animationDelay = 500;
let currentMaxVal = 1;

let executionSteps = [];
let currentStepIndex = 0;
let historyOriginalArray = null;
let playbackSessionId = 0;

let isRunning = false;
let isPaused = false;
let isPlayingSteps = false;
let stopRequested = false;

const arrayContainer = document.querySelector(".array-container");
const selectedAlgorithmEl = document.getElementById("selected-algorithm");
const executionStatusEl = document.getElementById("execution-status");
const activeTrackerEl = document.getElementById("active-tracker");
const trackerLabelEl = document.getElementById("tracker-label");
const trackerValueEl = document.getElementById("tracker-value");
const feedbackMessageEl = document.getElementById("feedback-message");
const operationDescriptionEl = document.getElementById("operation-description");
const stepIndicatorEl = document.getElementById("step-indicator");
const arraySizeEl = document.getElementById("stat-array-size");
const comparisonsEl = document.getElementById("stat-comparisons");
const swapsLabelEl = document.getElementById("stat-swaps-label");
const swapsNeededEl = document.getElementById("stat-swaps-needed");
const equalLabelEl = document.getElementById("stat-equal-label");
const equalPairsEl = document.getElementById("stat-equal-pairs");
const sortedLabelEl = document.getElementById("stat-sorted-label");
const sortedEl = document.getElementById("stat-sorted");
const interactionCountEl = document.getElementById("interaction-count");

const customArrayInput = document.getElementById("custom-array-input");
const loadArrayBtn = document.getElementById("load-array-btn");
const arraySizeSlider = document.getElementById("array-size-slider");
const arraySizeValueEl = document.getElementById("array-size-value");
const algorithmSelect = document.getElementById("algorithm-select");
const targetControl = document.getElementById("target-control");
const targetInput = document.getElementById("target-input");
const sortBtn = document.getElementById("sort-btn");
const generateBtn = document.getElementById("generate-btn");
const analyzeBtn = document.getElementById("analyze-btn");
const sortedBtn = document.getElementById("sorted-btn");
const resetBtn = document.getElementById("reset-btn");
const prevStepBtn = document.getElementById("prev-step-btn");
const nextStepBtn = document.getElementById("next-step-btn");
const playBtn = document.getElementById("play-btn");
const pauseBtn = document.getElementById("pause-btn");
const stopBtn = document.getElementById("stop-btn");
const speedSlider = document.getElementById("speed-slider");
const speedValueEl = document.getElementById("speed-value");

function isSearchAlgorithm(algorithmKey) {
    return algorithmKey === "linear" || algorithmKey === "binary";
}

function isStepHistoryAlgorithm(algorithmKey) {
    return algorithmKey === "bubble";
}

function isArraySorted(arr) {
    for (let i = 0; i < arr.length - 1; i++) {
        if (arr[i] > arr[i + 1]) {
            return false;
        }
    }
    return true;
}

function delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitWhilePaused() {
    while (isPaused && !stopRequested) {
        await delay(50);
    }
}

async function waitStepDelay(exitOnPause = false) {
    let elapsed = 0;
    const checkInterval = 50;

    while (elapsed < animationDelay) {
        if (stopRequested || (exitOnPause && isPaused)) {
            return;
        }
        if (!exitOnPause) {
            await waitWhilePaused();
            if (stopRequested) {
                return;
            }
        }
        const waitTime = Math.min(checkInterval, animationDelay - elapsed);
        await delay(waitTime);
        elapsed += waitTime;
    }

    if (!exitOnPause) {
        await waitWhilePaused();
    }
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

function setOperationDescription(message) {
    if (!message) {
        operationDescriptionEl.textContent = DEFAULT_OPERATION_MESSAGE;
        operationDescriptionEl.classList.add("is-muted");
        return;
    }
    operationDescriptionEl.textContent = message;
    operationDescriptionEl.classList.remove("is-muted");
}

function updateStepIndicator() {
    const total = executionSteps.length > 0 ? executionSteps.length - 1 : 0;
    stepIndicatorEl.textContent = `Step ${currentStepIndex} / ${total}`;
}

function showFeedback(message) {
    feedbackMessageEl.textContent = message;
    feedbackMessageEl.hidden = false;
}

function clearFeedback() {
    feedbackMessageEl.textContent = "";
    feedbackMessageEl.hidden = true;
}

function clearExecutionHistory() {
    playbackSessionId++;
    executionSteps = [];
    currentStepIndex = 0;
    historyOriginalArray = null;
    isPlayingSteps = false;
    setOperationDescription("");
    updateStepIndicator();
}

function restoreFromExecutionHistory() {
    const restored = historyOriginalArray ? [...historyOriginalArray] : [...currentArray];
    clearExecutionHistory();
    isRunning = false;
    isPaused = false;
    stopRequested = false;
    currentArray = restored;
    renderBars(currentArray);
    clearStatsDisplay();
    setActiveTracker(null, null);
    setExecutionStatus("Idle", "status-idle");
    updateControlStates();
}

function updateSelectedAlgorithmDisplay() {
    const key = algorithmSelect.value;
    const searching = isSearchAlgorithm(key);
    selectedAlgorithmEl.textContent = ALGORITHM_NAMES[key] || "Bubble Sort";
    targetControl.hidden = !searching;
    sortBtn.textContent = searching ? "Start Search" : "Start Sorting";
}

function updateControlStates() {
    const stepMode = isStepHistoryAlgorithm(algorithmSelect.value);
    const hasHistory = executionSteps.length > 0;
    const atStart = !hasHistory || currentStepIndex <= 0;
    const atEnd = hasHistory && currentStepIndex >= executionSteps.length - 1;

    customArrayInput.disabled = isRunning;
    loadArrayBtn.disabled = isRunning;
    arraySizeSlider.disabled = isRunning;
    algorithmSelect.disabled = isRunning;
    targetInput.disabled = isRunning;
    sortBtn.disabled = isRunning;
    generateBtn.disabled = isRunning;
    analyzeBtn.disabled = isRunning;
    sortedBtn.disabled = isRunning;
    resetBtn.disabled = isRunning;

    if (stepMode) {
        prevStepBtn.disabled = isPlayingSteps || stopRequested || atStart;
        nextStepBtn.disabled =
            isPlayingSteps ||
            stopRequested ||
            (hasHistory ? atEnd : currentArray.length === 0);
        playBtn.disabled =
            isPlayingSteps ||
            stopRequested ||
            (hasHistory ? atEnd : currentArray.length === 0);
        pauseBtn.disabled = !isPlayingSteps || stopRequested;
        stopBtn.disabled = (!isPlayingSteps && !hasHistory) || stopRequested;
    } else {
        prevStepBtn.disabled = true;
        nextStepBtn.disabled = true;
        playBtn.disabled = !isRunning || !isPaused || stopRequested;
        pauseBtn.disabled = !isRunning || isPaused || stopRequested;
        stopBtn.disabled = !isRunning || stopRequested;
    }

    speedSlider.disabled = false;
}

function syncArraySizeControl(size) {
    const clamped = Math.min(Math.max(size, MIN_ARRAY_SIZE), MAX_ARRAY_SIZE);
    arraySize = clamped;
    arraySizeSlider.value = clamped;
    arraySizeValueEl.textContent = clamped;
}

function getContainerDensityClass(length) {
    if (length <= 8) {
        return "size-xs";
    }
    if (length <= 15) {
        return "size-sm";
    }
    if (length <= 22) {
        return "size-md";
    }
    return "size-lg";
}

function calculateBarHeight(value, maxVal) {
    const safeMax = maxVal > 0 ? maxVal : 1;
    const scaled = (value / safeMax) * 195;

    return `${Math.max(scaled, 1)}px`;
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

function parseCustomArray(input) {
    const trimmedInput = typeof input === "string" ? input.trim() : "";

    if (trimmedInput === "") {
        return {
            valid: false,
            error: "Please enter at least one whole number between 1 and 100."
        };
    }

    const parts = trimmedInput.split(",").map((value) => value.trim());

    if (parts.some((value) => value === "")) {
        return {
            valid: false,
            error: "Invalid input: remove empty entries between commas."
        };
    }

    if (parts.length < MIN_ARRAY_SIZE || parts.length > MAX_ARRAY_SIZE) {
        return {
            valid: false,
            error: `Array size must be between ${MIN_ARRAY_SIZE} and ${MAX_ARRAY_SIZE} elements.`
        };
    }

    if (parts.some((value) => !/^\d+$/.test(value))) {
        return {
            valid: false,
            error: "Only positive whole numbers between 1 and 100 are allowed."
        };
    }

    const numbers = parts.map((value) => Number(value));
    const valid = numbers.every(
        (value) =>
            Number.isInteger(value) &&
            value >= MIN_ELEMENT_VALUE &&
            value <= MAX_ELEMENT_VALUE
    );

    if (!valid) {
        return {
            valid: false,
            error: `Every value must be a whole number between ${MIN_ELEMENT_VALUE} and ${MAX_ELEMENT_VALUE}.`
        };
    }

    return { valid: true, data: numbers };
}

function renderBars(arr) {
    const safeArr = Array.isArray(arr) ? arr : [];
    currentMaxVal = safeArr.length > 0 ? Math.max(...safeArr, 1) : 1;
    arrayContainer.className = `array-container ${getContainerDensityClass(safeArr.length)}`;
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
    swapsLabelEl.textContent = "Out-of-Order Pairs";
    equalLabelEl.textContent = "Equal Pairs";
    sortedLabelEl.textContent = "Sorted";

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
    equalLabelEl.textContent = "Equal Pairs";
    sortedLabelEl.textContent = "Sorted";

    arraySizeEl.textContent = sortStats.arraySize;
    comparisonsEl.textContent = sortStats.comparisons;
    swapsNeededEl.textContent = sortStats.operations;
    equalPairsEl.textContent = "-";
    sortedEl.textContent = sortStats.isSorted ? "Yes" : "No";

    sortedEl.classList.toggle("status-sorted", sortStats.isSorted);
    sortedEl.classList.toggle("status-unsorted", !sortStats.isSorted);
}

function renderSearchStats(searchStats) {
    swapsLabelEl.textContent = "Target";
    equalLabelEl.textContent = "Found Index";
    sortedLabelEl.textContent = "Found";

    arraySizeEl.textContent = searchStats.arraySize;
    comparisonsEl.textContent = searchStats.comparisons;
    swapsNeededEl.textContent = searchStats.target;

    if (searchStats.completed) {
        equalPairsEl.textContent = searchStats.found ? searchStats.foundIndex : "-1";
        sortedEl.textContent = searchStats.found ? "Yes" : "No";
        sortedEl.classList.toggle("status-sorted", searchStats.found);
        sortedEl.classList.toggle("status-unsorted", !searchStats.found);
    } else {
        equalPairsEl.textContent = "-";
        sortedEl.textContent = "-";
        sortedEl.classList.remove("status-sorted", "status-unsorted");
    }
}

function clearStatsDisplay() {
    swapsLabelEl.textContent = "Out-of-Order Pairs";
    equalLabelEl.textContent = "Equal Pairs";
    sortedLabelEl.textContent = "Sorted";

    arraySizeEl.textContent = "-";
    comparisonsEl.textContent = "-";
    swapsNeededEl.textContent = "-";
    equalPairsEl.textContent = "-";
    sortedEl.textContent = "-";

    sortedEl.classList.remove("status-sorted", "status-unsorted");
}

function updateArrayDisplay(arr) {
    clearExecutionHistory();
    currentArray = [...arr];
    if (currentArray.length > 0) {
        syncArraySizeControl(currentArray.length);
    }
    renderBars(currentArray);
    const stats = analyzeArray(currentArray);
    renderStats(stats);
    setActiveTracker(null, null);
    setExecutionStatus("Idle", "status-idle");
    updateControlStates();
}

function generateBubbleSortSteps(arr) {
    const working = [...arr];
    const n = working.length;
    const steps = [];
    const sortedIndices = [];
    let comparisons = 0;
    let swaps = 0;

    steps.push({
        array: [...working],
        type: "init",
        indices: [],
        comparisons: 0,
        swaps: 0,
        sortedIndices: [],
        message: "Initial array ready for Bubble Sort."
    });

    for (let i = 0; i < n - 1; i++) {
        let swapped = false;

        for (let j = 0; j < n - 1 - i; j++) {
            const leftVal = working[j];
            const rightVal = working[j + 1];
            const needsSwap = leftVal > rightVal;

            comparisons++;

            steps.push({
                array: [...working],
                type: "compare",
                indices: [j, j + 1],
                comparisons: comparisons,
                swaps: swaps,
                sortedIndices: [...sortedIndices],
                message: needsSwap
                    ? `Comparing ${leftVal} and ${rightVal}. Since ${leftVal} > ${rightVal}, a swap is required.`
                    : `Comparing ${leftVal} and ${rightVal}. Since ${leftVal} <= ${rightVal}, no swap is required.`
            });

            if (needsSwap) {
                const temp = working[j];
                working[j] = working[j + 1];
                working[j + 1] = temp;
                swaps++;
                swapped = true;

                steps.push({
                    array: [...working],
                    type: "swap",
                    indices: [j, j + 1],
                    comparisons: comparisons,
                    swaps: swaps,
                    sortedIndices: [...sortedIndices],
                    message: `Swapped ${leftVal} and ${rightVal}.`
                });
            }
        }

        sortedIndices.push(n - 1 - i);

        if (!swapped) {
            break;
        }
    }

    const allSorted = [];
    for (let k = 0; k < n; k++) {
        allSorted.push(k);
    }

    steps.push({
        array: [...working],
        type: "complete",
        indices: [],
        comparisons: comparisons,
        swaps: swaps,
        sortedIndices: allSorted,
        message: "Bubble Sort completed. All elements are in sorted order."
    });

    return steps;
}

function renderStep(step) {
    if (!step) {
        return;
    }

    renderBars(step.array);
    const barElements = arrayContainer.querySelectorAll(".array-bar");

    for (let i = 0; i < step.sortedIndices.length; i++) {
        const idx = step.sortedIndices[i];
        if (barElements[idx]) {
            barElements[idx].classList.add("sorted");
        }
    }

    if (step.type === "compare") {
        for (let i = 0; i < step.indices.length; i++) {
            const idx = step.indices[i];
            if (barElements[idx]) {
                barElements[idx].classList.add("comparing");
            }
        }
    } else if (step.type === "swap") {
        for (let i = 0; i < step.indices.length; i++) {
            const idx = step.indices[i];
            if (barElements[idx]) {
                barElements[idx].classList.add("swapping");
            }
        }
    }

    renderSortStats({
        arraySize: step.array.length,
        comparisons: step.comparisons,
        operations: step.swaps,
        operationLabel: "Swaps",
        isSorted: step.type === "complete"
    });

    setOperationDescription(step.message);
    updateStepIndicator();
}

async function playSteps() {
    if (isPlayingSteps || executionSteps.length === 0) {
        return;
    }

    if (currentStepIndex >= executionSteps.length - 1) {
        return;
    }

    const sessionId = ++playbackSessionId;
    isRunning = true;
    isPlayingSteps = true;
    isPaused = false;
    stopRequested = false;

    setExecutionStatus("Sorting", "status-sorting");
    updateControlStates();

    try {
        while (currentStepIndex < executionSteps.length - 1) {
            await waitStepDelay(true);

            if (sessionId !== playbackSessionId || stopRequested || isPaused) {
                return;
            }

            currentStepIndex++;
            renderStep(executionSteps[currentStepIndex]);
        }

        if (sessionId === playbackSessionId && !stopRequested && !isPaused) {
            currentArray = [...executionSteps[currentStepIndex].array];
            isRunning = false;
            isPaused = false;
            setExecutionStatus("Completed", "status-completed");
        }
    } finally {
        if (sessionId === playbackSessionId) {
            const wasStopped = stopRequested;
            isPlayingSteps = false;

            if (wasStopped) {
                restoreFromExecutionHistory();
            } else {
                updateControlStates();
            }
        }
    }
}

function handleNextStep() {
    if (!isStepHistoryAlgorithm(algorithmSelect.value) || isPlayingSteps || stopRequested) {
        return;
    }

    clearFeedback();

    if (executionSteps.length === 0) {
        if (currentArray.length === 0) {
            return;
        }
        historyOriginalArray = [...currentArray];
        executionSteps = generateBubbleSortSteps(currentArray);
        currentStepIndex = executionSteps.length > 1 ? 1 : 0;
    } else {
        if (currentStepIndex >= executionSteps.length - 1) {
            return;
        }
        currentStepIndex++;
    }

    renderStep(executionSteps[currentStepIndex]);

    if (currentStepIndex >= executionSteps.length - 1) {
        currentArray = [...executionSteps[currentStepIndex].array];
        isRunning = false;
        isPaused = false;
        setExecutionStatus("Completed", "status-completed");
    } else {
        isRunning = true;
        isPaused = true;
        setExecutionStatus("Paused", "status-paused");
    }

    updateControlStates();
    incrementInteraction();
}

function handlePreviousStep() {
    if (!isStepHistoryAlgorithm(algorithmSelect.value) || isPlayingSteps || stopRequested) {
        return;
    }

    if (executionSteps.length === 0 || currentStepIndex <= 0) {
        return;
    }

    currentStepIndex--;
    renderStep(executionSteps[currentStepIndex]);

    isRunning = true;
    isPaused = true;
    setExecutionStatus("Paused", "status-paused");
    updateControlStates();
    incrementInteraction();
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

async function merge(arr, left, mid, right, barElements, sortStats) {
    await waitWhilePaused();
    if (stopRequested) {
        return;
    }

    setActiveTracker("Merge Range", `[${left}..${mid}] + [${mid + 1}..${right}]`);

    for (let idx = left; idx <= mid; idx++) {
        barElements[idx].classList.add("left-subarray");
    }
    for (let idx = mid + 1; idx <= right; idx++) {
        barElements[idx].classList.add("right-subarray");
    }

    await waitStepDelay();
    if (stopRequested) {
        return;
    }

    const leftArr = arr.slice(left, mid + 1);
    const rightArr = arr.slice(mid + 1, right + 1);

    let i = 0;
    let j = 0;
    let k = left;

    while (i < leftArr.length && j < rightArr.length) {
        await waitWhilePaused();
        if (stopRequested) {
            return;
        }

        const leftCompareBar = barElements[left + i];
        const rightCompareBar = barElements[mid + 1 + j];

        leftCompareBar.classList.add("comparing");
        rightCompareBar.classList.add("comparing");

        sortStats.comparisons++;
        renderSortStats(sortStats);

        await waitStepDelay();
        if (stopRequested) {
            return;
        }

        leftCompareBar.classList.remove("comparing");
        rightCompareBar.classList.remove("comparing");

        const targetBar = barElements[k];
        targetBar.classList.add("writing");

        if (leftArr[i] <= rightArr[j]) {
            arr[k] = leftArr[i];
            i++;
        } else {
            arr[k] = rightArr[j];
            j++;
        }

        updateBarVisual(targetBar, arr[k]);
        sortStats.operations++;
        renderSortStats(sortStats);

        await waitStepDelay();
        if (stopRequested) {
            return;
        }

        targetBar.classList.remove("writing");
        k++;
    }

    while (i < leftArr.length) {
        await waitWhilePaused();
        if (stopRequested) {
            return;
        }

        const targetBar = barElements[k];
        targetBar.classList.add("writing");

        arr[k] = leftArr[i];
        updateBarVisual(targetBar, arr[k]);
        sortStats.operations++;
        renderSortStats(sortStats);

        await waitStepDelay();
        if (stopRequested) {
            return;
        }

        targetBar.classList.remove("writing");
        i++;
        k++;
    }

    while (j < rightArr.length) {
        await waitWhilePaused();
        if (stopRequested) {
            return;
        }

        const targetBar = barElements[k];
        targetBar.classList.add("writing");

        arr[k] = rightArr[j];
        updateBarVisual(targetBar, arr[k]);
        sortStats.operations++;
        renderSortStats(sortStats);

        await waitStepDelay();
        if (stopRequested) {
            return;
        }

        targetBar.classList.remove("writing");
        j++;
        k++;
    }

    for (let idx = left; idx <= right; idx++) {
        barElements[idx].classList.remove("left-subarray", "right-subarray", "comparing", "writing");
    }
}

async function mergeSort(arr, left, right, barElements, sortStats) {
    if (stopRequested || left >= right) {
        return;
    }

    const mid = Math.floor((left + right) / 2);

    await mergeSort(arr, left, mid, barElements, sortStats);
    if (stopRequested) {
        return;
    }

    await mergeSort(arr, mid + 1, right, barElements, sortStats);
    if (stopRequested) {
        return;
    }

    await merge(arr, left, mid, right, barElements, sortStats);
}

async function partition(arr, low, high, barElements, sortStats) {
    await waitWhilePaused();
    if (stopRequested) {
        return -1;
    }

    const pivot = arr[high];
    let i = low - 1;

    barElements[high].classList.add("pivot");
    setActiveTracker("Pivot", `${pivot} (Index ${high})`);

    await waitStepDelay();
    if (stopRequested) {
        return -1;
    }

    for (let j = low; j < high; j++) {
        await waitWhilePaused();
        if (stopRequested) {
            return -1;
        }

        barElements[j].classList.add("comparing");

        sortStats.comparisons++;
        renderSortStats(sortStats);

        await waitStepDelay();
        if (stopRequested) {
            return -1;
        }

        if (arr[j] <= pivot) {
            i++;
            barElements[j].classList.remove("comparing");

            if (i !== j) {
                barElements[i].classList.add("swapping");
                barElements[j].classList.add("swapping");

                const temp = arr[i];
                arr[i] = arr[j];
                arr[j] = temp;

                updateBarVisual(barElements[i], arr[i]);
                updateBarVisual(barElements[j], arr[j]);

                sortStats.operations++;
                renderSortStats(sortStats);

                await waitStepDelay();
                if (stopRequested) {
                    return -1;
                }

                barElements[i].classList.remove("swapping");
                barElements[j].classList.remove("swapping");
            }

            barElements[i].classList.add("smaller-region");
        } else {
            barElements[j].classList.remove("comparing");
        }
    }

    await waitWhilePaused();
    if (stopRequested) {
        return -1;
    }

    const pivotIndex = i + 1;

    if (pivotIndex !== high) {
        barElements[pivotIndex].classList.add("swapping");
        barElements[high].classList.add("swapping");

        const temp = arr[pivotIndex];
        arr[pivotIndex] = arr[high];
        arr[high] = temp;

        updateBarVisual(barElements[pivotIndex], arr[pivotIndex]);
        updateBarVisual(barElements[high], arr[high]);

        sortStats.operations++;
        renderSortStats(sortStats);

        await waitStepDelay();
        if (stopRequested) {
            return -1;
        }

        barElements[pivotIndex].classList.remove("swapping");
        barElements[high].classList.remove("swapping");
    } else {
        await waitStepDelay();
        if (stopRequested) {
            return -1;
        }
    }

    for (let idx = low; idx <= high; idx++) {
        barElements[idx].classList.remove("smaller-region", "pivot", "comparing", "swapping");
    }

    barElements[pivotIndex].classList.add("sorted");
    setActiveTracker("Pivot", `${pivot} (Index ${pivotIndex})`);

    await waitStepDelay();
    if (stopRequested) {
        return -1;
    }

    return pivotIndex;
}

async function quickSort(arr, low, high, barElements, sortStats) {
    if (stopRequested || low > high) {
        return;
    }

    if (low === high) {
        barElements[low].classList.add("sorted");
        return;
    }

    const pivotIndex = await partition(arr, low, high, barElements, sortStats);
    if (stopRequested || pivotIndex === -1) {
        return;
    }

    await quickSort(arr, low, pivotIndex - 1, barElements, sortStats);
    if (stopRequested) {
        return;
    }

    await quickSort(arr, pivotIndex + 1, high, barElements, sortStats);
}

async function linearSearch(arr, target, barElements, searchStats) {
    for (let i = 0; i < arr.length; i++) {
        await waitWhilePaused();
        if (stopRequested) {
            return -1;
        }

        const currentBar = barElements[i];
        currentBar.classList.add("comparing");
        setActiveTracker("Checking Index", `${i} (${arr[i]})`);

        searchStats.comparisons++;
        renderSearchStats(searchStats);

        await waitStepDelay();
        if (stopRequested) {
            return -1;
        }

        if (arr[i] === target) {
            currentBar.classList.remove("comparing");
            currentBar.classList.add("found");
            return i;
        }

        currentBar.classList.remove("comparing");
        currentBar.classList.add("eliminated");
    }

    return -1;
}

async function binarySearch(arr, target, barElements, searchStats) {
    let left = 0;
    let right = arr.length - 1;

    while (left <= right) {
        await waitWhilePaused();
        if (stopRequested) {
            return -1;
        }

        const mid = Math.floor((left + right) / 2);
        const midBar = barElements[mid];

        midBar.classList.add("midpoint");
        setActiveTracker("Midpoint", `Index ${mid} (${arr[mid]})`);

        await waitStepDelay();
        if (stopRequested) {
            return -1;
        }

        midBar.classList.remove("midpoint");
        midBar.classList.add("comparing");

        searchStats.comparisons++;
        renderSearchStats(searchStats);

        await waitStepDelay();
        if (stopRequested) {
            return -1;
        }

        if (arr[mid] === target) {
            midBar.classList.remove("comparing");
            midBar.classList.add("found");
            return mid;
        }

        midBar.classList.remove("comparing");

        if (arr[mid] < target) {
            for (let k = left; k <= mid; k++) {
                barElements[k].classList.add("eliminated");
            }
            left = mid + 1;
        } else {
            for (let k = mid; k <= right; k++) {
                barElements[k].classList.add("eliminated");
            }
            right = mid - 1;
        }

        await waitStepDelay();
        if (stopRequested) {
            return -1;
        }
    }

    return -1;
}

async function runSorting(algorithmKey) {
    if (isRunning || !Array.isArray(currentArray)) {
        return;
    }

    const originalArray = [...currentArray];

    isRunning = true;
    isPaused = false;
    stopRequested = false;
    clearFeedback();
    setOperationDescription(`Running ${ALGORITHM_NAMES[algorithmKey]}...`);
    updateControlStates();
    setExecutionStatus("Sorting", "status-sorting");
    setActiveTracker(null, null);

    let operationLabel = "Swaps";
    if (algorithmKey === "insertion") {
        operationLabel = "Shifts";
    } else if (algorithmKey === "merge") {
        operationLabel = "Writes";
    }

    const sortStats = {
        arraySize: currentArray.length,
        comparisons: 0,
        operations: 0,
        operationLabel: operationLabel,
        isSorted: false
    };

    try {
        renderBars(currentArray);
        const barElements = arrayContainer.querySelectorAll(".array-bar");
        renderSortStats(sortStats);

        if (algorithmKey === "selection") {
            await selectionSort(currentArray, barElements, sortStats);
        } else if (algorithmKey === "insertion") {
            await insertionSort(currentArray, barElements, sortStats);
        } else if (algorithmKey === "merge") {
            await mergeSort(currentArray, 0, currentArray.length - 1, barElements, sortStats);
        } else if (algorithmKey === "quick") {
            await quickSort(currentArray, 0, currentArray.length - 1, barElements, sortStats);
        }

        if (stopRequested) {
            return;
        }

        for (let k = 0; k < barElements.length; k++) {
            barElements[k].classList.remove(
                "comparing",
                "swapping",
                "minimum",
                "left-subarray",
                "right-subarray",
                "writing",
                "pivot",
                "smaller-region"
            );
            barElements[k].classList.add("sorted");
        }

        sortStats.isSorted = true;
        renderSortStats(sortStats);
        setActiveTracker(null, null);
        setOperationDescription(`${ALGORITHM_NAMES[algorithmKey]} completed.`);
        setExecutionStatus("Completed", "status-completed");
    } finally {
        const wasStopped = stopRequested;

        isRunning = false;
        isPaused = false;
        stopRequested = false;

        if (wasStopped) {
            currentArray = [...originalArray];
            renderBars(currentArray);
            clearStatsDisplay();
            setOperationDescription("");
            setActiveTracker(null, null);
            setExecutionStatus("Idle", "status-idle");
        }

        updateControlStates();
    }
}

async function runSearching(algorithmKey, target) {
    if (isRunning || !Array.isArray(currentArray)) {
        return;
    }

    const originalArray = [...currentArray];

    isRunning = true;
    isPaused = false;
    stopRequested = false;
    clearFeedback();
    setOperationDescription(`Running ${ALGORITHM_NAMES[algorithmKey]} for target ${target}...`);
    updateControlStates();
    setExecutionStatus("Searching", "status-sorting");
    setActiveTracker(null, null);

    const searchStats = {
        arraySize: currentArray.length,
        comparisons: 0,
        target: target,
        foundIndex: -1,
        found: false,
        completed: false
    };

    try {
        renderBars(currentArray);
        const barElements = arrayContainer.querySelectorAll(".array-bar");
        renderSearchStats(searchStats);

        let foundIndex = -1;

        if (algorithmKey === "linear") {
            foundIndex = await linearSearch(originalArray, target, barElements, searchStats);
        } else if (algorithmKey === "binary") {
            foundIndex = await binarySearch(originalArray, target, barElements, searchStats);
        }

        if (stopRequested) {
            return;
        }

        searchStats.foundIndex = foundIndex;
        searchStats.found = foundIndex !== -1;
        searchStats.completed = true;
        renderSearchStats(searchStats);
        setActiveTracker(null, null);

        if (searchStats.found) {
            setOperationDescription(`Target ${target} found at index ${foundIndex}.`);
            setExecutionStatus("Target Found", "status-completed");
        } else {
            setOperationDescription(`Target ${target} was not found in the array.`);
            setExecutionStatus("Not Found", "status-not-found");
        }
    } finally {
        const wasStopped = stopRequested;

        isRunning = false;
        isPaused = false;
        stopRequested = false;
        currentArray = [...originalArray];

        if (wasStopped) {
            renderBars(currentArray);
            clearStatsDisplay();
            setOperationDescription("");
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

function handleCustomArray() {
    if (isRunning) {
        return;
    }

    clearFeedback();
    const parsed = parseCustomArray(customArrayInput.value);

    if (!parsed.valid) {
        showFeedback(parsed.error);
        return;
    }

    updateArrayDisplay(parsed.data);
    incrementInteraction();
}

function handleArraySizeChange() {
    if (isRunning) {
        return;
    }
    arraySize = Number(arraySizeSlider.value);
    arraySizeValueEl.textContent = arraySize;
}

async function handleSort() {
    if (isRunning || isPlayingSteps) {
        return;
    }

    clearFeedback();
    const algorithmKey = algorithmSelect.value;

    if (isStepHistoryAlgorithm(algorithmKey)) {
        if (currentArray.length === 0) {
            return;
        }
        clearExecutionHistory();
        historyOriginalArray = [...currentArray];
        executionSteps = generateBubbleSortSteps(currentArray);
        currentStepIndex = 0;
        renderStep(executionSteps[0]);
        incrementInteraction();
        await playSteps();
        return;
    }

    if (isSearchAlgorithm(algorithmKey)) {
        const rawTarget = targetInput.value.trim();

        if (rawTarget === "" || Number.isNaN(Number(rawTarget))) {
            showFeedback("Please enter a numerical target value before starting the search.");
            return;
        }

        if (algorithmKey === "binary" && !isArraySorted(currentArray)) {
            showFeedback("Binary Search requires a sorted array. Sort the array or click Load Sorted Example first.");
            return;
        }

        incrementInteraction();
        await runSearching(algorithmKey, Number(rawTarget));
        return;
    }

    incrementInteraction();
    await runSorting(algorithmKey);
}

function handleAlgorithmChange() {
    if (isRunning) {
        return;
    }

    clearFeedback();
    clearExecutionHistory();
    updateSelectedAlgorithmDisplay();
    clearStatsDisplay();
    renderBars(currentArray);
    setActiveTracker(null, null);
    setExecutionStatus("Idle", "status-idle");
    updateControlStates();
}

async function handlePlay() {
    if (stopRequested) {
        return;
    }

    const algorithmKey = algorithmSelect.value;

    if (isStepHistoryAlgorithm(algorithmKey)) {
        if (isPlayingSteps) {
            return;
        }

        clearFeedback();

        if (executionSteps.length === 0) {
            if (currentArray.length === 0) {
                return;
            }
            historyOriginalArray = [...currentArray];
            executionSteps = generateBubbleSortSteps(currentArray);
            currentStepIndex = 0;
            renderStep(executionSteps[0]);
        }

        if (currentStepIndex >= executionSteps.length - 1) {
            return;
        }

        incrementInteraction();
        await playSteps();
        return;
    }

    handleResume();
}

function handlePause() {
    if (isStepHistoryAlgorithm(algorithmSelect.value)) {
        if (!isPlayingSteps || stopRequested) {
            return;
        }
        playbackSessionId++;
        isPlayingSteps = false;
        isPaused = true;
        setExecutionStatus("Paused", "status-paused");
        updateControlStates();
        incrementInteraction();
        return;
    }

    if (!isRunning || isPaused || stopRequested) {
        return;
    }
    isPaused = true;
    setExecutionStatus("Paused", "status-paused");
    updateControlStates();
    incrementInteraction();
}

function handleResume() {
    if (!isRunning || !isPaused || stopRequested) {
        return;
    }
    isPaused = false;
    const activeLabel = isSearchAlgorithm(algorithmSelect.value) ? "Searching" : "Sorting";
    setExecutionStatus(activeLabel, "status-sorting");
    updateControlStates();
    incrementInteraction();
}

function handleStop() {
    if (stopRequested) {
        return;
    }

    if (isStepHistoryAlgorithm(algorithmSelect.value)) {
        if (!isPlayingSteps && executionSteps.length === 0) {
            return;
        }

        incrementInteraction();

        if (isPlayingSteps) {
            stopRequested = true;
            isPaused = false;
            setExecutionStatus("Stopping", "status-stopping");
            updateControlStates();
        } else {
            restoreFromExecutionHistory();
        }
        return;
    }

    if (!isRunning) {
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
    if (isRunning) {
        return;
    }
    clearFeedback();
    const generated = generateRandomArray(arraySize, MIN_ELEMENT_VALUE, MAX_ELEMENT_VALUE);
    updateArrayDisplay(generated);
    incrementInteraction();
}

function handleAnalyze() {
    if (isRunning) {
        return;
    }
    clearFeedback();
    const stats = analyzeArray(currentArray);
    renderStats(stats);
    incrementInteraction();
}

function handleSortedExample() {
    if (isRunning) {
        return;
    }
    clearFeedback();
    updateArrayDisplay(sortedBars);
    incrementInteraction();
}

function handleReset() {
    if (isRunning) {
        return;
    }
    clearFeedback();
    clearExecutionHistory();
    clearStatsDisplay();
    setActiveTracker(null, null);
    setExecutionStatus("Idle", "status-idle");
    updateControlStates();
    incrementInteraction();
}

loadArrayBtn.addEventListener("click", handleCustomArray);
customArrayInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        handleCustomArray();
    }
});
arraySizeSlider.addEventListener("input", handleArraySizeChange);
algorithmSelect.addEventListener("change", handleAlgorithmChange);
sortBtn.addEventListener("click", handleSort);
prevStepBtn.addEventListener("click", handlePreviousStep);
nextStepBtn.addEventListener("click", handleNextStep);
playBtn.addEventListener("click", handlePlay);
pauseBtn.addEventListener("click", handlePause);
stopBtn.addEventListener("click", handleStop);
speedSlider.addEventListener("input", handleSpeedChange);
generateBtn.addEventListener("click", handleGenerate);
analyzeBtn.addEventListener("click", handleAnalyze);
sortedBtn.addEventListener("click", handleSortedExample);
resetBtn.addEventListener("click", handleReset);

updateSelectedAlgorithmDisplay();
updateArrayDisplay(currentArray);
updateControlStates();