// Animated algorithms; application status, timing and presentation are provided as callbacks.
function createAnimatedAlgorithms({
    isStopped, waitWhilePaused, waitStepDelay,
    renderSortStats, renderSearchStats, setActiveTracker, updateBarVisual
}) {
    async function selectionSort(arr, barElements, sortStats) {
        const n = arr.length;

        for (let i = 0; i < n - 1; i++) {
            await waitWhilePaused();
            if (isStopped()) {
                return;
            }

            let minIndex = i;
            barElements[minIndex].classList.add("minimum");
            setActiveTracker("Current Min", arr[minIndex]);

            await waitStepDelay();
            if (isStopped()) {
                return;
            }

            for (let j = i + 1; j < n; j++) {
                await waitWhilePaused();
                if (isStopped()) {
                    return;
                }

                const candidateBar = barElements[j];
                candidateBar.classList.add("comparing");

                sortStats.comparisons++;
                renderSortStats(sortStats);

                await waitStepDelay();
                if (isStopped()) {
                    return;
                }

                if (arr[j] < arr[minIndex]) {
                    barElements[minIndex].classList.remove("minimum");
                    minIndex = j;
                    candidateBar.classList.remove("comparing");
                    candidateBar.classList.add("minimum");
                    setActiveTracker("Current Min", arr[minIndex]);

                    await waitStepDelay();
                    if (isStopped()) {
                        return;
                    }
                } else {
                    candidateBar.classList.remove("comparing");
                }
            }

            if (minIndex !== i) {
                const startBar = barElements[i];
                const minBar = barElements[minIndex];

                minBar.classList.remove("minimum");
                startBar.classList.add("swapping");
                minBar.classList.add("swapping");

                const temp = arr[i];
                arr[i] = arr[minIndex];
                arr[minIndex] = temp;

                updateBarVisual(startBar, arr[i]);
                updateBarVisual(minBar, arr[minIndex]);

                sortStats.operations++;
                renderSortStats(sortStats);

                await waitStepDelay();
                if (isStopped()) {
                    return;
                }

                startBar.classList.remove("swapping");
                minBar.classList.remove("swapping");
            } else {
                barElements[minIndex].classList.remove("minimum");
            }

            barElements[i].classList.add("sorted");
        }
    }

    async function insertionSort(arr, barElements, sortStats) {
        const n = arr.length;

        if (n > 0) {
            barElements[0].classList.add("sorted");
        }

        for (let i = 1; i < n; i++) {
            await waitWhilePaused();
            if (isStopped()) {
                return;
            }

            const key = arr[i];
            let j = i - 1;

            setActiveTracker("Insertion Key", key);
            barElements[i].classList.add("minimum");

            await waitStepDelay();
            if (isStopped()) {
                return;
            }

            while (j >= 0) {
                await waitWhilePaused();
                if (isStopped()) {
                    return;
                }

                barElements[j].classList.remove("sorted");
                barElements[j].classList.add("comparing");

                sortStats.comparisons++;
                renderSortStats(sortStats);

                await waitStepDelay();
                if (isStopped()) {
                    return;
                }

                if (arr[j] > key) {
                    barElements[j].classList.remove("comparing");
                    barElements[j].classList.add("swapping");
                    barElements[j + 1].classList.remove("sorted", "minimum");
                    barElements[j + 1].classList.add("swapping");

                    arr[j + 1] = arr[j];
                    updateBarVisual(barElements[j + 1], arr[j + 1]);

                    sortStats.operations++;
                    renderSortStats(sortStats);

                    await waitStepDelay();
                    if (isStopped()) {
                        return;
                    }

                    barElements[j].classList.remove("swapping");
                    barElements[j + 1].classList.remove("swapping");
                    j--;
                } else {
                    barElements[j].classList.remove("comparing");
                    barElements[j].classList.add("sorted");
                    break;
                }
            }

            arr[j + 1] = key;
            barElements[i].classList.remove("minimum");
            barElements[j + 1].classList.add("minimum");
            updateBarVisual(barElements[j + 1], key);

            await waitStepDelay();
            if (isStopped()) {
                return;
            }

            for (let k = 0; k <= i; k++) {
                barElements[k].classList.remove("comparing", "swapping", "minimum");
                barElements[k].classList.add("sorted");
            }
        }
    }

    async function merge(arr, left, mid, right, barElements, sortStats) {
        await waitWhilePaused();
        if (isStopped()) {
            return;
        }

        setActiveTracker("Merge Range", `[${left}..${mid}] + [${mid + 1}..${right}]`);

        for (let idx = left; idx <= mid; idx++) {
            barElements[idx].classList.add("left-subarray");
        }
        for (let idx = mid + 1; idx <= right; idx++) {
            barElements[idx].classList.add("right-subarray");
        }

        await waitStepDelay();
        if (isStopped()) {
            return;
        }

        const leftArr = arr.slice(left, mid + 1);
        const rightArr = arr.slice(mid + 1, right + 1);

        let i = 0;
        let j = 0;
        let k = left;

        while (i < leftArr.length && j < rightArr.length) {
            await waitWhilePaused();
            if (isStopped()) {
                return;
            }

            const leftCompareBar = barElements[left + i];
            const rightCompareBar = barElements[mid + 1 + j];

            leftCompareBar.classList.add("comparing");
            rightCompareBar.classList.add("comparing");

            sortStats.comparisons++;
            renderSortStats(sortStats);

            await waitStepDelay();
            if (isStopped()) {
                return;
            }

            leftCompareBar.classList.remove("comparing");
            rightCompareBar.classList.remove("comparing");

            const targetBar = barElements[k];
            targetBar.classList.add("writing");

            if (leftArr[i] <= rightArr[j]) {
                arr[k] = leftArr[i];
                i++;
            } else {
                arr[k] = rightArr[j];
                j++;
            }

            updateBarVisual(targetBar, arr[k]);
            sortStats.operations++;
            renderSortStats(sortStats);

            await waitStepDelay();
            if (isStopped()) {
                return;
            }

            targetBar.classList.remove("writing");
            k++;
        }

        while (i < leftArr.length) {
            await waitWhilePaused();
            if (isStopped()) {
                return;
            }

            const targetBar = barElements[k];
            targetBar.classList.add("writing");

            arr[k] = leftArr[i];
            updateBarVisual(targetBar, arr[k]);
            sortStats.operations++;
            renderSortStats(sortStats);

            await waitStepDelay();
            if (isStopped()) {
                return;
            }

            targetBar.classList.remove("writing");
            i++;
            k++;
        }

        while (j < rightArr.length) {
            await waitWhilePaused();
            if (isStopped()) {
                return;
            }

            const targetBar = barElements[k];
            targetBar.classList.add("writing");

            arr[k] = rightArr[j];
            updateBarVisual(targetBar, arr[k]);
            sortStats.operations++;
            renderSortStats(sortStats);

            await waitStepDelay();
            if (isStopped()) {
                return;
            }

            targetBar.classList.remove("writing");
            j++;
            k++;
        }

        for (let idx = left; idx <= right; idx++) {
            barElements[idx].classList.remove("left-subarray", "right-subarray", "comparing", "writing");
        }
    }

    async function mergeSort(arr, left, right, barElements, sortStats) {
        if (isStopped() || left >= right) {
            return;
        }

        const mid = Math.floor((left + right) / 2);

        await mergeSort(arr, left, mid, barElements, sortStats);
        if (isStopped()) {
            return;
        }

        await mergeSort(arr, mid + 1, right, barElements, sortStats);
        if (isStopped()) {
            return;
        }

        await merge(arr, left, mid, right, barElements, sortStats);
    }

    async function partition(arr, low, high, barElements, sortStats) {
        await waitWhilePaused();
        if (isStopped()) {
            return -1;
        }

        const pivot = arr[high];
        let i = low - 1;

        barElements[high].classList.add("pivot");
        setActiveTracker("Pivot", `${pivot} (Index ${high})`);

        await waitStepDelay();
        if (isStopped()) {
            return -1;
        }

        for (let j = low; j < high; j++) {
            await waitWhilePaused();
            if (isStopped()) {
                return -1;
            }

            barElements[j].classList.add("comparing");

            sortStats.comparisons++;
            renderSortStats(sortStats);

            await waitStepDelay();
            if (isStopped()) {
                return -1;
            }

            if (arr[j] <= pivot) {
                i++;
                barElements[j].classList.remove("comparing");

                if (i !== j) {
                    barElements[i].classList.add("swapping");
                    barElements[j].classList.add("swapping");

                    const temp = arr[i];
                    arr[i] = arr[j];
                    arr[j] = temp;

                    updateBarVisual(barElements[i], arr[i]);
                    updateBarVisual(barElements[j], arr[j]);

                    sortStats.operations++;
                    renderSortStats(sortStats);

                    await waitStepDelay();
                    if (isStopped()) {
                        return -1;
                    }

                    barElements[i].classList.remove("swapping");
                    barElements[j].classList.remove("swapping");
                }

                barElements[i].classList.add("smaller-region");
            } else {
                barElements[j].classList.remove("comparing");
            }
        }

        await waitWhilePaused();
        if (isStopped()) {
            return -1;
        }

        const pivotIndex = i + 1;

        if (pivotIndex !== high) {
            barElements[pivotIndex].classList.add("swapping");
            barElements[high].classList.add("swapping");

            const temp = arr[pivotIndex];
            arr[pivotIndex] = arr[high];
            arr[high] = temp;

            updateBarVisual(barElements[pivotIndex], arr[pivotIndex]);
            updateBarVisual(barElements[high], arr[high]);

            sortStats.operations++;
            renderSortStats(sortStats);

            await waitStepDelay();
            if (isStopped()) {
                return -1;
            }

            barElements[pivotIndex].classList.remove("swapping");
            barElements[high].classList.remove("swapping");
        } else {
            await waitStepDelay();
            if (isStopped()) {
                return -1;
            }
        }

        for (let idx = low; idx <= high; idx++) {
            barElements[idx].classList.remove("smaller-region", "pivot", "comparing", "swapping");
        }

        barElements[pivotIndex].classList.add("sorted");
        setActiveTracker("Pivot", `${pivot} (Index ${pivotIndex})`);

        await waitStepDelay();
        if (isStopped()) {
            return -1;
        }

        return pivotIndex;
    }

    async function quickSort(arr, low, high, barElements, sortStats) {
        if (isStopped() || low > high) {
            return;
        }

        if (low === high) {
            barElements[low].classList.add("sorted");
            return;
        }

        const pivotIndex = await partition(arr, low, high, barElements, sortStats);
        if (isStopped() || pivotIndex === -1) {
            return;
        }

        await quickSort(arr, low, pivotIndex - 1, barElements, sortStats);
        if (isStopped()) {
            return;
        }

        await quickSort(arr, pivotIndex + 1, high, barElements, sortStats);
    }

    async function linearSearch(arr, target, barElements, searchStats) {
        for (let i = 0; i < arr.length; i++) {
            await waitWhilePaused();
            if (isStopped()) {
                return -1;
            }

            const currentBar = barElements[i];
            currentBar.classList.add("comparing");
            setActiveTracker("Checking Index", `${i} (${arr[i]})`);

            searchStats.comparisons++;
            renderSearchStats(searchStats);

            await waitStepDelay();
            if (isStopped()) {
                return -1;
            }

            if (arr[i] === target) {
                currentBar.classList.remove("comparing");
                currentBar.classList.add("found");
                return i;
            }

            currentBar.classList.remove("comparing");
            currentBar.classList.add("eliminated");
        }

        return -1;
    }

    async function binarySearch(arr, target, barElements, searchStats) {
        let left = 0;
        let right = arr.length - 1;

        while (left <= right) {
            await waitWhilePaused();
            if (isStopped()) {
                return -1;
            }

            const mid = Math.floor((left + right) / 2);
            const midBar = barElements[mid];

            midBar.classList.add("midpoint");
            setActiveTracker("Midpoint", `Index ${mid} (${arr[mid]})`);

            await waitStepDelay();
            if (isStopped()) {
                return -1;
            }

            midBar.classList.remove("midpoint");
            midBar.classList.add("comparing");

            searchStats.comparisons++;
            renderSearchStats(searchStats);

            await waitStepDelay();
            if (isStopped()) {
                return -1;
            }

            if (arr[mid] === target) {
                midBar.classList.remove("comparing");
                midBar.classList.add("found");
                return mid;
            }

            midBar.classList.remove("comparing");

            if (arr[mid] < target) {
                for (let k = left; k <= mid; k++) {
                    barElements[k].classList.add("eliminated");
                }
                left = mid + 1;
            } else {
                for (let k = mid; k <= right; k++) {
                    barElements[k].classList.add("eliminated");
                }
                right = mid - 1;
            }

            await waitStepDelay();
            if (isStopped()) {
                return -1;
            }
        }

        return -1;
    }

    return { selectionSort, insertionSort, mergeSort, quickSort, linearSearch, binarySearch };
}
