// Import packages
const express = require("express");
const sqlite3 = require("sqlite3").verbose();

// Create Express application
const app = express();

// Middleware
app.use(express.json());
app.use(express.static("public"));

// Create SQLite database
const db = new sqlite3.Database("./coffee.db", (err) => {

    if (err) {
        console.log("Database connection failed!");
    } else {
        console.log("Database connected successfully!");
    }

});


// Create coffee table
db.run(`
    CREATE TABLE IF NOT EXISTS coffees (

        id INTEGER PRIMARY KEY AUTOINCREMENT,

        name TEXT NOT NULL,

        votes INTEGER DEFAULT 0

    )
`, (err) => {

    if (err) {
        console.log("Table creation failed:", err.message);
        return;
    }

    console.log("Coffee table ready!");

    // Check existing coffee items
    db.get(
        "SELECT COUNT(*) AS count FROM coffees",
        (err, row) => {

            if (err) {
                console.log(err.message);
                return;
            }

            // Insert sample coffees only once
            if (row.count === 0) {

                const coffees = [
                    "Espresso",
                    "Cappuccino",
                    "Latte",
                    "Americano",
                    "Mocha"
                ];

                const statement = db.prepare(
                    "INSERT INTO coffees (name) VALUES (?)"
                );

                coffees.forEach((name) => {
                    statement.run(name);
                });

                statement.finalize((err) => {

                    if (err) {
                        console.log(err.message);
                        return;
                    }

                    console.log("Coffee items added!");

                    startServer();

                });

            } else {

                startServer();

            }

        }
    );

});


// GET REQUEST
// Display all coffee items

app.get("/api/coffees", (req, res) => {

    db.all(
        "SELECT * FROM coffees",
        (err, rows) => {

            if (err) {
                return res.status(500).json({
                    message: "Unable to get coffee items"
                });
            }

            res.json(rows);

        }
    );

});


// POST REQUEST
// Update coffee vote count

app.post("/api/vote/:id", (req, res) => {

    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            message: "Invalid coffee ID"
        });
    }

    db.run(
        "UPDATE coffees SET votes = votes + 1 WHERE id = ?",
        [id],
        function(err) {

            if (err) {
                return res.status(500).json({
                    message: "Voting failed"
                });
            }

            if (this.changes === 0) {
                return res.status(404).json({
                    message: "Coffee not found"
                });
            }

            // Get updated coffee details
            db.get(
                "SELECT * FROM coffees WHERE id = ?",
                [id],
                (err, coffee) => {

                    if (err) {
                        return res.status(500).json({
                            message: "Unable to get updated vote"
                        });
                    }

                    res.json({

                        message: "Vote submitted successfully!",

                        coffee: coffee

                    });

                }
            );

        }
    );

});


// Start server function

function startServer() {

    app.listen(3000, () => {

        console.log("--------------------------------");

        console.log("Coffee Rating Application Started!");

        console.log("Open http://localhost:3000");

        console.log("--------------------------------");

    });

}