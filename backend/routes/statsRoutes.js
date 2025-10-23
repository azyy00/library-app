const express = require('express');
const router = express.Router();
const db = require('../config/db');

router.get('/', (req, res) => {
    const stats = {
        totalVisits: 0,
        activeVisitors: 0,
        visitsByPurpose: []
    };
    
    // Get total visits
    db.query('SELECT COUNT(*) as total FROM attendance_logs', (err, results) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        stats.totalVisits = results[0].total;
        
        // Get active visitors (those who checked in but haven't checked out)
        db.query('SELECT COUNT(*) as active FROM attendance_logs WHERE check_out IS NULL', (err, activeResults) => {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            stats.activeVisitors = activeResults[0].active;
            
            // Get visits by purpose
            db.query(`
                SELECT purpose, COUNT(*) as count 
                FROM attendance_logs 
                GROUP BY purpose 
                ORDER BY count DESC
            `, (err, purposeResults) => {
                if (err) {
                    res.status(500).json({ error: err.message });
                    return;
                }
                stats.visitsByPurpose = purposeResults;
                res.json(stats);
            });
        });
    });
});

module.exports = router;
