/**
 * Analytics Routes
 */
const express = require('express');
const AnalyticsController = require('../controllers/AnalyticsController');

const router = express.Router();

// Routes
router.get('/dashboard', AnalyticsController.getDashboardMetrics);
router.get('/appointments-trend', AnalyticsController.getAppointmentsTrend);
router.get('/peak-hours', AnalyticsController.getPeakHours);

module.exports = router;
