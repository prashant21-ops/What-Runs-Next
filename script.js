
const projectName = "What Runs Next";
let arraySize = 5;
let animationSpeed = 500;
let isSorting = false;
let comparisonCount = 0;
let swapCount = 0;
let selectedAlgorithm = "Bubble Sort";
const maxArraySize = 100;

console.log("projectName:", projectName, "| type:", typeof projectName);
console.log("arraySize:", arraySize, "| type:", typeof arraySize);
console.log("animationSpeed:", animationSpeed, "| type:", typeof animationSpeed);
console.log("isSorting:", isSorting, "| type:", typeof isSorting);
console.log("comparisonCount:", comparisonCount, "| type:", typeof comparisonCount);
console.log("swapCount:", swapCount, "| type:", typeof swapCount);
console.log("selectedAlgorithm:", selectedAlgorithm, "| type:", typeof selectedAlgorithm);
console.log("maxArraySize:", maxArraySize, "| type:", typeof maxArraySize);


arraySize = 10;
isSorting = true;
comparisonCount = 5;


console.log("arraySize:", arraySize);
console.log("isSorting:", isSorting);
console.log("comparisonCount:", comparisonCount);

let firstBar = 70;
let secondBar = 30;
console.log("Before Swap:", firstBar, secondBar);
let temp = firstBar;    
firstBar = secondBar;  
secondBar = temp;     

console.log("After Swap:", firstBar, secondBar);