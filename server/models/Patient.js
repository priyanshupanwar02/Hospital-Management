/**
 * Patient Model
 * Handles patient data operations
 */
const { ObjectId } = require('mongodb');
const { getCollection } = require('../config/database');

class PatientModel {
  /**
   * Create a new patient
   */
  static async create(patientData) {
    const collection = getCollection('patients');
    
    // Validate required fields
    if (!patientData.name || !patientData.phone) {
      throw new Error('Name and phone are required');
    }

    const patient = {
      name: patientData.name,
      age: patientData.age || null,
      gender: patientData.gender || 'Not specified',
      phone: patientData.phone,
      address: patientData.address || '',
      created_at: new Date(),
      updated_at: new Date(),
    };

    const result = await collection.insertOne(patient);
    return { _id: result.insertedId, ...patient };
  }

  /**
   * Get all patients
   */
  static async getAll(filters = {}) {
    const collection = getCollection('patients');
    const query = {};

    // Add filters if provided
    if (filters.search) {
      query.$or = [
        { name: { $regex: filters.search, $options: 'i' } },
        { phone: { $regex: filters.search, $options: 'i' } },
      ];
    }

    return await collection.find(query).toArray();
  }

  /**
   * Get patient by ID
   */
  static async getById(id) {
    const collection = getCollection('patients');
    return await collection.findOne({ _id: new ObjectId(id) });
  }

  /**
   * Update patient
   */
  static async update(id, updateData) {
    const collection = getCollection('patients');
    
    updateData.updated_at = new Date();
    
    const result = await collection.updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData }
    );

    if (result.matchedCount === 0) {
      throw new Error('Patient not found');
    }

    return await this.getById(id);
  }

  /**
   * Delete patient
   */
  static async delete(id) {
    const collection = getCollection('patients');
    const result = await collection.deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      throw new Error('Patient not found');
    }

    return { success: true, message: 'Patient deleted successfully' };
  }

  /**
   * Get total patients count
   */
  static async getTotalCount() {
    const collection = getCollection('patients');
    return await collection.countDocuments();
  }
}

module.exports = PatientModel;
