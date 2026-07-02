async function fetchData(URL){
    let response = await fetch(URL);
    let data = await response.json();
    return data;
}

async function createCards(){
    let data = await fetchData("https://fakestoreapi.com/products");
    let div1 = document.createElement("div");
    div1.className = "container";
    let div3 = document.createElement("div");
    div3.className = "header";
    let h1 = document.createElement("h1");
    h1.className = "header-title";
    h1.innerText = "Products";
    div3.appendChild(h1);
    document.body.appendChild(div3);
    data.forEach(product => {
        let div2 = document.createElement("div");
        div2.className = "card";
        div2.innerHTML = `
        <div class="img-container">
        <img class="card-img" src="${product.image}" alt="${product.title}">
        </div>
        <h2 class="card-title">${product.title}</h2>
        <p class="card-category"><b>Category:</b> ${product.category}</p>
        <p class="card-price"><b>Price:</b> $${product.price}</p>
        <p class="card-description"><b>Description:</b> ${product.description}</p>
        <p class="card-rating"><b>Rating:</b> ${product.rating.rate} (${product.rating.count} reviews)</p>
        `;
        div1.appendChild(div2);
    })
    document.body.appendChild(div1);
    
}

createCards();