/**
 * Appointment Routes
 */
const express = require('express');
const AppointmentController = require('../controllers/AppointmentController');

const router = express.Router();

// Routes
router.post('/', AppointmentController.create);
router.get('/', AppointmentController.getAll);
router.get('/:id', AppointmentController.getById);
router.put('/:id', AppointmentController.update);
router.delete('/:id', AppointmentController.delete);

module.exports = router;
