import { products } from "./data.js";
import express from "express";

const app = express();

app.get("/", (req, res) => {
    res.send(`
        <h1>home page</h1>
        <a href="/api/products">browse products</a>
    `);
});

app.get("/api/products", (req, res) => {
    const items = products.map(({ reviews, description, ...rest }) => rest);

    res.status(200).json({
        count: items.length,
        data: items
    });
});

// Query string route: must come BEFORE the dynamic /:id route,
// otherwise "query" would be treated as an id.
// Example: /api/products/query?search=phone&limit=3
app.get("/api/products/query", (req, res) => {
    const { search, limit } = req.query;

    console.log("search:", search);
    console.log("limit:", limit);

    let sortedProducts = [...products]; // copy all products

    if (search) {
        sortedProducts = sortedProducts.filter((item) =>
            item.name.toLowerCase().includes(search.toLowerCase())
        );
    }

    if (limit) {
        sortedProducts = sortedProducts.slice(0, Number(limit));
    }

    if (sortedProducts.length < 1) {
        return res.status(200).json({
            status: true,
            count: 0,
            data: []
        });
    }

    res.status(200).json({
        status: true,
        count: sortedProducts.length,
        data: sortedProducts
    });
});

// Dynamic URL
app.get("/api/products/:id", (req, res) => {
    const { id } = req.params;

    const p = products.find((item) => item.id === Number(id));

    if (p) {
        res.status(200).json({
            status: true,
            data: p
        });
    } else {
        res.status(404).json({
            status: false,
            message: "Product not found"
        });
    }
});

// 404 handler: always after all routes
app.use((req, res) => {
    res.status(404).send("Route not found");
});

// listen: always last
app.listen(3333, () => {
    console.log("prg4 is running...");
});