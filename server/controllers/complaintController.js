const Complaint = require('../models/Complaint');
const ComplaintHistory = require('../models/ComplaintHistory');
const Notification = require('../models/Notification');
const Department = require('../models/Department');
const Authority = require('../models/Authority');
const Category = require('../models/Category');
const User = require('../models/User');
const { govtService } = require('../services/governmentIntegrationService');
const { verifyResolution } = require('../services/aiService');

function complaintScope(user, assignedOnly = false) {
  if (user.role === 'citizen') return { citizenId: user._id };
  if (user.role === 'admin') return {};
  const assigned = { officerId: user._id };
  if (assignedOnly || !user.authority) return assigned;
  return { $or: [assigned, { authorityId: user.authority }] };
}

exports.loadComplaint = async (req, res, next, id) => {
  try {
    req.complaint = await Complaint.findOne({ _id: id, ...complaintScope(req.user) });
    if (!req.complaint) return res.status(404).json({ success: false, message: 'Complaint not found' });
    next();
  } catch (err) {
    next(err);
  }
};

// Helper to generate human-readable Complaint ID e.g. CIV-2026-001245
function generateComplaintId() {
  const year = new Date().getFullYear();
  const randomSix = Math.floor(100000 + Math.random() * 900000);
  return `CIV-${year}-${randomSix}`;
}

// @desc    Create new civic complaint
// @route   POST /api/complaints
// @access  Private (Citizen)
exports.createComplaint = async (req, res, next) => {
  try {
    let report = req.body;
    if (req.is('multipart/form-data')) {
      try {
        report = JSON.parse(req.body.report);
        if (!report || typeof report !== 'object' || Array.isArray(report)) throw new Error();
      } catch {
        return res.status(400).json({ success: false, message: 'Invalid complaint data.' });
      }
    }
    const {
      title,
      category,
      description,
      latitude,
      longitude,
      address,
      landmark,
      city,
      severity,
      aiAnalysis,
      evidence,
    } = report;

    const lat = parseFloat(latitude) || 28.6139;
    const lng = parseFloat(longitude) || 77.2090;

    // Resolve suggested department & default authority by category routing
    let departmentId = null;
    let authorityId = null;

    const matchedCategory = category
      ? await Category.findOne({ name: { $regex: `^${category.trim()}$`, $options: 'i' } })
      : null;

    if (matchedCategory?.departmentCode) {
      const matchedDept = await Department.findOne({ code: matchedCategory.departmentCode });
      if (matchedDept) {
        departmentId = matchedDept._id;
        authorityId = matchedDept.authority;
      }
    }

    if (!authorityId) {
      const defaultAuthority = await Authority.findOne({ isActive: true });
      if (defaultAuthority) {
        authorityId = defaultAuthority._id;
        if (!departmentId) {
          const dept = await Department.findOne({ authority: defaultAuthority._id });
          if (dept) departmentId = dept._id;
        }
      }
    }

    const complaintId = generateComplaintId();

    const complaint = await Complaint.create({
      complaintId,
      citizenId: req.user._id,
      title: title || `${category} reported at ${landmark || address || 'Location'}`,
      category: category || 'Other',
      description,
      location: {
        type: 'Point',
        coordinates: [lng, lat],
        latitude: lat,
        longitude: lng,
        address: address || 'Location coordinates provided',
        landmark: landmark || '',
        city: city || 'Metro City',
      },
      evidence: evidence || [],
      voiceAudio: req.file?.buffer,
      voiceRecording: { mimeType: req.file?.mimetype },
      severity: severity || 'MEDIUM',
      aiAnalysis: aiAnalysis || {},
      authorityId,
      departmentId,
      status: 'SUBMITTED',
    });

    // Create Audit History
    await ComplaintHistory.create({
      complaintId: complaint._id,
      action: 'SUBMITTED',
      previousStatus: '',
      newStatus: 'SUBMITTED',
      performedBy: req.user._id,
      notes: 'Complaint submitted by citizen via CivicAI platform',
    });

    // Create Notification for Citizen
    await Notification.create({
      userId: req.user._id,
      complaintId: complaint._id,
      complaintCode: complaint.complaintId,
      type: 'submission',
      title: 'Complaint Submitted Successfully',
      message: `Your report for ${complaint.category} has been submitted with ID ${complaint.complaintId}.`,
      link: `/citizen/complaints/${complaint._id}`,
    });

    // Mock Government Integration Service Synchronization
    try {
      await govtService.submitComplaint({
        complaintId: complaint.complaintId,
        category: complaint.category,
      });
    } catch (e) {
      console.warn('[CivicAI] MockGovtService sync warning:', e.message);
    }

    res.status(201).json({
      success: true,
      data: { ...complaint.toObject(), voiceAudio: undefined },
    });
  } catch (err) {
    next(err);
  }
};

exports.getVoiceRecording = async (req, res, next) => {
  try {
    const record = await Complaint.findOne({ _id: req.complaint._id, ...complaintScope(req.user) })
      .select('+voiceAudio voiceRecording.mimeType');
    if (!record?.voiceAudio) return res.sendStatus(404);
    res.set('Cache-Control', 'private, no-store').type(record.voiceRecording.mimeType).send(record.voiceAudio);
  } catch (err) {
    next(err);
  }
};

// @desc    Get all complaints with filters & search
// @route   GET /api/complaints
// @access  Private (Scoped by role)
exports.getComplaints = async (req, res, next) => {
  try {
    const {
      status,
      category,
      severity,
      search,
      fromDate,
      toDate,
      page = 1,
      limit = 20,
      sortBy = 'createdAt',
      order = 'desc',
    } = req.query;

    const andConditions = [complaintScope(req.user, req.query.scope === 'assigned_to_me')];

    if (status && status !== 'all') {
      andConditions.push({ status });
    }
    if (category && category !== 'all') {
      andConditions.push({ category });
    }
    if (severity && severity !== 'all') {
      andConditions.push({ severity });
    }
    if (fromDate || toDate) {
      const dateRange = {};
      if (fromDate) dateRange.$gte = new Date(fromDate);
      if (toDate) {
        const end = new Date(toDate);
        end.setHours(23, 59, 59, 999);
        dateRange.$lte = end;
      }
      andConditions.push({ createdAt: dateRange });
    }
    if (search) {
      andConditions.push({
        $or: [
          { complaintId: { $regex: search, $options: 'i' } },
          { title: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
          { category: { $regex: search, $options: 'i' } },
          { 'location.address': { $regex: search, $options: 'i' } },
          { 'location.landmark': { $regex: search, $options: 'i' } },
        ],
      });
    }

    const query = andConditions.length > 0 ? { $and: andConditions } : {};

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    const sortOptions = { [sortBy]: order === 'asc' ? 1 : -1 };

    const total = await Complaint.countDocuments(query);
    const complaints = await Complaint.find(query)
      .populate('citizenId', 'name email phone')
      .populate('officerId', 'name email designation phone')
      .populate('departmentId', 'name code slaHoursDefault')
      .populate('authorityId', 'name code')
      .sort(sortOptions)
      .skip(skip)
      .limit(limitNum);

    res.json({
      success: true,
      count: complaints.length,
      total,
      pages: Math.ceil(total / limitNum) || 1,
      currentPage: pageNum,
      data: complaints,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single complaint detail with history
// @route   GET /api/complaints/:id
// @access  Private
exports.getComplaintById = async (req, res, next) => {
  try {
    const complaint = await req.complaint.populate([
      { path: 'citizenId', select: 'name email phone avatar' },
      { path: 'officerId', select: 'name email designation phone badgeId' },
      { path: 'departmentId', select: 'name code slaHoursDefault' },
      { path: 'authorityId', select: 'name code city contactEmail contactPhone' },
      { path: 'resolutionEvidence.resolvedBy', select: 'name designation' },
    ]);


    const history = await ComplaintHistory.find({ complaintId: complaint._id })
      .populate('performedBy', 'name role designation')
      .sort({ createdAt: 1 });

    res.json({
      success: true,
      data: complaint,
      history,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update complaint details
// @route   PATCH /api/complaints/:id
// @access  Private
exports.updateComplaint = async (req, res, next) => {
  try {
    const complaint = req.complaint;

    const allowed = req.user.role === 'citizen' ? ['title', 'description'] : ['title', 'description', 'severity'];
    const fields = Object.keys(req.body || {});
    if (!fields.length || fields.some(field => !allowed.includes(field) || typeof req.body[field] !== 'string')) {
      return res.status(400).json({ success: false, message: 'Unsupported complaint update.' });
    }
    complaint.set(req.body);
    await complaint.save();

    res.json({ success: true, data: complaint });
  } catch (err) {
    next(err);
  }
};

// @desc    Assign officer to complaint
// @route   POST /api/complaints/:id/assign
// @access  Private (Officer, Admin)
exports.assignOfficer = async (req, res, next) => {
  try {
    const { officerId, notes } = req.body;
    const complaint = req.complaint;

    const officerFilter = { _id: officerId, role: 'officer', isActive: { $ne: false } };
    if (req.user.role === 'officer') {
      if (String(req.user._id) !== String(officerId)) {
        if (!req.user.authority || !req.user.authority.equals(complaint.authorityId)) {
          return res.status(403).json({ success: false, message: 'Assignment outside your authority.' });
        }
        officerFilter.authority = req.user.authority;
      }
    }
    const officer = await User.findOne(officerFilter);
    if (!officer) {
      return res.status(404).json({ success: false, message: 'Officer not found' });
    }

    const prevStatus = complaint.status;
    complaint.officerId = officer._id;
    complaint.status = 'ASSIGNED';
    complaint.assignedAt = new Date();
    await complaint.save();

    await ComplaintHistory.create({
      complaintId: complaint._id,
      action: 'ASSIGNED',
      previousStatus: prevStatus,
      newStatus: 'ASSIGNED',
      performedBy: req.user._id,
      notes: notes || `Assigned to Officer ${officer.name} (${officer.designation || 'Field Officer'})`,
      metadata: { assignedOfficerId: officer._id, officerName: officer.name },
    });

    // Notify Officer
    await Notification.create({
      userId: officer._id,
      complaintId: complaint._id,
      complaintCode: complaint.complaintId,
      type: 'assignment',
      title: 'New Complaint Assigned',
      message: `You have been assigned complaint ${complaint.complaintId}: ${complaint.title}`,
      link: `/authority/complaints/${complaint._id}`,
    });

    // Notify Citizen
    await Notification.create({
      userId: complaint.citizenId,
      complaintId: complaint._id,
      complaintCode: complaint.complaintId,
      type: 'assignment',
      title: 'Complaint Assigned to Officer',
      message: `Your complaint ${complaint.complaintId} has been assigned to Officer ${officer.name}.`,
      link: `/citizen/complaints/${complaint._id}`,
    });

    res.json({
      success: true,
      message: `Assigned successfully to ${officer.name}`,
      data: complaint,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Change complaint status (e.g. ACCEPTED, IN_PROGRESS, ESCALATION_REQUIRED)
// @route   POST /api/complaints/:id/status
// @access  Private (Officer, Admin)
exports.updateStatus = async (req, res, next) => {
  try {
    const { status, notes } = req.body;
    const complaint = req.complaint;

    const prevStatus = complaint.status;
    if (!['ACCEPTED', 'IN_PROGRESS', 'ESCALATION_REQUIRED'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Unsupported work status.' });
    }
    complaint.status = status;

    if (status === 'IN_PROGRESS' && !complaint.workStartedAt) {
      complaint.workStartedAt = new Date();
    }
    if (status === 'ESCALATION_REQUIRED') {
      complaint.escalation = {
        isEscalated: true,
        reason: notes || 'SLA breached or escalated by authority',
        escalatedAt: new Date(),
      };
    }

    await complaint.save();

    await ComplaintHistory.create({
      complaintId: complaint._id,
      action: 'STATUS_UPDATE',
      previousStatus: prevStatus,
      newStatus: status,
      performedBy: req.user._id,
      notes: notes || `Status changed from ${prevStatus} to ${status}`,
    });

    // Notify Citizen
    await Notification.create({
      userId: complaint.citizenId,
      complaintId: complaint._id,
      complaintCode: complaint.complaintId,
      type: 'status_change',
      title: `Complaint Status: ${status}`,
      message: `Your complaint ${complaint.complaintId} status updated to ${status}. ${notes ? `Note: ${notes}` : ''}`,
      link: `/citizen/complaints/${complaint._id}`,
    });

    res.json({
      success: true,
      message: `Status updated to ${status}`,
      data: complaint,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Upload additional evidence
// @route   POST /api/complaints/:id/evidence
// @access  Private
exports.uploadEvidence = async (req, res, next) => {
  try {
    const complaint = req.complaint;

    if (!req.file && (!req.files || req.files.length === 0)) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    const files = req.files || [req.file];
    const newEvidenceItems = files.map((f) => ({
      type: f.mimetype.startsWith('video/') ? 'video' : f.mimetype.startsWith('audio/') ? 'audio' : 'image',
      url: `/uploads/${f.filename}`,
      filename: f.filename,
      size: f.size,
      uploadedAt: new Date(),
    }));

    complaint.evidence.push(...newEvidenceItems);
    await complaint.save();

    res.json({
      success: true,
      data: complaint.evidence,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Authority officer uploads resolution evidence and marks resolved
// @route   POST /api/complaints/:id/resolve
// @access  Private (Officer, Admin)
exports.resolveComplaint = async (req, res, next) => {
  try {
    const { notes, images } = req.body;
    const complaint = req.complaint;

    // AI Resolution Verification Advisory
    const beforeImages = complaint.evidence.filter((e) => e.type === 'image').map((e) => e.url);
    const aiVerificationResult = await verifyResolution({
      beforeEvidence: beforeImages,
      afterEvidence: images || [],
      notes: notes || '',
      category: complaint.category,
    });

    const prevStatus = complaint.status;
    complaint.status = 'CITIZEN_VERIFICATION'; // Transitions to verification state
    complaint.resolvedAt = new Date();
    complaint.resolutionEvidence = {
      images: images || [],
      notes: notes || '',
      resolvedAt: new Date(),
      resolvedBy: req.user._id,
      aiVerification: aiVerificationResult,
    };

    await complaint.save();

    await ComplaintHistory.create({
      complaintId: complaint._id,
      action: 'RESOLUTION_SUBMITTED',
      previousStatus: prevStatus,
      newStatus: 'CITIZEN_VERIFICATION',
      performedBy: req.user._id,
      notes: notes || 'Resolution evidence submitted by officer. Awaiting citizen verification.',
      metadata: { aiVerification: aiVerificationResult },
    });

    // Notify Citizen with Verification Request
    await Notification.create({
      userId: complaint.citizenId,
      complaintId: complaint._id,
      complaintCode: complaint.complaintId,
      type: 'verification_request',
      title: 'Resolution Evidence Submitted - Action Required',
      message: `Work on complaint ${complaint.complaintId} is complete. Please verify the resolution and provide your feedback.`,
      link: `/citizen/complaints/${complaint._id}`,
    });

    res.json({
      success: true,
      message: 'Resolution evidence uploaded. Awaiting citizen confirmation.',
      data: complaint,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Citizen reopens complaint if unsatisfied
// @route   POST /api/complaints/:id/reopen
// @access  Private (Citizen)
exports.reopenComplaint = async (req, res, next) => {
  try {
    const { reason } = req.body;
    const complaint = req.complaint;

    if (complaint.citizenId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Only the reporting citizen can reopen this complaint' });
    }

    const prevStatus = complaint.status;
    if (!['CITIZEN_VERIFICATION', 'RESOLVED'].includes(prevStatus)) {
      return res.status(409).json({ success: false, message: 'This complaint is not awaiting verification.' });
    }
    complaint.status = 'REOPENED';
    complaint.citizenFeedback = {
      isSatisfied: false,
      reopenReason: reason || 'Resolution unsatisfactory or work incomplete',
      submittedAt: new Date(),
    };

    await complaint.save();

    await ComplaintHistory.create({
      complaintId: complaint._id,
      action: 'REOPENED',
      previousStatus: prevStatus,
      newStatus: 'REOPENED',
      performedBy: req.user._id,
      notes: `Complaint reopened by citizen. Reason: ${reason || 'Incomplete resolution'}`,
    });

    // Notify Officer
    if (complaint.officerId) {
      await Notification.create({
        userId: complaint.officerId,
        complaintId: complaint._id,
        complaintCode: complaint.complaintId,
        type: 'status_change',
        title: 'Complaint Reopened by Citizen',
        message: `Complaint ${complaint.complaintId} was reopened with note: "${reason || 'Work incomplete'}"`,
        link: `/authority/complaints/${complaint._id}`,
      });
    }

    res.json({
      success: true,
      message: 'Complaint reopened successfully. Authority officer notified.',
      data: complaint,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Citizen confirms resolution and closes complaint
// @route   POST /api/complaints/:id/verify
// @access  Private (Citizen)
exports.verifyResolution = async (req, res, next) => {
  try {
    const { rating, comments } = req.body;
    const complaint = req.complaint;

    if (complaint.citizenId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Only reporting citizen can verify resolution' });
    }

    const prevStatus = complaint.status;
    if (!['CITIZEN_VERIFICATION', 'RESOLVED'].includes(prevStatus)) {
      return res.status(409).json({ success: false, message: 'This complaint is not awaiting verification.' });
    }
    complaint.status = 'CLOSED';
    complaint.closedAt = new Date();
    complaint.citizenFeedback = {
      isSatisfied: true,
      rating: rating || 5,
      comments: comments || 'Resolution confirmed by citizen',
      submittedAt: new Date(),
    };

    await complaint.save();

    await ComplaintHistory.create({
      complaintId: complaint._id,
      action: 'CLOSED',
      previousStatus: prevStatus,
      newStatus: 'CLOSED',
      performedBy: req.user._id,
      notes: `Citizen verified and closed complaint. Rating: ${rating || 5}/5. Feedback: "${comments || 'Confirmed'}"`,
    });

    // Notify Officer
    if (complaint.officerId) {
      await Notification.create({
        userId: complaint.officerId,
        complaintId: complaint._id,
        complaintCode: complaint.complaintId,
        type: 'resolution',
        title: 'Complaint Closed & Confirmed',
        message: `Citizen verified complaint ${complaint.complaintId} with a ${rating || 5}-star rating!`,
        link: `/authority/complaints/${complaint._id}`,
      });
    }

    res.json({
      success: true,
      message: 'Thank you! Complaint marked as CLOSED.',
      data: complaint,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Add a comment or information request to a complaint
// @route   POST /api/complaints/:id/comment
// @access  Private (Complaint owner Citizen, Officer, Admin)
exports.addComment = async (req, res, next) => {
  try {
    const { message, requestMoreInfo } = req.body;
    if (!message || !message.trim()) {
      return res.status(400).json({ success: false, message: 'Comment message is required.' });
    }

    const complaint = req.complaint;

    if (req.user.role === 'citizen' && complaint.citizenId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to comment on this complaint' });
    }

    const actionType = requestMoreInfo ? 'INFO_REQUESTED' : 'COMMENT_ADDED';

    const entry = await ComplaintHistory.create({
      complaintId: complaint._id,
      action: actionType,
      previousStatus: complaint.status,
      newStatus: complaint.status,
      performedBy: req.user._id,
      notes: message.trim(),
    });

    const populatedEntry = await ComplaintHistory.findById(entry._id).populate('performedBy', 'name role designation');

    // Notify counterparty
    if (req.user.role === 'citizen' && complaint.officerId) {
      await Notification.create({
        userId: complaint.officerId,
        complaintId: complaint._id,
        complaintCode: complaint.complaintId,
        type: 'status_change',
        title: `Citizen added a comment (${complaint.complaintId})`,
        message: message.trim().slice(0, 140),
        link: `/authority/complaints/${complaint._id}`,
      });
    } else if (req.user.role !== 'citizen') {
      await Notification.create({
        userId: complaint.citizenId,
        complaintId: complaint._id,
        complaintCode: complaint.complaintId,
        type: 'status_change',
        title: requestMoreInfo ? 'Officer requested more information' : 'Officer added a comment',
        message: `${complaint.category} (${complaint.complaintId}): ${message.trim().slice(0, 140)}`,
        link: `/citizen/complaints/${complaint._id}`,
      });
    }

    res.status(201).json({
      success: true,
      data: populatedEntry,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Public safe tracking lookup by human-readable complaintId (no PII)
// @route   GET /api/complaints/track/:complaintId
// @access  Public
exports.trackComplaintPublic = async (req, res, next) => {
  try {
    const code = (req.params.complaintId || '').trim().toUpperCase();
    if (!code) {
      return res.status(400).json({ success: false, message: 'Please enter a complaint ID.' });
    }

    const complaint = await Complaint.findOne({ complaintId: code })
      .select('complaintId severity status departmentId createdAt updatedAt')
      .populate('departmentId', 'name code')
      .lean();

    if (!complaint) {
      return res.status(404).json({ success: false, message: `No complaint found matching "${code}".` });
    }

    const history = await ComplaintHistory.find({
      complaintId: complaint._id,
      action: { $in: ['SUBMITTED', 'ASSIGNED', 'STATUS_UPDATE', 'RESOLUTION_SUBMITTED', 'REOPENED', 'CLOSED'] },
    }).select('newStatus createdAt -_id')
      .sort({ createdAt: 1 })
      .lean();

    res.json({
      success: true,
      data: {
        complaintId: complaint.complaintId,
        severity: complaint.severity,
        status: complaint.status,
        department: complaint.departmentId?.name || 'Municipal Department',
        createdAt: complaint.createdAt,
        updatedAt: complaint.updatedAt,
        history,
      },
    });
  } catch (err) {
    next(err);
  }
};
