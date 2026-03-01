const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const port = 3000;

// Middleware to parse JSON bodies
app.use(express.json());

// Database connection
const dbPath = path.resolve(__dirname, 'database', 'university.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database:', err.message);
    } else {
        console.log('Connected to the SQLite database.');
    }
});

// --- API Endpoints ---

// GET /api/courses - Select all courses
app.get('/api/courses', (req, res) => {
    const sql = 'SELECT * FROM courses';
    db.all(sql, [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

// GET /api/courses/:id - Select course by ID
app.get('/api/courses/:id', (req, res) => {
    const id = req.params.id;
    const sql = 'SELECT * FROM courses WHERE id = ?';
    
    db.get(sql, [id], (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        if (!row) {
            res.status(404).json({ message: 'Course not found' });
            return;
        }
        res.json(row);
    });
});

// POST /api/courses - Insert new course
app.post('/api/courses', (req, res) => {
    const { courseCode, title, credits, description, semester } = req.body;
    
    // Basic validation
    if (!courseCode || !title || !credits || !description || !semester) {
        res.status(400).json({ error: 'All fields are required' });
        return;
    }

    const sql = `INSERT INTO courses (courseCode, title, credits, description, semester) 
                 VALUES (?, ?, ?, ?, ?)`;
    
    db.run(sql, [courseCode, title, credits, description, semester], function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        
        // Fetch the newly created course to return it
        db.get('SELECT * FROM courses WHERE id = ?', [this.lastID], (err, row) => {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.status(201).json(row);
        });
    });
});

// PUT /api/courses/:id - Update existing course
app.put('/api/courses/:id', (req, res) => {
    const id = req.params.id;
    const { courseCode, title, credits, description, semester } = req.body;
    
    // Basic validation
    if (!courseCode || !title || !credits || !description || !semester) {
        res.status(400).json({ error: 'All fields are required' });
        return;
    }

    const sql = `UPDATE courses 
                 SET courseCode = ?, title = ?, credits = ?, description = ?, semester = ?
                 WHERE id = ?`;
    
    db.run(sql, [courseCode, title, credits, description, semester, id], function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        
        if (this.changes === 0) {
            res.status(404).json({ message: 'Course not found' });
            return;
        }
        
        // Fetch the updated course
        db.get('SELECT * FROM courses WHERE id = ?', [id], (err, row) => {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json(row);
        });
    });
});

// DELETE /api/courses/:id - Delete course
app.delete('/api/courses/:id', (req, res) => {
    const id = req.params.id;
    const sql = 'DELETE FROM courses WHERE id = ?';
    
    db.run(sql, [id], function(err) {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        
        if (this.changes === 0) {
            res.status(404).json({ message: 'Course not found' });
            return;
        }
        
        res.status(200).json({ message: 'Course deleted successfully' });
    });
});

// Start server
app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});

// Close database connection when the process is terminated
process.on('SIGINT', () => {
    db.close((err) => {
        if (err) {
            console.error('Error closing database:', err.message);
        } else {
            console.log('Database connection closed.');
        }
        process.exit(0);
    });
});