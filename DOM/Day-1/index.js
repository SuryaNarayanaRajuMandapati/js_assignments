//Task - 1: create a list of items using JavaScript and append it to the body of the HTML document.

let data = ["Item 1", "Item 2", "Item 3", "Item 4"];
let ul = document.createElement("ul");
data.forEach(item => {
    let li = document.createElement("li");
    li.innerText = item;
    ul.appendChild(li);
})
document.body.appendChild(ul);

//Task - 2: create a paragraph and a div using JavaScript and append it to the body of the HTML document.

let p = document.createElement("p");
let div = document.createElement("div");
p.innerText = "This paragraph is created using JavaScript.";
div.appendChild(p);
document.body.appendChild(div);

//Task - 3: create a heading and a paragraph using JavaScript and append it to the body of the HTML document.

let p1 = document.createElement("p");
p1.innerText = "This is another paragraph created using JavaScript.";
let h1 = document.createElement("h1");
h1.innerText = "This a heading Created using JavaScript.";
let div1 = document.createElement("div");
div1.appendChild(h1);
div1.appendChild(p1);
document.body.appendChild(div1);

//Task - 4: create a table using JavaScript and append it to the body of the HTML document.

let table = document.createElement("table");
let tr = document.createElement("tr");
let data1 = ["data1", "data2", "data3", "data4"];
data1.forEach(element => {
    let td = document.createElement("td");
    td.innerText = element;
    tr.appendChild(td);
})
table.appendChild(tr);
document.body.appendChild(table);

let br = document.createElement("br");
document.body.appendChild(br);

//Task - 5: create a div with multiple buttons using JavaScript and append it to the body of the HTML document.

let buttons = ["Submit", "Cancel", "Reset", "Delete", "Update"];
let div2 = document.createElement("div");
buttons.forEach(button => {
    let btn = document.createElement("button");
    btn.innerText = button;
    div2.appendChild(btn);
})
document.body.appendChild(div2);
