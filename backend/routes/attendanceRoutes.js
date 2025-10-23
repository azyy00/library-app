const express = require('express');
const router = express.Router();
const db = require('../config/db');

router.post('/checkin', (req, res) => {
    console.log('Received check-in request:', req.body);
    const { student_id, purpose } = req.body;
    
    if (!student_id || !purpose) {
        return res.status(400).json({ error: 'Student ID and purpose are required' });
    }

    // First get student's database ID
    db.query(
        'SELECT * FROM students WHERE student_id = ?', 
        [student_id], 
        (err, results) => {
            if (err) {
                console.error('Database error finding student:', err);
                return res.status(500).json({ error: 'Database error' });
            }
            
            if (results.length === 0) {
                return res.status(404).json({ error: 'Student not found' });
            }

            const student = results[0];
            console.log('Found student:', student);
            
            // Create attendance record
            const attendance = {
                student_id: student.id,
                purpose: purpose,
                check_in: new Date()
            };

            db.query('INSERT INTO attendance_logs SET ?', attendance, (err, result) => {
                if (err) {
                    console.error('Database error creating attendance:', err);
                    return res.status(500).json({ error: 'Could not create attendance record' });
                }
                
                console.log('Created attendance record:', { id: result.insertId, ...attendance });
                res.status(201).json({
                    id: result.insertId,
                    student_name: `${student.first_name} ${student.last_name}`,
                    ...attendance
                });
            });
        }
    );
});

// Get active attendance records
router.get('/active', (req, res) => {
    const query = `
        SELECT al.*, s.student_id, s.first_name, s.last_name, s.course, s.year_level, s.section
        FROM attendance_logs al
        JOIN students s ON al.student_id = s.id
        WHERE al.check_out IS NULL
        ORDER BY al.check_in DESC
    `;
    
    db.query(query, (err, results) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(results);
    });
});

router.post('/checkout/:id', (req, res) => {
    db.query('UPDATE attendance_logs SET check_out = CURRENT_TIMESTAMP WHERE id = ?',
        [req.params.id],
        (err) => {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json({ message: 'Check-out successful' });
        }
    );
});

// Remove duplicate and keep only one export
module.exports = router;
