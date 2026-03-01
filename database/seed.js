const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Connect to the existing database
const dbPath = path.resolve(__dirname, 'university.db');
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error connecting to database:', err.message);
    } else {
        console.log('Connected to university.db for seeding.');
    }
});

// Course data from the assignment
const courses = [
    ['CS101', 'Intro Programming', 3, 'Learn Python basics', 'Fall 2024'],
    ['BIO120', 'General Biology', 3, 'Introduction to biological principles', 'Fall 2024'],
    ['MATH150', 'Calculus I', 4, 'Basic calculus', 'Fall 2024'],
    ['ENG101', 'Composition I', 3, 'Academic writing and critical thinking', 'Spring 2025'],
    ['MF210', 'Thermodynamics', 3, 'Principles of thermodynamics and heat transfer', 'Spring 2025'],
    ['PHYS201', 'Physics II', 4, 'Electricity, magnetism, and modern physics', 'Spring 2025'],
    ['CS201', 'Data Structures', 4, 'Study of fundamental data structures and algorithms', 'Spring 2025']
];

const insertSQL = `INSERT INTO courses (courseCode, title, credits, description, semester) 
                   VALUES (?, ?, ?, ?, ?)`;

// Use a series to insert all courses
db.serialize(() => {
    // Optional: Clear existing data to avoid duplicates (useful for re-seeding)
    db.run('DELETE FROM courses', (err) => {
        if (err) {
            console.error('Error clearing table:', err.message);
        } else {
            console.log('Cleared existing courses.');
        }
    });

    // Insert each course
    courses.forEach((course) => {
        db.run(insertSQL, course, function(err) {
            if (err) {
                console.error('Error inserting course:', err.message);
            } else {
                console.log(`Inserted course: ${course[1]} with ID ${this.lastID}`);
            }
        });
    });
});

// Close the database connection after all operations are queued
db.close((err) => {
    if (err) {
        console.error('Error closing database:', err.message);
    } else {
        console.log('Database seeded successfully and connection closed.');
    }
});