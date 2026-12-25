const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const path = require("node:path");

// Minimal DOM test double for exercising application event handlers without Chromium.
// Real browser checks are separately provided in browser.test.js.
class Element {
    constructor() {
        this.children = [];
        this.classes = new Set();
        this.listeners = {};
        this.style = {};
        this.disabled = false;
        this.hidden = false;
        this.value = "";
        this.textContent = "";
        this.classList = {
            add: (...names) => names.forEach(name => this.classes.add(name)),
            remove: (...names) => names.forEach(name => this.classes.delete(name)),
            toggle: (name, state) => {
                const enabled = state ?? !this.classes.has(name);
                enabled ? this.classes.add(name) : this.classes.delete(name);
                return enabled;
            }
        };
    }
    set className(value) { this.classes = new Set(value.split(/\s+/)); }
    get className() { return [...this.classes].join(" "); }
    set innerHTML(value) { if (value === "") this.children = []; }
    appendChild(child) { this.children.push(child); return child; }
    append(child) { this.appendChild(child); }
    replaceChildren(...children) { this.children = children; }
    setAttribute(name, value) { this[name] = value; }
    focus() {}
    addEventListener(name, callback) { this.listeners[name] = callback; }
    async click() { if (!this.disabled) await this.listeners.click?.(); }
    querySelectorAll(selector) {
        const match = child => child.classes.has(selector.slice(1));
        return this.children.flatMap(child => [
            ...(match(child) ? [child] : []),
            ...child.querySelectorAll(selector)
        ]);
    }
    querySelector(selector) { return this.querySelectorAll(selector)[0] ?? null; }
}

function setup() {
    const root = path.resolve(__dirname, "..");
    const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
    const elements = Object.fromEntries([...html.matchAll(/id="([^"]+)"/g)].map(match => [match[1], new Element()]));
    const container = new Element();
    container.className = "array-container";
    const el = id => elements[id];
    el("prediction-lab").querySelector = selector => el(selector.slice(1));
    el("algorithm-select").value = "bubble";
    el("array-size-slider").value = "5";
    el("speed-slider").value = "500";
    const context = vm.createContext({
        document: {
            querySelector: selector => selector === ".array-container" ? container : null,
            getElementById: el,
            createElement: () => new Element()
        },
        setTimeout, clearTimeout, console
    });
    for (const [, file] of html.matchAll(/<script src="([^"]+)"><\/script>/g)) {
        vm.runInContext(fs.readFileSync(path.join(root, file), "utf8"), context, { filename: file });
    }
    vm.runInContext("animationDelay = 0", context);
    async function setArray(values) {
        el("custom-array-input").value = values.join(",");
        await el("load-array-btn").click();
    }
    function selectAlgorithm(name) {
        el("algorithm-select").value = name;
        el("algorithm-select").listeners.change();
    }
    const bars = () => container.querySelectorAll(".bar-value").map(item => Number(item.textContent));
    return { el, setArray, selectAlgorithm, bars, context };
}

test("sort event handlers preserve output for all five algorithms and several inputs", async () => {
    const app = setup();
    for (const algorithm of ["bubble", "selection", "insertion", "merge", "quick"]) {
        for (const values of [[4, 2, 4, 1], [1, 2, 3], [3, 2, 1], [7], [8, 8, 8]]) {
            app.selectAlgorithm(algorithm);
            await app.setArray(values);
            await app.el("sort-btn").click();
            assert.deepEqual(app.bars(), [...values].sort((a,b) => a-b), algorithm);
            assert.equal(app.el("execution-status").textContent, "Completed");
        }
    }
});

test("search event handlers find targets and reject unsorted binary search", async () => {
    const app = setup();
    for (const algorithm of ["linear", "binary"]) {
        app.selectAlgorithm(algorithm);
        await app.setArray([2, 4, 6, 8]);
        app.el("target-input").value = "6";
        await app.el("sort-btn").click();
        assert.equal(app.el("stat-equal-pairs").textContent, 2);
        assert.equal(app.el("execution-status").textContent, "Target Found");
        app.el("target-input").value = "7";
        await app.el("sort-btn").click();
        assert.equal(app.el("stat-equal-pairs").textContent, "-1");
        assert.equal(app.el("execution-status").textContent, "Not Found");
    }
    await app.setArray([7, 1, 9]);
    await app.el("sort-btn").click();
    assert.match(app.el("feedback-message").textContent, /requires a sorted array/);
});

test("Bubble Step controls and stop restore the original array", async () => {
    const app = setup();
    await app.setArray([3, 1, 2]);
    await app.el("next-step-btn").click();
    await app.el("next-step-btn").click();
    assert.deepEqual(app.bars(), [1, 3, 2]);
    await app.el("prev-step-btn").click();
    assert.deepEqual(app.bars(), [3, 1, 2]);
    await app.el("stop-btn").click();
    assert.equal(app.el("execution-status").textContent, "Idle");
    assert.deepEqual(app.bars(), [3, 1, 2]);
});

test("prediction lab tracks correct answers, prevents duplicate answers, and restarts", async () => {
    const app = setup();
    await app.setArray([3, 1, 1]);
    await app.el("prediction-start").click();
    assert.match(app.el("prediction-question").textContent, /comparing 3 and 1/);
    assert.ok(app.el("prediction-next").disabled);
    await app.el("prediction-swap").click();
    assert.match(app.el("prediction-feedback").textContent, /^Correct!/);
    await app.el("prediction-keep").click(); // disabled: no double scoring
    await app.el("prediction-next").click();
    await app.el("prediction-keep").click();
    assert.match(app.el("prediction-feedback").textContent, /^Not quite/);
    await app.el("prediction-next").click();
    await app.el("prediction-keep").click();
    await app.el("prediction-next").click();
    assert.match(app.el("prediction-feedback").textContent, /2 of 3/);
    assert.equal(app.el("prediction-round").hidden, true);
    await app.setArray([1]);
    await app.el("prediction-start").click();
    assert.match(app.el("prediction-feedback").textContent, /at least two/);
});

test("adjacent inversions and invalid input are displayed correctly", async () => {
    const app = setup();
    await app.setArray([3, 2, 1]);
    assert.equal(app.el("stat-swaps-label").textContent, "Adjacent Inversions");
    assert.equal(app.el("stat-swaps-needed").textContent, 2);
    app.el("custom-array-input").value = "3,,1";
    await app.el("load-array-btn").click();
    assert.match(app.el("feedback-message").textContent, /empty entries/);
    assert.deepEqual(app.bars(), [3, 2, 1]);
});

test("playback pause, resume and stop cooperate with asynchronous timing", async () => {
    const app = setup();
    await app.setArray([5, 4, 3, 2, 1]);
    vm.runInContext("animationDelay = 20", app.context);
    const playing = app.el("play-btn").click();
    await app.el("pause-btn").click();
    assert.equal(app.el("execution-status").textContent, "Paused");
    const step = app.el("step-indicator").textContent;
    await playing;
    assert.equal(app.el("step-indicator").textContent, step);
    const resumed = app.el("play-btn").click();
    assert.equal(app.el("execution-status").textContent, "Sorting");
    await app.el("stop-btn").click();
    await resumed;
    assert.equal(app.el("execution-status").textContent, "Idle");
    assert.deepEqual(app.bars(), [5, 4, 3, 2, 1]);
});
