const mongoose = require('mongoose');

const authoritySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ['Municipal Corporation', 'District Administration', 'Electricity Board', 'Water Board', 'Police/Traffic Authority', 'State Ministry'],
      default: 'Municipal Corporation',
    },
    city: {
      type: String,
      required: true,
      default: 'Metro City',
    },
    state: {
      type: String,
      default: 'Capital Territory',
    },
    centerCoordinates: {
      lat: { type: Number, default: 28.6139 },
      lng: { type: Number, default: 77.2090 },
    },
    contactEmail: {
      type: String,
      default: 'contact@authority.gov',
    },
    contactPhone: {
      type: String,
      default: '+91-11-23000000',
    },
    address: {
      type: String,
      default: 'Civic Centre, Central Avenue',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Authority', authoritySchema);
