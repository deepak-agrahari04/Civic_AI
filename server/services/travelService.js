/**
 * travelService.js
 *
 * Pure-data and algorithmic travel-assistance helpers for CivicAI's
 * Travel Assistant feature.  No external HTTP calls — everything runs
 * offline so the controller can always fall back here when Gemini is
 * unavailable.
 *
 * Exports:
 *   DELHI_METRO_DATA   – complete station lists for all 8 operational lines
 *   INTERCHANGES       – map of interchange stations → lines they connect
 *   findMetroRoute()   – fuzzy origin→destination route finder
 *   SAMPLE_TRAINS      – curated list of popular Indian Railway trains
 *   findTrains()       – fuzzy city-pair train search
 *   getMetroToRailway()– metro-exit → railway-station walking instructions
 */

// =============================================================================
// 1. DELHI METRO DATA
// =============================================================================

/**
 * Complete station roster for each Delhi Metro line.
 * Source: DMRC official route maps (as of 2024 network).
 * Stations are listed in order from the first terminal to the last.
 */
const DELHI_METRO_DATA = {
  yellowLine: {
    name: 'Yellow Line',
    color: 'yellow',
    stations: [
      'Samaypur Badli', 'Rohini Sector 18 19', 'Haiderpur Badli Mor', 'Jahangirpuri',
      'Adarsh Nagar', 'Azadpur', 'Model Town', 'GTB Nagar', 'Vishwavidyalaya',
      'Vidhan Sabha', 'Civil Lines', 'Kashmere Gate', 'Chandni Chowk', 'Chawri Bazar',
      'New Delhi', 'Rajiv Chowk', 'Patel Chowk', 'Central Secretariat', 'Udyog Bhawan',
      'Lok Kalyan Marg', 'Jor Bagh', 'Dilli Haat INA', 'AIIMS', 'Green Park',
      'Hauz Khas', 'Malviya Nagar', 'Saket', 'Qutab Minar', 'Chhattarpur',
      'Sultanpur', 'Ghitorni', 'Arjan Garh', 'Guru Dronacharya', 'Sikanderpur',
      'MG Road', 'IFFCO Chowk', 'Millennium City Centre Gurugram'
    ],
  },
  blueLine: {
    name: 'Blue Line',
    color: 'blue',
    stations: [
      'Dwarka Sector 21', 'Dwarka Sector 8', 'Dwarka Sector 9', 'Dwarka Sector 10',
      'Dwarka Sector 11', 'Dwarka Sector 12', 'Dwarka Sector 13', 'Dwarka Sector 14',
      'Dwarka', 'Dwarka Mor', 'Nawada', 'Uttam Nagar West', 'Uttam Nagar East',
      'Janakpuri West', 'Janakpuri East', 'Tilak Nagar', 'Subhash Nagar', 'Tagore Garden',
      'Rajouri Garden', 'Ramesh Nagar', 'Moti Nagar', 'Kirti Nagar', 'Shadipur',
      'Patel Nagar', 'Rajendra Place', 'Karol Bagh', 'Jhandewalan', 'Ramakrishna Ashram Marg',
      'Rajiv Chowk', 'Barakhamba Road', 'Mandi House', 'Supreme Court', 'Indraprastha',
      'Yamuna Bank', 'Akshardham', 'Mayur Vihar Phase 1', 'Mayur Vihar Extension',
      'New Ashok Nagar', 'Noida Sector 15', 'Noida Sector 16', 'Noida Sector 18',
      'Botanical Garden', 'Golf Course', 'Noida City Centre', 'Noida Sector 34',
      'Noida Sector 52', 'Noida Sector 61', 'Noida Sector 59', 'Noida Sector 62',
      'Noida Electronic City'
    ],
    branch: {
      branchPoint: 'Yamuna Bank',
      branchStations: [
        'Yamuna Bank', 'Laxmi Nagar', 'Nirman Vihar', 'Preet Vihar',
        'Karkarduma', 'Anand Vihar', 'Kaushambi', 'Vaishali'
      ]
    }
  },
  redLine: {
    name: 'Red Line',
    color: 'red',
    stations: [
      'Rithala', 'Rohini West', 'Rohini East', 'Pitampura', 'Kohat Enclave',
      'Netaji Subhash Place', 'Keshav Puram', 'Kanhaiya Nagar', 'Inderlok',
      'Shastri Nagar', 'Pratap Nagar', 'Pulbangash', 'Tis Hazari', 'Kashmere Gate',
      'Shastri Park', 'Seelampur', 'Welcome', 'Shahdara', 'Mansarovar Park',
      'Jhilmil', 'Dilshad Garden', 'Shaheed Nagar', 'Raj Bagh', 'Major Mohit Sharma Rajendra Nagar',
      'Shyam Park', 'Mohan Nagar', 'Arthala', 'Hindon River', 'Shaheed Sthal New Bus Adda'
    ]
  },
  greenLine: {
    name: 'Green Line',
    color: 'green',
    stations: [
      'Brigadier Hoshiyar Singh', 'Bahadurgarh City', 'Pandit Shree Ram Sharma',
      'Tikri Border', 'Tikri Kalan', 'Ghevra', 'Mundka Industrial Area', 'Mundka',
      'Rajdhani Park', 'Nangloi Railway Station', 'Nangloi', 'Surajmal Stadium',
      'Udyog Nagar', 'Peera Garhi', 'Paschim Vihar West', 'Paschim Vihar East',
      'Madipur', 'Shivaji Park', 'Punjabi Bagh', 'Punjabi Bagh West',
      'Ashok Park Main', 'Inderlok'
    ]
  },
  violetLine: {
    name: 'Violet Line',
    color: 'violet',
    stations: [
      'Kashmere Gate', 'Lal Quila', 'Jama Masjid', 'Delhi Gate', 'ITO',
      'Mandi House', 'Janpath', 'Central Secretariat', 'Khan Market', 'JLN Stadium',
      'Jangpura', 'Lajpat Nagar', 'Moolchand', 'Kailash Colony', 'Nehru Place',
      'Kalkaji Mandir', 'Govindpuri', 'Harkesh Nagar Okhla', 'Jasola Apollo',
      'Sarita Vihar', 'Mohan Estate', 'Tughlakabad Station', 'Badarpur Border',
      'Sarai', 'NHPC Chowk', 'Mewala Maharajpur', 'Sector 28 Faridabad',
      'Badkhal Mor', 'Old Faridabad', 'Neelam Chowk Ajronda', 'Bata Chowk',
      'Escorts Mujesar', 'Sant Surdas Sihi', 'Raja Nahar Singh Ballabhgarh'
    ]
  },
  orangeLine: {
    name: 'Orange Line',
    color: 'orange',
    stations: [
      'New Delhi', 'Shivaji Stadium', 'Dhaula Kuan', 'Delhi Aerocity',
      'IGI Airport T3', 'Dwarka Sector 21'
    ]
  },
  pinkLine: {
    name: 'Pink Line',
    color: 'pink',
    stations: [
      'Majlis Park', 'Azadpur', 'Shalimar Bagh', 'Netaji Subhash Place', 'Shakurpur',
      'Punjabi Bagh West', 'ESI Basai Darapur', 'Rajouri Garden', 'Maya Puri',
      'Naraina Vihar', 'Delhi Cantt', 'Durgabai Deshmukh South Campus',
      'Sir M Vishweshwaraiah Moti Bagh', 'Bhikaji Cama Place', 'Sarojini Nagar',
      'Dilli Haat INA', 'South Extension', 'Lajpat Nagar', 'Vinobapuri',
      'Ashram', 'Sarai Kale Khan Nizamuddin', 'Mayur Vihar Phase 1',
      'Mayur Vihar Pocket 1', 'Trilokpuri Sanjay Lake', 'East Vinod Nagar Mayur Vihar II',
      'Mandawali West Vinod Nagar', 'IP Extension', 'Anand Vihar', 'Karkarduma',
      'Karkarduma Court', 'Krishna Nagar', 'East Azad Nagar', 'Welcome',
      'Jaffrabad', 'Maujpur Babarpur', 'Gokulpuri', 'Johri Enclave', 'Shiv Vihar'
    ]
  },
  magentaLine: {
    name: 'Magenta Line',
    color: 'magenta',
    stations: [
      'Janakpuri West', 'Dabri Mor Janakpuri South', 'Dashrath Puri', 'Palam',
      'Sadar Bazar Cantonment', 'Terminal 1 IGI Airport', 'Shankar Vihar',
      'Vasant Vihar', 'Munirka', 'RK Puram', 'IIT Delhi', 'Hauz Khas',
      'Panchsheel Park', 'Chirag Delhi', 'Greater Kailash', 'Nehru Enclave',
      'Kalkaji Mandir', 'Okhla NSIC', 'Sukhdev Vihar', 'Jamia Millia Islamia',
      'Okhla Vihar', 'Jasola Vihar Shaheen Bagh', 'Kalindi Kunj',
      'Okhla Bird Sanctuary', 'Botanical Garden'
    ]
  },
  aquaLine: {
    name: 'Aqua Line',
    color: 'cyan',
    stations: [
      'Noida Sector 51', 'Noida Sector 50', 'Noida Sector 76', 'Noida Sector 101',
      'Noida Sector 81', 'NSEZ', 'Noida Sector 83', 'Noida Sector 137',
      'Noida Sector 142', 'Noida Sector 143', 'Noida Sector 144', 'Noida Sector 145',
      'Noida Sector 146', 'Noida Sector 147', 'Noida Sector 148', 'Knowledge Park II',
      'Pari Chowk', 'Alpha 1', 'Delta 1', 'GNIDA Office', 'Depot Station'
    ]
  }
};

// =============================================================================
// 2. INTERCHANGE STATIONS
// =============================================================================

const INTERCHANGES = {
  'Rajiv Chowk': ['Yellow Line', 'Blue Line'],
  'Kashmere Gate': ['Yellow Line', 'Violet Line', 'Red Line'],
  'Central Secretariat': ['Yellow Line', 'Violet Line'],
  'Mandi House': ['Blue Line', 'Violet Line'],
  'Inderlok': ['Red Line', 'Green Line'],
  'Kirti Nagar': ['Blue Line', 'Green Line'],
  'Netaji Subhash Place': ['Red Line', 'Pink Line'],
  'Azadpur': ['Yellow Line', 'Pink Line'],
  'Dilli Haat INA': ['Yellow Line', 'Pink Line'],
  'Lajpat Nagar': ['Violet Line', 'Pink Line'],
  'Kalkaji Mandir': ['Violet Line', 'Magenta Line'],
  'Botanical Garden': ['Blue Line', 'Magenta Line'],
  'Hauz Khas': ['Yellow Line', 'Magenta Line'],
  'Janakpuri West': ['Blue Line', 'Magenta Line'],
  'Mayur Vihar Phase 1': ['Blue Line', 'Pink Line'],
  'Anand Vihar': ['Blue Line', 'Pink Line'],
  'Karkarduma': ['Blue Line', 'Pink Line'],
  'Welcome': ['Red Line', 'Pink Line'],
  'Rajouri Garden': ['Blue Line', 'Pink Line'],
  'Punjabi Bagh West': ['Green Line', 'Pink Line'],
  'New Delhi': ['Yellow Line', 'Orange Line'],
  'Dwarka Sector 21': ['Blue Line', 'Orange Line'],
  'Noida Sector 51 / Sector 52': ['Aqua Line', 'Blue Line'],
};

// =============================================================================
// 3. GRAPH BUILDER & PATHFINDER (BFS)
// =============================================================================

function buildGraph() {
  const adj = new Map();

  function addEdge(u, v, lineName, lineKey, isTransfer = false, isWalkway = false) {
    if (!adj.has(u)) adj.set(u, []);
    adj.get(u).push({ to: v, lineName, lineKey, isTransfer, isWalkway });
  }

  // 1. Line track edges
  for (const [lineKey, lineData] of Object.entries(DELHI_METRO_DATA)) {
    const stns = lineData.stations;
    for (let i = 0; i < stns.length; i++) {
      const u = `${lineKey}::${stns[i]}`;
      if (i > 0) addEdge(u, `${lineKey}::${stns[i - 1]}`, lineData.name, lineKey);
      if (i < stns.length - 1) addEdge(u, `${lineKey}::${stns[i + 1]}`, lineData.name, lineKey);
    }

    if (lineData.branch) {
      const bStns = lineData.branch.branchStations;
      for (let i = 0; i < bStns.length; i++) {
        const u = `${lineKey}_branch::${bStns[i]}`;
        if (i > 0) addEdge(u, `${lineKey}_branch::${bStns[i - 1]}`, lineData.name + ' (Vaishali Branch)', lineKey);
        if (i < bStns.length - 1) addEdge(u, `${lineKey}_branch::${bStns[i + 1]}`, lineData.name + ' (Vaishali Branch)', lineKey);
      }
      // Connect main line to branch at branchPoint
      const bp = lineData.branch.branchPoint;
      addEdge(`${lineKey}::${bp}`, `${lineKey}_branch::${bp}`, lineData.name, lineKey, true, false);
      addEdge(`${lineKey}_branch::${bp}`, `${lineKey}::${bp}`, lineData.name, lineKey, true, false);
    }
  }

  // 2. Interchanges
  for (const [name, lines] of Object.entries(INTERCHANGES)) {
    if (name.includes('Noida Sector 51 / Sector 52')) {
      addEdge('aquaLine::Noida Sector 51', 'blueLine::Noida Sector 52', 'Walkway', 'walkway', true, true);
      addEdge('blueLine::Noida Sector 52', 'aquaLine::Noida Sector 51', 'Walkway', 'walkway', true, true);
      continue;
    }

    for (let i = 0; i < lines.length; i++) {
      for (let j = i + 1; j < lines.length; j++) {
        const lKeyA = Object.keys(DELHI_METRO_DATA).find(k => DELHI_METRO_DATA[k].name === lines[i]);
        const lKeyB = Object.keys(DELHI_METRO_DATA).find(k => DELHI_METRO_DATA[k].name === lines[j]);
        if (lKeyA && lKeyB) {
          addEdge(`${lKeyA}::${name}`, `${lKeyB}::${name}`, 'Interchange', 'transfer', true, false);
          addEdge(`${lKeyB}::${name}`, `${lKeyA}::${name}`, 'Interchange', 'transfer', true, false);
        }
      }
    }
  }

  return adj;
}

const METRO_GRAPH = buildGraph();

// =============================================================================
// 4. FUZZY MATCHING HELPERS
// =============================================================================

const TRANSIT_STOP_WORDS = new Set([
  'metro', 'station', 'sector', 'chowk', 'road', 'nagar', 'vihar', 'gate',
  'phase', 'west', 'east', 'south', 'north', 'delhi', 'noida', 'line', 'mor',
  'park', 'place', 'complex', 'campus', 'centre', 'center'
]);

function normalise(name) {
  return (name || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\bii\b/g, '2')
    .replace(/\biii\b/g, '3')
    .replace(/\biv\b/g, '4')
    .replace(/\bt1\b/g, 'terminal 1')
    .replace(/\bt3\b/g, 'terminal 3')
    .replace(/\s+/g, ' ')
    .trim();
}

function computeStationMatchScore(query, candidate) {
  const q = normalise(query);
  const c = normalise(candidate);
  if (!q || !c) return 0;
  if (q === c) return 1.0;
  if (c.includes(q)) return 0.88 + (q.length / c.length) * 0.12;
  if (q.includes(c)) return 0.85 + (c.length / q.length) * 0.12;

  const qTokens = q.split(/\s+/).filter(Boolean);
  const cTokens = c.split(/\s+/).filter(Boolean);

  const qNumbers = qTokens.filter((t) => /^\d+$/.test(t));
  const cNumbers = cTokens.filter((t) => /^\d+$/.test(t));
  if (qNumbers.length > 0) {
    if (!qNumbers.every((n) => cNumbers.includes(n))) return 0;
  }

  const qDistinctive = qTokens.filter((t) => !TRANSIT_STOP_WORDS.has(t) && t.length > 2);
  if (qDistinctive.length > 0) {
    const matched = qDistinctive.filter((qt) =>
      cTokens.some((ct) => ct === qt || ct.startsWith(qt) || qt.startsWith(ct))
    );
    if (matched.length !== qDistinctive.length) return 0;
    return 0.7 + 0.3 * (matched.length / qDistinctive.length);
  }

  let matches = 0;
  for (const qt of qTokens) {
    if (cTokens.some((ct) => ct === qt || ct.startsWith(qt) || qt.startsWith(ct))) matches++;
  }
  return matches / Math.max(qTokens.length, cTokens.length);
}

function findStationOnLines(query) {
  const results = [];
  const seen = new Set();

  for (const [lineKey, lineData] of Object.entries(DELHI_METRO_DATA)) {
    lineData.stations.forEach((station) => {
      const score = computeStationMatchScore(query, station);
      if (score >= 0.65 && !seen.has(station)) {
        seen.add(station);
        results.push({ stationName: station, score });
      }
    });

    if (lineData.branch) {
      lineData.branch.branchStations.forEach((station) => {
        const score = computeStationMatchScore(query, station);
        if (score >= 0.65 && !seen.has(station)) {
          seen.add(station);
          results.push({ stationName: station, score });
        }
      });
    }
  }

  return results.sort((a, b) => b.score - a.score);
}

// =============================================================================
// 5. findMetroRoute(from, to) & getAllStations()
// =============================================================================

const LINE_META = {
  aquaLine:    { name: 'Aqua Line',    hex: '#39c0d4', badgeText: '#0f172a' },
  yellowLine:  { name: 'Yellow Line',  hex: '#facc15', badgeText: '#0f172a' },
  blueLine:    { name: 'Blue Line',    hex: '#3b82f6', badgeText: '#ffffff' },
  redLine:     { name: 'Red Line',     hex: '#ef4444', badgeText: '#ffffff' },
  greenLine:   { name: 'Green Line',   hex: '#22c55e', badgeText: '#ffffff' },
  violetLine:  { name: 'Violet Line',  hex: '#8b5cf6', badgeText: '#ffffff' },
  pinkLine:    { name: 'Pink Line',    hex: '#ec4899', badgeText: '#ffffff' },
  magentaLine: { name: 'Magenta Line', hex: '#d946ef', badgeText: '#ffffff' },
  orangeLine:  { name: 'Orange Line',  hex: '#f97316', badgeText: '#ffffff' },
};

function computeEstimatedFare(legs, totalStops) {
  const rideLegs = legs.filter((l) => l.type === 'ride');
  const onlyAqua = rideLegs.length > 0 && rideLegs.every((l) => l.lineKey === 'aquaLine');
  const hasOrange = rideLegs.some((l) => l.lineKey === 'orangeLine');

  if (onlyAqua) {
    if (totalStops <= 1) return 10;
    if (totalStops <= 3) return 15;
    if (totalStops <= 6) return 20;
    if (totalStops <= 10) return 30;
    if (totalStops <= 16) return 40;
    return 50;
  }

  if (hasOrange && rideLegs.length === 1) {
    if (totalStops <= 1) return 20;
    if (totalStops <= 3) return 40;
    return 60;
  }

  if (totalStops <= 1) return 10;
  if (totalStops <= 4) return 20;
  if (totalStops <= 8) return 30;
  if (totalStops <= 14) return 40;
  if (totalStops <= 22) return 50;
  return 60;
}

function getAllStations() {
  const stationMap = new Map();

  for (const [lineKey, lineData] of Object.entries(DELHI_METRO_DATA)) {
    const meta = LINE_META[lineKey] || { name: lineData.name, hex: '#0f766e', badgeText: '#ffffff' };
    const allLineStns = [
      ...lineData.stations,
      ...(lineData.branch ? lineData.branch.branchStations : []),
    ];

    for (const station of allLineStns) {
      if (!stationMap.has(station)) {
        stationMap.set(station, { name: station, lines: [] });
      }
      const entry = stationMap.get(station);
      if (!entry.lines.some((l) => l.lineKey === lineKey)) {
        entry.lines.push({
          lineKey,
          lineName: lineData.name,
          hex: meta.hex,
          badgeText: meta.badgeText,
        });
      }
    }
  }

  return Array.from(stationMap.values()).sort((a, b) => a.name.localeCompare(b.name));
}

function findMetroRoute(from, to) {
  const NOT_FOUND = {
    found: false,
    from,
    to,
    legs: [],
    totalStops: 0,
    instructions: [
      `Could not find a metro route from "${from}" to "${to}".`,
      'Please check station names and try again, or visit the DMRC website (https://www.delhimetrorail.com).',
    ],
  };

  const fromMatches = findStationOnLines(from);
  const toMatches   = findStationOnLines(to);

  if (fromMatches.length === 0 || toMatches.length === 0) return NOT_FOUND;

  const startStation = fromMatches[0].stationName;
  const endStation   = toMatches[0].stationName;

  // Collect starting and ending nodes
  const startNodes = [];
  const endNodes   = [];

  for (const [lineKey, lineData] of Object.entries(DELHI_METRO_DATA)) {
    if (lineData.stations.includes(startStation)) startNodes.push(`${lineKey}::${startStation}`);
    if (lineData.stations.includes(endStation))   endNodes.push(`${lineKey}::${endStation}`);

    if (lineData.branch) {
      if (lineData.branch.branchStations.includes(startStation)) startNodes.push(`${lineKey}_branch::${startStation}`);
      if (lineData.branch.branchStations.includes(endStation))   endNodes.push(`${lineKey}_branch::${endStation}`);
    }
  }

  if (startNodes.length === 0 || endNodes.length === 0) return NOT_FOUND;

  // Dijkstra / BFS with transfer penalty (transfers = 8 stop penalty, line stop = 1)
  const queue = [];
  const dist = new Map();

  for (const sNode of startNodes) {
    dist.set(sNode, 0);
    queue.push({ node: sNode, cost: 0, path: [sNode] });
  }

  let bestPath = null;

  while (queue.length > 0) {
    queue.sort((a, b) => a.cost - b.cost);
    const { node, cost, path } = queue.shift();

    if (endNodes.includes(node)) {
      bestPath = path;
      break;
    }

    const neighbors = METRO_GRAPH.get(node) || [];
    for (const edge of neighbors) {
      const edgeCost = edge.isTransfer ? 8 : 1;
      const nextCost = cost + edgeCost;
      if (!dist.has(edge.to) || nextCost < dist.get(edge.to)) {
        dist.set(edge.to, nextCost);
        queue.push({ node: edge.to, cost: nextCost, path: [...path, edge.to] });
      }
    }
  }

  if (!bestPath) return NOT_FOUND;

  // Group continuous line travels into legs
  const legs = [];
  let currentLeg = null;

  for (let i = 0; i < bestPath.length - 1; i++) {
    const u = bestPath[i];
    const v = bestPath[i + 1];
    const [uLine, uStn] = u.split('::');
    const [vLine, vStn] = v.split('::');

    if (uLine !== vLine) {
      if (currentLeg) {
        legs.push(currentLeg);
        currentLeg = null;
      }
      legs.push({
        type: uLine.includes('aqua') || vLine.includes('aqua') ? 'walkway' : 'transfer',
        from: uStn,
        to: vStn,
        fromLine: DELHI_METRO_DATA[uLine.replace('_branch', '')]?.name || uLine,
        toLine: DELHI_METRO_DATA[vLine.replace('_branch', '')]?.name || vLine,
      });
      continue;
    }

    const baseLineKey = uLine.replace('_branch', '');
    const lineData = DELHI_METRO_DATA[baseLineKey];
    const lineDisplayName = uLine.includes('branch') ? lineData.name + ' (Vaishali Branch)' : lineData.name;

    if (!currentLeg) {
      currentLeg = {
        type: 'ride',
        lineKey: baseLineKey,
        lineName: lineDisplayName,
        from: uStn,
        stations: [uStn],
        to: vStn,
        stops: 0,
      };
    }

    currentLeg.stations.push(vStn);
    currentLeg.to = vStn;
    currentLeg.stops++;
  }

  if (currentLeg) legs.push(currentLeg);

  // Generate instructions & structured timeline
  const instructions = [];
  let totalMetroStops = 0;

  for (const leg of legs) {
    if (leg.type === 'ride') {
      const lineData = DELHI_METRO_DATA[leg.lineKey];
      const stationList = leg.lineName.includes('branch') && lineData.branch ? lineData.branch.branchStations : lineData.stations;
      const startIdx = stationList.indexOf(leg.from);
      const endIdx   = stationList.indexOf(leg.to);
      const terminal = endIdx >= startIdx ? stationList[stationList.length - 1] : stationList[0];
      const direction = `Towards ${terminal}`;
      const meta = LINE_META[leg.lineKey] || { name: leg.lineName, hex: '#0f766e', badgeText: '#ffffff' };

      leg.terminal = terminal;
      leg.direction = direction;
      leg.lineHex = meta.hex;
      leg.badgeText = meta.badgeText;

      instructions.push(`Board the ${leg.lineName} at ${leg.from}, ${direction.toLowerCase()}.`);
      instructions.push(`Travel ${leg.stops} stop${leg.stops !== 1 ? 's' : ''} to ${leg.to}.`);
      totalMetroStops += leg.stops;
    } else if (leg.type === 'walkway') {
      instructions.push(`At ${leg.from}, exit and walk ~300m via the dedicated pedestrian walkway / e-rickshaw connector to ${leg.to} on the ${leg.toLine}.`);
    } else if (leg.type === 'transfer') {
      instructions.push(`At ${leg.from}, transfer to the ${leg.toLine}.`);
    }
  }

  instructions.push(`Total metro stops: ${totalMetroStops}.`);

  const timelineStops = [];
  let elapsedMinutes = 0;

  for (let li = 0; li < legs.length; li++) {
    const leg = legs[li];
    const prevLeg = legs[li - 1];
    const nextLeg = legs[li + 1];

    if (leg.type === 'walkway') {
      elapsedMinutes += 5;
      if (timelineStops.length > 0) {
        timelineStops[timelineStops.length - 1].walkwayNote =
          `Walk ~300m via skywalk/pedestrian path to ${leg.to} (${leg.toLine})`;
      }
      continue;
    }

    if (leg.type === 'transfer') {
      elapsedMinutes += 5;
      continue;
    }

    if (leg.type === 'ride') {
      const meta = LINE_META[leg.lineKey] || { name: leg.lineName, hex: '#39c0d4', badgeText: '#0f172a' };
      const fromTransfer = prevLeg?.type === 'transfer';

      for (let si = 0; si < leg.stations.length; si++) {
        if (si > 0) elapsedMinutes += 2;
        if (si === leg.stations.length - 1 && nextLeg?.type === 'transfer') {
          continue;
        }
        timelineStops.push({
          stepNumber: timelineStops.length + 1,
          stationName: leg.stations[si],
          elapsedMinutes,
          lineKey: leg.lineKey,
          lineName: leg.lineName,
          lineHex: meta.hex,
          badgeText: meta.badgeText,
          isBoard: si === 0 && !fromTransfer,
          isInterchange: si === 0 && fromTransfer,
          transferFromLine: fromTransfer ? prevLeg.fromLine : undefined,
          direction: si === 0 ? leg.direction : undefined,
          isDestination: false,
        });
      }
    }
  }

  if (timelineStops.length === 0) {
    // Same-station origin & destination edge case
    const firstKey = startNodes[0].split('::')[0].replace('_branch', '');
    const meta = LINE_META[firstKey] || LINE_META.aquaLine;
    timelineStops.push({
      stepNumber: 1,
      stationName: startStation,
      elapsedMinutes: 0,
      lineKey: firstKey,
      lineName: meta.name,
      lineHex: meta.hex,
      badgeText: meta.badgeText,
      isBoard: true,
      isInterchange: false,
      direction: 'Origin and destination are the same station',
      isDestination: true,
    });
  } else {
    timelineStops[timelineStops.length - 1].isDestination = true;
  }

  const lineChanges = legs.filter((l) => l.type === 'transfer' || l.type === 'walkway').length;
  const stationCount = timelineStops.length;
  const estimatedMinutes = timelineStops[timelineStops.length - 1]?.elapsedMinutes || 0;
  const estimatedFareINR = computeEstimatedFare(legs, totalMetroStops);

  return {
    found: true,
    from: startStation,
    to: endStation,
    legs,
    totalStops: totalMetroStops,
    stationCount,
    lineChanges,
    estimatedMinutes,
    estimatedFareINR,
    timelineStops,
    instructions,
  };
}



// =============================================================================
// 5. SAMPLE TRAINS
// =============================================================================

/**
 * Curated list of popular Indian Railway trains.
 * Uses real train numbers and names; timings are indicative.
 * days[] uses 3-letter abbreviations: Mon, Tue, Wed, Thu, Fri, Sat, Sun.
 */
const SAMPLE_TRAINS = [
  {
    trainNumber: '12301',
    trainName: 'Howrah Rajdhani Express',
    from: 'New Delhi',
    to: 'Howrah',
    departure: '16:55',
    arrival: '09:55',
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  },
  {
    trainNumber: '12302',
    trainName: 'New Delhi Rajdhani Express',
    from: 'Howrah',
    to: 'New Delhi',
    departure: '13:55',
    arrival: '09:55',
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  },
  {
    trainNumber: '12951',
    trainName: 'Mumbai Rajdhani Express',
    from: 'New Delhi',
    to: 'Mumbai Central',
    departure: '16:25',
    arrival: '08:15',
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  },
  {
    trainNumber: '12952',
    trainName: 'New Delhi Rajdhani Express',
    from: 'Mumbai Central',
    to: 'New Delhi',
    departure: '17:00',
    arrival: '08:35',
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  },
  {
    trainNumber: '12004',
    trainName: 'New Delhi Lucknow Shatabdi',
    from: 'New Delhi',
    to: 'Lucknow',
    departure: '06:15',
    arrival: '12:30',
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  },
  {
    trainNumber: '12015',
    trainName: 'Ajmer Shatabdi Express',
    from: 'New Delhi',
    to: 'Ajmer',
    departure: '06:05',
    arrival: '12:40',
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  },
  {
    trainNumber: '12016',
    trainName: 'Ajmer Shatabdi Express',
    from: 'Ajmer',
    to: 'New Delhi',
    departure: '14:45',
    arrival: '21:25',
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  },
  {
    trainNumber: '12309',
    trainName: 'Rajendra Nagar Patna Rajdhani',
    from: 'New Delhi',
    to: 'Patna',
    departure: '18:25',
    arrival: '06:10',
    days: ['Mon', 'Wed', 'Fri', 'Sun'],
  },
  {
    trainNumber: '12431',
    trainName: 'Trivandrum Rajdhani Express',
    from: 'Hazrat Nizamuddin',
    to: 'Thiruvananthapuram',
    departure: '11:00',
    arrival: '17:30',
    days: ['Mon', 'Thu'],
  },
  {
    trainNumber: '12001',
    trainName: 'New Delhi Bhopal Shatabdi',
    from: 'New Delhi',
    to: 'Bhopal',
    departure: '06:00',
    arrival: '13:30',
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  },
  {
    trainNumber: '12002',
    trainName: 'Bhopal Shatabdi Express',
    from: 'Bhopal',
    to: 'New Delhi',
    departure: '14:30',
    arrival: '22:05',
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  },
  {
    trainNumber: '12259',
    trainName: 'Sealdah Duronto Express',
    from: 'New Delhi',
    to: 'Sealdah',
    departure: '20:05',
    arrival: '13:00',
    days: ['Tue', 'Fri', 'Sun'],
  },
  {
    trainNumber: '12243',
    trainName: 'Chennai Duronto Express',
    from: 'Hazrat Nizamuddin',
    to: 'Chennai Central',
    departure: '22:30',
    arrival: '06:00',
    days: ['Wed', 'Sat'],
  },
  {
    trainNumber: '12627',
    trainName: 'Karnataka Express',
    from: 'New Delhi',
    to: 'KSR Bengaluru',
    departure: '21:30',
    arrival: '06:00',
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  },
  {
    trainNumber: '22436',
    trainName: 'New Delhi Agra Intercity',
    from: 'New Delhi',
    to: 'Agra Cantt',
    departure: '07:00',
    arrival: '09:55',
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  },
  {
    trainNumber: '12263',
    trainName: 'Pune Duronto Express',
    from: 'Hazrat Nizamuddin',
    to: 'Pune',
    departure: '11:05',
    arrival: '07:05',
    days: ['Tue', 'Thu', 'Sat'],
  },
  {
    trainNumber: '12723',
    trainName: 'Telangana Express',
    from: 'New Delhi',
    to: 'Hyderabad Deccan',
    departure: '06:25',
    arrival: '12:45',
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  },
  {
    trainNumber: '12229',
    trainName: 'Lucknow Mail',
    from: 'New Delhi',
    to: 'Lucknow',
    departure: '22:00',
    arrival: '05:00',
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  },
  {
    trainNumber: '11057',
    trainName: 'Amritsar Mumbai Express',
    from: 'Amritsar',
    to: 'Mumbai CSMT',
    departure: '17:40',
    arrival: '22:00',
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  },
  {
    trainNumber: '12956',
    trainName: 'Jaipur Superfast Express',
    from: 'New Delhi',
    to: 'Jaipur',
    departure: '18:05',
    arrival: '22:35',
    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  },
];

// =============================================================================
// 6. findTrains(from, to)
// =============================================================================

/**
 * Searches SAMPLE_TRAINS for trains matching the given city pair.
 * Matching is fuzzy (case-insensitive, substring).
 * Returns at most 5 results to keep responses concise.
 *
 * @param {string} from - origin city name
 * @param {string} to   - destination city name
 * @returns {Array<object>} - matching train objects (possibly empty)
 */
function findTrains(from, to) {
  if (!from || !to) return [];

  const normFrom = normalise(from);
  const normTo   = normalise(to);

  const matches = SAMPLE_TRAINS.filter((train) => {
    const trainFrom = normalise(train.from);
    const trainTo   = normalise(train.to);
    return (
      (trainFrom.includes(normFrom) || normFrom.includes(trainFrom)) &&
      (trainTo.includes(normTo)     || normTo.includes(trainTo))
    );
  });

  return matches.slice(0, 5);
}

// =============================================================================
// 7. getMetroToRailway(metroStation, railwayStation)
// =============================================================================

/**
 * Known walking / exit connections between Delhi Metro stations and
 * major railway stations or bus terminals.
 * Keys are normalised pairs; each entry has walking time and exit details.
 */
const METRO_TO_RAILWAY_MAP = [
  {
    metroKeywords:   ['new delhi', 'ndls'],
    railwayKeywords: ['new delhi', 'ndls', 'ndlstn'],
    metroLine:       'Yellow Line / Orange Line (Airport Express)',
    metroStation:    'New Delhi Metro Station',
    railwayStation:  'New Delhi Railway Station (NDLS)',
    instructions:    'Take Exit 7 or Exit 8 from New Delhi Metro Station (Yellow Line). Walk through the pedestrian passage to the Main Line arrival hall (~5 min walk, approximately 350 m). For Airport Express, take Exit 1 and walk to the Paharganj / Ajmeri Gate entrance of the railway station.',
    walkingMinutes:  5,
  },
  {
    metroKeywords:   ['chandni chowk', 'old delhi', 'lal quila'],
    railwayKeywords: ['old delhi', 'delhi junction', 'dli'],
    metroLine:       'Yellow Line',
    metroStation:    'Chandni Chowk Metro Station',
    railwayStation:  'Old Delhi Railway Station (DLI)',
    instructions:    'From Chandni Chowk Metro Station, take Exit 3 (Chandni Chowk Road side). Walk north on Chandni Chowk Road for approximately 800 m (~12 min walk). Alternatively, take a cycle-rickshaw from the metro gate to the railway station entrance.',
    walkingMinutes:  12,
  },
  {
    metroKeywords:   ['sarai kale khan', 'hazrat nizamuddin', 'nizamuddin'],
    railwayKeywords: ['nizamuddin', 'nzm', 'hazrat nizamuddin'],
    metroLine:       'Pink Line',
    metroStation:    'Sarai Kale Khan Nizamuddin Metro Station',
    railwayStation:  'Hazrat Nizamuddin Railway Station (NZM)',
    instructions:    'Take Exit 1 from Sarai Kale Khan Nizamuddin Metro Station (Pink Line). Walk south for approximately 600 m (~8 min walk) following signs for Hazrat Nizamuddin Railway Station. The ISBT Sarai Kale Khan bus terminal is also directly accessible from this exit.',
    walkingMinutes:  8,
  },
  {
    metroKeywords:   ['anand vihar'],
    railwayKeywords: ['anand vihar', 'anvt', 'anand vihar terminal'],
    metroLine:       'Blue Line / Pink Line',
    metroStation:    'Anand Vihar Metro Station',
    railwayStation:  'Anand Vihar Railway Terminal (ANVT)',
    instructions:    'From Anand Vihar Metro Station (Blue Line or Pink Line), take Exit 1 (Anand Vihar Railway Terminal side). The railway terminal entrance is approximately 200 m away (~3 min walk). Follow the overhead signage to the correct platform for your train.',
    walkingMinutes:  3,
  },
  {
    metroKeywords:   ['arthala', 'hindon river', 'mohan nagar', 'raj bagh', 'shaheed nagar'],
    railwayKeywords: ['ghaziabad', 'gzb'],
    metroLine:       'Red Line',
    metroStation:    'Mohan Nagar / Arthala Metro Station',
    railwayStation:  'Ghaziabad Railway Station (GZB)',
    instructions:    'Alight at Mohan Nagar (Red Line). Take an auto-rickshaw or e-rickshaw from the metro exit to Ghaziabad Railway Station (~15 min, 5 km). Pre-paid auto stands are available at the metro exit.',
    walkingMinutes:  null, // requires auto
  },
];

/**
 * Returns walking/exit instructions for known metro → railway connections.
 *
 * @param {string} metroStation   - Metro station name (fuzzy)
 * @param {string} railwayStation - Railway station name (fuzzy)
 * @returns {{ found: boolean, instructions: string, walkingMinutes: number|null }}
 */
function getMetroToRailway(metroStation, railwayStation) {
  const normMetro   = normalise(metroStation || '');
  const normRailway = normalise(railwayStation || '');

  for (const entry of METRO_TO_RAILWAY_MAP) {
    const metroMatch   = entry.metroKeywords.some((k)   => normMetro.includes(k)   || k.includes(normMetro));
    const railwayMatch = entry.railwayKeywords.some((k) => normRailway.includes(k) || k.includes(normRailway));

    if (metroMatch && railwayMatch) {
      return {
        found: true,
        metroStation: entry.metroStation,
        railwayStation: entry.railwayStation,
        metroLine: entry.metroLine,
        instructions: entry.instructions,
        walkingMinutes: entry.walkingMinutes,
      };
    }
  }

  return {
    found: false,
    instructions: `No direct metro-to-railway walking connection found between "${metroStation}" metro and "${railwayStation}" railway station. Please check DMRC website or Google Maps for walking directions.`,
    walkingMinutes: null,
  };
}

// =============================================================================
// EXPORTS
// =============================================================================

module.exports = {
  DELHI_METRO_DATA,
  INTERCHANGES,
  LINE_META,
  getAllStations,
  findMetroRoute,
  SAMPLE_TRAINS,
  findTrains,
  getMetroToRailway,
};
