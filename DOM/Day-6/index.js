function getData() {
    let amount = document.getElementById("amount").value;
    let currencyFrom = document.getElementById("from").value;
    let currencyTo = document.getElementById("to").value;
    console.log(amount, currencyFrom, currencyTo)
    currencyConvertor(currencyFrom, currencyTo, amount);
}

async function currencyConvertor(currencyFrom, currencyTo, amount) {
    const url = `https://currency-conversion-and-exchange-rates.p.rapidapi.com/convert?from=${currencyFrom}&to=${currencyTo}&amount=${amount}`;
    const options = {
        method: 'GET',
        headers: {
            'x-rapidapi-key': 'ebf7048e3cmsha5c5705b15a826dp131942jsn2efbbeaf4e2d',
            'x-rapidapi-host': 'currency-conversion-and-exchange-rates.p.rapidapi.com',
            'Content-Type': 'application/json'
        }
    };

    try {
        const response = await fetch(url, options);
        const result = await response.json();
        console.log(result.result);

        let output = document.getElementsByClassName("result")[0];
        output.innerHTML = `
        <h2>${result.result}</h2>
        `

    } catch (error) {
        console.error(error);
    }
}