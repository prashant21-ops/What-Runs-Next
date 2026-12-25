// Pure helpers: no browser or playback dependencies.
(function (root, factory) {
    const core = factory();
    if (typeof module === "object" && module.exports) module.exports = core;
    else root.WRNCore = core;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
    "use strict";

    const MIN_ARRAY_SIZE = 1;
    const MAX_ARRAY_SIZE = 30;
    const MIN_ELEMENT_VALUE = 1;
    const MAX_ELEMENT_VALUE = 100;

    function isArraySorted(arr) {
        for (let i = 0; i < arr.length - 1; i++) {
            if (arr[i] > arr[i + 1]) {
                return false;
            }
        }
        return true;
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

    function analyzeArray(arr) {
        const safeArr = Array.isArray(arr) ? arr : [];
        const stats = {
            arraySize: safeArr.length,
            comparisons: 0,
            adjacentInversions: 0,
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
                stats.adjacentInversions++;
                stats.isSorted = false;
            } else if (l === r) {
                stats.equalPairs++;
            }
        }

        return stats;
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

    // Reuse real Bubble Sort comparisons instead of maintaining a second algorithm.
    function createPredictionQuestions(array) {
        return generateBubbleSortSteps(array)
            .filter(step => step.type === "compare")
            .map(step => {
                const [leftIndex, rightIndex] = step.indices;
                const left = step.array[leftIndex];
                const right = step.array[rightIndex];
                return {
                    array: [...step.array],
                    indices: [leftIndex, rightIndex],
                    swap: left > right,
                    explanation: step.message
                };
            });
    }

    return {
        MIN_ARRAY_SIZE, MAX_ARRAY_SIZE, MIN_ELEMENT_VALUE, MAX_ELEMENT_VALUE,
        isArraySorted, generateRandomArray, parseCustomArray, analyzeArray,
        generateBubbleSortSteps, createPredictionQuestions
    };
});
