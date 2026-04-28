const express = require('express');
const router = express.Router();
const db = require('../database');
const { verifyToken, authorizeRole } = require('../middleware/auth');

// Get all doctors (Anyone logged in can see to book appointment)
router.get('/', verifyToken, (req, res) => {
    db.all(`SELECT id, name, email, specialization, availableDays FROM Doctors`, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// Update doctor availability (Only that doctor can update)
router.put('/:id/availability', verifyToken, authorizeRole('doctor'), (req, res) => {
    if (req.user.id !== parseInt(req.params.id)) return res.status(403).json({ message: 'Forbidden' });
    
    const { availableDays } = req.body;
    db.run(`UPDATE Doctors SET availableDays = ? WHERE id = ?`, [availableDays, req.params.id], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Availability updated successfully' });
    });
});

module.exports = router;
