/**
 * Patient Controller
 * Handles patient API endpoints
 */
const PatientModel = require('../models/Patient');

class PatientController {
  /**
   * POST /api/patients - Create new patient
   */
  static async create(req, res) {
    try {
      const { name, age, gender, phone, address } = req.body;

      const patient = await PatientModel.create({
        name,
        age,
        gender,
        phone,
        address,
      });

      res.status(201).json({
        success: true,
        message: 'Patient created successfully',
        data: patient,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }

  /**
   * GET /api/patients - Get all patients
   */
  static async getAll(req, res) {
    try {
      const { search } = req.query;
      const patients = await PatientModel.getAll({ search });

      // Normalize ObjectId to string for frontend
      const normalized = patients.map(p => ({
        ...p,
        _id: p._id?.toString(),
      }));

      res.status(200).json({
        success: true,
        data: normalized,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  /**
   * GET /api/patients/:id - Get patient by ID
   */
  static async getById(req, res) {
    try {
      const patient = await PatientModel.getById(req.params.id);

      if (!patient) {
        return res.status(404).json({
          success: false,
          message: 'Patient not found',
        });
      }

      res.status(200).json({
        success: true,
        data: patient ? { ...patient, _id: patient._id?.toString() } : null,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  /**
   * PUT /api/patients/:id - Update patient
   */
  static async update(req, res) {
    try {
      const patient = await PatientModel.update(req.params.id, req.body);

      res.status(200).json({
        success: true,
        message: 'Patient updated successfully',
        data: patient,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }

  /**
   * DELETE /api/patients/:id - Delete patient
   */
  static async delete(req, res) {
    try {
      await PatientModel.delete(req.params.id);

      res.status(200).json({
        success: true,
        message: 'Patient deleted successfully',
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }
}

module.exports = PatientController;
