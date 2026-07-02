//Greeting Function
// function greet(name) {
//     console.log(`Hello, ${name}!`)
// }

// greet("Rahul");
// greet("Ravi");
// greet("Siva");

//Sum Function
// function sum(a, b) {
//     return a + b;
// }

// console.log(sum(2,7));
// console.log(sum(12,4));
// console.log(sum(4,9));

//Square function
// function square(num){
//     return num * num;
// }

// console.log(square(5));
// console.log(square(10));
// console.log(square(3));

//Average Function
// function average(arr){
//     let sum = 0;
//     for(let val of arr){
//         sum += val;
//     }
//     return sum / arr.length;
// }

// let arr = [12, 21, 24, 32];
// console.log(average(arr));


//Vowel Function
// function isVowelString(str){
//     const vowels = ['a', 'e', 'i','o','u'];
//     for(let char of str.toLowerCase()){
//         if(vowels.includes(char)){
//             return true;
//         }
//     }
//     return false;
// }

// let str = "hello";
// if(isVowelString(str)){
//     console.log(`${str} contains a vowel.`);
// }
// else{    
//     console.log(`${str} does not contain a vowel.`);
// }

//Temperature Convertor Function
// function convertTemp(temp, unit){
//     if(unit.toLowerCase() === 'c'){
//         return (temp * 9/5) + 32;
//     }
//     else if(unit.toLowerCase() === 'f'){
//         return (temp - 32) * 5/9;
//     }
// }

// console.log(convertTemp(25, 'C'));
// console.log(convertTemp(77, 'F'));