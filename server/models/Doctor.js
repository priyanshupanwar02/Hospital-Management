/**
 * Doctor Model
 * Handles doctor data operations
 */
const { ObjectId } = require('mongodb');
const { getCollection } = require('../config/database');

class DoctorModel {
  /**
   * Create a new doctor
   */
  static async create(doctorData) {
    const collection = getCollection('doctors');

    if (!doctorData.name || !doctorData.department) {
      throw new Error('Name and department are required');
    }

    const doctor = {
      name: doctorData.name,
      department: doctorData.department,
      availability: doctorData.availability || '9:00 AM - 5:00 PM',
      max_opd_per_day: doctorData.max_opd_per_day || 20,
      phone: doctorData.phone || '',
      specialization: doctorData.specialization || '',
      created_at: new Date(),
      updated_at: new Date(),
    };

    const result = await collection.insertOne(doctor);
    return { _id: result.insertedId, ...doctor };
  }

  /**
   * Get all doctors
   */
  static async getAll() {
    const collection = getCollection('doctors');
    return await collection.find({}).toArray();
  }

  /**
   * Get doctors by department
   */
  static async getByDepartment(department) {
    const collection = getCollection('doctors');
    return await collection.find({ department }).toArray();
  }

  /**
   * Get doctor by ID
   */
  static async getById(id) {
    const collection = getCollection('doctors');
    return await collection.findOne({ _id: new ObjectId(id) });
  }

  /**
   * Update doctor
   */
  static async update(id, updateData) {
    const collection = getCollection('doctors');

    updateData.updated_at = new Date();

    const result = await collection.updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData }
    );

    if (result.matchedCount === 0) {
      throw new Error('Doctor not found');
    }

    return await this.getById(id);
  }

  /**
   * Delete doctor
   */
  static async delete(id) {
    const collection = getCollection('doctors');
    const result = await collection.deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      throw new Error('Doctor not found');
    }

    return { success: true, message: 'Doctor deleted successfully' };
  }

  /**
   * Get total doctors count
   */
  static async getTotalCount() {
    const collection = getCollection('doctors');
    return await collection.countDocuments();
  }
}

module.exports = DoctorModel;
