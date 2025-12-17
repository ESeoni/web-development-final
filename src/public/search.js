'use strict';

document.addEventListener('DOMContentLoaded', async function(event) {

    event.preventDefault();

    console.log('Search submitted');
    const query = new URLSearchParams(window.location.search).get('search').toString();
    console.log(query);
    
    const resultsTable = document.getElementById('resultsTable');
    const resultsSection = document.getElementById('results');
    const res = await fetch(`/api/v1/cafes/search/${encodeURIComponent(query)}`, {
        method: 'GET',
        headers: {
            'Content-Type': 'application/json'
        }
    });

    if (!res.ok && res.status !== 404) {
        throw new Error(`HTTP error! status: ${res.status}`);
    }
    const data = await res.json();

    resultsTable.id = 'searchResults';

    const headerRow = resultsTable.insertRow();
    const nameHeader = document.createElement('th');
    nameHeader.textContent = 'Cafe Name';
    const urlHeader = document.createElement('th');
    urlHeader.textContent = 'Website';
    const locationHeader = document.createElement('th');
    locationHeader.textContent = 'Location';
    const ratingHeader = document.createElement('th');
    ratingHeader.textContent = 'Rating';
    headerRow.appendChild(nameHeader);
    headerRow.appendChild(urlHeader);
    headerRow.appendChild(locationHeader);
    headerRow.appendChild(ratingHeader);

    if (data.results.length === 0 || data.results == undefined || res.status === 404) {
        const noResultsRow = resultsTable.insertRow();
        const noResultsCell = noResultsRow.insertCell();
        noResultsCell.colSpan = 4;
        noResultsCell.textContent = 'No cafes found.';
        return;
    }else {

        // Create table headers
        // Populate table with new results
        data.results.forEach(cafe => {
            const row = resultsTable.insertRow();
            const nameCell = row.insertCell();
            const nameLinkElement = document.createElement('a');
            nameLinkElement.setAttribute('href', 'cafe.html?cafe=' + cafe.rowid);
            nameLinkElement.innerText = cafe.cafe_name;
            nameCell.appendChild(nameLinkElement);
            const urlCell = row.insertCell();
            const urlLinkElement = document.createElement('a');
            urlLinkElement.setAttribute('href', cafe.website_url);
            urlLinkElement. innerText = cafe.website_url;
            urlCell.appendChild(urlLinkElement);
            const locationCell = row.insertCell();
            const addressElement = document.createElement('address');
            addressElement.innerText = cafe.full_address;
            locationCell.appendChild(addressElement);
            const ratingCell = row.insertCell();
            if(cafe.rating){

                ratingCell.innerText = cafe.rating.toFixed(1) + "/5.0";

            } else{
        
                ratingCell.innerText = "*/5.0";
            }   
        });
    }

    resultsSection.style.visibility = 'visible';

    return 0;

});