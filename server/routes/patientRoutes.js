/**
 * Patient Routes
 */
const express = require('express');
const PatientController = require('../controllers/PatientController');

const router = express.Router();

// Routes
router.post('/', PatientController.create);
router.get('/', PatientController.getAll);
router.get('/:id', PatientController.getById);
router.put('/:id', PatientController.update);
router.delete('/:id', PatientController.delete);

module.exports = router;
