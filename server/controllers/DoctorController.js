/**
 * Doctor Controller
 * Handles doctor API endpoints
 */
const DoctorModel = require('../models/Doctor');

class DoctorController {
  /**
   * POST /api/doctors - Create new doctor
   */
  static async create(req, res) {
    try {
      const { name, department, availability, max_opd_per_day, phone, specialization } = req.body;

      const doctor = await DoctorModel.create({
        name,
        department,
        availability,
        max_opd_per_day,
        phone,
        specialization,
      });

      res.status(201).json({
        success: true,
        message: 'Doctor created successfully',
        data: doctor,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }

  /**
   * GET /api/doctors - Get all doctors
   */
  static async getAll(req, res) {
    try {
      const doctors = await DoctorModel.getAll();
      const normalized = doctors.map(d => ({ ...d, _id: d._id?.toString() }));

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
   * GET /api/doctors/:id - Get doctor by ID
   */
  static async getById(req, res) {
    try {
      const doctor = await DoctorModel.getById(req.params.id);

      if (!doctor) {
        return res.status(404).json({
          success: false,
          message: 'Doctor not found',
        });
      }

      res.status(200).json({
        success: true,
        data: doctor ? { ...doctor, _id: doctor._id?.toString() } : null,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  /**
   * PUT /api/doctors/:id - Update doctor
   */
  static async update(req, res) {
    try {
      const doctor = await DoctorModel.update(req.params.id, req.body);

      res.status(200).json({
        success: true,
        message: 'Doctor updated successfully',
        data: doctor,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }

  /**
   * DELETE /api/doctors/:id - Delete doctor
   */
  static async delete(req, res) {
    try {
      await DoctorModel.delete(req.params.id);

      res.status(200).json({
        success: true,
        message: 'Doctor deleted successfully',
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }
}

module.exports = DoctorController;
