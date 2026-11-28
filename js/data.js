// HILLGUARD Emergency Response Command Center - Primary Data Store
// Region: Kodaikanal Hill Station, Dindigul District, Tamil Nadu, India
// Fictional demonstration data for smart vehicle accident monitoring

const HILLGUARD_CONFIG = {
  centerCoords: [10.2381, 77.4892], // Kodaikanal Ghat
  defaultZoom: 13,
  elevationMeters: 2133,
  systemName: "HILLGUARD",
  systemTagline: "Every Second Matters. Every Location Counts.",
  controlRoomId: "CR-KODAI-01",
  operatorDefault: {
    name: "Insp. R. Ramanathan",
    badge: "CAD-409",
    station: "Hill Station Central Command",
    shift: "Alpha Sector"
  }
};

// Emergency Stations in Kodaikanal
const EMERGENCY_STATIONS = [
  {
    id: "STN-HOSP-01",
    name: "Kodaikanal Govt. Hospital (GH)",
    type: "Hospital",
    category: "medical",
    coords: [10.2355, 77.4912],
    address: "Hospital Road, Kodaikanal",
    contact: "+91 4542 240212",
    capacity: "Trauma ICU / 60 Beds",
    availableUnits: 2,
    totalUnits: 4,
    color: "#3B82F6"
  },
  {
    id: "STN-HOSP-02",
    name: "Van Allen Emergency Hospital",
    type: "Hospital",
    category: "medical",
    coords: [10.2398, 77.4945],
    address: "Upper Lake Rd, Kodaikanal",
    contact: "+91 4542 241283",
    capacity: "Emergency Care / 30 Beds",
    availableUnits: 1,
    totalUnits: 2,
    color: "#3B82F6"
  },
  {
    id: "STN-POL-01",
    name: "Kodaikanal Town Police Station",
    type: "Police Station",
    category: "police",
    coords: [10.2341, 77.4880],
    address: "Bazaar Rd, Kodaikanal",
    contact: "+91 4542 240222",
    capacity: "24/7 Ghat Patrol Division",
    availableUnits: 2,
    totalUnits: 4,
    color: "#06B6D4"
  },
  {
    id: "STN-POL-02",
    name: "Ghat Road Police Checkpost (Dum Dum Parai)",
    type: "Police Checkpost",
    category: "police",
    coords: [10.2150, 77.5120],
    address: "SH-156 KM 8, Ghat Entry",
    contact: "+91 4542 240310",
    capacity: "Highway Interceptor Unit",
    availableUnits: 1,
    totalUnits: 2,
    color: "#06B6D4"
  },
  {
    id: "STN-FIRE-01",
    name: "Tamil Nadu Fire & Mountain Rescue Station",
    type: "Fire & Rescue",
    category: "fire",
    coords: [10.2310, 77.4850],
    address: "Observatory Road Junction",
    contact: "+91 4542 240101 / 101",
    capacity: "Ghat Rope Rescue & Hydraulic Cutters",
    availableUnits: 2,
    totalUnits: 3,
    color: "#F59E0B"
  }
];

// Response Units Fleet
const INITIAL_RESPONSE_UNITS = [
  // Medical
  {
    id: "AMB-01",
    type: "ALS Ambulance",
    category: "medical",
    model: "Force Traveller 4x4 (Cardiac ICU)",
    station: "Kodaikanal Govt. Hospital",
    status: "Available", // Available, Dispatched, On Scene, Standby
    crew: "Dr. Anand K. (Trauma), Paramedic S. Devi",
    vhfChannel: "MED-ALPHA (155.800 MHz)",
    etaMinutes: null,
    assignedIncidentId: null,
    locationCurrent: "Station Base"
  },
  {
    id: "AMB-02",
    type: "ALS Ambulance",
    category: "medical",
    model: "Mercedes Sprinter Mountain Spec",
    station: "Kodaikanal Govt. Hospital",
    status: "Dispatched",
    crew: "Paramedic P. Murugan, EMT R. Dinesh",
    vhfChannel: "MED-ALPHA (155.800 MHz)",
    etaMinutes: 4,
    assignedIncidentId: "HG-2026-024",
    locationCurrent: "Descending Ghat Road KM 12"
  },
  {
    id: "AMB-03",
    type: "BLS Ambulance",
    category: "medical",
    model: "Tata Winger First Response",
    station: "Van Allen Emergency Hospital",
    status: "Dispatched",
    crew: "EMT S. Rajesh, Driver T. Kumar",
    vhfChannel: "MED-BETA (155.850 MHz)",
    etaMinutes: 6,
    assignedIncidentId: "HG-2026-025",
    locationCurrent: "En route Vattakanal Rd"
  },
  {
    id: "AMB-04",
    type: "BLS Ambulance",
    category: "medical",
    model: "Mahindra Bolero 4WD Ambulance",
    station: "Van Allen Emergency Hospital",
    status: "Standby",
    crew: "EMT M. Selvan",
    vhfChannel: "MED-BETA (155.850 MHz)",
    etaMinutes: null,
    assignedIncidentId: null,
    locationCurrent: "Refueling at Lake Depot"
  },
  // Police
  {
    id: "PATROL-01",
    type: "Hill Patrol Unit",
    category: "police",
    model: "Mahindra Scorpio-N 4x4 Interceptor",
    station: "Kodaikanal Town Police Station",
    status: "Dispatched",
    crew: "Sub-Insp. V. Pandian, Constable J. Paul",
    vhfChannel: "POL-SEC-1 (162.100 MHz)",
    etaMinutes: 3,
    assignedIncidentId: "HG-2026-024",
    locationCurrent: "Passing Silver Cascade curve"
  },
  {
    id: "PATROL-02",
    type: "Hill Patrol Unit",
    category: "police",
    model: "Mahindra Bolero Special Sector",
    station: "Kodaikanal Town Police Station",
    status: "Available",
    crew: "Head Constable M. Kumar, Driver G. Babu",
    vhfChannel: "POL-SEC-1 (162.100 MHz)",
    etaMinutes: null,
    assignedIncidentId: null,
    locationCurrent: "Bazaar Sector Patrol"
  },
  {
    id: "HIGHWAY-01",
    type: "Ghat Highway Interceptor",
    category: "police",
    model: "Tata Xenon High-Clearance 4WD",
    station: "Ghat Road Police Checkpost",
    status: "On Scene",
    crew: "SI K. Arumugam, Constable T. Raja",
    vhfChannel: "POL-GHAT (162.450 MHz)",
    etaMinutes: 0,
    assignedIncidentId: "HG-2026-025",
    locationCurrent: "Vattakanal Curve KM 3"
  },
  {
    id: "PATROL-03",
    type: "Mountain Patrol",
    category: "police",
    model: "Toyota Hilux Heavy Terrain",
    station: "Kodaikanal Town Police Station",
    status: "Available",
    crew: "Constable N. Vijay",
    vhfChannel: "POL-SEC-2 (162.200 MHz)",
    etaMinutes: null,
    assignedIncidentId: null,
    locationCurrent: "Pillar Rocks Junction"
  },
  // Fire & Rescue
  {
    id: "RESCUE-01",
    type: "Mountain Rescue Unit",
    category: "fire",
    model: "Ashok Leyland Heavy Rescue Tender (Winch+Cutter)",
    station: "Tamil Nadu Fire & Mountain Rescue Station",
    status: "Dispatched",
    crew: "Station Officer M. Anthony & 4 Specialists",
    vhfChannel: "FIRE-MAIN (158.400 MHz)",
    etaMinutes: 7,
    assignedIncidentId: "HG-2026-024",
    locationCurrent: "Descending Observatory junction"
  },
  {
    id: "RESCUE-02",
    type: "Rapid Mountain Rescue",
    category: "fire",
    model: "Mahindra Bolero Camp Winch Tender",
    station: "Tamil Nadu Fire & Mountain Rescue Station",
    status: "Available",
    crew: "Leading Fireman R. Ganesan & 2 Crew",
    vhfChannel: "FIRE-MAIN (158.400 MHz)",
    etaMinutes: null,
    assignedIncidentId: null,
    locationCurrent: "Station Ready Bay"
  },
  {
    id: "TANKER-01",
    type: "Foam / Water Tender",
    category: "fire",
    model: "BharatBenz All-Wheel Drive 4000L",
    station: "Tamil Nadu Fire & Mountain Rescue Station",
    status: "Available",
    crew: "Driver Fireman S. Ravi",
    vhfChannel: "FIRE-MAIN (158.400 MHz)",
    etaMinutes: null,
    assignedIncidentId: null,
    locationCurrent: "Station Ready Bay"
  }
];

// Fictional Incident Records
const INITIAL_INCIDENTS = [
  {
    id: "HG-2026-024",
    vehicleId: "HG-VEH-024",
    vehicleModel: "Toyota Innova Crysta (Silver)",
    vehicleType: "Tourist Cab",
    regNumber: "TN-57-AB-4021",
    location: "Kodaikanal Ghat Road, Hairpin Bend #7 (KM 14.2)",
    roadName: "SH-156 Kodaikanal Ghat",
    coords: [10.2381, 77.4892],
    elevation: "1,840 m",
    severity: "CRITICAL", // CRITICAL, HIGH, WARNING, MINOR
    detectionTime: "10:42 AM",
    timeAgoMinutes: 6,
    status: "Awaiting Response", // Awaiting Response, Acknowledged, Dispatched, On Scene, Resolved
    acknowledged: false,
    transmission: {
      gateway: "Tower-01 (Coaker's Peak Master)",
      protocol: "LoRaWAN IN865",
      frequency: "868.100 MHz",
      rssi: "-74 dBm",
      snr: "+8.5 dB",
      packetStatus: "VERIFIED & CHECKSUM OK",
      gsmFallback: "Standby Ready"
    },
    telemetry: {
      impactForceG: 5.4,
      rolloverAngleDeg: 68,
      preCrashSpeedKmph: 58,
      postCrashSpeedKmph: 0,
      impactDurationMs: 140,
      airbagDeployed: true,
      occupantsDetected: 4,
      batteryCutoff: "Active (Safety Tripped)",
      hazardLights: "Active",
      sosButtonPressed: true
    },
    assignedUnits: ["AMB-02", "PATROL-01", "RESCUE-01"],
    notes: "Vehicle skidded on wet curve and impacted reinforced valley barrier at 68° tilt. LoRa crash beacon broadcasted immediately.",
    isRecentAlert: true
  },
  {
    id: "HG-2026-025",
    vehicleId: "HG-VEH-018",
    vehicleModel: "Mahindra Thar 4x4 (Rocky Red)",
    vehicleType: "Private SUV",
    regNumber: "KA-04-ME-9912",
    location: "Vattakanal Road, near Dolphin's Nose Trailhead",
    roadName: "Vattakanal Approach Road",
    coords: [10.2224, 77.4789],
    elevation: "1,920 m",
    severity: "HIGH",
    detectionTime: "10:28 AM",
    timeAgoMinutes: 20,
    status: "Acknowledged",
    acknowledged: true,
    transmission: {
      gateway: "Tower-02 (Silver Cascade Repeater)",
      protocol: "LoRaWAN IN865",
      frequency: "868.300 MHz",
      rssi: "-82 dBm",
      snr: "+6.1 dB",
      packetStatus: "VERIFIED",
      gsmFallback: "Connected (Airtel M2M)"
    },
    telemetry: {
      impactForceG: 3.8,
      rolloverAngleDeg: 24,
      preCrashSpeedKmph: 42,
      postCrashSpeedKmph: 0,
      impactDurationMs: 190,
      airbagDeployed: true,
      occupantsDetected: 2,
      batteryCutoff: "Active",
      hazardLights: "Active",
      sosButtonPressed: false
    },
    assignedUnits: ["HIGHWAY-01", "AMB-03"],
    notes: "Head-on glancing impact with roadside boulder in dense fog. Occupants conscious, minor injuries reported.",
    isRecentAlert: false
  },
  {
    id: "HG-2026-026",
    vehicleId: "HG-VEH-031",
    vehicleModel: "Ashok Leyland 32-Seater Minibus",
    vehicleType: "State Transport Bus",
    regNumber: "TN-57-N-2184",
    location: "Silver Cascade Hairpin Descent (KM 18.5)",
    roadName: "SH-156 Lower Ghat",
    coords: [10.2512, 77.5024],
    elevation: "1,710 m",
    severity: "WARNING",
    detectionTime: "10:14 AM",
    timeAgoMinutes: 34,
    status: "On Scene",
    acknowledged: true,
    transmission: {
      gateway: "Tower-02 (Silver Cascade Repeater)",
      protocol: "LoRaWAN IN865",
      frequency: "868.500 MHz",
      rssi: "-69 dBm",
      snr: "+9.8 dB",
      packetStatus: "VERIFIED",
      gsmFallback: "Not Needed"
    },
    telemetry: {
      impactForceG: 2.6,
      rolloverAngleDeg: 9,
      preCrashSpeedKmph: 34,
      postCrashSpeedKmph: 8,
      impactDurationMs: 310,
      airbagDeployed: false,
      occupantsDetected: 18,
      batteryCutoff: "Normal",
      hazardLights: "Active",
      sosButtonPressed: true
    },
    assignedUnits: ["PATROL-02"],
    notes: "Brake fade on hairpin curve; driver safely steered into emergency sand arrester bed. No passenger injuries.",
    isRecentAlert: false
  },
  {
    id: "HG-2026-023",
    vehicleId: "HG-VEH-009",
    vehicleModel: "Tata Nexon EV Max (Pristine White)",
    vehicleType: "Private EV",
    regNumber: "TN-59-CA-1129",
    location: "Upper Lake Road, near Kodaikanal Boat House",
    roadName: "Upper Lake Perimeter",
    coords: [10.2330, 77.4840],
    elevation: "2,110 m",
    severity: "MINOR",
    detectionTime: "08:15 AM",
    timeAgoMinutes: 153,
    status: "Resolved",
    acknowledged: true,
    transmission: {
      gateway: "Tower-01 (Coaker's Peak Master)",
      protocol: "LoRaWAN IN865",
      frequency: "868.100 MHz",
      rssi: "-62 dBm",
      snr: "+11.4 dB",
      packetStatus: "ARCHIVED",
      gsmFallback: "Idle"
    },
    telemetry: {
      impactForceG: 1.8,
      rolloverAngleDeg: 4,
      preCrashSpeedKmph: 22,
      postCrashSpeedKmph: 0,
      impactDurationMs: 220,
      airbagDeployed: false,
      occupantsDetected: 2,
      batteryCutoff: "Manual",
      hazardLights: "Off",
      sosButtonPressed: false
    },
    assignedUnits: [],
    notes: "Low speed curb collision during parking maneuver in misty morning. Towed by local garage.",
    isRecentAlert: false
  },
  {
    id: "HG-2026-022",
    vehicleId: "HG-VEH-014",
    vehicleModel: "Maruti Suzuki Ertiga (Magma Grey)",
    vehicleType: "Rental MPV",
    regNumber: "KL-07-CD-3321",
    location: "Pillar Rocks Road, KM 6 Blind Curve",
    roadName: "Pillar Rocks Forest Road",
    coords: [10.2190, 77.4680],
    elevation: "2,050 m",
    severity: "HIGH",
    detectionTime: "06:40 AM",
    timeAgoMinutes: 248,
    status: "Resolved",
    acknowledged: true,
    transmission: {
      gateway: "Tower-03 (Perumal Peak Relay)",
      protocol: "LoRaWAN IN865",
      frequency: "868.300 MHz",
      rssi: "-78 dBm",
      snr: "+7.0 dB",
      packetStatus: "ARCHIVED",
      gsmFallback: "Connected"
    },
    telemetry: {
      impactForceG: 4.1,
      rolloverAngleDeg: 31,
      preCrashSpeedKmph: 46,
      postCrashSpeedKmph: 0,
      impactDurationMs: 160,
      airbagDeployed: true,
      occupantsDetected: 5,
      batteryCutoff: "Active",
      hazardLights: "Active",
      sosButtonPressed: true
    },
    assignedUnits: [],
    notes: "Collision with tree branch fallen across road. All occupants evacuated safely by AMB-01 and Patrol-01.",
    isRecentAlert: false
  },
  {
    id: "HG-2026-021",
    vehicleId: "HG-VEH-007",
    vehicleModel: "Hyundai Creta SX (Phantom Black)",
    vehicleType: "Private SUV",
    regNumber: "TN-01-BK-8844",
    location: "Coaker's Walk Cliffside Approach",
    roadName: "Coaker's Ridge",
    coords: [10.2320, 77.4920],
    elevation: "2,140 m",
    severity: "CRITICAL",
    detectionTime: "Yesterday 23:18",
    timeAgoMinutes: 690,
    status: "Resolved",
    acknowledged: true,
    transmission: {
      gateway: "Tower-01 (Coaker's Peak Master)",
      protocol: "LoRaWAN IN865",
      frequency: "868.100 MHz",
      rssi: "-65 dBm",
      snr: "+10.2 dB",
      packetStatus: "ARCHIVED",
      gsmFallback: "Active"
    },
    telemetry: {
      impactForceG: 5.9,
      rolloverAngleDeg: 82,
      preCrashSpeedKmph: 64,
      postCrashSpeedKmph: 0,
      impactDurationMs: 130,
      airbagDeployed: true,
      occupantsDetected: 3,
      batteryCutoff: "Active",
      hazardLights: "Damaged",
      sosButtonPressed: true
    },
    assignedUnits: [],
    notes: "Midnight incident during torrential downpour. Rapid mountain extraction performed within 9 minutes.",
    isRecentAlert: false
  }
];

// Base Receiver Health Telemetry
const RECEIVER_STATUS_DATA = {
  stationId: "HGRD-BASE-KODAI-01",
  stationName: "Coaker's Peak Central Hill Gateway",
  status: "ONLINE",
  uptimeHours: 342.8,
  packetIntegrityRate: "99.84%",
  firmwareVersion: "v2.8.4-PROD-HILLMESH",
  towers: [
    {
      id: "TOWER-01",
      name: "Coaker's Peak Master Receiver",
      coords: [10.2315, 77.4930],
      elevation: "2,155 m",
      status: "ONLINE",
      frequency: "868.100 MHz",
      rssi: "-68 dBm",
      snr: "+11.2 dB",
      satellites: 15,
      hdop: 0.82,
      power: "Solar + 98% LiFePO4",
      lastPacketSecAgo: 4
    },
    {
      id: "TOWER-02",
      name: "Silver Cascade Ghat Repeater",
      coords: [10.2490, 77.5010],
      elevation: "1,750 m",
      status: "ONLINE",
      frequency: "868.300 MHz",
      rssi: "-76 dBm",
      snr: "+8.4 dB",
      satellites: 13,
      hdop: 0.94,
      power: "Solar + 95% LiFePO4",
      lastPacketSecAgo: 18
    },
    {
      id: "TOWER-03",
      name: "Perumal Peak High-Altitude Relay",
      coords: [10.2680, 77.5250],
      elevation: "2,440 m",
      status: "ONLINE",
      frequency: "868.500 MHz",
      rssi: "-72 dBm",
      snr: "+9.1 dB",
      satellites: 16,
      hdop: 0.78,
      power: "Grid + Solar Backup",
      lastPacketSecAgo: 9
    }
  ],
  network: {
    loraGateway: "ACTIVE (3/3 Nodes Synced)",
    cellularGsm: "CONNECTED (Airtel 4G IoT Dual-SIM)",
    satelliteTimeSync: "LOCKED (Stratum 1 GPS GNSS)",
    meshHopLatencyMs: 24,
    bufferedPackets: 0
  },
  power: {
    gridVoltage: "232 V AC (Stable)",
    solarInputVoltage: "24.6 V",
    solarAmperage: "11.8 A",
    batteryVoltage: "13.8 V",
    batteryHealth: "98.4%",
    estimatedRuntimeHours: 48
  }
};

// Analytics Datasets
const ANALYTICS_DATA = {
  dailyIncidents: [
    { day: "Mon", count: 4, critical: 1, resolved: 3 },
    { day: "Tue", count: 3, critical: 0, resolved: 3 },
    { day: "Wed", count: 5, critical: 1, resolved: 4 },
    { day: "Thu", count: 4, critical: 1, resolved: 3 },
    { day: "Fri", count: 8, critical: 2, resolved: 6 },
    { day: "Sat", count: 14, critical: 4, resolved: 10 },
    { day: "Sun (Today)", count: 14, critical: 3, resolved: 11 }
  ],
  hourlyTrend: [
    { hour: "00:00", count: 1 },
    { hour: "03:00", count: 0 },
    { hour: "06:00", count: 3 },
    { hour: "09:00", count: 4 },
    { hour: "10:00", count: 3 },
    { hour: "12:00", count: 2 },
    { hour: "15:00", count: 4 },
    { hour: "18:00", count: 7 },
    { hour: "21:00", count: 5 }
  ],
  severityDistribution: [
    { label: "Critical", count: 5, percentage: 22, color: "#EF4444" },
    { label: "High", count: 8, percentage: 35, color: "#F59E0B" },
    { label: "Warning", count: 6, percentage: 26, color: "#3B82F6" },
    { label: "Minor", count: 4, percentage: 17, color: "#10B981" }
  ],
  highRiskRoads: [
    { road: "SH-156 Ghat Road (Hairpin #7 to #12)", incidents: 12, riskLevel: "EXTREME", reason: "Steep 14% descent, dense fog" },
    { road: "Vattakanal Single-Lane Approach", incidents: 7, riskLevel: "HIGH", reason: "Narrow cliffside blind corners" },
    { road: "Silver Cascade Lower Bend", incidents: 5, riskLevel: "MODERATE", reason: "Waterfall spray wet surface" },
    { road: "Pillar Rocks Forest Curve", incidents: 4, riskLevel: "MODERATE", reason: "Blind corner & damp moss" },
    { road: "Berijam Lake Remote Sector", incidents: 2, riskLevel: "LOW-MODERATE", reason: "Narrow forest gravel track" }
  ],
  responseTimeComparison: [
    { era: "Conventional 108 System (Pre-HILLGUARD)", avgMinutes: 19.4, detectionDelayMinutes: 12.0 },
    { era: "HILLGUARD Automated System (Current)", avgMinutes: 6.8, detectionDelayMinutes: 0.15 }
  ]
};

window.HILLGUARD_DATA = {
  config: HILLGUARD_CONFIG,
  stations: EMERGENCY_STATIONS,
  units: INITIAL_RESPONSE_UNITS,
  incidents: INITIAL_INCIDENTS,
  receiver: RECEIVER_STATUS_DATA,
  analytics: ANALYTICS_DATA
};

