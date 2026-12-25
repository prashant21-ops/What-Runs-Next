// Array rendering. Keep DOM operations and scaling away from algorithm logic.
function createArrayView(arrayContainer) {
    let maxValue = 1;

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

    function renderBars(arr) {
        const safeArr = Array.isArray(arr) ? arr : [];
        maxValue = safeArr.length > 0 ? Math.max(...safeArr, 1) : 1;
        arrayContainer.className = `array-container ${getContainerDensityClass(safeArr.length)}`;
        arrayContainer.innerHTML = "";

        for (let i = 0; i < safeArr.length; i++) {
            const value = safeArr[i];
            const bar = document.createElement("div");
            bar.classList.add("array-bar");
            bar.style.height = calculateBarHeight(value, maxValue);

            const label = document.createElement("span");
            label.classList.add("bar-value");
            label.textContent = value;

            bar.appendChild(label);
            arrayContainer.appendChild(bar);
        }
    }

    function updateBarVisual(barEl, value) {
        barEl.style.height = calculateBarHeight(value, maxValue);
        const label = barEl.querySelector(".bar-value");
        if (label) {
            label.textContent = value;
        }
    }

    return { renderBars, updateBarVisual };
}
