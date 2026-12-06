const mongoose = require('mongoose');

/**
 * PlatformReport Model
 *
 * Stores crowd-sourced reports from passengers indicating which platform
 * a specific train departs from at a given station on a given date.
 * Aggregated reports are used to surface the most-likely platform to
 * other travellers in real-time.
 */
const platformReportSchema = new mongoose.Schema(
  {
    // Train number as printed on the ticket (e.g. "12301")
    trainNumber: {
      type: String,
      required: [true, 'Train number is required'],
      trim: true,
      uppercase: true,
    },

    // The station at which the platform is being reported
    stationName: {
      type: String,
      required: [true, 'Station name is required'],
      trim: true,
    },

    // Platform number reported by the passenger (Indian railways: 1–30)
    reportedPlatform: {
      type: Number,
      required: [true, 'Reported platform number is required'],
      min: [1, 'Platform number must be at least 1'],
      max: [30, 'Platform number cannot exceed 30'],
    },

    // Date of travel in YYYY-MM-DD format, used to scope relevance
    journeyDate: {
      type: String,
      required: [true, 'Journey date is required'],
      match: [/^\d{4}-\d{2}-\d{2}$/, 'Journey date must be in YYYY-MM-DD format'],
    },

    // Reporter IP address — used for spam / duplicate-submission prevention
    reporterIp: {
      type: String,
      default: '',
    },
  },
  {
    // Automatically adds createdAt and updatedAt timestamps
    timestamps: true,
  }
);

// -----------------------------------------------------------------
// Indexes
// -----------------------------------------------------------------

// Compound index: primary query pattern for aggregation
// (find all reports for a given train at a station on a date)
platformReportSchema.index(
  { trainNumber: 1, stationName: 1, journeyDate: 1 },
  { name: 'train_station_date_idx' }
);

// Secondary index: rate-limit check queries (same IP, same train+station)
platformReportSchema.index(
  { reporterIp: 1, trainNumber: 1, stationName: 1, createdAt: -1 },
  { name: 'ratelimit_ip_idx' }
);

module.exports = mongoose.model('PlatformReport', platformReportSchema);
