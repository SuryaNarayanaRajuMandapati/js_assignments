//CallBack Functions


//1. simple callback function
function processNumber(num, callback){
    callback(num*2);
}

processNumber(5, function (res){
    console.log("The result is: ",res);
})

//2. callback function with array
function processArray(arr, callback){
    for(let element of arr){
        callback(element);
    }
}

processArray([1,2,3,4], function (num){
    console.log(num);
})

//3. callback function with asynchronous operation
function greetDelay(name, callback){
    setTimeout(function (){
        callback(name);
    }, 5000);
}

greetDelay("Surya",function (name){
    console.log("Hello, "+name);
})


//4. callback function on condition

function checkEvenOrOdd(num, callback1, callback2){
    if(num % 2 === 0){
        callback1(num);
    }else{
        callback2(num);
    }
}

checkEvenOrOdd(4, function(num){
    console.log(num + " is even.");
}, function(num){
    console.log(num + " is odd.");
})

//5.Sequential Callback function
function processNum(num, callback1, callback2){
    callback2(callback1(num));
}

processNum(5,function (num){
    return num + 5;
},function (result){
    console.log("The final result is: ", result*2);
})