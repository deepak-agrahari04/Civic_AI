require('dotenv').config({ path: __dirname + '/../.env' });
const mongoose = require('mongoose');
const User = require('../models/User');
const Authority = require('../models/Authority');
const Department = require('../models/Department');
const Category = require('../models/Category');
const Complaint = require('../models/Complaint');
const ComplaintHistory = require('../models/ComplaintHistory');
const Notification = require('../models/Notification');

const seedDB = async () => {
  try {
    const seedPassword = process.env.SEED_PASSWORD;
    if (!seedPassword || seedPassword.length < 12) throw new Error('Set SEED_PASSWORD to at least 12 characters before seeding.');
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/civic_ai';
    await mongoose.connect(mongoUri);
    console.log('[CivicAI Seed] Connected to MongoDB');

    // Clear existing collections
    await User.deleteMany({});
    await Authority.deleteMany({});
    await Department.deleteMany({});
    await Category.deleteMany({});
    await Complaint.deleteMany({});
    await ComplaintHistory.deleteMany({});
    await Notification.deleteMany({});
    console.log('[CivicAI Seed] Cleared existing data.');

    // 1. Create Authorities
    const gmmc = await Authority.create({
      name: 'Greater Metro Municipal Corporation',
      code: 'GMMC',
      type: 'Municipal Corporation',
      city: 'Metro City',
      state: 'Capital Territory',
      centerCoordinates: { lat: 28.6139, lng: 77.2090 },
      contactEmail: 'contact@gmmc.gov.in',
      contactPhone: '+91-11-23220011',
      address: 'Dr. SPM Civic Centre, Minto Road, Metro City',
    });

    const mwsb = await Authority.create({
      name: 'Metropolitan Water & Sewerage Board',
      code: 'MWSB',
      type: 'Water Board',
      city: 'Metro City',
      state: 'Capital Territory',
      centerCoordinates: { lat: 28.625, lng: 77.218 },
      contactEmail: 'support@mwsb.gov.in',
      contactPhone: '+91-11-23224488',
      address: 'Jal Sadan, Varunalaya Phase-II, Metro City',
    });

    console.log('[CivicAI Seed] Authorities created.');

    // 2. Create Departments
    const pwd = await Department.create({
      name: 'Public Works Department',
      code: 'PWD',
      authority: gmmc._id,
      description: 'Maintains arterial roads, flyovers, subways, footpaths and public civil structures.',
      slaHoursDefault: 48,
      contactEmail: 'pwd-grievance@metro.gov',
      contactPhone: '+91-11-23450001',
    });

    const swm = await Department.create({
      name: 'Sanitation & Waste Management',
      code: 'SWM',
      authority: gmmc._id,
      description: 'Handles municipal solid waste, door-to-door collection, dumping grounds, and street sweeping.',
      slaHoursDefault: 24,
      contactEmail: 'swm-clean@metro.gov',
      contactPhone: '+91-11-23450002',
    });

    const wsd = await Department.create({
      name: 'Water Supply & Sewerage Board',
      code: 'WSD',
      authority: mwsb._id,
      description: 'Manages potable drinking water pipeline distribution, storm drains, and sewage infrastructure.',
      slaHoursDefault: 24,
      contactEmail: 'water-helpline@metro.gov',
      contactPhone: '+91-11-23450003',
    });

    const esl = await Department.create({
      name: 'Electrical & Street Lighting',
      code: 'ESL',
      authority: gmmc._id,
      description: 'Responsible for public streetlights, high-mast illumination, and electrical safety.',
      slaHoursDefault: 36,
      contactEmail: 'lighting-desk@metro.gov',
      contactPhone: '+91-11-23450004',
    });

    const trs = await Department.create({
      name: 'Traffic & Road Safety',
      code: 'TRS',
      authority: gmmc._id,
      description: 'Maintains automated traffic lights, pedestrian signals, road dividers, and regulatory signage.',
      slaHoursDefault: 12,
      contactEmail: 'traffic-signals@metro.gov',
      contactPhone: '+91-11-23450005',
    });

    console.log('[CivicAI Seed] Departments created.');

    // 3. Create Categories
    const categoriesData = [
      { name: 'Pothole', slug: 'pothole', departmentCode: 'PWD', defaultSeverity: 'HIGH', slaHours: 48, icon: 'alert-triangle' },
      { name: 'Road Damage', slug: 'road-damage', departmentCode: 'PWD', defaultSeverity: 'HIGH', slaHours: 48, icon: 'activity' },
      { name: 'Garbage', slug: 'garbage', departmentCode: 'SWM', defaultSeverity: 'MEDIUM', slaHours: 24, icon: 'trash-2' },
      { name: 'Streetlight', slug: 'streetlight', departmentCode: 'ESL', defaultSeverity: 'MEDIUM', slaHours: 36, icon: 'sun' },
      { name: 'Drainage', slug: 'drainage', departmentCode: 'WSD', defaultSeverity: 'HIGH', slaHours: 48, icon: 'droplet' },
      { name: 'Water Leakage', slug: 'water-leakage', departmentCode: 'WSD', defaultSeverity: 'HIGH', slaHours: 24, icon: 'cloud-rain' },
      { name: 'Traffic Signal', slug: 'traffic-signal', departmentCode: 'TRS', defaultSeverity: 'CRITICAL', slaHours: 12, icon: 'zap' },
      { name: 'Damaged Sign', slug: 'damaged-sign', departmentCode: 'TRS', defaultSeverity: 'LOW', slaHours: 72, icon: 'info' },
      { name: 'Fallen Tree', slug: 'fallen-tree', departmentCode: 'PWD', defaultSeverity: 'HIGH', slaHours: 24, icon: 'life-buoy' },
      { name: 'Illegal Dumping', slug: 'illegal-dumping', departmentCode: 'SWM', defaultSeverity: 'HIGH', slaHours: 24, icon: 'alert-octagon' },
      { name: 'Public Toilet', slug: 'public-toilet', departmentCode: 'SWM', defaultSeverity: 'MEDIUM', slaHours: 24, icon: 'check-square' },
      { name: 'Sewage', slug: 'sewage', departmentCode: 'WSD', defaultSeverity: 'CRITICAL', slaHours: 12, icon: 'radio' },
      { name: 'Footpath Damage', slug: 'footpath-damage', departmentCode: 'PWD', defaultSeverity: 'MEDIUM', slaHours: 72, icon: 'compass' },
      { name: 'Other', slug: 'other', departmentCode: 'PWD', defaultSeverity: 'MEDIUM', slaHours: 48, icon: 'help-circle' },
    ];
    await Category.insertMany(categoriesData);
    console.log('[CivicAI Seed] 14 Categories created.');

    // 4. Create Users (Citizen, Officer, Admin)
    const citizen = await User.create({
      name: 'Aditi Sharma',
      email: 'citizen@civicai.org',
      password: seedPassword,
      role: 'citizen',
      phone: '+91-9876543210',
    });

    const citizen2 = await User.create({
      name: 'Rahul Verma',
      email: 'citizen2@civicai.org',
      password: seedPassword,
      role: 'citizen',
      phone: '+91-9876543211',
    });

    const officer = await User.create({
      name: 'Inspector Rajesh Kumar',
      email: 'officer@civicai.org',
      password: seedPassword,
      role: 'officer',
      department: pwd._id,
      authority: gmmc._id,
      designation: 'Senior Civil Maintenance Engineer',
      badgeId: 'CIV-OFF-104',
      phone: '+91-9812345678',
    });

    const officerSanitation = await User.create({
      name: 'Officer Priya Nair',
      email: 'officer2@civicai.org',
      password: seedPassword,
      role: 'officer',
      department: swm._id,
      authority: gmmc._id,
      designation: 'Zonal Sanitation Supervisor',
      badgeId: 'CIV-OFF-208',
      phone: '+91-9812345679',
    });

    const admin = await User.create({
      name: 'Municipal Commissioner Vikram Mehta',
      email: 'admin@civicai.org',
      password: seedPassword,
      role: 'admin',
      designation: 'Chief Administrative Officer',
      phone: '+91-9999900000',
    });

    console.log('[CivicAI Seed] Demo users created.');

    // 5. Create Sample Complaints with realistic coordinates (Central Metro area)
    const baseLat = 28.6139;
    const baseLng = 77.2090;

    const sampleComplaints = [
      {
        complaintId: 'CIV-2026-001201',
        citizenId: citizen._id,
        title: 'Dangerous Pothole on Ring Road near Metro Pillar 42',
        category: 'Pothole',
        description: 'Large 8-inch deep crater on the main lane causing traffic swerving and hazard to two-wheelers.',
        location: {
          type: 'Point',
          coordinates: [baseLng + 0.005, baseLat + 0.003],
          latitude: baseLat + 0.003,
          longitude: baseLng + 0.005,
          address: 'Outer Ring Road, Opp Pillar 42, Connaught Sector',
          landmark: 'Metro Pillar 42',
          city: 'Metro City',
        },
        severity: 'HIGH',
        status: 'IN_PROGRESS',
        authorityId: gmmc._id,
        departmentId: pwd._id,
        officerId: officer._id,
        aiAnalysis: {
          detectedProblem: 'Severe road surface cavitation / deep asphalt pothole',
          suggestedCategory: 'Pothole',
          estimatedSeverity: 'HIGH',
          confidence: 94,
          suggestedDepartment: 'Public Works Department',
          locationContext: 'Identified on high-speed dual carriageway',
          generatedSummary: 'Pothole defect identified on Ring Road. Assigned to PWD for priority cold-mix asphalt remediation.',
        },
        workStartedAt: new Date(Date.now() - 6 * 3600000),
      },
      {
        complaintId: 'CIV-2026-001202',
        citizenId: citizen._id,
        title: 'Open Manhole and Sewage Overflow in Residential Colony',
        category: 'Sewage',
        description: 'Sewer cover dislodged, black foul water leaking onto the pedestrian walkway near school gate.',
        location: {
          type: 'Point',
          coordinates: [baseLng - 0.004, baseLat + 0.006],
          latitude: baseLat + 0.006,
          longitude: baseLng - 0.004,
          address: 'Pocket B, Green Park Market Road',
          landmark: 'Opposite Model Senior Secondary School',
          city: 'Metro City',
        },
        severity: 'CRITICAL',
        status: 'ASSIGNED',
        authorityId: mwsb._id,
        departmentId: wsd._id,
        officerId: officer._id,
        aiAnalysis: {
          detectedProblem: 'Exposed manhole cavity with active sewage discharge',
          suggestedCategory: 'Sewage',
          estimatedSeverity: 'CRITICAL',
          confidence: 96,
          suggestedDepartment: 'Water Supply & Sewerage Board',
          locationContext: 'Immediate proximity to primary educational institution',
          generatedSummary: 'Critical health and safety hazard. Immediate barricading and jetting suction required.',
        },
        assignedAt: new Date(Date.now() - 12 * 3600000),
      },
      {
        complaintId: 'CIV-2026-001203',
        citizenId: citizen2._id,
        title: 'Massive Garbage Pile Accumulation along Market Boundary',
        category: 'Garbage',
        description: 'Commercial vegetable waste dumped on footpath. Stray cattle feeding and foul odor.',
        location: {
          type: 'Point',
          coordinates: [baseLng + 0.007, baseLat - 0.002],
          latitude: baseLat - 0.002,
          longitude: baseLng + 0.007,
          address: 'Subzi Mandi Road, Sector 4',
          landmark: 'Community Centre Gate 2',
          city: 'Metro City',
        },
        severity: 'MEDIUM',
        status: 'SUBMITTED',
        authorityId: gmmc._id,
        departmentId: swm._id,
        aiAnalysis: {
          detectedProblem: 'Accumulated decomposing municipal solid waste',
          suggestedCategory: 'Garbage',
          estimatedSeverity: 'MEDIUM',
          confidence: 92,
          suggestedDepartment: 'Sanitation & Waste Management',
          locationContext: 'Public market thoroughfare',
          generatedSummary: 'Solid waste clearance scheduled for zonal collection truck dispatch.',
        },
      },
      {
        complaintId: 'CIV-2026-001204',
        citizenId: citizen._id,
        title: 'Non-Functional Streetlights for 4 Blocks',
        category: 'Streetlight',
        description: 'Dark stretch of road since Monday night. Unsafe for night commuters and pedestrians.',
        location: {
          type: 'Point',
          coordinates: [baseLng - 0.008, baseLat - 0.005],
          latitude: baseLat - 0.005,
          longitude: baseLng - 0.008,
          address: 'Vasant Marg, Avenue 3',
          landmark: 'Near District Park Gate 1',
          city: 'Metro City',
        },
        severity: 'MEDIUM',
        status: 'CITIZEN_VERIFICATION',
        authorityId: gmmc._id,
        departmentId: esl._id,
        officerId: officer._id,
        aiAnalysis: {
          detectedProblem: 'Street lighting feeder box trip / burnt luminaire relay',
          suggestedCategory: 'Streetlight',
          estimatedSeverity: 'MEDIUM',
          confidence: 91,
          suggestedDepartment: 'Electrical & Street Lighting',
        },
        resolutionEvidence: {
          images: ['https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?auto=format&fit=crop&w=600&q=80'],
          notes: 'Replaced faulty 150W LED driver and reset MCB at feeder pillar 9. All 6 poles operational.',
          resolvedAt: new Date(Date.now() - 3600000),
          resolvedBy: officer._id,
          aiVerification: {
            advisoryStatus: 'Appears Resolved',
            confidence: 93,
            analysisNotes: 'Post-repair photo demonstrates illuminated street fixtures. Awaiting citizen confirmation.',
            checkedAt: new Date(Date.now() - 3500000),
          },
        },
      },
      {
        complaintId: 'CIV-2026-001205',
        citizenId: citizen._id,
        title: 'Water Pipe Burst Flooding Service Lane',
        category: 'Water Leakage',
        description: 'Underground 4-inch supply line ruptured. Drinking water overflowing into parking lot.',
        location: {
          type: 'Point',
          coordinates: [baseLng + 0.002, baseLat + 0.004],
          latitude: baseLat + 0.004,
          longitude: baseLng + 0.002,
          address: 'Defence Colony Main Market Service Lane',
          landmark: 'Near Bank of India ATM',
          city: 'Metro City',
        },
        severity: 'HIGH',
        status: 'CLOSED',
        authorityId: mwsb._id,
        departmentId: wsd._id,
        officerId: officer._id,
        resolvedAt: new Date(Date.now() - 48 * 3600000),
        closedAt: new Date(Date.now() - 24 * 3600000),
        citizenFeedback: {
          isSatisfied: true,
          rating: 5,
          comments: 'Promptly repaired within 24 hours. Good work!',
          submittedAt: new Date(Date.now() - 24 * 3600000),
        },
      },
      {
        complaintId: 'CIV-2026-001206',
        citizenId: citizen2._id,
        title: 'Broken Traffic Signal Flashing Yellow at Major Junction',
        category: 'Traffic Signal',
        description: 'Four-way junction lights out of sync causing gridlock during evening rush hour.',
        location: {
          type: 'Point',
          coordinates: [baseLng + 0.004, baseLat + 0.003],
          latitude: baseLat + 0.003,
          longitude: baseLng + 0.004,
          address: 'Barakhamba Road Intersection',
          landmark: 'Statesman House Crossing',
          city: 'Metro City',
        },
        severity: 'CRITICAL',
        status: 'ESCALATION_REQUIRED',
        authorityId: gmmc._id,
        departmentId: trs._id,
        escalation: {
          isEscalated: true,
          reason: 'SLA threshold 12h breached on critical traffic artery',
          escalatedAt: new Date(Date.now() - 2 * 3600000),
        },
      },
      // Cluster hotspot helper entries (Potholes near Ring Road to demonstrate hotspot analysis)
      {
        complaintId: 'CIV-2026-001207',
        citizenId: citizen2._id,
        title: 'Multiple Road Depressions on Ring Road Slip Way',
        category: 'Pothole',
        description: 'Cracked asphalt near the flyover descending ramp.',
        location: {
          type: 'Point',
          coordinates: [baseLng + 0.0053, baseLat + 0.0032],
          latitude: baseLat + 0.0032,
          longitude: baseLng + 0.0053,
          address: 'Ring Road Flyover Descent',
          landmark: 'Flyover Ramp 2',
          city: 'Metro City',
        },
        severity: 'HIGH',
        status: 'SUBMITTED',
        authorityId: gmmc._id,
        departmentId: pwd._id,
      },
      {
        complaintId: 'CIV-2026-001208',
        citizenId: citizen._id,
        title: 'Edge Erosion and Potholes along Ring Road Bus Stop',
        category: 'Pothole',
        description: 'Road edge eroded, creating a sharp 10-inch drop at the bus stop.',
        location: {
          type: 'Point',
          coordinates: [baseLng + 0.0048, baseLat + 0.0029],
          latitude: baseLat + 0.0029,
          longitude: baseLng + 0.0048,
          address: 'Bus Shelter 14, Outer Ring Road',
          landmark: 'Opposite Metro Gate 3',
          city: 'Metro City',
        },
        severity: 'HIGH',
        status: 'SUBMITTED',
        authorityId: gmmc._id,
        departmentId: pwd._id,
      },
    ];

    for (const cData of sampleComplaints) {
      const created = await Complaint.create(cData);
      await ComplaintHistory.create({
        complaintId: created._id,
        action: 'SUBMITTED',
        previousStatus: '',
        newStatus: created.status,
        performedBy: created.citizenId,
        notes: 'Initial complaint registration',
      });
    }

    console.log(`[CivicAI Seed] ${sampleComplaints.length} Sample Complaints created with geographic coordinates.`);

    // 6. Notifications for demo citizen
    await Notification.create({
      userId: citizen._id,
      type: 'verification_request',
      title: 'Action Required: Verify Streetlight Repair',
      message: 'Officer Rajesh Kumar has submitted resolution evidence for complaint CIV-2026-001204. Please verify.',
      link: '/citizen/complaints',
      isRead: false,
    });

    await Notification.create({
      userId: citizen._id,
      type: 'status_change',
      title: 'Work In Progress: Pothole on Ring Road',
      message: 'Complaint CIV-2026-001201 has been moved to IN_PROGRESS by Public Works Department.',
      link: '/citizen/complaints',
      isRead: true,
    });

    console.log('[CivicAI Seed] Seed completed successfully!');
    process.exit(0);
  } catch (err) {
    console.error('[CivicAI Seed] Failed:', err);
    process.exit(1);
  }
};

seedDB();
