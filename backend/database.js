const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'hospital.db');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database', err.message);
    } else {
        console.log('Connected to the SQLite database.');
        
        // Enable foreign keys
        db.run('PRAGMA foreign_keys = ON;');

        // Patients Table
        db.run(`CREATE TABLE IF NOT EXISTS Patients (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            passwordHash TEXT NOT NULL,
            age INTEGER,
            contact TEXT,
            medicalHistory TEXT,
            createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);

        // Doctors Table
        db.run(`CREATE TABLE IF NOT EXISTS Doctors (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            passwordHash TEXT NOT NULL,
            specialization TEXT,
            availableDays TEXT,
            createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);

        // Appointments Table
        db.run(`CREATE TABLE IF NOT EXISTS Appointments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            patientId INTEGER,
            doctorId INTEGER,
            date TEXT NOT NULL,
            time TEXT NOT NULL,
            status TEXT DEFAULT 'Pending' CHECK (status IN ('Pending', 'Confirmed', 'Completed', 'Cancelled')),
            diagnosis TEXT,
            createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(patientId) REFERENCES Patients(id) ON DELETE CASCADE,
            FOREIGN KEY(doctorId) REFERENCES Doctors(id) ON DELETE CASCADE
        )`);

        // Billing Table
        db.run(`CREATE TABLE IF NOT EXISTS Billing (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            appointmentId INTEGER,
            patientId INTEGER,
            amount REAL NOT NULL,
            paymentStatus TEXT DEFAULT 'Unpaid' CHECK (paymentStatus IN ('Unpaid', 'Paid', 'Refunded')),
            createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY(appointmentId) REFERENCES Appointments(id) ON DELETE CASCADE,
            FOREIGN KEY(patientId) REFERENCES Patients(id) ON DELETE CASCADE
        )`);
        
        // Admins Table
        db.run(`CREATE TABLE IF NOT EXISTS Admins (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            passwordHash TEXT NOT NULL,
            createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
        )`);
    }
});

module.exports = db;
