// Import the sqlite3 package
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Create a new database called university.db
// The database will be created in the same directory as this script
const dbPath = path.resolve(__dirname, 'university.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error creating database:', err.message);
    } else {
        console.log('Database created successfully at:', dbPath);
    }
});

// Define the courses table using SQL CREATE TABLE command
// The table has the columns and data types shown in the diagram
const createTableSQL = `
    CREATE TABLE IF NOT EXISTS courses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        courseCode TEXT NOT NULL,
        title TEXT NOT NULL,
        credits INTEGER NOT NULL,
        description TEXT,
        semester TEXT NOT NULL
    )
`;

// Execute the CREATE TABLE command
db.run(createTableSQL, (err) => {
    if (err) {
        console.error('Error creating table:', err.message);
    } else {
        console.log('Courses table created successfully with the following structure:');
        console.log('  - id (INTEGER PRIMARY KEY)');
        console.log('  - courseCode (TEXT)');
        console.log('  - title (TEXT)');
        console.log('  - credits (INTEGER)');
        console.log('  - description (TEXT)');
        console.log('  - semester (TEXT)');
    }
});

// Close the database connection
db.close((err) => {
    if (err) {
        console.error('Error closing database:', err.message);
    } else {
        console.log('Database connection closed successfully.');
    }
});