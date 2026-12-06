const {
  findMetroRoute,
  findTrains,
  getMetroToRailway,
  getAllStations,
  SAMPLE_TRAINS,
} = require('../services/travelService');
const PlatformReport = require('../models/PlatformReport');

// =============================================================================
// HELPERS
// =============================================================================

/**
 * Calls the Gemini 1.5 Flash API with a combined system prompt + conversation.
 * Returns the text reply string, or null if the call fails / key is absent.
 *
 * @param {string} systemPrompt
 * @param {Array}  history       - [{role:'user'|'model', parts:[{text}]}]
 * @param {string} userMessage
 * @returns {Promise<string|null>}
 */
async function callGemini(systemPrompt, history, userMessage) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const candidateModels = ['gemini-1.5-flash-latest', 'gemini-1.5-flash', 'gemini-2.0-flash', 'gemini-2.5-flash'];
  const { GoogleGenerativeAI } = require('@google/generative-ai');
  const genAI = new GoogleGenerativeAI(apiKey);

  for (const modelName of candidateModels) {
    try {
      const model = genAI.getGenerativeModel({
        model: modelName,
        systemInstruction: systemPrompt,
      });

      const safeHistory = Array.isArray(history) ? history : [];
      const chat = model.startChat({
        history: safeHistory,
      });

      const result = await chat.sendMessage(userMessage);
      const response = await result.response;
      return response.text();
    } catch (err) {
      if (err.message && err.message.includes('404')) {
        continue; // Try next candidate model
      }
      console.warn(`[CivicAI Travel] Gemini model ${modelName} error:`, err.message);
      break;
    }
  }

  console.warn('[CivicAI Travel] Gemini API call failed or model unavailable, using rule-based response.');
  return null;
}

/**
 * Builds a rule-based reply string when Gemini is unavailable.
 * Uses the resolved travelService data directly.
 *
 * @param {object|null} routeData
 * @param {Array|null}  trainData
 * @param {string}      message   - original user message
 * @param {string}      language
 * @returns {string}
 */
function buildFallbackReply(routeData, trainData, message, language) {
  const isHindi = language === 'hi';

  // --- Metro route fallback ---
  if (routeData && routeData.found) {
    const rideLegs = (routeData.legs || []).filter((l) => !l.type || l.type === 'ride');
    const firstLeg = rideLegs[0];
    const lineLabel = firstLeg?.lineName || firstLeg?.line || 'Metro';

    if (rideLegs.length === 1 && routeData.legs.length === 1) {
      const stationsList = firstLeg.stations || [];
      const directionText = firstLeg.direction || (stationsList.length > 1 ? `towards ${stationsList[stationsList.length - 1]}` : '');
      if (isHindi) {
        return (
          `🚇 मेट्रो मार्ग: ${routeData.from} से ${routeData.to}\n\n` +
          `${lineLabel} पर सवार हों${directionText ? ', ' + directionText : ''}।\n` +
          `${firstLeg.stops} स्टेशन की यात्रा करें।\n\n` +
          `स्टेशन: ${stationsList.join(' → ')}`
        );
      }
      return (
        `🚇 Metro Route: ${routeData.from} → ${routeData.to}\n\n` +
        `Board the ${lineLabel}${directionText ? ', ' + directionText : ''}.\n` +
        `Travel ${firstLeg.stops} stop${firstLeg.stops !== 1 ? 's' : ''}.\n\n` +
        `Stations: ${stationsList.join(' → ')}`
      );
    }

    // Multi-leg route (uses structured instructions from BFS router)
    const stepsText = (routeData.instructions || []).join('\n');
    if (isHindi) {
      return `🚇 मेट्रो मार्ग: ${routeData.from} से ${routeData.to}\n\n${stepsText}`;
    }
    return `🚇 Metro Route: ${routeData.from} → ${routeData.to}\n\n${stepsText}`;
  }

  // --- Train search fallback ---
  if (trainData && trainData.length > 0) {
    const header = isHindi
      ? `🚆 मिली हुई ट्रेनें:\n\n`
      : `🚆 Trains Found:\n\n`;

    const lines = trainData.map((t) =>
      isHindi
        ? `• ${t.trainNumber} – ${t.trainName}\n  ${t.from} → ${t.to} | प्रस्थान: ${t.departure} | आगमन: ${t.arrival}\n  दिन: ${t.days.join(', ')}`
        : `• ${t.trainNumber} – ${t.trainName}\n  ${t.from} → ${t.to} | Departs: ${t.departure} | Arrives: ${t.arrival}\n  Days: ${t.days.join(', ')}`
    );

    const footer = isHindi
      ? `\n\nसटीक शेड्यूल के लिए IRCTC (https://www.irctc.co.in) देखें।`
      : `\n\nFor live schedules & booking, check IRCTC (https://www.irctc.co.in).`;

    return header + lines.join('\n\n') + footer;
  }

  // --- Generic fallback ---
  if (isHindi) {
    return (
      'नमस्ते! मैं CivicAI का ट्रैवल असिस्टेंट हूँ। 🙏\n\n' +
      'आप मुझसे पूछ सकते हैं:\n' +
      '• दिल्ली मेट्रो मार्ग (जैसे "राजीव चौक से हौज़ खास")\n' +
      '• ट्रेन खोजें (जैसे "दिल्ली से मुंबई ट्रेन")\n' +
      '• मेट्रो से रेलवे स्टेशन कैसे पहुंचें\n\n' +
      'अभी Gemini AI उपलब्ध नहीं है, लेकिन मैं आपकी ऑफलाइन मदद कर सकता हूँ।'
    );
  }
  return (
    "Hello! I'm CivicAI's Travel Assistant. 🚇\n\n" +
    'You can ask me:\n' +
    '• Delhi Metro routes (e.g. "Rajiv Chowk to Hauz Khas")\n' +
    '• Find trains (e.g. "trains from Delhi to Mumbai")\n' +
    '• Metro to railway station walking directions\n\n' +
    'Note: AI chat is currently unavailable, but I can help using offline data.'
  );
}

/**
 * Extracts a likely metro origin/destination pair from the user's message.
 * Looks for patterns like "from X to Y" or "X to Y" or "X se Y" (Hindi).
 *
 * @param {string} message
 * @returns {{ from: string|null, to: string|null }}
 */
function extractFromTo(message) {
  const text = message || '';

  // English: "from <A> to <B>" or "<A> to <B>"
  const engMatch =
    text.match(/(?:from\s+)(.+?)\s+to\s+(.+?)(?:\s*[\?\.!]|$)/i) ||
    text.match(/(.+?)\s+to\s+(.+?)(?:\s*[\?\.!]|$)/i);

  if (engMatch) {
    return { from: engMatch[1].trim(), to: engMatch[2].trim() };
  }

  // Hindi: "<A> se <B>"
  const hindiMatch = text.match(/(.+?)\s+se\s+(.+?)(?:\s*[\?।]|$)/i);
  if (hindiMatch) {
    return { from: hindiMatch[1].trim(), to: hindiMatch[2].trim() };
  }

  return { from: null, to: null };
}

/**
 * Detects whether the message is asking about metro, trains, or
 * metro-to-railway directions.
 *
 * @param {string} message
 * @returns {{ isMetro: boolean, isTrain: boolean, isMetroToRailway: boolean }}
 */
function detectIntent(message) {
  const lower = (message || '').toLowerCase();
  const metroWords    = ['metro', 'dmrc', 'line', 'station', 'marg', 'interchange', 'platform metro'];
  const trainWords    = ['train', 'rajdhani', 'shatabdi', 'express', 'irctc', 'railway', 'rail', 'treno'];
  const connectWords  = ['reach railway', 'reach station', 'metro to railway', 'how to reach', 'walking', 'exit'];

  const isMetro          = metroWords.some((w)   => lower.includes(w));
  const isTrain          = trainWords.some((w)   => lower.includes(w));
  const isMetroToRailway = connectWords.some((w) => lower.includes(w));

  // If ambiguous, prefer metro for station-to-station queries
  return { isMetro: isMetro || (!isTrain && !isMetroToRailway), isTrain, isMetroToRailway };
}

// =============================================================================
// CONTROLLERS
// =============================================================================

// @desc    Return station directory (metro lines & railway cities) for autocomplete
// @route   GET /api/travel/stations
// @access  Public
exports.getStations = async (req, res, next) => {
  try {
    const stations = getAllStations();
    const citySet = new Set();
    SAMPLE_TRAINS.forEach((t) => {
      if (t.from) citySet.add(t.from);
      if (t.to) citySet.add(t.to);
    });
    const railCities = Array.from(citySet).sort();

    return res.json({
      success: true,
      stations,
      railCities,
    });
  } catch (err) {
    next(err);
  }
};

async function resolvePlatformSummary(targetTrain) {
  if (!targetTrain) return null;
  const today = new Date().toISOString().slice(0, 10);
  try {
    const reports = await PlatformReport.find({
      trainNumber: targetTrain.trainNumber,
      stationName: targetTrain.from,
    }).sort({ createdAt: -1 });

    if (reports && reports.length > 0) {
      const platformScores = {};
      const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000);
      for (const rep of reports) {
        const weight = rep.createdAt >= twoHoursAgo ? 3 : 1;
        platformScores[rep.reportedPlatform] = (platformScores[rep.reportedPlatform] || 0) + weight;
      }
      let topPlatform = null;
      let topScore = 0;
      for (const [p, sc] of Object.entries(platformScores)) {
        if (sc > topScore) {
          topScore = sc;
          topPlatform = Number(p);
        }
      }
      return {
        found: true,
        platform: topPlatform,
        reportCount: reports.length,
        reportMeta: {
          trainNumber: targetTrain.trainNumber,
          stationName: targetTrain.from,
          journeyDate: today,
        },
      };
    }

    return {
      found: false,
      platform: null,
      reportCount: 0,
      reportMeta: {
        trainNumber: targetTrain.trainNumber,
        stationName: targetTrain.from,
        journeyDate: today,
      },
    };
  } catch {
    return null;
  }
}

// @desc    Direct deterministic route & train resolver for the visual Route UI
// @route   POST /api/travel/route
// @access  Public
exports.getDirectRoute = async (req, res, next) => {
  try {
    const { from = '', to = '', mode = 'metro' } = req.body;
    const trimmedFrom = String(from).trim();
    const trimmedTo = String(to).trim();

    if (!trimmedFrom || !trimmedTo) {
      return res.status(400).json({
        success: false,
        message: 'Both starting station and destination are required.',
      });
    }

    const routeData = mode === 'train' ? null : findMetroRoute(trimmedFrom, trimmedTo);
    const trainData = findTrains(trimmedFrom, trimmedTo);
    const connectionData = getMetroToRailway(trimmedFrom, trimmedTo);
    const platformData = trainData && trainData.length > 0
      ? await resolvePlatformSummary(trainData[0])
      : null;

    return res.json({
      success: true,
      routeData: routeData && routeData.found ? routeData : null,
      trainData: trainData && trainData.length > 0 ? trainData : null,
      connectionData: connectionData && connectionData.found ? connectionData : null,
      platformData,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    AI Travel chat endpoint — answers metro/train queries via Gemini + offline data
// @route   POST /api/travel/chat
// @access  Public
exports.chatWithAI = async (req, res, next) => {
  try {
    const {
      message = '',
      language = 'en',
      conversationHistory = [],
    } = req.body;

    if (!message.trim()) {
      return res.status(400).json({ success: false, message: 'Message is required.' });
    }

    // ------------------------------------------------------------------
    // Step 1: Resolve transport data using travelService (offline, instant)
    // ------------------------------------------------------------------
    const { isMetro, isTrain, isMetroToRailway } = detectIntent(message);
    const { from, to } = extractFromTo(message);

    let routeData   = null;
    let trainData   = null;
    let connectionData = null;

    if (isMetroToRailway && from && to) {
      connectionData = getMetroToRailway(from, to);
    }

    if (isMetro && from && to && !isMetroToRailway) {
      routeData = findMetroRoute(from, to);
    }

    if (isTrain && from && to) {
      trainData = findTrains(from, to);
    }

    // ------------------------------------------------------------------
    // Step 2: Build Gemini system prompt with resolved context injected
    // ------------------------------------------------------------------
    const lang = language === 'hi' ? 'Hindi' : 'English';

    let contextBlock = '';

    if (routeData) {
      contextBlock += `\n\n[METRO ROUTE DATA]\n${JSON.stringify(routeData, null, 2)}`;
    }
    if (trainData && trainData.length > 0) {
      contextBlock += `\n\n[TRAIN DATA]\n${JSON.stringify(trainData, null, 2)}`;
    }
    if (connectionData) {
      contextBlock += `\n\n[METRO-TO-RAILWAY CONNECTION DATA]\n${JSON.stringify(connectionData, null, 2)}`;
    }

    const systemPrompt =
      `You are CivicAI's Travel Assistant, a helpful guide for public transport in India.\n` +
      `STRICT RULES:\n` +
      `1. Answer ONLY based on the transport data provided in the [DATA] blocks below.\n` +
      `2. If the data shows a route or trains, explain it clearly in simple, friendly language.\n` +
      `3. If no relevant data was found or the data shows found:false, tell the user politely and suggest they check official sources (DMRC website for metro, IRCTC for trains).\n` +
      `4. NEVER invent station names, route details, train numbers, platform numbers, or timings.\n` +
      `5. Keep responses short, practical, and easy to read. Use emojis sparingly (🚇 🚆 ✅).\n` +
      `6. Respond in ${lang}.\n` +
      `7. Do not answer questions unrelated to travel and transport.\n` +
      (contextBlock
        ? `\n[RESOLVED TRANSPORT DATA FOR THIS QUERY]:${contextBlock}`
        : `\n[RESOLVED TRANSPORT DATA FOR THIS QUERY]: No specific route or train data was found for this query.`);

    // ------------------------------------------------------------------
    // Step 3: Call Gemini
    // ------------------------------------------------------------------
    const geminiReply = await callGemini(systemPrompt, conversationHistory, message);

    // ------------------------------------------------------------------
    // Step 4: Fall back to rule-based reply if Gemini unavailable
    // ------------------------------------------------------------------
    const reply = geminiReply || buildFallbackReply(routeData, trainData || (connectionData ? [] : null), message, language);

    // ------------------------------------------------------------------
    // Step 5: Attach crowd-sourced platform data for train queries
    // ------------------------------------------------------------------
    const platformData = trainData && trainData.length > 0
      ? await resolvePlatformSummary(trainData[0])
      : null;

    return res.json({
      success: true,
      reply,
      routeData: routeData && routeData.found ? routeData : null,
      trainData: trainData && trainData.length > 0 ? trainData : null,
      platformData,
      language,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Submit a community platform report for a train at a station
// @route   POST /api/travel/platform-report
// @access  Public
exports.reportPlatform = async (req, res, next) => {
  try {
    const { trainNumber, stationName, reportedPlatform, journeyDate } = req.body;

    // --- Validation ---
    if (!trainNumber || !trainNumber.trim()) {
      return res.status(400).json({ success: false, message: 'Train number is required.' });
    }
    if (!stationName || !stationName.trim()) {
      return res.status(400).json({ success: false, message: 'Station name is required.' });
    }
    if (reportedPlatform === undefined || reportedPlatform === null || reportedPlatform === '') {
      return res.status(400).json({ success: false, message: 'Platform number is required.' });
    }
    const platform = Number(reportedPlatform);
    if (!Number.isInteger(platform) || platform < 1 || platform > 30) {
      return res.status(400).json({ success: false, message: 'Platform number must be an integer between 1 and 30.' });
    }
    if (!journeyDate || !/^\d{4}-\d{2}-\d{2}$/.test(journeyDate)) {
      return res.status(400).json({ success: false, message: 'Journey date is required in YYYY-MM-DD format.' });
    }

    // --- Spam / rate-limit check: same IP + same train + same station within 10 minutes ---
    const reporterIp = req.ip || 'unknown';
    const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);

    const recentReport = await PlatformReport.findOne({
      reporterIp,
      trainNumber: trainNumber.trim().toUpperCase(),
      stationName: stationName.trim(),
      createdAt: { $gte: tenMinutesAgo },
    });

    if (recentReport) {
      return res.status(429).json({
        success: false,
        message: 'You have already submitted a report for this train and station recently. Please wait 10 minutes before submitting again.',
      });
    }

    // --- Save report ---
    await PlatformReport.create({
      trainNumber:     trainNumber.trim().toUpperCase(),
      stationName:     stationName.trim(),
      reportedPlatform: platform,
      journeyDate,
      reporterIp,
    });

    return res.status(201).json({
      success: true,
      message: 'Report submitted. Thank you for helping fellow travellers!',
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get aggregated platform info for a train at a station on a date
// @route   GET /api/travel/platform-info?trainNumber=X&stationName=Y&journeyDate=Z
// @access  Public
exports.getPlatformInfo = async (req, res, next) => {
  try {
    const { trainNumber, stationName, journeyDate } = req.query;

    if (!trainNumber || !stationName || !journeyDate) {
      return res.status(400).json({
        success: false,
        message: 'trainNumber, stationName, and journeyDate query parameters are all required.',
      });
    }

    // Window: reports submitted in the last 7 days for this journey date
    const sevenDaysAgo  = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const twoHoursAgo   = new Date(Date.now() - 2  * 60 * 60 * 1000);
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

    const reports = await PlatformReport.find({
      trainNumber:  trainNumber.trim().toUpperCase(),
      stationName:  stationName.trim(),
      journeyDate,
      createdAt:    { $gte: sevenDaysAgo },
    }).sort({ createdAt: -1 });

    if (reports.length === 0) {
      return res.json({
        success: true,
        found: false,
        platform: null,
        reportCount: 0,
        message: 'No community platform reports found for this train and station on the given date.',
      });
    }

    // --- Weighted aggregation ---
    // Recent (< 2h)   → weight 3
    // Today  (< 24h)  → weight 2
    // Older           → weight 1
    const platformScores = {};

    for (const report of reports) {
      const age    = report.createdAt;
      let weight   = 1;
      if (age >= twoHoursAgo)       weight = 3;
      else if (age >= twentyFourHoursAgo) weight = 2;

      const pNum = report.reportedPlatform;
      platformScores[pNum] = (platformScores[pNum] || 0) + weight;
    }

    // Find platform with highest weighted score
    let topPlatform    = null;
    let topScore       = 0;
    let totalScore     = 0;

    for (const [pNum, score] of Object.entries(platformScores)) {
      totalScore += score;
      if (score > topScore) {
        topScore    = score;
        topPlatform = Number(pNum);
      }
    }

    // Confidence expressed as percentage of weighted score for the top platform
    const confidence = totalScore > 0 ? Math.round((topScore / totalScore) * 100) : 0;

    const message =
      confidence >= 70
        ? `Platform ${topPlatform} reported by ${reports.length} traveller(s) — high confidence (${confidence}%).`
        : `Platform ${topPlatform} appears most likely based on ${reports.length} report(s), but confidence is low (${confidence}%). Please verify with station staff.`;

    return res.json({
      success: true,
      found: true,
      platform: topPlatform,
      reportCount: reports.length,
      confidence,
      message,
    });
  } catch (err) {
    next(err);
  }
};
