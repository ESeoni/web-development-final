'use strict';

document.addEventListener('DOMContentLoaded', async function(event) {

    const cafe_id = parseInt(new URLSearchParams(window.location.search).get('cafe'));


    if (isNaN(cafe_id)){
            
        const notFound = document.createElement('h1');
        notFound.innerText = "Cafe ID Not Found!";
        document.querySelector('main').replaceChildren(notFound);
        return;

    }

    const res = await fetch(`/api/v1/cafes/${cafe_id}/data`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json'
        }
    });


   if (!res.ok || !res.body) {

        const notFound = document.createElement('h1');
        notFound.innerText = "Cafe ID Not Found!";
        document.querySelector('main').replaceChildren(notFound);
        return;

    }

    const data = await res.json();

    const cafe_overview = document.getElementById('cafe_overview');
    const topElement = document.createElement('div');
    const cafeNameSpan = document.createElement('span');
    const cafeNameElement = document.createElement('h1');
    cafeNameElement.innerText = data.results.cafe_name;
    cafeNameSpan.appendChild(cafeNameElement);
    topElement.appendChild(cafeNameSpan);
    const cafeRatingElement = document.createElement('span');
    if(data.results.rating){

        cafeRatingElement.innerText = data.results.rating.toFixed(1) + "/5.0";

    } else{
        
        cafeRatingElement.innerText = "*/5.0";
    }
    topElement.appendChild(cafeRatingElement);
    cafe_overview.appendChild(topElement);

    const cafeWebsiteElement = document.createElement('a');
    cafeWebsiteElement.setAttribute('href', data.results.website_url);
    cafeWebsiteElement.innerText = data.results.website_url;
    cafe_overview.appendChild(cafeWebsiteElement);

    let address = '';

    if (data.results.street_address) {
        address += data.results.street_address
    }

    if (data.results.city) {

        if(address.length > 0){
            address += "\n" + data.results.city;
        }else{
            address += data.results.city;
        }
    }

    if (data.results.state_territory) {

        if(address.length > 0){
            address += ", " + data.results.state_territory;
        }else{
            address += data.results.state_territory;
        }
    }

    if (data.results.zip_code) {

        if(address.length > 0){
            address += " " + data.results.zip_code;
        }else{
            address += data.results.zip_code;
        }
    }

    if (data.results.country) {

        if(address.length > 0){
            address += "\n" + data.results.country
        }else{
            address += data.results.country;
        }
    }

    
    const addrElement = document.createElement('address');
    addrElement.innerText = address;
    cafe_overview.appendChild(addrElement);

    const menu_res = await fetch(`/api/v1/cafes/${cafe_id}/menu`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json'
        }
    });

    const menu_data = await menu_res.json();

    const menuHeader = document.createElement('h3');
    menuHeader.innerText = '\u00A0\u00A0\u00A0\u00A0Menu\u00A0\u00A0\u00A0\u00A0';
    cafe_overview.appendChild(menuHeader);

    //Fancy list
    const menu = document.createElement('menu');
    menu_data.results.forEach(item => {
        const li = document.createElement('li');
        const outerDiv = document.createElement('div');
        const nameSpan = document.createElement('span');
        nameSpan.innerText = item.item_name;
        outerDiv.appendChild(nameSpan);
        const priceSpan = document.createElement('span');
        priceSpan.innerText = item.item_price;
        outerDiv.appendChild(priceSpan);
        const ratingSpan = document.createElement('span');
        if(item.rating){

        ratingSpan.innerText = data.results.rating.toFixed(1) + "/5.0";

        } else{
        
            ratingSpan.innerText = "*/5";
        }
        outerDiv.appendChild(ratingSpan);
        li.appendChild(outerDiv);
        menu.appendChild(li);
        menu.appendChild(document.createElement('li'));
    });

    menu.removeChild(menu.lastElementChild);

    cafe_overview.appendChild(menu);

});
