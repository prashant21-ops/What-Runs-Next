const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { chromium } = require("playwright");
const { pathToFileURL } = require("node:url");
const path = require("node:path");
let browser;
let page;
const errors = [];
const appUrl = pathToFileURL(path.resolve(__dirname, "../index.html")).href;

before(async () => {
    browser = await chromium.launch({
        headless: true,
        ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {})
    });
    page = await browser.newPage({ viewport: { width: 1280, height: 980 } });
    page.on("pageerror", error => errors.push(error.message));
    await page.goto(appUrl);
});
after(async () => {
    await browser?.close();
    assert.deepEqual(errors, [], "Uncaught browser errors");
});

async function setArray(values) {
    await page.locator("#custom-array-input").fill(values.join(","));
    await page.locator("#load-array-btn").click();
}
async function selectAlgorithm(algorithm) {
    await page.locator("#algorithm-select").selectOption(algorithm);
}
async function barValues() {
    return (await page.locator(".array-container .bar-value").allTextContents()).map(Number);
}
async function waitStatus(status) {
    await page.waitForFunction(status => document.getElementById("execution-status").textContent === status, status);
}
async function fastAnimations() {
    // Speed up tests without affecting the default production delay or UI.
    await page.evaluate(() => { animationDelay = 0; });
}
test("array configuration and adjacent inversion label", async () => {
    await setArray([3, 2, 1]);
    assert.deepEqual(await barValues(), [3, 2, 1]);
    assert.equal(await page.locator("#stat-swaps-label").textContent(), "Adjacent Inversions");
    assert.equal(await page.locator("#stat-swaps-needed").textContent(), "2");
    await page.locator("#custom-array-input").fill("3,,1");
    await page.locator("#load-array-btn").click();
    assert.equal(await page.locator("#feedback-message").isVisible(), true);
    assert.deepEqual(await barValues(), [3, 2, 1]);
});

test("all five sorting controls produce correct output", async () => {
    await fastAnimations();
    for (const algorithm of ["bubble", "selection", "insertion", "merge", "quick"]) {
        for (const values of [[4, 2, 4, 1], [1, 2, 3], [3, 2, 1], [7]]) {
            await selectAlgorithm(algorithm);
            await setArray(values);
            await page.locator("#sort-btn").click();
            await waitStatus("Completed");
            assert.deepEqual(await barValues(), values.slice().sort((a, b) => a - b), algorithm);
        }
    }
});

test("linear and binary search, including missing and unsorted input", async () => {
    await setArray([2, 4, 6, 8]);
    for (const algorithm of ["linear", "binary"]) {
        await selectAlgorithm(algorithm);
        await page.locator("#target-input").fill("6");
        await page.locator("#sort-btn").click();
        await waitStatus("Target Found");
        assert.equal(await page.locator("#stat-equal-pairs").textContent(), "2");

        await page.locator("#target-input").fill("7");
        await page.locator("#sort-btn").click();
        await waitStatus("Not Found");
        assert.equal(await page.locator("#stat-equal-pairs").textContent(), "-1");
    }
    await setArray([4, 2, 8]);
    await page.locator("#sort-btn").click();
    assert.match(await page.locator("#feedback-message").textContent(), /requires a sorted array/);
});

test("Bubble Step controls and restore", async () => {
    await selectAlgorithm("bubble");
    await setArray([3, 1, 2]);
    await page.locator("#next-step-btn").click();
    assert.match(await page.locator("#operation-description").textContent(), /Comparing 3 and 1/);
    await page.locator("#next-step-btn").click();
    assert.deepEqual(await barValues(), [1, 3, 2]);
    await page.locator("#prev-step-btn").click();
    assert.deepEqual(await barValues(), [3, 1, 2]);
    await page.locator("#stop-btn").click();
    await waitStatus("Idle");
    assert.deepEqual(await barValues(), [3, 1, 2]);
});

test("play, pause, resume and stop on actual browser", async () => {
    await setArray([5, 4, 3, 2, 1]);
    await page.evaluate(() => { animationDelay = 100; });
    await page.locator("#play-btn").click();
    await waitStatus("Sorting");
    await page.locator("#pause-btn").click();
    await waitStatus("Paused");
    const step = await page.locator("#step-indicator").textContent();
    await page.waitForTimeout(180);
    assert.equal(await page.locator("#step-indicator").textContent(), step);
    await page.locator("#play-btn").click();
    await waitStatus("Sorting");
    await page.locator("#stop-btn").click();
    await waitStatus("Idle");
    assert.deepEqual(await barValues(), [5, 4, 3, 2, 1]);
});

test("prediction challenge grades one answer per comparison and handles restart", async () => {
    await setArray([3, 1, 1]);
    await page.locator("#prediction-start").click();
    assert.equal(await page.locator(".prediction-active").count(), 2);
    assert.equal(await page.locator("#prediction-next").isDisabled(), true);
    await page.locator("#prediction-swap").click();
    assert.match(await page.locator("#prediction-feedback").textContent(), /^Correct!/);
    assert.equal(await page.locator("#prediction-keep").isDisabled(), true);
    await page.locator("#prediction-next").click();
    await page.locator("#prediction-keep").click();
    assert.match(await page.locator("#prediction-feedback").textContent(), /^Not quite/);
    await page.locator("#prediction-next").click();
    await page.locator("#prediction-keep").click();
    await page.locator("#prediction-next").click();
    assert.match(await page.locator("#prediction-feedback").textContent(), /2 of 3/);
    assert.equal(await page.locator("#prediction-round").isVisible(), false);
    await setArray([1]);
    await page.locator("#prediction-start").click();
    assert.match(await page.locator("#prediction-feedback").textContent(), /at least two/);
});

test("mobile layout is usable and does not overflow the page", async () => {
    await page.setViewportSize({ width: 375, height: 812 });
    await setArray(Array.from({length: 30}, (_, i) => i + 1));
    await page.locator("#prediction-start").click();
    const dimensions = await page.evaluate(() => ({
        width: document.documentElement.clientWidth,
        scroll: document.documentElement.scrollWidth
    }));
    assert.equal(dimensions.width, dimensions.scroll);
    assert.equal(await page.locator("#prediction-swap").isVisible(), true);
});
