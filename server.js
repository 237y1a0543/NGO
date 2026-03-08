const express = require('express');
const path = require('path');
const cors = require('cors');
const db = require('./database');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Get all transactions with donor names
app.get('/api/transactions', (req, res) => {
    const sql = `
        SELECT t.*, d.name as donor_name 
        FROM transactions t 
        JOIN donors d ON t.donor_id = d.id 
        ORDER BY t.tdate DESC
    `;
    db.all(sql, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// Get all projects
app.get('/api/projects', (req, res) => {
    db.all("SELECT * FROM projects", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// Get summary stats
app.get('/api/stats', (req, res) => {
    const stats = {};
    db.get("SELECT SUM(impacted_citizens) as total FROM projects", (err, row) => {
        stats.impactedCitizens = row.total || 0;
        db.get("SELECT COUNT(*) as total FROM projects WHERE status = 'RUNNING'", (err, row) => {
            stats.activeProjects = row.total || 0;
            db.get("SELECT SUM(amount) as total FROM transactions", (err, row) => {
                stats.annualBudget = row.total || 0;
                db.get("SELECT COUNT(*) as total FROM donors", (err, row) => {
                    stats.totalDonors = row.total || 0;
                    res.json(stats);
                });
            });
        });
    });
});

// Submit a new donation
app.post('/api/donate', (req, res) => {
    const { name, email, amount, activity_type } = req.body;
    if (!name || !email || !amount) {
        return res.status(400).json({ error: 'Name, email and amount are required.' });
    }

    // Insert or find donor by email
    db.get("SELECT id FROM donors WHERE email = ?", [email], (err, donor) => {
        if (err) return res.status(500).json({ error: err.message });

        if (donor) {
            // Donor exists — add transaction
            db.run(
                "INSERT INTO transactions (donor_id, amount, activity_type, status) VALUES (?, ?, ?, 'COMPLETED')",
                [donor.id, amount, activity_type || 'General Donation'],
                function(err) {
                    if (err) return res.status(500).json({ error: err.message });
                    res.json({ success: true, donor_id: donor.id, transaction_id: this.lastID });
                }
            );
        } else {
            // New donor — insert donor then transaction
            db.run(
                "INSERT INTO donors (name, email) VALUES (?, ?)",
                [name, email],
                function(err) {
                    if (err) return res.status(500).json({ error: err.message });
                    const donor_id = this.lastID;
                    db.run(
                        "INSERT INTO transactions (donor_id, amount, activity_type, status) VALUES (?, ?, ?, 'COMPLETED')",
                        [donor_id, amount, activity_type || 'General Donation'],
                        function(err) {
                            if (err) return res.status(500).json({ error: err.message });
                            res.json({ success: true, donor_id, transaction_id: this.lastID });
                        }
                    );
                }
            );
        }
    });
});

// Get all donors
app.get('/api/donors', (req, res) => {
    const sql = `
        SELECT d.*, COALESCE(SUM(t.amount), 0) as total_donated
        FROM donors d
        LEFT JOIN transactions t ON d.id = t.donor_id
        GROUP BY d.id
        ORDER BY total_donated DESC
    `;
    db.all(sql, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
