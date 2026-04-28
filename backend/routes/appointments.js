const express = require('express');
const router = express.Router();
const db = require('../database');
const { verifyToken, authorizeRole } = require('../middleware/auth');

// Book Appointment (Patient or Admin)
router.post('/', verifyToken, (req, res) => {
    if (req.user.role !== 'patient' && req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Only patients or admins can book appointments.' });
    }

    const { doctorId, date, time } = req.body;
    const patientId = req.user.role === 'patient' ? req.user.id : req.body.patientId;

    db.run(`INSERT INTO Appointments (patientId, doctorId, date, time, status) VALUES (?, ?, ?, ?, 'Pending')`,
        [patientId, doctorId, date, time],
        function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.status(201).json({ message: 'Appointment booked successfully', appointmentId: this.lastID });
        });
});

// Get appointments for user (Patient sees theirs, Doctor sees theirs, Admin sees all)
router.get('/', verifyToken, (req, res) => {
    let query = `SELECT Appointments.*, Patients.name as patientName, Doctors.name as doctorName 
                 FROM Appointments 
                 JOIN Patients ON Appointments.patientId = Patients.id 
                 JOIN Doctors ON Appointments.doctorId = Doctors.id`;
    let params = [];

    if (req.user.role === 'patient') {
        query += ` WHERE Appointments.patientId = ?`;
        params.push(req.user.id);
    } else if (req.user.role === 'doctor') {
        query += ` WHERE Appointments.doctorId = ?`;
        params.push(req.user.id);
    }

    db.all(query, params, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// Update diagnosis/status (Doctor only)
router.put('/:id', verifyToken, authorizeRole('doctor', 'admin'), (req, res) => {
    const { status, diagnosis } = req.body;
    db.run(`UPDATE Appointments SET status = COALESCE(?, status), diagnosis = COALESCE(?, diagnosis) WHERE id = ?`,
        [status, diagnosis, req.params.id], function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ message: 'Appointment updated successfully' });
        });
});

module.exports = router;
