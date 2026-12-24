# Roast-My.Coffee

Roast-My.Coffee is a full-stack web application for discovering, adding, and reviewing coffee shops and menu items. It was built as a web development final project.

Users can search for cafés, browse highly rated locations, view café and menu information, and submit a new café with menu items through a web form.

## Features

- Search cafés by name, website, or address
- Full-text search powered by SQLite FTS5
- Browse highly rated cafés
- View café details and menu items
- Add a café and its menu through a form
- Responsive frontend built with semantic HTML and CSS
- REST-style JSON API
- SQLite database generated from a version-controlled SQL schema
- Sample café, menu, and review data included for demonstration

## Tech Stack

- HTML
- CSS
- JavaScript
- Node.js
- Express
- SQLite
- better-sqlite3

## Getting Started

Install the root dependencies:

```bash
npm install
```

Install the server dependencies:

```bash
cd src
npm install
```

Start the server:

```bash
node main.js
```

The application runs on port `4000` by default:

```text
http://localhost:4000
```

Set the `PORT` environment variable to use a different port.

## Database

The SQLite database is generated from `src/schema.sql` when the server starts. Generated `.db` files are excluded from version control.

The schema includes tables for:

- Cafés
- Café reviews
- Menu items
- Menu-item reviews
- Full-text café search

## API Routes

| Method | Route | Description |
| --- | --- | --- |
| `POST` | `/api/v1/cafes/new` | Add a café and menu items |
| `GET` | `/api/v1/cafes/search/:query` | Search cafés |
| `GET` | `/api/v1/cafes/hot` | List highly rated cafés |
| `GET` | `/api/v1/cafes/:cafe_id/data` | Get café details |
| `GET` | `/api/v1/cafes/:cafe_id/menu` | Get a café’s menu |

## Project Structure

```text
.
├── package.json
└── src
    ├── main.js
    ├── package.json
    ├── schema.sql
    ├── public
    │   ├── index.html
    │   ├── search.html
    │   ├── cafe.html
    │   ├── hot_coffee.html
    │   ├── new_cafe.html
    │   └── styles.css
    └── wip
```

## Status

This was developed as a class final project. User authentication and some review functionality remain works in progress.

