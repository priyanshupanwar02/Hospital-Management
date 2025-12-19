/**
 * Appointment Model
 * Handles appointment data operations
 */
const { ObjectId } = require('mongodb');
const { getCollection } = require('../config/database');

class AppointmentModel {
  /**
   * Create a new appointment
   */
  static async create(appointmentData) {
    const collection = getCollection('appointments');

    if (!appointmentData.patient_id || !appointmentData.doctor_id || !appointmentData.date || !appointmentData.time) {
      throw new Error('Patient ID, Doctor ID, date, and time are required');
    }

    const appointment = {
      patient_id: new ObjectId(appointmentData.patient_id),
      doctor_id: new ObjectId(appointmentData.doctor_id),
      date: new Date(appointmentData.date),
      time: appointmentData.time,
      status: appointmentData.status || 'Pending', // Pending, Completed, Cancelled, No-show
      notes: appointmentData.notes || '',
      created_at: new Date(),
      updated_at: new Date(),
    };

    const result = await collection.insertOne(appointment);
    return { _id: result.insertedId, ...appointment };
  }

  /**
   * Get all appointments
   */
  static async getAll(filters = {}) {
    const collection = getCollection('appointments');
    const query = {};

    if (filters.status) {
      query.status = filters.status;
    }

    if (filters.doctor_id) {
      query.doctor_id = new ObjectId(filters.doctor_id);
    }

    if (filters.patient_id) {
      query.patient_id = new ObjectId(filters.patient_id);
    }

    if (filters.date) {
      const startDate = new Date(filters.date);
      const endDate = new Date(filters.date);
      endDate.setDate(endDate.getDate() + 1);
      query.date = { $gte: startDate, $lt: endDate };
    }

    return await collection.find(query).sort({ date: 1, time: 1 }).toArray();
  }

  /**
   * Get appointment by ID
   */
  static async getById(id) {
    const collection = getCollection('appointments');
    return await collection.findOne({ _id: new ObjectId(id) });
  }

  /**
   * Update appointment
   */
  static async update(id, updateData) {
    const collection = getCollection('appointments');

    updateData.updated_at = new Date();

    // Convert IDs if provided
    if (updateData.patient_id && typeof updateData.patient_id === 'string') {
      updateData.patient_id = new ObjectId(updateData.patient_id);
    }
    if (updateData.doctor_id && typeof updateData.doctor_id === 'string') {
      updateData.doctor_id = new ObjectId(updateData.doctor_id);
    }

    const result = await collection.updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData }
    );

    if (result.matchedCount === 0) {
      throw new Error('Appointment not found');
    }

    return await this.getById(id);
  }

  /**
   * Delete appointment
   */
  static async delete(id) {
    const collection = getCollection('appointments');
    const result = await collection.deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      throw new Error('Appointment not found');
    }

    return { success: true, message: 'Appointment deleted successfully' };
  }

  /**
   * Count appointments for doctor on specific date
   */
  static async countDoctorAppointmentsOnDate(doctorId, date) {
    const collection = getCollection('appointments');
    const startDate = new Date(date);
    const endDate = new Date(date);
    endDate.setDate(endDate.getDate() + 1);

    return await collection.countDocuments({
      doctor_id: new ObjectId(doctorId),
      date: { $gte: startDate, $lt: endDate },
      status: { $ne: 'Cancelled' },
    });
  }

  /**
   * Get appointments for today
   */
  static async getToday() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const collection = getCollection('appointments');
    return await collection
      .find({
        date: { $gte: today, $lt: tomorrow },
      })
      .toArray();
  }

  /**
   * Get pending appointments
   */
  static async getPending() {
    const collection = getCollection('appointments');
    return await collection.find({ status: 'Pending' }).toArray();
  }

  /**
   * Get total appointments count
   */
  static async getTotalCount() {
    const collection = getCollection('appointments');
    return await collection.countDocuments();
  }
}

module.exports = AppointmentModel;
