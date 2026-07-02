//Comparision Operators

var a = 20;
var b = 10;

console.log(a > b);
console.log(a < b);
console.log(a >= b);
console.log(a <= b);
console.log(a == b);
console.log(a === b);
console.log(a != b);
console.log(a !== b);

//Even or Odd using Ternary Operator

var num = 5;
console.log(num % 2 === 0 ? "Even" : "Odd");

//Adult or Minor using Ternary Operator

var age = 15;
console.log(age >= 18 ? "Adult" : "Minor");

// Grade Classification: Declare a variable score and 
// set it to a value between 0 and 100.
// Use nested ternary operators to classify the score into grades:
// A (>= 90), B (>= 75), C (>= 60), D (>= 45), and F (below 45).

var score = 75;
console.log(score >= 90 ? "Grade A" : score >= 75 ? "Grade B" : score >= 60 ? "Grade C" : score >= 45 ? "Grade D" : "Grade F");

// Temperature Check: Declare a variable temperature and 
// use nested ternary operators to categorize it as "Hot" (above 30),
// "Warm" (20-30), "Cool" (10-19), and "Cold" (below 10).

var temperature = 22;
console.log(temperature > 30 ? "Hot" : temperature >= 20 ? "Warm" : temperature >= 10 ? "Cool" : "Cold");

// Age Group: Declare a variable age and 
// use the ternary operator to classify the age into "Child"
// (0-12), "Teen" (13-19), "Adult" (20-64), and "Senior" (65 and above).

var age2 = 27;
console.log(age2 >= 0 && age2<=12 ? "Child" : age2<=19 ? "Teen" : age2<=64 ? "Adult" : "Senior");