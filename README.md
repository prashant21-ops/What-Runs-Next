<div align="center">

# What-Runs-Next
## Predict-Visualize-Understand.

**An interactive algorithm learning platform where learners predict execution steps, visualize algorithms, and understand their complexity.**

![Status](https://img.shields.io/badge/Status-In%20Development-blue?style=flat-square)
![Built With](https://img.shields.io/badge/Built%20With-HTML%2C%20CSS%20%26%20JS-E34F26?style=flat-square)
![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?style=flat-square)
![Responsive](https://img.shields.io/badge/Responsive-Desktop%20%7C%20Tablet%20%7C%20Mobile-2EA44F?style=flat-square)

[About](#about-the-project) · [Why I Started](#why-i-started-this-project) · [Features](#current-features) · [Tech Stack](#tech-stack) · [Getting Started](#getting-started) · [Roadmap](#development-roadmap)

</div>

---

## About the Project

True to its name, **What-Runs-Next** helps students understand how algorithms execute through visual representation, step-by-step explanations, and prediction-based challenges.

## Why I Started This Project

While learning Data Structures and Algorithms (DSA) as a student myself, I often struggled with:

- How array elements change during execution
- Why particular comparisons are performed
- How individual lines of code affect the output
- Why one algorithm performs better than another
- How to independently dry-run an algorithm

**What-Runs-Next** is built to address these exact gaps through interactive, hands-on visualization.

## Current Features

- [x] Animated array visualization with responsive layouts
- [x] Random and custom arrays (1–30 positive integers from 1–100)
- [x] Five sorting algorithms and two searching algorithms
- [x] Playback controls, adjustable delay, pause, resume and stop/restore
- [x] Step-by-step forward and backward playback for Bubble Sort
- [x] Comparison and operation counters
- [x] **Prediction Lab:** predict each Bubble Sort comparison using the current array, receive an explanation and see your score
- [x] Input validation, including a sorted-array check for Binary Search
- [x] Automated tests for algorithm helpers and application behavior

### Supported algorithms

| Sorting | Searching |
| :--- | :--- |
| Bubble Sort (step history) | Linear Search |
| Selection Sort | Binary Search |
| Insertion Sort | |
| Merge Sort | |
| Quick Sort | |

### How to use Prediction Lab

1. Enter or generate an array in the visualizer.
2. Select **Start with current array** in Prediction Lab.
3. Look at the two highlighted numbers and decide **Swap** or **Keep**.
4. Read the explanation, then advance to the next comparison.
5. Finish the challenge to see your score.

Practice uses a snapshot of the displayed array. It follows the same Bubble Sort execution trace as the visualizer, without altering your main array.

### Understanding the statistics

The **Adjacent Inversions** metric counts neighboring pairs where the left value is larger than the right. For example, `[3, 2, 1]` has two adjacent inversions, but Bubble Sort needs three swaps. The actual sort statistics count comparisons and swaps, shifts or writes performed by that algorithm.

## Planned Features

- [ ] Step history for every algorithm
- [ ] Algorithm code highlighting and complexity explanations
- [ ] Algorithm Mistake Laboratory and performance comparison arena
- [ ] More prediction challenge types
- [ ] Visual debugging of user-written programs
- [ ] Personalized learning diagnostics

## Tech Stack

| Technology | Role |
| :--- | :--- |
| HTML | Page structure |
| CSS | Responsive layout, styles and highlighting |
| Vanilla JavaScript | Algorithms, playback and interactive practice |
| Git & GitHub | Version control |
| Node.js test runner | Dependency-free unit and application tests |
| Playwright (optional) | Browser integration tests |

## Project Structure

```text
What-Runs-Next/
├── index.html              # Application markup
├── style.css               # Responsive design
├── algorithm-core.js       # Pure array helpers and Bubble Sort traces
├── animated-algorithms.js  # Animated sorting and searching algorithms
├── array-view.js           # Bar rendering and scaling
├── playback.js             # Shared delay, pause and stop timing
├── prediction.js           # Prediction Lab state and interactions
├── script.js               # Application state and event coordination
├── tests/                  # Core, application and optional browser tests
└── README.md
```

## Getting Started

No dependencies, package managers, or build steps are required right now—just a modern web browser.

### 1. Download the Project  

**Option A — Clone with Git**

```bash
git clone https://github.com/prashant21-ops/What-Runs-Next.git
cd What-Runs-Next
```

**Option B — Download as ZIP**

1. Open the repository on GitHub: [prashant21-ops/What-Runs-Next](https://github.com/prashant21-ops/What-Runs-Next).
2. Click the green **Code** button and select **Download ZIP**.
3. Extract the downloaded archive to your computer.

### 2. Run the Project

1. Open the cloned or extracted project folder.
2. Double-click `index.html` (or right-click it and choose **Open with** your preferred browser).

*(Tip: If you use VS Code, you can also open the folder with the **Live Server** extension to auto-reload on edits.)*

## Testing

The site itself requires no dependencies. To run the automated core and application tests, install Node.js (20 or newer) and run:

```bash
npm test
```

The core suite checks input validation, adjacent inversions, sorting traces, random arrays and predictions. The application suite exercises event handlers in a minimal DOM test double, covering all seven algorithms, playback and prediction flow.

For a real Chromium browser check (including mobile layout), install the optional test dependency and browser:

```bash
npm install
npx playwright install chromium
npm run test:browser
```

## Development Roadmap

Core engineering skills and areas practiced while building this project:

| Focus Area | Skills Practiced |
| :--- | :--- |
| **Design & Architecture** | UI/UX design · Problem decomposition · Software architecture |
| **Engineering Practice** | Debugging · Version control · Testing |
| **Documentation & Growth** | Reading documentation · Technical communication · Product maintenance |

## Author

**Prashant_21_**

GitHub: [@prashant21-ops](https://github.com/prashant21-ops)

