const mongoose = require('mongoose');

const systemSettingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: 'global',
      unique: true,
    },
    slaCriticalHours: {
      type: Number,
      default: 12,
      min: 1,
    },
    slaHighHours: {
      type: Number,
      default: 48,
      min: 1,
    },
    slaMediumHours: {
      type: Number,
      default: 72,
      min: 1,
    },
    autoEscalation: {
      type: Boolean,
      default: true,
    },
    duplicateRadiusMeters: {
      type: Number,
      default: 300,
      min: 25,
    },
    hotspotRadiusMeters: {
      type: Number,
      default: 450,
      min: 50,
    },
    uploadLimitMb: {
      type: Number,
      default: 25,
      min: 1,
      max: 100,
    },
    mockGovernmentIntegration: {
      type: Boolean,
      default: true,
    },
    requireCitizenVerificationBeforeClosure: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('SystemSettings', systemSettingsSchema);
