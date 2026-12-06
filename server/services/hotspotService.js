const Complaint = require('../models/Complaint');
const { calculateDistanceMeters } = require('./duplicateService');

/**
 * Hotspot Analysis Service
 * Clusters complaints spatially to reveal density hotspots, recurring bottlenecks,
 * and temporal patterns without assuming causation.
 */

async function getHotspotAnalytics(filters = {}) {
  const query = {};

  if (filters.category && filters.category !== 'all') {
    query.category = filters.category;
  }
  if (filters.severity && filters.severity !== 'all') {
    query.severity = filters.severity;
  }
  if (filters.departmentId && filters.departmentId !== 'all') {
    query.departmentId = filters.departmentId;
  }
  if (filters.startDate || filters.endDate) {
    query.createdAt = {};
    if (filters.startDate) query.createdAt.$gte = new Date(filters.startDate);
    if (filters.endDate) query.createdAt.$lte = new Date(filters.endDate);
  }

  // Fetch matched complaints
  const complaints = await Complaint.find(query)
    .select('complaintId title category severity status location createdAt resolvedAt closedAt')
    .lean();

  // 1. Spatial Clustering (Radius-based centroid clustering, ~400m radius)
  const CLUSTER_RADIUS_METERS = 450;
  const clusters = [];
  const assigned = new Set();

  for (let i = 0; i < complaints.length; i++) {
    if (assigned.has(i)) continue;

    const base = complaints[i];
    const baseLat = base.location?.latitude || (base.location?.coordinates && base.location.coordinates[1]);
    const baseLng = base.location?.longitude || (base.location?.coordinates && base.location.coordinates[0]);

    if (!baseLat || !baseLng) continue;

    const currentCluster = {
      id: `cluster-${clusters.length + 1}`,
      center: { lat: baseLat, lng: baseLng },
      complaints: [base],
      address: base.location?.address || base.location?.landmark || 'Civic Cluster Area',
      categories: { [base.category]: 1 },
      severities: { [base.severity]: 1 },
      openCount: ['CLOSED', 'RESOLVED'].includes(base.status) ? 0 : 1,
      resolvedCount: ['CLOSED', 'RESOLVED'].includes(base.status) ? 1 : 0,
    };
    assigned.add(i);

    for (let j = i + 1; j < complaints.length; j++) {
      if (assigned.has(j)) continue;

      const other = complaints[j];
      const otherLat = other.location?.latitude || (other.location?.coordinates && other.location.coordinates[1]);
      const otherLng = other.location?.longitude || (other.location?.coordinates && other.location.coordinates[0]);

      if (!otherLat || !otherLng) continue;

      const dist = calculateDistanceMeters(baseLat, baseLng, otherLat, otherLng);
      if (dist <= CLUSTER_RADIUS_METERS) {
        currentCluster.complaints.push(other);
        assigned.add(j);

        currentCluster.categories[other.category] = (currentCluster.categories[other.category] || 0) + 1;
        currentCluster.severities[other.severity] = (currentCluster.severities[other.severity] || 0) + 1;

        if (['CLOSED', 'RESOLVED'].includes(other.status)) {
          currentCluster.resolvedCount++;
        } else {
          currentCluster.openCount++;
        }
      }
    }

    // Determine primary category and risk score
    let topCategory = base.category;
    let maxCatCount = 0;
    for (const [cat, cnt] of Object.entries(currentCluster.categories)) {
      if (cnt > maxCatCount) {
        maxCatCount = cnt;
        topCategory = cat;
      }
    }

    const count = currentCluster.complaints.length;
    // Severity weight
    const criticals = currentCluster.severities['CRITICAL'] || 0;
    const highs = currentCluster.severities['HIGH'] || 0;
    const severityScore = (criticals * 3) + (highs * 2) + count;

    let intensity = 'moderate';
    if (count >= 5 || severityScore >= 12) intensity = 'critical';
    else if (count >= 3 || severityScore >= 7) intensity = 'high';

    clusters.push({
      id: currentCluster.id,
      center: currentCluster.center,
      count,
      openCount: currentCluster.openCount,
      resolvedCount: currentCluster.resolvedCount,
      intensity,
      topCategory,
      categories: currentCluster.categories,
      severities: currentCluster.severities,
      locationSummary: currentCluster.address,
      sampleComplaintIds: currentCluster.complaints.slice(0, 3).map((c) => c.complaintId),
    });
  }

  // Sort clusters by count descending
  clusters.sort((a, b) => b.count - a.count);

  // 2. Compute Resolution Time Averages (in hours)
  const resolved = complaints.filter((c) => c.resolvedAt && c.createdAt);
  const totalResolutionHours = resolved.reduce((acc, c) => {
    const hours = (new Date(c.resolvedAt).getTime() - new Date(c.createdAt).getTime()) / (1000 * 60 * 60);
    return acc + Math.max(0, hours);
  }, 0);

  const avgResolutionHours = resolved.length > 0 ? Math.round(totalResolutionHours / resolved.length) : null;

  // 3. Category Distribution
  const categoryCounts = {};
  complaints.forEach((c) => {
    categoryCounts[c.category] = (categoryCounts[c.category] || 0) + 1;
  });

  return {
    totalComplaints: complaints.length,
    activeHotspotsCount: clusters.filter((c) => c.intensity !== 'moderate').length,
    averageResolutionHours: avgResolutionHours,
    clusters,
    categoryCounts,
    timestamp: new Date(),
  };
}

module.exports = {
  getHotspotAnalytics,
};
