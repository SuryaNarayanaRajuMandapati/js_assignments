async function fetchData(URL){
    let res = await fetch(URL);
    let data = await res.json();
    structureData(data);
    console.log(data);
}

function structureData(data){
    let tbody = document.querySelector("tbody");
    data.forEach(item => {
        let tr = document.createElement("tr");
        tr.innerHTML =`
        <td>${item.title}</td>
        <td>${item.price}</td>
        <td>
            <img src="${item.image}" alt="${item.title}" class="img" >
        </td>
        `
        tbody.appendChild(tr);
    })
  
}

fetchData("https://fakestoreapi.com/products");