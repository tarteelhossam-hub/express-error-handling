const express = require('express');
const app = express();

app.use(express.json());

let books = [
    { id: 1, title: "One Piece", author: "Oda" },
    { id: 2, title: "Detective Conan", author: "Gosho" }
];

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const checkRandomError = () => {
    if (Math.random() < 0.2) {
        throw new Error("Database query failed!");
    }
};

const asyncHandler = (fn) => {
    return (req, res, next) => {
        fn(req, res, next).catch(next);
    };
};

app.get('/books', asyncHandler(async (req, res) => {
    await delay(1000);
    checkRandomError();
    res.status(200).json({ status: 'success', data: books });
}));

app.get('/books/:id', asyncHandler(async (req, res) => {
    await delay(1000);
    checkRandomError();

    const book = books.find(b => b.id === parseInt(req.params.id));
    
    if (!book) {
        const error = new Error("Book not found!");
        error.statusCode = 404;
        throw error;
    }
    res.status(200).json({ status: 'success', data: book });
}));

app.post('/books', asyncHandler(async (req, res) => {
    await delay(1000);
    checkRandomError();

    const newBook = {
        id: books.length + 1,
        title: req.body.title
    };
    
    books.push(newBook);
    res.status(201).json({ status: 'success', data: newBook });
}));

app.all('*', (req, res, next) => {
    const error = new Error(`Can't find ${req.originalUrl} on this server!`);
    error.statusCode = 404;
    next(error);
});

app.use((err, req, res, next) => {
    const statusCode = err.statusCode || 500;
    const status = statusCode === 404 ? 'fail' : 'error';

    res.status(statusCode).json({
        status: status,
        message: err.message || "Something went wrong!"
    });
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});