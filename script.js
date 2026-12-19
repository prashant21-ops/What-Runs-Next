function simulateTraversal(arraySize) {
    
    if (arraySize <= 0) {
        return 0;
    }
    let ComparisonCount = 0;
    for (let i = 0; i < arraySize - 1; i++) {
        console.log(`Comparing index ${i} and index ${i + 1}`);
        ComparisonCount++;
    }
    return ComparisonCount;
}

console.log("Returned comparisons (size 5):", simulateTraversal(5));
console.log("Returned comparisons (size 1):", simulateTraversal(1));
console.log("Returned comparisons (size 0):", simulateTraversal(0));
console.log("Returned comparisons (size -3):", simulateTraversal(-3));