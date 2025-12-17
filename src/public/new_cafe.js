'use strict';


const dynamicMenu = async (menuItem) => {


    const menu = document.getElementById("menu");
    let index = Array.from(menu.children).indexOf(menuItem);
    const menuFieldset = document.getElementById("menu").children;
    const isItemField = !(index % 4 === 0); // true if item name field, false if price field
    let menuFieldsetLen = menuFieldset.length;

    //console.log(menuFieldsetLen);
    //console.log(menuFieldset[index].value);

    if (typeof menuFieldset[index].value === 'undefined') {
        return;
    } else if (menuFieldsetLen > 5 && menuFieldset[index].value.length === 0) {

        if (isItemField && !menuFieldset[index+2].value) {
            menuFieldset[index-1].nextElementSibling.remove();
            menuFieldset[index-1].nextElementSibling.remove();
            menuFieldset[index-1].nextElementSibling.remove();
            menuFieldset[index-1].remove();

            try{
                index = Array.from(menuFieldset).indexOf(menuItem);
            }catch(e){
                menuItem.removeEventListener('input', dynamicMenu);
            }
        }else if (!isItemField && menuFieldset[index-2].value.length === 0) {
            menuFieldset[index-3].nextElementSibling.remove();
            menuFieldset[index-3].nextElementSibling.remove();
            menuFieldset[index-3].nextElementSibling.remove();
            menuFieldset[index-3].remove();
        }
        
    } else if (menuFieldsetLen === index + 3) {
        const newItemLabel = document.createElement("label");
        newItemLabel.name = `item${menuFieldsetLen}_name`;
        newItemLabel.textContent = `Item Name:`;
        const newItemInput = document.createElement("input");
        newItemInput.type = "text";
        newItemInput.name = "items[]";
        const newPriceLabel = document.createElement("label");
        newPriceLabel.textContent = `Item Price:`;
        const newPriceInput = document.createElement("input");
        newPriceInput.type = "number";
        newPriceInput.name = "prices[]";
        newPriceInput.step = "0.01";
        newPriceInput.min = "0";
        menu.appendChild(newItemLabel);
        menu.appendChild(newItemInput);
        menu.appendChild(newPriceLabel);
        menu.appendChild(newPriceInput);

        menuFieldsetLen = menuFieldset.length
        let lastName = menuFieldsetLen - 3;
        let lastPrice = menuFieldsetLen - 1;

        menuFieldset[lastName].addEventListener('input', dynamicMenu.bind(null, menuFieldset[lastName]));
        menuFieldset[lastPrice].addEventListener('input', dynamicMenu.bind(null, menuFieldset[lastPrice]));
    };

};

async function init() {

    const menuFieldset = document.getElementById("menu").children;
    let lastName = menuFieldset.length - 3;
    let lastPrice = menuFieldset.length - 1;

    menuFieldset[lastName].addEventListener('input', dynamicMenu.bind(null, menuFieldset[lastName]));
    menuFieldset[lastPrice].addEventListener('input', dynamicMenu.bind(null, menuFieldset[lastPrice]));

}

init();

document.getElementById("newCafeForm").addEventListener("submit", async function(event) {
    event.preventDefault();

    const form = event.target;
    const formData = new FormData(form);
    const items = formData.getAll("items[]");
    const prices = formData.getAll("prices[]");
    const body = {
        cafe_name: formData.get("cafe_name"),
        website_url: formData.get("website_url"),
        street_address: formData.get("street_address"),
        city: formData.get("city"),
        state_territory: formData.get("state_territory"),
        zip_code: formData.get("zip_code"),
        country: 'United States of America',
        items: items,
        prices: prices
    };

    const res = await fetch('/api/v1/cafes/new', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(body)
    });

    if (res.ok) {
        alert('Cafe added successfully!');
        form.reset();
    } else {
        const errorData = await res.json();
        alert(`Error adding cafe: ${errorData.error || 'Unknown error'}`);
    }
});