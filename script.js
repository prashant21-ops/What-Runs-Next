const bars = [30, 70, 45, 90, 55];
const sortedBars = [10, 20, 30, 40, 50];


let currentArray = [...bars];
let interactionCount = 0;
let animationDelay = 500;


let isSorting = false;
let isPaused = false;
let stopRequested = false;


const arrayContainer = document.querySelector(".array-container");
const executionStatusEl = document.getElementById("execution-status");
const arraySizeEl = document.getElementById("stat-array-size");
const comparisonsEl = document.getElementById("stat-comparisons");
const swapsLabelEl = document.getElementById("stat-swaps-label");
const swapsNeededEl = document.getElementById("stat-swaps-needed");
const equalPairsEl = document.getElementById("stat-equal-pairs");
const sortedEl = document.getElementById("stat-sorted");
const interactionCountEl = document.getElementById("interaction-count");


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

function updateControlStates() {
    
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

function updateBarVisual(barEl, value) {
    barEl.style.height = `${value * 2}px`;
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
    arraySizeEl.textContent = stats.arraySize;
    comparisonsEl.textContent = stats.comparisons;
    swapsNeededEl.textContent = stats.swapsNeeded;
    equalPairsEl.textContent = stats.equalPairs;
    sortedEl.textContent = stats.isSorted ? "Yes" : "No";

    sortedEl.classList.toggle("status-sorted", stats.isSorted);
    sortedEl.classList.toggle("status-unsorted", !stats.isSorted);
}


function renderSortStats(sortStats) {
    swapsLabelEl.textContent = "Swaps";
    arraySizeEl.textContent = sortStats.arraySize;
    comparisonsEl.textContent = sortStats.comparisons;
    swapsNeededEl.textContent = sortStats.swaps;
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

async function bubbleSort(arr) {
    if (isSorting || !Array.isArray(arr)) {
        return;
    }


    const originalArray = [...arr];

    isSorting = true;
    isPaused = false;
    stopRequested = false;
    updateControlStates();
    setExecutionStatus("Sorting", "status-sorting");

    const sortStats = {
        arraySize: arr.length,
        comparisons: 0,
        swaps: 0,
        isSorted: false
    };

    try {
        renderBars(arr);
        const barElements = arrayContainer.querySelectorAll(".array-bar");
        renderSortStats(sortStats);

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

                    sortStats.swaps++;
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

        if (stopRequested) {
            return;
        }

        
        for (let k = 0; k < barElements.length; k++) {
            barElements[k].classList.remove("comparing", "swapping");
            barElements[k].classList.add("sorted");
        }

        sortStats.isSorted = true;
        renderSortStats(sortStats);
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
    await bubbleSort(currentArray);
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
    console.log("Generated array:", currentArray);
    renderBars(currentArray);
    const stats = analyzeArray(currentArray);
    renderStats(stats);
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
    setExecutionStatus("Idle", "status-idle");
    incrementInteraction();
}

function handleReset() {
    if (isSorting) {
        return;
    }
    clearStatsDisplay();
    setExecutionStatus("Idle", "status-idle");
    incrementInteraction();
}


sortBtn.addEventListener("click", handleSort);
pauseBtn.addEventListener("click", handlePause);
resumeBtn.addEventListener("click", handleResume);
stopBtn.addEventListener("click", handleStop);
speedSlider.addEventListener("input", handleSpeedChange);
generateBtn.addEventListener("click", handleGenerate);
analyzeBtn.addEventListener("click", handleAnalyze);
sortedBtn.addEventListener("click", handleSortedExample);
resetBtn.addEventListener("click", handleReset);


renderBars(currentArray);
updateControlStates();