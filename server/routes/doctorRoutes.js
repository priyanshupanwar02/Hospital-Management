/**
 * Doctor Routes
 */
const express = require('express');
const DoctorController = require('../controllers/DoctorController');

const router = express.Router();

// Routes
router.post('/', DoctorController.create);
router.get('/', DoctorController.getAll);
router.get('/:id', DoctorController.getById);
router.put('/:id', DoctorController.update);
router.delete('/:id', DoctorController.delete);

module.exports = router;
