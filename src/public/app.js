'use strict';

//client side

const loginform = document.getElementById('loginForm');

/*loginform.onsubmit = function(event) {
    event.preventDefault();
    // Add login logic here

    console.log('Login submitted');
};*/

const searchform = document.getElementById('searchForm');

// Handle search form submission without getting:
// Uncaught TypeError: can't access property "onsubmit",
// searchform is undefined
searchform.addEventListener('submit', async function(event) {

    event.preventDefault();

    console.log('Search submitted');
    console.log(this.search.value);
    window.open("search.html?search=" + encodeURIComponent(this.search.value), "_self");
    return;
});