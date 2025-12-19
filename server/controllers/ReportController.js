/**
 * Report Controller
 * Generates monthly OPD report aggregates
 */
const { getCollection } = require('../config/database');

class ReportController {
  /**
   * GET /api/reports/monthly?year=YYYY&month=MM
   * Returns monthly aggregates: totals by day, status, department
   */
  static async getMonthly(req, res) {
    try {
      const year = parseInt(req.query.year);
      const month = parseInt(req.query.month); // 1-12

      if (!year || !month || month < 1 || month > 12) {
        return res.status(400).json({ success: false, message: 'Invalid year or month' });
      }

      const start = new Date(Date.UTC(year, month - 1, 1, 0, 0, 0));
      const end = new Date(Date.UTC(year, month, 1, 0, 0, 0));

      const appointments = getCollection('appointments');

      // Overall totals
      const total = await appointments.countDocuments({ date: { $gte: start, $lt: end } });

      // By status
      const byStatus = await appointments
        .aggregate([
          { $match: { date: { $gte: start, $lt: end } } },
          { $group: { _id: '$status', count: { $sum: 1 } } },
          { $sort: { count: -1 } },
        ])
        .toArray();

      // By day
      const byDay = await appointments
        .aggregate([
          { $match: { date: { $gte: start, $lt: end }, status: { $ne: 'Cancelled' } } },
          {
            $group: {
              _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
              count: { $sum: 1 },
            },
          },
          { $sort: { _id: 1 } },
        ])
        .toArray();

      // Department-wise (join doctors)
      const byDepartment = await appointments
        .aggregate([
          { $match: { date: { $gte: start, $lt: end }, status: { $ne: 'Cancelled' } } },
          {
            $lookup: {
              from: 'doctors',
              localField: 'doctor_id',
              foreignField: '_id',
              as: 'doctor',
            },
          },
          { $unwind: '$doctor' },
          { $group: { _id: '$doctor.department', count: { $sum: 1 } } },
          { $sort: { count: -1 } },
        ])
        .toArray();

      res.status(200).json({
        success: true,
        data: {
          period: { year, month },
          total,
          byStatus,
          byDay,
          byDepartment,
        },
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
}

module.exports = ReportController;
