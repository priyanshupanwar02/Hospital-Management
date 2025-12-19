/**
 * Appointment Controller
 * Handles appointment API endpoints
 */
const AppointmentModel = require('../models/Appointment');
const DoctorModel = require('../models/Doctor');
const PatientModel = require('../models/Patient');

class AppointmentController {
  /**
   * POST /api/appointments - Create new appointment
   */
  static async create(req, res) {
    try {
      const { patient_id, doctor_id, date, time, notes } = req.body;

      // Verify patient exists
      const patient = await PatientModel.getById(patient_id);
      if (!patient) {
        return res.status(404).json({
          success: false,
          message: 'Patient not found',
        });
      }

      // Verify doctor exists
      const doctor = await DoctorModel.getById(doctor_id);
      if (!doctor) {
        return res.status(404).json({
          success: false,
          message: 'Doctor not found',
        });
      }

      // Check if doctor has reached max OPD limit for the day
      const appointmentCount = await AppointmentModel.countDoctorAppointmentsOnDate(doctor_id, date);
      if (appointmentCount >= doctor.max_opd_per_day) {
        return res.status(400).json({
          success: false,
          message: `Doctor has reached maximum OPD limit (${doctor.max_opd_per_day}) for this day`,
        });
      }

      const appointment = await AppointmentModel.create({
        patient_id,
        doctor_id,
        date,
        time,
        notes,
      });

      res.status(201).json({
        success: true,
        message: 'Appointment created successfully',
        data: appointment,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }

  /**
   * GET /api/appointments - Get all appointments
   */
  static async getAll(req, res) {
    try {
      const { status, doctor_id, patient_id, date } = req.query;
      const appointments = await AppointmentModel.getAll({
        status,
        doctor_id,
        patient_id,
        date,
      });

      // Normalize ObjectIds to strings
      const normalized = appointments.map(a => ({
        ...a,
        _id: a._id?.toString(),
        patient_id: a.patient_id?.toString(),
        doctor_id: a.doctor_id?.toString(),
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
   * GET /api/appointments/:id - Get appointment by ID
   */
  static async getById(req, res) {
    try {
      const appointment = await AppointmentModel.getById(req.params.id);

      if (!appointment) {
        return res.status(404).json({
          success: false,
          message: 'Appointment not found',
        });
      }

      res.status(200).json({
        success: true,
        data: appointment
          ? {
              ...appointment,
              _id: appointment._id?.toString(),
              patient_id: appointment.patient_id?.toString(),
              doctor_id: appointment.doctor_id?.toString(),
            }
          : null,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  /**
   * PUT /api/appointments/:id - Update appointment
   */
  static async update(req, res) {
    try {
      const appointment = await AppointmentModel.update(req.params.id, req.body);

      res.status(200).json({
        success: true,
        message: 'Appointment updated successfully',
        data: appointment,
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }

  /**
   * DELETE /api/appointments/:id - Delete appointment
   */
  static async delete(req, res) {
    try {
      await AppointmentModel.delete(req.params.id);

      res.status(200).json({
        success: true,
        message: 'Appointment deleted successfully',
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }
}

module.exports = AppointmentController;
