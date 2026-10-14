const mongoose = require('mongoose');

const complaintHistorySchema = new mongoose.Schema(
  {
    complaintId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Complaint',
      required: true,
      index: true,
    },
    action: {
      type: String,
      required: true, // e.g., 'STATUS_UPDATE', 'ASSIGNED', 'COMMENT_ADDED', 'RESOLUTION_UPLOADED', 'REOPENED', 'VERIFIED'
    },
    previousStatus: {
      type: String,
      default: '',
    },
    newStatus: {
      type: String,
      default: '',
    },
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    notes: {
      type: String,
      default: '',
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  }
);

complaintHistorySchema.index({ complaintId: 1, createdAt: 1 });

module.exports = mongoose.model('ComplaintHistory', complaintHistorySchema);
