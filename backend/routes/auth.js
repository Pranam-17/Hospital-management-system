const express = require('express');
const router = express.Router();
const db = require('../database');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Register
router.post('/register', async (req, res) => {
    const { role, name, email, password, age, contact, specialization, availableDays } = req.body;
    
    if (!['patient', 'doctor', 'admin'].includes(role)) {
        return res.status(400).json({ message: 'Invalid role specified.' });
    }

    try {
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        if (role === 'patient') {
            db.run(`INSERT INTO Patients (name, email, passwordHash, age, contact) VALUES (?, ?, ?, ?, ?)`,
                [name, email, hashedPassword, age, contact],
                function(err) {
                    if (err) return res.status(400).json({ message: 'User already exists or validation failed.', error: err.message });
                    res.status(201).json({ message: 'Patient registered successfully', id: this.lastID });
                });
        } else if (role === 'doctor') {
            db.run(`INSERT INTO Doctors (name, email, passwordHash, specialization, availableDays) VALUES (?, ?, ?, ?, ?)`,
                [name, email, hashedPassword, specialization, availableDays],
                function(err) {
                    if (err) return res.status(400).json({ message: 'Doctor already exists or validation failed.', error: err.message });
                    res.status(201).json({ message: 'Doctor registered successfully', id: this.lastID });
                });
        } else if (role === 'admin') {
            db.run(`INSERT INTO Admins (name, email, passwordHash) VALUES (?, ?, ?)`,
                [name, email, hashedPassword],
                function(err) {
                    if (err) return res.status(400).json({ message: 'Admin already exists or validation failed.', error: err.message });
                    res.status(201).json({ message: 'Admin registered successfully', id: this.lastID });
                });
        }
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
});

// Login
router.post('/login', (req, res) => {
    const { role, email, password } = req.body;

    if (!['patient', 'doctor', 'admin'].includes(role)) {
        return res.status(400).json({ message: 'Invalid role specified.' });
    }

    let tableName = '';
    if (role === 'patient') tableName = 'Patients';
    else if (role === 'doctor') tableName = 'Doctors';
    else if (role === 'admin') tableName = 'Admins';

    db.get(`SELECT * FROM ${tableName} WHERE email = ?`, [email], async (err, user) => {
        if (err) return res.status(500).json({ message: 'Server error', error: err.message });
        if (!user) return res.status(400).json({ message: 'Invalid credentials.' });

        const isMatch = await bcrypt.compare(password, user.passwordHash);
        if (!isMatch) return res.status(400).json({ message: 'Invalid credentials.' });

        const token = jwt.sign(
            { id: user.id, email: user.email, role: role, name: user.name },
            process.env.JWT_SECRET || 'fallback_secret',
            { expiresIn: '24h' }
        );

        res.json({
            token,
            user: { id: user.id, name: user.name, email: user.email, role: role }
        });
    });
});

module.exports = router;
