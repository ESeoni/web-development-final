/*Issues with primary keys on server reastart, unsure what the problem is.
Delete db and restart to test. Commented out elements may be used later.*/


/*For testing, comment out or delete in production*/
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS cafes;
DROP TABLE IF EXISTS cafe_reviews;
DROP TABLE IF EXISTS cafe_items;
DROP TABLE IF EXISTS item_reviews;
DROP TABLE IF EXISTS cafe_search;

/*CREATE TABLE IF NOT EXISTS users (
    user_id VARCHAR(32) PRIMARY KEY NOT NULL UNIQUE DEFAULT (HEX(RANDOMBLOB(16))),
    username VARCHAR(32) NOT NULL UNIQUE,
    email VARCHAR(254) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);*/

CREATE TABLE IF NOT EXISTS cafes (
    cafe_id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL UNIQUE,
    cafe_name VARCHAR(100) NOT NULL,
    street_address VARCHAR(200),
    city VARCHAR(100),
    zip_code VARCHAR(20),
    state_territory VARCHAR(3),
    country VARCHAR(100),
    website_url VARCHAR(2083),
    /*full_address VARCHAR(423) D (concat_ws(', ', ifnull(street_address, ''), ifnull(city, ''), ifnull(state_territory, ''), ifnull(zip_code, ''), ifnull(country, '')))
    search_data VARCHAR(523) DEFAULT (concat_ws(', ', cafe_name, ifnull(full_address, ''))),*/
    verified_by_roastmycoffee BOOLEAN DEFAULT 0,
    claimed_by_owner BOOLEAN DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS cafe_reviews (
    cafe_review_id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL UNIQUE,
    cafe_id INTEGER NOT NULL,
    /*user_id VARCHAR(32) NOT NULL,*/
    rating SHORT NOT NULL CHECK(rating >= 1 AND rating <= 5),
    comment VARCHAR(2000),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (cafe_id) REFERENCES cafes(cafe_id)/*,
    FOREIGN KEY (user_id) REFERENCES users(user_id)*/
);

CREATE TABLE IF NOT EXISTS cafe_items (
    item_id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL UNIQUE,
    cafe_id INTEGER NOT NULL,
    item_name VARCHAR(100) NOT NULL,
    item_price DECIMAL(10, 2),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (cafe_id) REFERENCES cafes(cafe_id)
);

CREATE TABLE IF NOT EXISTS item_reviews (
    item_review_id INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL UNIQUE,
    item_id INTEGER NOT NULL,
    cafe_id INTEGER NOT NULL,
    /*user_id VARCHAR(32) NOT NULL,*/
    rating INTEGER NOT NULL CHECK(rating >= 1 AND rating <= 5),
    comment VARCHAR(2000),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (item_id) REFERENCES cafe_items(item_id),
    FOREIGN KEY (cafe_id) REFERENCES cafes(cafe_id)/*,
    FOREIGN KEY (user_id) REFERENCES users(user_id)*/
);

CREATE VIRTUAL TABLE IF NOT EXISTS cafe_search USING fts5(
    cafe_name,
    website_url,
    full_address,
    rating
);




/*Sample Content: Remove if unused*/

INSERT INTO cafes (cafe_name, website_url, street_address, city, zip_code, state_territory, country) VALUES
    ('SAMPLE: Brewed Awakening', 'https://example.com', '123 Java St', 'Beanville', '12345', 'CA', 'United States of America'),
    ('SAMPLE: Dakota State University', 'https://dsu.edu', '820 N Washington Ave.', 'Madison', '57042', 'SD', 'United States of America'),
    ('SAMPLE: Five & Hoek Coffee', 'https://fiveandhoek.com/', '112B N. Main St', 'Wheaton', '60187', 'IL', 'United States of America');

INSERT INTO cafe_reviews (cafe_id, rating, comment) VALUES
    (1, 5, 'SAMPLE: YUM!'),
    (1, 3, 'SAMPLE: meh'),
    (2, 4, 'SAMPLE: Little on the burnt side but pretty okay with cream and sugar.'),
    (2, 5, 'SAMPLE: LOVED it!'),
    (3, 5, 'SAMPLE');

INSERT INTO cafe_items (cafe_id, item_name, item_price) VALUES
    (1, 'The Sampler', 0),
    (1, 'SAMPLE: Brewed Rude', 99),
    (3, 'SAMPLE: Caravan House Blend', 19),
    (3, 'SAMPLE: Christmas Vacation Blend', 23),
    (3, 'SAMPLE: The 50', 21);

INSERT INTO item_reviews (item_id, cafe_id, rating, comment) VALUES
    (2, 1, 1, 'SAMPLE: Cannot afford it'),
    (5, 3, 1, 'SAMPLE: Makes me jittery'),
    (5, 3, 5, 'SAMPLE: How would I wake up without it?'),
    (4, 3, 5, 'SAMPLE Been looking forward to it all semester!');


/*End Sample Content*/

/*From here: https://sqlite.org/lang_upsert.html*/
INSERT INTO cafe_search (rowid, cafe_name, full_address) SELECT cafe_id, cafe_name, concat_ws(', ', ifnull(street_address, ''), ifnull(city, ''), ifnull(state_territory, ''), ifnull(zip_code, ''), ifnull(country, '')) FROM cafes;
