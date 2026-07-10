let btn = document.getElementById("btn");
btn.onclick = async () => {
    let res = await fetch("https://fakestoreapi.com/products");
    let data = await res.json();
    displayData(data);
};

function displayData(data) {
    let container = document.getElementsByClassName("container")[0];
    data.forEach(ele => {
        let card = document.createElement("div");
        card.className = "card";
        card.id = `${ele.id}`;
        card.innerHTML = `
            <img src=${ele.image} alt=${ele.title} class="image">
            <div class="card-content">
                <h3 class="title">${ele.title}</h3>
                <p class="category">category: ${ele.category}</p>
                <h4 class="price">$${ele.price}</h4>
            </div>
            <button id="delete-btn" onclick="delete_btn(${ele.id})">Delete</button>
        `;

        container.appendChild(card);
    })
}

async function delete_btn(id){
    let options = {
        method: "DELETE"
    }

    let res = await fetch(`https://fakestoreapi.com/products/${id}`);
    if(res.ok){
        let card = document.getElementById(id);
        card.remove();
    }else{
        console.log(res.status, res.statusText)
    }
}