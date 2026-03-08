const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'ngo.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
    // Create Donors table
    db.run(`CREATE TABLE IF NOT EXISTS donors (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE,
        phone TEXT,
        city TEXT
    )`);

    // Create Transactions table
    db.run(`CREATE TABLE IF NOT EXISTS transactions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        donor_id INTEGER,
        amount REAL NOT NULL,
        tdate DATETIME DEFAULT CURRENT_TIMESTAMP,
        activity_type TEXT,
        status TEXT,
        FOREIGN KEY (donor_id) REFERENCES donors(id)
    )`);

    // Create Projects table
    db.run(`CREATE TABLE IF NOT EXISTS projects (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT,
        status TEXT,
        budget REAL,
        impacted_citizens INTEGER
    )`);

    // Seed Data
    db.get("SELECT COUNT(*) as count FROM donors", (err, row) => {
        if (row.count === 0) {
            const stmt = db.prepare("INSERT INTO donors (name, email, phone, city) VALUES (?, ?, ?, ?)");
            stmt.run("Rajesh Kumar", "rajesh@example.com", "9876543210", "Mumbai");
            stmt.run("Priya Sharma", "priya@example.com", "9876543211", "Delhi");
            stmt.run("Amit Patel", "amit@example.com", "9876543212", "Ahmedabad");
            stmt.finalize();

            const transStmt = db.prepare("INSERT INTO transactions (donor_id, amount, activity_type, status) VALUES (?, ?, ?, ?)");
            transStmt.run(1, 15000, "Public Welfare Distribution", "COMPLETED");
            transStmt.run(2, 5000, "Volunteer Training Session", "COMPLETED");
            transStmt.run(3, 25000, "Asset Procurement", "COMPLETED");
            transStmt.run(1, 10000, "Emergency Relief", "COMPLETED");
            transStmt.finalize();

            const projStmt = db.prepare("INSERT INTO projects (name, description, status, budget, impacted_citizens) VALUES (?, ?, ?, ?, ?)");
            projStmt.run("Urban Cleanliness", "Cleaning city parks and streets", "RUNNING", 500000, 120000);
            projStmt.run("Rural Education", "Providing books and computers to village schools", "RUNNING", 300000, 50000);
            projStmt.run("Healthcare Camp", "Monthly free health checkups", "PLANNING", 200000, 10000);
            projStmt.finalize();
            
            console.log("Database seeded successfully.");
        }
    });
});

module.exports = db;
