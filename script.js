// Main application coordinator. Algorithm logic, rendering, and the prediction lab live separately.
const {
    MIN_ARRAY_SIZE, MAX_ARRAY_SIZE, MIN_ELEMENT_VALUE, MAX_ELEMENT_VALUE,
    isArraySorted, generateRandomArray, parseCustomArray, analyzeArray, generateBubbleSortSteps
} = WRNCore;

const bars = [45, 12, 78, 34, 90];
const sortedBars = [10, 20, 30, 40, 50];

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

let executionSteps = [];
let currentStepIndex = 0;
let historyOriginalArray = null;
let playbackSessionId = 0;

let isRunning = false;
let isPaused = false;
let isPlayingSteps = false;
let stopRequested = false;

const { waitWhilePaused, waitStepDelay } = createPlaybackClock({
    isPaused: () => isPaused,
    stopRequested: () => stopRequested,
    delayMs: () => animationDelay
});

const arrayContainer = document.querySelector(".array-container");
const { renderBars, updateBarVisual } = createArrayView(arrayContainer);
const {
    selectionSort, insertionSort, mergeSort, quickSort, linearSearch, binarySearch
} = createAnimatedAlgorithms({
    isStopped: () => stopRequested,
    waitWhilePaused, waitStepDelay, renderSortStats, renderSearchStats,
    setActiveTracker, updateBarVisual
});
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

function renderStats(stats) {
    swapsLabelEl.textContent = "Adjacent Inversions";
    equalLabelEl.textContent = "Equal Pairs";
    sortedLabelEl.textContent = "Sorted";

    arraySizeEl.textContent = stats.arraySize;
    comparisonsEl.textContent = stats.comparisons;
    swapsNeededEl.textContent = stats.adjacentInversions;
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
    swapsLabelEl.textContent = "Adjacent Inversions";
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

        sortStats.isSorted = isArraySorted(currentArray);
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

createPredictionLab({
    getArray: () => [...(executionSteps[currentStepIndex]?.array ?? currentArray)],
    root: document.getElementById("prediction-lab")
});

updateSelectedAlgorithmDisplay();
updateArrayDisplay(currentArray);
updateControlStates();
