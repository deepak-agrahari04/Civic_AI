const mongoose = require('mongoose');

const evidenceItemSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['image', 'video', 'audio', 'document'],
      default: 'image',
    },
    url: { type: String, required: true },
    filename: { type: String, default: '' },
    size: { type: Number, default: 0 },
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const complaintSchema = new mongoose.Schema(
  {
    complaintId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    citizenId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    description: {
      type: String,
      required: true,
    },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: true,
      },
      latitude: { type: Number, required: true },
      longitude: { type: Number, required: true },
      address: { type: String, default: 'Location coordinates provided' },
      landmark: { type: String, default: '' },
      city: { type: String, default: 'Metro City' },
    },
    evidence: [evidenceItemSchema],
    voiceAudio: { type: Buffer, select: false },
    voiceRecording: {
      mimeType: String,
      url: { type: String, default: '' },
      transcript: { type: String, default: '' },
    },
    severity: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
      default: 'MEDIUM',
    },
    aiAnalysis: {
      detectedProblem: { type: String, default: '' },
      suggestedCategory: { type: String, default: '' },
      estimatedSeverity: { type: String, default: '' },
      confidence: { type: Number, default: 0 }, // 0 to 100
      suggestedDepartment: { type: String, default: '' },
      locationContext: { type: String, default: '' },
      generatedSummary: { type: String, default: '' },
      relatedComplaints: [
        {
          complaintId: String,
          distanceMeters: Number,
          category: String,
          status: String,
          similarityScore: Number,
        },
      ],
      analyzedAt: { type: Date },
    },
    authorityId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Authority',
      default: null,
      index: true,
    },
    departmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      default: null,
    },
    officerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    status: {
      type: String,
      enum: [
        'SUBMITTED',
        'AI_ANALYZED',
        'ASSIGNED',
        'ACCEPTED',
        'IN_PROGRESS',
        'RESOLVED',
        'CITIZEN_VERIFICATION',
        'CLOSED',
        'REOPENED',
        'ESCALATION_REQUIRED',
      ],
      default: 'SUBMITTED',
      index: true,
    },
    resolutionEvidence: {
      images: [String],
      notes: { type: String, default: '' },
      resolvedAt: { type: Date },
      resolvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      aiVerification: {
        advisoryStatus: {
          type: String,
          enum: ['Appears Resolved', 'May Still Require Attention', 'Unable to Determine', 'Pending'],
          default: 'Pending',
        },
        confidence: { type: Number, default: 0 },
        analysisNotes: { type: String, default: '' },
        checkedAt: { type: Date },
      },
    },
    citizenFeedback: {
      isSatisfied: { type: Boolean },
      rating: { type: Number, min: 1, max: 5 },
      comments: { type: String, default: '' },
      reopenReason: { type: String, default: '' },
      submittedAt: { type: Date },
    },
    escalation: {
      isEscalated: { type: Boolean, default: false },
      reason: { type: String, default: '' },
      escalatedAt: { type: Date },
    },
    assignedAt: { type: Date },
    workStartedAt: { type: Date },
    resolvedAt: { type: Date },
    closedAt: { type: Date },
  },
  {
    timestamps: true,
    optimisticConcurrency: true,
  }
);

// Indexes
complaintSchema.index({ 'location.coordinates': '2dsphere' });
complaintSchema.index({ createdAt: -1 });
complaintSchema.index({ authorityId: 1, status: 1 });
complaintSchema.index({ officerId: 1, status: 1 });

module.exports = mongoose.model('Complaint', complaintSchema);
