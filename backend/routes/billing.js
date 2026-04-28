const express = require('express');
const router = express.Router();
const db = require('../database');
const { verifyToken, authorizeRole } = require('../middleware/auth');

// Generate Bill (Admin or Doctor)
router.post('/', verifyToken, authorizeRole('admin', 'doctor'), (req, res) => {
    const { appointmentId, patientId, amount } = req.body;
    db.run(`INSERT INTO Billing (appointmentId, patientId, amount, paymentStatus) VALUES (?, ?, ?, 'Unpaid')`,
        [appointmentId, patientId, amount], function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.status(201).json({ message: 'Bill generated successfully', billingId: this.lastID });
        }
    );
});

// Get bills (Patient sees theirs, Admin sees all)
router.get('/', verifyToken, (req, res) => {
    let query = `SELECT Billing.*, Appointments.date, Appointments.time, Doctors.name as doctorName 
                 FROM Billing 
                 JOIN Appointments ON Billing.appointmentId = Appointments.id
                 JOIN Doctors ON Appointments.doctorId = Doctors.id`;
    let params = [];

    if (req.user.role === 'patient') {
        query += ` WHERE Billing.patientId = ?`;
        params.push(req.user.id);
    }

    db.all(query, params, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// Pay Bill (Patient)
router.put('/:id/pay', verifyToken, authorizeRole('patient'), (req, res) => {
    db.run(`UPDATE Billing SET paymentStatus = 'Paid' WHERE id = ? AND patientId = ?`,
        [req.params.id, req.user.id], function(err) {
            if (err) return res.status(500).json({ error: err.message });
            if (this.changes === 0) return res.status(404).json({ message: 'Bill not found or unauthorized' });
            res.json({ message: 'Bill paid successfully' });
        }
    );
});

module.exports = router;
