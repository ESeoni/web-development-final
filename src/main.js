'use strict';

//server side

const dbloader = require('better-sqlite3');
const fs = require('fs');
const path = require('path');
const express = require('express');
//const argon2 = require("argon2")

const db = dbloader(
    path.resolve(__dirname, 'roastmycoffee.db')
);

db.exec('PRAGMA foreign_keys = ON;');

const schema = fs.readFileSync(
    path.resolve(__dirname, './schema.sql'),
    'utf-8'
);

try {
    db.exec(schema);

} catch (e) {
    console.error('Database initialization failed:', e);
    process.exit(1);
}

const app = express();

app.use(express.json());
app.use(express.static(path.resolve(__dirname, './public')));

/*app.get('/api/v1/user/:username', (req, res) => {
    const user = db.prepare('SELECT created_at FROM users WHERE username = ?').get(req.params.username);
    if (user) {
        res.json(user);
    } else {
        res.status(404).json({ error: 'User not found' });
    }
});

app.put('/api/v1/user/new', async (req, res) => {

    const hashedPassword = await argon2.hash(req.body.password);
    console.log('Hashed Password:', hashedPassword);
    const stmt = db.prepare('INSERT INTO users (username, email, password_hash) VALUES (:username, :email, :hashed_password)');
    const info = stmt.put({
        username: req.body.username,
        email: req.body.email,
        hashed_password: hashedPassword
    });

});*/

app.get('/api/v1/cafes', (req, res) => {

});

app.post('/api/v1/cafes/new', (req, res) => {

    try{
        const cafe = db.prepare('INSERT INTO cafes (cafe_name, website_url, street_address, city, state_territory, zip_code, country) VALUES (?, ?, ?, ?, ?, ?, ?)');
        const cafeResults = cafe.run(req.body.cafe_name, req.body.website_url, req.body.street_address, req.body.city, req.body.state_territory, req.body.zip_code, req.body.country);

        const cafe_virt = db.prepare('INSERT INTO cafe_search (rowid, website_url, cafe_name, full_address, rating) VALUES (?, ?, ?, ?, ?)');
        const full_address = `${req.body.street_address}, ${req.body.city}, ${req.body.state_territory}, ${req.body.zip_code}, ${req.body.country}`;
        const cafe_virtResults = cafe_virt.run(cafeResults.lastInsertRowid, req.body.website_url, req.body.cafe_name, full_address, 0);

        const menu = db.prepare('INSERT INTO cafe_items (cafe_id, item_name, item_price) VALUES (?, ?, ?)');
        for (let i = 0; i < req.body.items.length - 1; i++) {

            if(req.body.items[i].trim() === '') continue; // Skip empty items
            const menuResults = menu.run(cafeResults.lastInsertRowid, req.body.items[i], req.body.prices[i]);
        }

        return res.status(201).json({ message: 'Cafe added successfully', cafe_id: cafeResults.lastInsertRowid });
    }catch(e){
        console.error('Error adding cafe:', e);
        return res.status(500).json({ error: 'Failed to add cafe' });
    }
});

app.get('/api/v1/cafes/search/:query', (req, res) => {

    //Search logic from https://sqlite.org/fts5.html

    console.log(decodeURIComponent(req.params.query));

    let searchString;

    try{
        const drop = db.prepare(`DROP TABLE IF EXISTS cafe_search;`);

        const virt = db.prepare(`CREATE VIRTUAL TABLE IF NOT EXISTS cafe_search USING fts5(cafe_name, website_url, full_address, rating)`);
        
        const updt = db.prepare(`INSERT INTO cafe_search (rowid, cafe_name, website_url, full_address, rating) SELECT cafe_id, cafe_name, website_url, concat_ws(', ', ifnull(street_address, ''), ifnull(city, ''), ifnull(state_territory, ''), ifnull(zip_code, ''), ifnull(country, '')) as full_address, (SELECT AVG(rating) FROM cafe_reviews WHERE cafe_reviews.cafe_id = cafes.cafe_id) AS rating FROM cafes`);
       
        const cafes = db.prepare(`SELECT rowid, cafe_name, website_url, full_address, rating FROM cafe_search WHERE cafe_name MATCH ? or website_url MATCH ? OR full_address MATCH ? ORDER BY rank DESC, rating DESC, cafe_name ASC LIMIT 50`);
        let dropResults = drop.run();
        const virtResults = virt.run();
        console.log('Virtual table created');
        const updtResults = updt.run();
        console.log('Data inserted into virtual table');

        try{
            searchString = `${decodeURIComponent(req.params.query)}`;
            console.log('Search String:', searchString);
        }catch(e){
            searchString = `${req.params.query}`;
            console.log('Search String:', searchString);
        }

        searchString = searchString.replace(/'/g, "''"); // Escape single quotes for SQL query
        //searchString = searchString.replace(/"/g, '""'); // Escape double quotes for SQL query
        searchString = searchString.replace(/,/g, ''); // Replace , with spaces
        searchString = `NEAR(${searchString}, 6)`; // FTS5 NEAR operator

        console.log('Final Search String:', searchString);

        const cafes_results = cafes.all(searchString, searchString, searchString);

            try{

                //dropResults = drop.run();

            }catch(e){
                console.error('Failed to drop virtual table:', e);
            }finally{ 
                return res.json({ results: cafes_results });
            }

    }catch(e){
        console.error('Search failed:', e);
        return res.status(500).json({ error: 'Search failed' });
    }
});

app.get('/api/v1/cafes/:cafe_id/data', (req, res) => {

    try {

        const cafe = db.prepare(`SELECT *, (SELECT AVG(rating) FROM cafe_reviews WHERE cafe_reviews.cafe_id = cafes.cafe_id) AS rating FROM cafes WHERE cafe_id = ?`);

        const cafe_results = cafe.get(req.params.cafe_id);

        return res.json({ results: cafe_results });

    } catch(e){

        console.error('Server error:', e);
        return res.status(500).json({ error: 'Server error.' });

    }

});

app.get('/api/v1/cafes/hot', (req, res) => {

    try {
        const cafes = db.prepare(`SELECT cafe_id, website_url, cafe_name, concat_ws(', ', ifnull(street_address, ''), ifnull(city, ''), ifnull(state_territory, ''), ifnull(zip_code, ''), ifnull(country, '')) as full_address, (SELECT AVG(rating) FROM cafe_reviews WHERE cafe_reviews.cafe_id = cafes.rowid) AS rating FROM cafes ORDER BY rating DESC, cafe_name ASC LIMIT 25`);
        const cafes_results = cafes.all();
        return res.json({ results: cafes_results });

    } catch (e) {

        console.error('Server error:', e);
        return res.status(500).json({ error: 'Server error.' });

    }


});

app.get('/api/v1/cafes/:cafe_id/reviews', (req, res) => {


});

app.get('/api/v1/cafes/:cafe_id/menu', (req, res) => {

try {

        const menu = db.prepare(`SELECT *, (SELECT AVG(rating) FROM item_reviews WHERE item_reviews.cafe_id = cafe_items.item_id) AS rating FROM cafe_items WHERE cafe_id = ?`);

        const menu_results = menu.all(req.params.cafe_id);

        return res.json({ results: menu_results });

    } catch(e){

        console.error('Server error:', e);
        return res.status(500).json({ error: 'Server error.' });

    }

});

/*app.put('/api/v1/cafes/:cafe_id/menu/new', (req, res) => {

    try {

        const item = db.prepare(`INSERT INTO cafe_items (cafe_id, item_name, item_price) VALUES (?, ?, ?)`);

        const item_results = cafe.exec(req.params.cafe_id, req.);

        return res.json({ results: cafe_results });

    } catch(e){

        console.error('Server error:', e);
        return res.status(500).json({ error: 'Server error.' });

    }

});*/

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
    console.log(`Coffee brewing on port: ${PORT}`);
});

