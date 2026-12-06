const Complaint = require('../models/Complaint');
const Department = require('../models/Department');
const User = require('../models/User');
const { getHotspotAnalytics } = require('../services/hotspotService');

// @desc    Get system-wide analytics & KPIs
// @route   GET /api/analytics
// @access  Private (Officer, Admin)
exports.getAnalytics = async (req, res, next) => {
  try {
    const totalComplaints = await Complaint.countDocuments();
    const openComplaints = await Complaint.countDocuments({
      status: { $in: ['SUBMITTED', 'AI_ANALYZED', 'ASSIGNED', 'ACCEPTED', 'IN_PROGRESS', 'REOPENED'] },
    });
    const inProgressComplaints = await Complaint.countDocuments({ status: 'IN_PROGRESS' });
    const resolvedComplaints = await Complaint.countDocuments({
      status: { $in: ['RESOLVED', 'CITIZEN_VERIFICATION', 'CLOSED'] },
    });
    const escalatedComplaints = await Complaint.countDocuments({
      status: 'ESCALATION_REQUIRED',
    });

    // Severity distribution
    const severityAgg = await Complaint.aggregate([
      { $group: { _id: '$severity', count: { $sum: 1 } } },
    ]);
    const severityDistribution = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].map((sev) => ({
      name: sev,
      count: severityAgg.find((s) => s._id === sev)?.count || 0,
    }));

    // Category distribution
    const categoryAgg = await Complaint.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 8 },
    ]);
    const categoryDistribution = categoryAgg.map((c) => ({
      name: c._id || 'Other',
      count: c.count,
    }));

    // Status breakdown
    const statusAgg = await Complaint.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);
    const statusDistribution = statusAgg.map((s) => ({
      name: s._id,
      count: s.count,
    }));

    // Average Resolution Time Calculation
    const resolvedList = await Complaint.find({
      resolvedAt: { $exists: true, $ne: null },
      createdAt: { $exists: true },
    }).select('createdAt resolvedAt');

    let avgHours = null;
    if (resolvedList.length > 0) {
      const sum = resolvedList.reduce((acc, cur) => {
        const diff = (new Date(cur.resolvedAt) - new Date(cur.createdAt)) / (1000 * 60 * 60);
        return acc + Math.max(0, diff);
      }, 0);
      avgHours = Math.round(sum / resolvedList.length);
    }

    // Citizen Satisfaction Rating Average
    const ratedComplaints = await Complaint.find({
      'citizenFeedback.rating': { $exists: true, $gt: 0 },
    }).select('citizenFeedback.rating');

    let avgRating = null;
    if (ratedComplaints.length > 0) {
      const rSum = ratedComplaints.reduce((acc, c) => acc + c.citizenFeedback.rating, 0);
      avgRating = Number((rSum / ratedComplaints.length).toFixed(1));
    }

    const today = new Date();
    const firstMonth = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - 5, 1));
    const countByMonth = (field) => Complaint.aggregate([
      { $match: { [field]: { $gte: firstMonth, $lte: today } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$' + field } }, count: { $sum: 1 } } },
    ]);
    const [reported, resolved] = await Promise.all([countByMonth('createdAt'), countByMonth('resolvedAt')]);
    const monthlyTrends = Array.from({ length: 6 }, (_, offset) => {
      const month = new Date(Date.UTC(firstMonth.getUTCFullYear(), firstMonth.getUTCMonth() + offset, 1));
      const key = month.toISOString().slice(0, 7);
      return {
        month: month.toLocaleDateString('en', { month: 'short', timeZone: 'UTC' }),
        reported: reported.find(row => row._id === key)?.count ?? 0,
        resolved: resolved.find(row => row._id === key)?.count ?? 0,
      };
    });

    const totalUsers = await User.countDocuments();
    const totalAuthorities = await (require('../models/Authority').countDocuments());
    const possibleDuplicatesCount = await Complaint.countDocuments({
      'aiAnalysis.relatedComplaints.0': { $exists: true },
    });

    // Weekly resolved breakdown (last 4 weeks)
    const now = Date.now();
    const weekBuckets = [0, 0, 0, 0];
    for (const c of resolvedList) {
      const ageDays = (now - new Date(c.resolvedAt).getTime()) / (1000 * 60 * 60 * 24);
      if (ageDays <= 7) weekBuckets[3] += 1;
      else if (ageDays <= 14) weekBuckets[2] += 1;
      else if (ageDays <= 21) weekBuckets[1] += 1;
      else if (ageDays <= 28) weekBuckets[0] += 1;
    }
    const weeklyResolved = [
      { label: 'Week 1', count: weekBuckets[0] },
      { label: 'Week 2', count: weekBuckets[1] },
      { label: 'Week 3', count: weekBuckets[2] },
      { label: 'Week 4', count: weekBuckets[3] },
    ];

    // SLA compliance estimate based on resolved items within 48h
    let withinSla = 0;
    if (resolvedList.length > 0) {
      for (const c of resolvedList) {
        const hrs = (new Date(c.resolvedAt) - new Date(c.createdAt)) / (1000 * 60 * 60);
        if (hrs <= 48) withinSla++;
      }
    }
    const slaCompliancePct = resolvedList.length > 0 ? Math.round((withinSla / resolvedList.length) * 100) : null;

    // Average resolution days by department
    const depts = await Department.find().select('name code').lean();
    const deptResolvedAgg = await Complaint.aggregate([
      { $match: { resolvedAt: { $exists: true, $ne: null }, departmentId: { $ne: null } } },
      {
        $project: {
          departmentId: 1,
          diffDays: { $divide: [{ $subtract: ['$resolvedAt', '$createdAt'] }, 1000 * 60 * 60 * 24] },
        },
      },
      { $group: { _id: '$departmentId', avgDays: { $avg: '$diffDays' } } },
    ]);
    const deptAvgMap = {};
    for (const row of deptResolvedAgg) {
      deptAvgMap[row._id.toString()] = Number(Math.max(0, row.avgDays).toFixed(1));
    }
    const avgResolutionByDepartment = depts.map((d) => ({
      name: d.name,
      code: d.code,
      days: deptAvgMap[d._id.toString()] ?? null,
    }));

    res.json({
      success: true,
      kpis: {
        totalComplaints,
        openComplaints,
        inProgressComplaints,
        resolvedComplaints,
        escalatedComplaints,
        possibleDuplicatesCount,
        avgResolutionHours: avgHours,
        avgResolutionDays: avgHours === null ? null : Number((avgHours / 24).toFixed(1)),
        slaCompliancePct,
        avgCitizenRating: avgRating,
        totalOfficers: await User.countDocuments({ role: 'officer' }),
        totalCitizens: await User.countDocuments({ role: 'citizen' }),
        totalUsers,
        totalAuthorities,
      },
      categoryDistribution,
      severityDistribution,
      statusDistribution,
      monthlyTrends,
      weeklyResolved,
      avgResolutionByDepartment,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get Hotspot analysis clusters and density data
// @route   GET /api/analytics/hotspots
// @access  Private (Officer, Admin)
exports.getHotspots = async (req, res, next) => {
  try {
    const data = await getHotspotAnalytics(req.query);
    res.json({
      success: true,
      data,
    });
  } catch (err) {
    next(err);
  }
};
