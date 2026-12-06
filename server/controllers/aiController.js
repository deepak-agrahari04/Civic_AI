const { analyzeCivicReport, verifyResolution, runHeuristicCivicAnalysis } = require('../services/aiService');
const { findPotentialDuplicates } = require('../services/duplicateService');
const path = require('path');

// @desc    Analyze civic problem evidence (multimodal)
// @route   POST /api/ai/analyze
// @access  Public or Protected
exports.analyzeEvidence = async (req, res, next) => {
  try {
    const text = req.body.text || '';
    const audioTranscript = req.body.audioTranscript || '';
    const location = req.body.location ? (typeof req.body.location === 'string' ? JSON.parse(req.body.location) : req.body.location) : {};

    let localFilePath = null;
    let mimeType = null;

    if (req.file) {
      localFilePath = req.file.path;
      mimeType = req.file.mimetype;
    }

    const aiResult = await analyzeCivicReport({
      text,
      audioTranscript,
      localFilePath,
      mimeType,
      location,
    });

    res.json({
      success: true,
      analysis: aiResult,
      uploadedImageUrl: req.file ? `/uploads/${req.file.filename}` : null,
      uploadedFilename: req.file ? req.file.originalname : null,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Check for potential duplicate / related complaints
// @route   POST /api/ai/duplicate-check
// @access  Public or Protected
exports.checkDuplicates = async (req, res, next) => {
  try {
    const { latitude, longitude, category, description, excludeId } = req.body;

    const lat = parseFloat(latitude);
    const lng = parseFloat(longitude);

    if (isNaN(lat) || isNaN(lng)) {
      return res.json({
        success: true,
        duplicatesFound: 0,
        duplicates: [],
      });
    }

    const duplicates = await findPotentialDuplicates({
      latitude: lat,
      longitude: lng,
      category,
      description,
      excludeId,
    });

    res.json({
      success: true,
      duplicatesFound: duplicates.length,
      duplicates,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Generate structured complaint draft wording
// @route   POST /api/ai/generate-complaint
// @access  Public or Protected
exports.generateComplaintDraft = async (req, res, next) => {
  try {
    const { category, problem, location, citizenNotes } = req.body;

    const locText = location?.landmark ? `near ${location.landmark}` : location?.address ? `at ${location.address}` : 'in the neighborhood';
    const title = `${category || 'Civic Issue'} Hazard Reported ${locText}`;
    
    const draft = `A civic problem involving ${problem || category || 'infrastructure hazard'} has been identified ${locText}. Immediate municipal inspection and remedial action are requested to prevent public inconvenience and ensure pedestrian/vehicular safety. Citizen notes: "${citizenNotes || 'Prompt resolution requested.'}"`;

    res.json({
      success: true,
      data: {
        suggestedTitle: title,
        suggestedDescription: draft,
      },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    AI-assisted Resolution verification
// @route   POST /api/ai/verify-resolution
// @access  Private (Officer, Admin)
exports.verifyResolutionEvidence = async (req, res, next) => {
  try {
    const { beforeImages, afterImages, notes, category } = req.body;

    const result = await verifyResolution({
      beforeEvidence: beforeImages || [],
      afterEvidence: afterImages || [],
      notes: notes || '',
      category: category || '',
    });

    res.json({
      success: true,
      data: result,
    });
  } catch (err) {
    next(err);
  }
};
