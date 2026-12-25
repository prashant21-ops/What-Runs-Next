// A separate practice session based on a snapshot of the user's current array.
function createPredictionLab({ getArray, root }) {
    const select = id => root.querySelector("#" + id);
    const startBtn = select("prediction-start");
    const round = select("prediction-round");
    const progress = select("prediction-progress");
    const score = select("prediction-score");
    const arrayEl = select("prediction-array");
    const prompt = select("prediction-question");
    const feedback = select("prediction-feedback");
    const swapBtn = select("prediction-swap");
    const keepBtn = select("prediction-keep");
    const nextBtn = select("prediction-next");

    let questions = [];
    let index = 0;
    let correct = 0;
    let answered = false;

    function updateScore() {
        score.textContent = `Correct: ${correct} / ${index + Number(answered)}`;
    }

    function start() {
        questions = WRNCore.createPredictionQuestions(getArray());
        index = 0;
        correct = 0;
        answered = false;
        feedback.textContent = "";
        startBtn.textContent = "Restart with current array";
        round.hidden = questions.length === 0;
        if (questions.length === 0) {
            feedback.textContent = "Load at least two values, then start the challenge.";
            return;
        }
        showQuestion();
    }

    function showQuestion() {
        answered = false;
        const question = questions[index];
        progress.textContent = `Question ${index + 1} of ${questions.length}`;
        updateScore();
        arrayEl.replaceChildren();
        question.array.forEach((value, position) => {
            const item = document.createElement("span");
            item.className = "prediction-value";
            item.textContent = String(value);
            if (question.indices.includes(position)) {
                item.classList.add("prediction-active");
                item.setAttribute("aria-label", `${value}, being compared`);
            }
            arrayEl.append(item);
        });
        const [left, right] = question.indices.map(i => question.array[i]);
        prompt.textContent = `Bubble Sort is comparing ${left} and ${right}. Should it swap them or keep them in place?`;
        feedback.textContent = "";
        swapBtn.disabled = false;
        keepBtn.disabled = false;
        nextBtn.disabled = true;
        nextBtn.textContent = index === questions.length - 1 ? "Finish" : "Next question";
    }

    function answer(predictedSwap) {
        if (answered || !questions[index]) return;
        answered = true;
        const question = questions[index];
        const isCorrect = predictedSwap === question.swap;
        if (isCorrect) correct++;
        updateScore();
        feedback.textContent = `${isCorrect ? "Correct!" : "Not quite."} ${question.explanation}`;
        swapBtn.disabled = true;
        keepBtn.disabled = true;
        nextBtn.disabled = false;
        nextBtn.focus();
    }

    function next() {
        if (!answered) return;
        if (index === questions.length - 1) {
            round.hidden = true;
            feedback.textContent = `Challenge complete! You predicted ${correct} of ${questions.length} comparisons correctly. Start again to practise with another array.`;
            questions = [];
            startBtn.focus();
            return;
        }
        index++;
        showQuestion();
        swapBtn.focus();
    }

    startBtn.addEventListener("click", start);
    swapBtn.addEventListener("click", () => answer(true));
    keepBtn.addEventListener("click", () => answer(false));
    nextBtn.addEventListener("click", next);
    return { start };
}
