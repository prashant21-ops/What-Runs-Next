const test = require("node:test");
const assert = require("node:assert/strict");
const {
    parseCustomArray, analyzeArray, generateBubbleSortSteps, createPredictionQuestions,
    isArraySorted, generateRandomArray
} = require("../algorithm-core.js");

test("custom array validation accepts only bounded positive integer lists", () => {
    assert.deepEqual(parseCustomArray(" 3, 2, 1 "), { valid: true, data: [3, 2, 1] });
    assert.equal(parseCustomArray("1").valid, true);
    assert.equal(parseCustomArray(Array(30).fill("100").join(",")).valid, true);
    for (const value of ["", "1,,2", "1,0", "-1", "2.5", "100,101", "abc", Array(31).fill("1").join(",")]) {
        assert.equal(parseCustomArray(value).valid, false, value);
    }
});

test("array analysis counts adjacent inversions, not all inversions", () => {
    assert.deepEqual(analyzeArray([3, 2, 1]), {
        arraySize: 3, comparisons: 2, adjacentInversions: 2, equalPairs: 0, isSorted: false
    });
    assert.equal(analyzeArray([1, 1, 2]).equalPairs, 1);
    assert.equal(analyzeArray([1, 1, 2]).isSorted, true);
    assert.equal(analyzeArray([1]).comparisons, 0);
    assert.equal(analyzeArray([]).isSorted, true);
});

for (const values of [[1], [1, 2, 3], [3, 2, 1], [4, 2, 4, 1], [5, 5, 5], [100, 1, 99]]) {
    test(`Bubble trace sorts ${JSON.stringify(values)} without mutating the input`, () => {
        const original = values.slice();
        const steps = generateBubbleSortSteps(values);
        const last = steps.at(-1);
        assert.deepEqual(last.array, original.slice().sort((a, b) => a - b));
        assert.deepEqual(values, original);
        assert.equal(last.type, "complete");
        assert.equal(last.comparisons, steps.filter(s => s.type === "compare").length);
        assert.equal(last.swaps, steps.filter(s => s.type === "swap").length);
        assert.ok(isArraySorted(last.array));
    });
}

test("prediction questions match actual comparisons including equal values", () => {
    const questions = createPredictionQuestions([3, 1, 1]);
    assert.deepEqual(questions.map(q => q.swap), [true, true, false]);
    assert.deepEqual(questions[0].array, [3, 1, 1]);
    assert.deepEqual(questions[0].indices, [0, 1]);
    assert.deepEqual(createPredictionQuestions([1]), []);
    assert.equal(generateBubbleSortSteps([3, 2, 1]).at(-1).swaps, 3);
});

test("random arrays stay within bounds", () => {
    const values = generateRandomArray(30, 1, 100);
    assert.equal(values.length, 30);
    assert.ok(values.every(n => Number.isInteger(n) && n >= 1 && n <= 100));
    assert.deepEqual(generateRandomArray(0, 1, 100), []);
});
