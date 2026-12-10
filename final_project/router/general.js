const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

const BASE_URL = "http://localhost:5000";


// Register a new user
public_users.post("/register", (req,res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({message: "Username and password are required"});
    }
    if (!isValid(username)) {
        return res.status(409).json({message: "User already exists"});
    }

    users.push({ username, password });
    return res.status(200).json({message: "User successfully registered. Now you can login"});
});

// Get the book list available in the shop
public_users.get('/',function (req, res) {
    return res.status(200).send(JSON.stringify(books, null, 4));
});

// Get book details based on ISBN
public_users.get('/isbn/:isbn',function (req, res) {
    const isbn = req.params.isbn;
    if (books[isbn]) {
        return res.status(200).json(books[isbn]);
    }
    return res.status(404).json({message: "Book not found for ISBN " + isbn});
 });
  
// Get book details based on author
public_users.get('/author/:author',function (req, res) {
    const author = req.params.author.toLowerCase();
    const result = Object.keys(books)
        .filter((isbn) => books[isbn].author.toLowerCase() === author)
        .map((isbn) => ({ isbn, ...books[isbn] }));

    if (result.length > 0) {
        return res.status(200).json({ booksbyauthor: result });
    }
    return res.status(404).json({message: "No books found for author " + req.params.author});
});

// Get all books based on title
public_users.get('/title/:title',function (req, res) {
    const title = req.params.title.toLowerCase();
    const result = Object.keys(books)
        .filter((isbn) => books[isbn].title.toLowerCase() === title)
        .map((isbn) => ({ isbn, ...books[isbn] }));

    if (result.length > 0) {
        return res.status(200).json({ booksbytitle: result });
    }
    return res.status(404).json({message: "No books found for title " + req.params.title});
});

//  Get book review
public_users.get('/review/:isbn',function (req, res) {
    const isbn = req.params.isbn;
    if (books[isbn]) {
        return res.status(200).json(books[isbn].reviews);
    }
    return res.status(404).json({message: "Book not found for ISBN " + isbn});
});


/* ------------------------------------------------------------------
 * Tasks 10-13: Retrieve books using Axios with Promise callbacks
 * or async/await. These call the routes defined above.
 * ------------------------------------------------------------------ */

// Task 10: Get all books - using an async callback function (async/await)
const getAllBooks = async () => {
    const response = await axios.get(`${BASE_URL}/`);
    return response.data;
};

// Task 11: Search by ISBN - using Promise callbacks
const getBookByISBN = (isbn) => {
    return axios.get(`${BASE_URL}/isbn/${encodeURIComponent(isbn)}`)
        .then((response) => response.data);
};

// Task 12: Search by author - using async/await
const getBooksByAuthor = async (author) => {
    const response = await axios.get(`${BASE_URL}/author/${encodeURIComponent(author)}`);
    return response.data;
};

// Task 13: Search by title - using Promise callbacks
const getBooksByTitle = (title) => {
    return axios.get(`${BASE_URL}/title/${encodeURIComponent(title)}`)
        .then((response) => response.data);
};

// Helper to send an Axios result or error back to the client
const sendError = (res, error) => {
    const status = error.response ? error.response.status : 500;
    const message = error.response ? error.response.data : { message: error.message };
    return res.status(status).json(message);
};

public_users.get('/async/books', async (req, res) => {
    try {
        return res.status(200).json(await getAllBooks());
    } catch (error) {
        return sendError(res, error);
    }
});

public_users.get('/async/isbn/:isbn', (req, res) => {
    getBookByISBN(req.params.isbn)
        .then((data) => res.status(200).json(data))
        .catch((error) => sendError(res, error));
});

public_users.get('/async/author/:author', async (req, res) => {
    try {
        return res.status(200).json(await getBooksByAuthor(req.params.author));
    } catch (error) {
        return sendError(res, error);
    }
});

public_users.get('/async/title/:title', (req, res) => {
    getBooksByTitle(req.params.title)
        .then((data) => res.status(200).json(data))
        .catch((error) => sendError(res, error));
});

module.exports.general = public_users;
module.exports.getAllBooks = getAllBooks;
module.exports.getBookByISBN = getBookByISBN;
module.exports.getBooksByAuthor = getBooksByAuthor;
module.exports.getBooksByTitle = getBooksByTitle;
