function calculateAccuracy(correct, total) {
    if (!Number.isFinite(correct) || !Number.isFinite(total) || total <= 0) {
        return 0;
    }

    const percentage = (correct / total) * 100;
    return Number(percentage.toFixed(2));
}

function formatAccuracy(correct, total) {
    return `${calculateAccuracy(correct, total)}%`;
}

function createPredictionLab({ getArray, root }) {
    if (!root) {
        return;
    }

    const VALID_ANSWERS = new Set(["Swap", "Keep"]);

    const startBtn = root.querySelector("#prediction-start");
    const roundEl = root.querySelector("#prediction-round");
    const progressEl = root.querySelector("#prediction-progress");
    const scoreEl = root.querySelector("#prediction-score");
    const accuracyEl = root.querySelector("#prediction-accuracy");
    const streakEl = root.querySelector("#prediction-streak");
    const bestStreakEl = root.querySelector("#prediction-best-streak");
    const arrayEl = root.querySelector("#prediction-array");
    const questionEl = root.querySelector("#prediction-question");
    const swapBtn = root.querySelector("#prediction-swap");
    const keepBtn = root.querySelector("#prediction-keep");
    const nextBtn = root.querySelector("#prediction-next");
    const feedbackEl = root.querySelector("#prediction-feedback");

    const summaryEl = root.querySelector("#prediction-summary");
    const summaryTitleEl = root.querySelector("#summary-title");
    const summarySubtitleEl = root.querySelector("#summary-subtitle");
    const summaryTotalEl = root.querySelector("#summary-total");
    const summaryCorrectEl = root.querySelector("#summary-correct");
    const summaryIncorrectEl = root.querySelector("#summary-incorrect");
    const summaryAccuracyEl = root.querySelector("#summary-accuracy");
    const summaryBestStreakEl = root.querySelector("#summary-best-streak");
    const retryBtn = root.querySelector("#prediction-retry");
    const reviewBtn = root.querySelector("#prediction-review");
    const newChallengeBtn = root.querySelector("#prediction-new");

    let challengeArray = [];
    let questions = [];
    let currentIndex = 0;
    let score = 0;
    let currentStreak = 0;
    let bestStreak = 0;
    let totalAttempts = 0;
    let incorrectAnswers = 0;
    let mistakes = [];
    let answered = false;
    let isReviewMode = false;

    function buildExplanation(leftVal, rightVal) {
        if (leftVal > rightVal) {
            return `${leftVal} is greater than ${rightVal}.`;
        }
        if (leftVal === rightVal) {
            return `${leftVal} is equal to ${rightVal}, so no swap is needed.`;
        }
        return `${leftVal} is less than ${rightVal}, so keep their order.`;
    }

    function buildQuestionsFromArray(arr) {
        const steps = WRNCore.generateBubbleSortSteps(arr);
        const compareQuestions = [];

        for (let i = 0; i < steps.length; i++) {
            const step = steps[i];
            if (step.type !== "compare") {
                continue;
            }

            const [leftIdx, rightIdx] = step.indices;
            const leftVal = step.array[leftIdx];
            const rightVal = step.array[rightIdx];
            const correctAnswer = leftVal > rightVal ? "Swap" : "Keep";

            compareQuestions.push({
                array: [...step.array],
                indices: [leftIdx, rightIdx],
                correctAnswer,
                explanation: buildExplanation(leftVal, rightVal)
            });
        }

        return compareQuestions;
    }

    function generateNewChallengeArray() {
        const desiredSize = Math.min(Math.max(challengeArray.length || 5, 4), 8);
        let candidate = WRNCore.generateRandomArray(
            desiredSize,
            WRNCore.MIN_ELEMENT_VALUE,
            WRNCore.MAX_ELEMENT_VALUE
        );

        let attempts = 0;
        while (WRNCore.isArraySorted(candidate) && attempts < 10) {
            candidate = WRNCore.generateRandomArray(
                desiredSize,
                WRNCore.MIN_ELEMENT_VALUE,
                WRNCore.MAX_ELEMENT_VALUE
            );
            attempts++;
        }

        return candidate;
    }

    function setFeedback(message, statusClass = "") {
        feedbackEl.textContent = message;
        feedbackEl.className = statusClass
            ? `prediction-feedback ${statusClass}`
            : "prediction-feedback";
    }

    function updateMetricsDisplay() {
        const prefix = isReviewMode ? "Review" : "Question";
        const accuracyText = formatAccuracy(score, totalAttempts);

        progressEl.textContent = `${prefix} ${currentIndex + 1} of ${questions.length}`;
        scoreEl.textContent = `Score: ${score} / ${totalAttempts}`;
        accuracyEl.textContent = `Accuracy: ${accuracyText}`;
        streakEl.textContent = `Streak: ${currentStreak}`;
        bestStreakEl.textContent = `Best Streak: ${bestStreak}`;
    }

    function renderArraySnapshot(arr, activeIndices) {
        arrayEl.innerHTML = "";
        const activeSet = new Set(activeIndices);

        for (let i = 0; i < arr.length; i++) {
            const tile = document.createElement("span");
            tile.className = activeSet.has(i)
                ? "prediction-value prediction-active"
                : "prediction-value";
            tile.textContent = arr[i];
            arrayEl.appendChild(tile);
        }
    }

    function renderQuestion() {
        const question = questions[currentIndex];
        if (!question) {
            showSummary();
            return;
        }

        answered = false;
        const [leftIdx, rightIdx] = question.indices;
        const leftVal = question.array[leftIdx];
        const rightVal = question.array[rightIdx];

        updateMetricsDisplay();
        renderArraySnapshot(question.array, question.indices);

        questionEl.textContent = `Bubble Sort compares ${leftVal} (index ${leftIdx}) and ${rightVal} (index ${rightIdx}). What happens next?`;

        swapBtn.disabled = false;
        keepBtn.disabled = false;
        nextBtn.disabled = true;
        nextBtn.textContent =
            currentIndex === questions.length - 1 ? "View Summary" : "Next question";

        setFeedback("");
    }

    function resetSessionStats() {
        currentIndex = 0;
        score = 0;
        currentStreak = 0;
        bestStreak = 0;
        totalAttempts = 0;
        incorrectAnswers = 0;
        mistakes = [];
        answered = false;

        accuracyEl.textContent = `Accuracy: ${formatAccuracy(0, 0)}`;
        summaryAccuracyEl.textContent = formatAccuracy(0, 0);
    }

    function startRound(questionList, reviewMode) {
        questions = questionList;
        isReviewMode = reviewMode;
        resetSessionStats();

        summaryEl.hidden = true;
        roundEl.hidden = false;
        renderQuestion();
    }

    function startFromArray(arr) {
        if (!Array.isArray(arr) || arr.length < 2) {
            roundEl.hidden = true;
            summaryEl.hidden = true;
            resetSessionStats();
            setFeedback("Load an array with at least 2 elements to start a prediction challenge.");
            return;
        }

        challengeArray = [...arr];
        const generatedQuestions = buildQuestionsFromArray(challengeArray);

        if (generatedQuestions.length === 0) {
            roundEl.hidden = true;
            summaryEl.hidden = true;
            resetSessionStats();
            setFeedback("No comparisons are available for this array.");
            return;
        }

        startRound(generatedQuestions, false);
    }

    function handleAnswer(userAnswer) {
        if (answered || currentIndex >= questions.length || !VALID_ANSWERS.has(userAnswer)) {
            return;
        }

        const question = questions[currentIndex];
        const isCorrect = userAnswer === question.correctAnswer;

        answered = true;
        totalAttempts++;

        if (isCorrect) {
            score++;
            currentStreak++;
            if (currentStreak > bestStreak) {
                bestStreak = currentStreak;
            }
            setFeedback(
                `Correct! ${question.correctAnswer} is right — ${question.explanation}`,
                "is-correct"
            );
        } else {
            incorrectAnswers++;
            currentStreak = 0;
            mistakes.push({
                array: [...question.array],
                indices: [...question.indices],
                userAnswer,
                correctAnswer: question.correctAnswer,
                explanation: question.explanation
            });
            setFeedback(
                `Incorrect. You chose ${userAnswer}, but the answer is ${question.correctAnswer} — ${question.explanation}`,
                "is-incorrect"
            );
        }

        updateMetricsDisplay();
        swapBtn.disabled = true;
        keepBtn.disabled = true;
        nextBtn.disabled = false;
    }

    function showSummary() {
        const accuracyText = formatAccuracy(score, totalAttempts);

        roundEl.hidden = true;
        setFeedback("");
        summaryEl.hidden = false;

        summaryTitleEl.textContent = isReviewMode
            ? "Review Summary"
            : "Performance Summary";

        if (mistakes.length === 0) {
            summarySubtitleEl.textContent = isReviewMode
                ? "Great work — you corrected every mistake in this review!"
                : "Flawless round — every prediction was correct!";
        } else {
            const label = mistakes.length === 1 ? "mistake" : "mistakes";
            summarySubtitleEl.textContent = `You missed ${mistakes.length} ${label}. Use Review Mistakes to practice them again.`;
        }

        summaryTotalEl.textContent = totalAttempts;
        summaryCorrectEl.textContent = score;
        summaryIncorrectEl.textContent = incorrectAnswers;
        summaryAccuracyEl.textContent = accuracyText;
        summaryBestStreakEl.textContent = bestStreak;

        reviewBtn.disabled = mistakes.length === 0;
        reviewBtn.textContent =
            mistakes.length > 0
                ? `Review Mistakes (${mistakes.length})`
                : "Review Mistakes";
    }

    function handleNext() {
        if (!answered) {
            return;
        }

        currentIndex++;
        if (currentIndex >= questions.length) {
            showSummary();
            return;
        }

        renderQuestion();
    }

    function handleRetry() {
        startFromArray(challengeArray);
    }

    function handleReviewMistakes() {
        if (mistakes.length === 0) {
            return;
        }

        const reviewQuestions = mistakes.map((mistake) => ({
            array: [...mistake.array],
            indices: [...mistake.indices],
            correctAnswer: mistake.correctAnswer,
            explanation: mistake.explanation
        }));

        startRound(reviewQuestions, true);
    }

    function handleNewChallenge() {
        const freshArray = generateNewChallengeArray();
        startFromArray(freshArray);
    }

    startBtn.addEventListener("click", () => startFromArray(getArray()));
    swapBtn.addEventListener("click", () => handleAnswer("Swap"));
    keepBtn.addEventListener("click", () => handleAnswer("Keep"));
    nextBtn.addEventListener("click", handleNext);
    retryBtn.addEventListener("click", handleRetry);
    reviewBtn.addEventListener("click", handleReviewMistakes);
    newChallengeBtn.addEventListener("click", handleNewChallenge);

    return { reset: resetSessionStats };
}