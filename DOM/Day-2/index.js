async function fetchData(URL){
    let response = await fetch(URL);
    let data = await response.json();
    return data;
}

async function createCards(){
    let data = await fetchData("http://localhost:3000/vehicles");
    let div1 = document.createElement("div");
    div1.className = "container";
    data.forEach(vehicle => {
        let div2 = document.createElement("div");
        div2.className = "card";
        div2.innerHTML = `
        <img class="card-image" src="${vehicle.image}" alt="${vehicle.name}" />
        <h2>${vehicle.name}</h2>
        <p><b>Model:</b> ${vehicle.model}</p>
        <p><b>Description:</b> ${vehicle.description}</p>
        <p><b>Price:</b> ${vehicle.price}</p>`;
        div1.appendChild(div2);
    })
    document.body.appendChild(div1);
}

createCards();
