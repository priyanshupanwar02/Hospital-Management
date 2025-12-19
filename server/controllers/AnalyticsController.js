/**
 * Analytics Controller
 * Handles analytics and reporting API endpoints
 */
const { getCollection } = require('../config/database');
const { ObjectId } = require('mongodb');

class AnalyticsController {
  /**
   * GET /api/analytics/dashboard - Get dashboard analytics
   */
  static async getDashboardMetrics(req, res) {
    try {
      const appointmentsCollection = getCollection('appointments');
      const patientsCollection = getCollection('patients');
      const doctorsCollection = getCollection('doctors');

      // Get today's date
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      // Total patients today (appointments)
      const appointmentsToday = await appointmentsCollection.countDocuments({
        date: { $gte: today, $lt: tomorrow },
      });

      // Total appointments today
      const totalAppointmentsToday = appointmentsToday;

      // Active doctors count
      const activeDoctors = await doctorsCollection.countDocuments();

      // Pending appointments
      const pendingAppointments = await appointmentsCollection.countDocuments({
        status: 'Pending',
      });

      // Total patients
      const totalPatients = await patientsCollection.countDocuments();

      // Doctor-wise OPD load
      const doctorOpdLoad = await appointmentsCollection
        .aggregate([
          {
            $match: {
              status: { $ne: 'Cancelled' },
            },
          },
          {
            $group: {
              _id: '$doctor_id',
              count: { $sum: 1 },
            },
          },
        ])
        .toArray();

      // Department-wise appointment count
      const departmentAppointments = await appointmentsCollection
        .aggregate([
          {
            $lookup: {
              from: 'doctors',
              localField: 'doctor_id',
              foreignField: '_id',
              as: 'doctor',
            },
          },
          {
            $unwind: '$doctor',
          },
          {
            $match: {
              status: { $ne: 'Cancelled' },
            },
          },
          {
            $group: {
              _id: '$doctor.department',
              count: { $sum: 1 },
            },
          },
        ])
        .toArray();

      // Appointment status distribution
      const statusDistribution = await appointmentsCollection
        .aggregate([
          {
            $group: {
              _id: '$status',
              count: { $sum: 1 },
            },
          },
        ])
        .toArray();

      // Daily trend for last 30 days
      const thirtyDaysAgo = new Date(today);
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const dailyTrend = await appointmentsCollection
        .aggregate([
          {
            $match: {
              date: { $gte: thirtyDaysAgo },
              status: { $ne: 'Cancelled' },
            },
          },
          {
            $group: {
              _id: {
                $dateToString: { format: '%Y-%m-%d', date: '$date' },
              },
              count: { $sum: 1 },
            },
          },
          {
            $sort: { _id: 1 },
          },
        ])
        .toArray();

      res.status(200).json({
        success: true,
        data: {
          summary: {
            total_patients_today: appointmentsToday,
            total_appointments_today: totalAppointmentsToday,
            active_doctors: activeDoctors,
            pending_appointments: pendingAppointments,
            total_patients: totalPatients,
          },
          doctor_opd_load: doctorOpdLoad,
          department_appointments: departmentAppointments,
          status_distribution: statusDistribution,
          daily_trend: dailyTrend,
        },
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  /**
   * GET /api/analytics/appointments-trend - Get monthly appointment trend
   */
  static async getAppointmentsTrend(req, res) {
    try {
      const appointmentsCollection = getCollection('appointments');

      const sixMonthsAgo = new Date();
      sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

      const trend = await appointmentsCollection
        .aggregate([
          {
            $match: {
              date: { $gte: sixMonthsAgo },
              status: { $ne: 'Cancelled' },
            },
          },
          {
            $group: {
              _id: {
                $dateToString: { format: '%Y-%m', date: '$date' },
              },
              count: { $sum: 1 },
            },
          },
          {
            $sort: { _id: 1 },
          },
        ])
        .toArray();

      res.status(200).json({
        success: true,
        data: trend,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }

  /**
   * GET /api/analytics/peak-hours - Get peak hours analysis
   */
  static async getPeakHours(req, res) {
    try {
      const appointmentsCollection = getCollection('appointments');

      const peakHours = await appointmentsCollection
        .aggregate([
          {
            $group: {
              _id: '$time',
              count: { $sum: 1 },
            },
          },
          {
            $sort: { count: -1 },
          },
        ])
        .toArray();

      res.status(200).json({
        success: true,
        data: peakHours,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }
}

module.exports = AnalyticsController;
