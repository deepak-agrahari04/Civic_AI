const Complaint = require('../models/Complaint');

/**
 * Calculates Haversine distance between two coordinates in meters.
 */
function calculateDistanceMeters(lat1, lon1, lat2, lon2) {
  const R = 6371e3; // Earth radius in meters
  const phi1 = (lat1 * Math.PI) / 180;
  const phi2 = (lat2 * Math.PI) / 180;
  const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
  const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return Math.round(R * c);
}

/**
 * Tokenize and compute Jaccard word similarity between two texts.
 */
function textSimilarity(str1, str2) {
  if (!str1 || !str2) return 0;
  const words1 = new Set(
    str1
      .toLowerCase()
      .replace(/[^\w\s]/g, '')
      .split(/\s+/)
      .filter((w) => w.length > 2)
  );
  const words2 = new Set(
    str2
      .toLowerCase()
      .replace(/[^\w\s]/g, '')
      .split(/\s+/)
      .filter((w) => w.length > 2)
  );

  if (words1.size === 0 || words2.size === 0) return 0;

  const intersection = new Set([...words1].filter((w) => words2.has(w)));
  const union = new Set([...words1, ...words2]);

  return intersection.size / union.size;
}

/**
 * Detects potential related / duplicate complaints.
 * Factors:
 * 1. Geographic distance (< 300 meters)
 * 2. Category match
 * 3. Textual similarity
 * 4. Temporal proximity (within last 45 days)
 * 5. Open / active status
 */
async function findPotentialDuplicates({ latitude, longitude, category, description, excludeId = null, maxRadiusMeters = 300 }) {
  if (!latitude || !longitude) return [];

  // Query complaints within rough bounding box or active statuses
  const filter = {
    status: { $in: ['SUBMITTED', 'AI_ANALYZED', 'ASSIGNED', 'ACCEPTED', 'IN_PROGRESS', 'REOPENED', 'ESCALATION_REQUIRED'] },
  };

  if (excludeId) {
    filter._id = { $ne: excludeId };
  }

  const candidates = await Complaint.find(filter)
    .sort({ createdAt: -1 })
    .limit(50)
    .lean();

  const matched = [];

  for (const item of candidates) {
    const itemLat = item.location?.latitude || (item.location?.coordinates && item.location.coordinates[1]);
    const itemLng = item.location?.longitude || (item.location?.coordinates && item.location.coordinates[0]);

    if (!itemLat || !itemLng) continue;

    const distance = calculateDistanceMeters(latitude, longitude, itemLat, itemLng);

    if (distance <= maxRadiusMeters) {
      let score = 0;
      // Category match contributes 40 points
      if (category && item.category && category.toLowerCase() === item.category.toLowerCase()) {
        score += 40;
      }

      // Distance score: closer means higher score (up to 40 points)
      const distanceScore = Math.max(0, 40 * (1 - distance / maxRadiusMeters));
      score += distanceScore;

      // Text similarity contributes up to 20 points
      const tSim = textSimilarity(description || '', `${item.title} ${item.description}`);
      score += tSim * 20;

      // Time proximity boost (if reported in last 7 days +10)
      const daysAgo = (Date.now() - new Date(item.createdAt).getTime()) / (1000 * 60 * 60 * 24);
      if (daysAgo < 7) {
        score += 10;
      }

      const normalizedScore = Math.min(100, Math.round(score));

      if (normalizedScore >= 35) {
        matched.push({
          complaintId: item.complaintId,
          _id: item._id,
          title: item.title,
          category: item.category,
          status: item.status,
          severity: item.severity,
          createdAt: item.createdAt,
          distanceMeters: distance,
          formattedDistance: distance < 1000 ? `${distance}m away` : `${(distance / 1000).toFixed(1)}km away`,
          similarityScore: normalizedScore,
          address: item.location?.address || 'Near selected spot',
          thumbnail: item.evidence?.[0]?.url || '',
        });
      }
    }
  }

  // Sort by similarity score descending
  return matched.sort((a, b) => b.similarityScore - a.similarityScore).slice(0, 5);
}

module.exports = {
  calculateDistanceMeters,
  textSimilarity,
  findPotentialDuplicates,
};
