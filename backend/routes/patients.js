const express = require('express');
const router = express.Router();
const db = require('../database');
const { verifyToken, authorizeRole } = require('../middleware/auth');

// Get all patients (Admin only)
router.get('/', verifyToken, authorizeRole('admin'), (req, res) => {
    db.all(`SELECT id, name, email, age, contact, medicalHistory, createdAt FROM Patients`, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// Get patient details by ID
router.get('/:id', verifyToken, (req, res) => {
    // Only patient can view their own details, or admin/doctor
    if (req.user.role === 'patient' && req.user.id !== parseInt(req.params.id)) {
        return res.status(403).json({ message: 'Forbidden' });
    }
    db.get(`SELECT id, name, email, age, contact, medicalHistory, createdAt FROM Patients WHERE id = ?`, [req.params.id], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!row) return res.status(404).json({ message: 'Patient not found' });
        res.json(row);
    });
});

module.exports = router;
