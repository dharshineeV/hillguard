/**
 * HILLGUARD - Two-Wheeler Emergency Monitoring System
 * Sample Two-Wheeler Vehicle Records, LoRa Receivers & Hill-Station Coordinates
 *
 * NOTE: All coordinates and telemetry below are sample demonstration data
 * for Kodaikanal Hill Station, Tamil Nadu, India.
 * This separate data file is structured for future direct connection to live GPS / IoT feeds.
 */

const HILLGUARD_CONFIG = {
  region: "Kodaikanal Hill Station, Tamil Nadu, India",
  center: { lat: 10.2375, lng: 77.4925 },
  defaultZoom: 13,
  focusZoom: 17,
  controlRoomName: "Emergency Response Center",
  disclaimer: "DEMONSTRATION PROTOTYPE: Sample two-wheeler GPS coordinates for Kodaikanal hill-station emergency response."
};

// Single Central HILLGUARD LoRa Base Receiver covering Kodaikanal (20 km radius)
const LORA_RECEIVERS = [
  {
    id: "LORA-RX-01",
    name: "Coaker's Peak Master Receiver",
    role: "Central Base Gateway (20 km Range)",
    coords: { lat: 10.2315, lng: 77.4930 },
    elevation: "2,155 m",
    frequency: "868.100 MHz (IN865)",
    rssi: "-68 dBm",
    snr: "+11.2 dB",
    satellites: "15 Sats (3D Fix)",
    power: "Grid 230V + Solar + 98% LiFePO4",
    coverageRadiusMeters: 20000,
    status: "Online"
  }
];

// Exclusively Two-Wheelers (Motorcycles & Scooters)
const SAMPLE_TWO_WHEELERS = [
  {
    vehicleId: "HG-BIKE-001",
    model: "Royal Enfield Himalayan 450",
    regNumber: "TN-57-AL-3104",
    vehicleType: "Two-wheeler (Motorcycle)",
    riderName: "Arun Kumar",
    phone: "+91 98421 44102",
    location: "Kodaikanal Ghat Road (KM 8)",
    coords: { lat: 10.2280, lng: 77.4950 },
    elevation: "1,880 m",
    speedKmph: 38,
    status: "Normal", // "Normal" | "Warning" | "Accident Detected"
    severity: "None",
    detectionStatus: "Normal Operation",
    lastAlertTime: "10:50 AM",
    incidentId: null,
    batteryPercent: 94,
    notes: "Steady ascent on Ghat road. No anomalies detected."
  },
  {
    vehicleId: "HG-BIKE-002",
    model: "Yamaha FZ-S V4",
    regNumber: "TN-57-BT-8921",
    vehicleType: "Two-wheeler (Motorcycle)",
    riderName: "Karthik R.",
    phone: "+91 94432 78190",
    location: "Vattakanal Approach Road",
    coords: { lat: 10.2245, lng: 77.4810 },
    elevation: "1,940 m",
    speedKmph: 18,
    status: "Warning",
    severity: "Warning",
    detectionStatus: "High Lean Angle (44°)",
    lastAlertTime: "10:48 AM",
    incidentId: "WARN-2026-081",
    batteryPercent: 88,
    notes: "Excessive tilt detected on slippery blind hairpin bend. Rider slowed down safely."
  },
  {
    vehicleId: "HG-BIKE-003",
    model: "KTM 390 Adventure",
    regNumber: "TN-57-BK-1082",
    vehicleType: "Two-wheeler (Motorcycle)",
    riderName: "Vignesh S.",
    phone: "+91 97890 22345",
    location: "Kodaikanal Ghat Road, Hairpin Bend #7 (KM 14.2)",
    coords: { lat: 10.2381, lng: 77.4892 },
    elevation: "1,840 m",
    speedKmph: 0,
    status: "Accident Detected",
    severity: "Critical",
    detectionStatus: "High-G Impact & Rollover (4.8G, 72°)",
    lastAlertTime: "10:42 AM",
    incidentId: "HG-2026-024",
    responseStatus: "Awaiting Acknowledgement", // "Awaiting Acknowledgement" | "Acknowledged" | "Dispatched" | "Resolved"
    batteryPercent: 78,
    impactTelemetry: {
      peakGForce: "4.8 G",
      rolloverAngle: "72°",
      preCrashSpeed: "52 km/h",
      impactDuration: "140 ms",
      emergencyBeacon: "Active LoRa Broadcast (868 MHz)"
    },
    notes: "Collision with valley retaining barrier on descending hairpin bend. Device triggered automatic emergency distress payload."
  },
  {
    vehicleId: "HG-BIKE-004",
    model: "TVS Jupiter 125 Scooter",
    regNumber: "TN-57-CL-5509",
    vehicleType: "Two-wheeler (Scooter)",
    riderName: "Deepa M.",
    phone: "+91 98940 11987",
    location: "Upper Lake Road, near Boat Club",
    coords: { lat: 10.2350, lng: 77.4820 },
    elevation: "2,110 m",
    speedKmph: 26,
    status: "Normal",
    severity: "None",
    detectionStatus: "Normal Operation",
    lastAlertTime: "10:51 AM",
    incidentId: null,
    batteryPercent: 96,
    notes: "Urban sector patrol near lake perimeter. Normal riding speed."
  },
  {
    vehicleId: "HG-BIKE-005",
    model: "Bajaj Pulsar NS200",
    regNumber: "KL-07-CD-7721",
    vehicleType: "Two-wheeler (Motorcycle)",
    riderName: "Manoj K.",
    phone: "+91 94470 66543",
    location: "Pillar Rocks Forest Road (KM 6)",
    coords: { lat: 10.2195, lng: 77.4695 },
    elevation: "2,050 m",
    speedKmph: 34,
    status: "Normal",
    severity: "None",
    detectionStatus: "Normal Operation",
    lastAlertTime: "10:49 AM",
    incidentId: null,
    batteryPercent: 91,
    notes: "Cruising smoothly through forest highway sector."
  },
  {
    vehicleId: "HG-BIKE-006",
    model: "Hero XPulse 200 4V",
    regNumber: "TN-59-BC-4412",
    vehicleType: "Two-wheeler (Motorcycle)",
    riderName: "Rajesh V.",
    phone: "+91 98432 99012",
    location: "Silver Cascade Lower Ghat (KM 18)",
    coords: { lat: 10.2520, lng: 77.5030 },
    elevation: "1,710 m",
    speedKmph: 31,
    status: "Normal",
    severity: "None",
    detectionStatus: "Normal Operation",
    lastAlertTime: "10:47 AM",
    incidentId: null,
    batteryPercent: 85,
    notes: "Descending lower ghat section. Road wet due to waterfall spray."
  },
  {
    vehicleId: "HG-BIKE-007",
    model: "Ather 450X Electric Scooter",
    regNumber: "KA-05-EV-6380",
    vehicleType: "Two-wheeler (Scooter)",
    riderName: "Sneha P.",
    phone: "+91 99801 33456",
    location: "Coaker's Walk Perimeter Road",
    coords: { lat: 10.2315, lng: 77.4935 },
    elevation: "2,145 m",
    speedKmph: 14,
    status: "Warning",
    severity: "Warning",
    detectionStatus: "Sudden Deceleration (-2.6G)",
    lastAlertTime: "10:45 AM",
    incidentId: "WARN-2026-082",
    batteryPercent: 72,
    notes: "Emergency braking on steep slope due to crossing wildlife. Vehicle upright."
  }
];

// Additional simulated crash coordinates if all default normal vehicles are already alerted
const EXTRA_CRASH_LOCATIONS = [
  {
    model: "Suzuki V-Strom SX 250",
    regNumber: "TN-57-DX-2241",
    riderName: "Praveen T.",
    phone: "+91 94421 55123",
    location: "Ghat Road Hairpin #11 (KM 16.4)",
    coords: { lat: 10.2435, lng: 77.4985 },
    elevation: "1,790 m"
  },
  {
    model: "Honda CB350 RS",
    regNumber: "TN-58-AT-9014",
    riderName: "Nikhil B.",
    phone: "+91 98422 77319",
    location: "Dolphin's Nose Trail Approach",
    coords: { lat: 10.2190, lng: 77.4795 },
    elevation: "1,910 m"
  },
  {
    model: "TVS Apache RTR 200 4V",
    regNumber: "TN-57-EM-6618",
    riderName: "Surya M.",
    phone: "+91 97860 41208",
    location: "Perumalmalai Ridge Curve (KM 21)",
    coords: { lat: 10.2555, lng: 77.5105 },
    elevation: "1,640 m"
  }
];

// Emergency Response Stations in Kodaikanal (Hospitals, Police & Fire)
const EMERGENCY_STATIONS = [
  {
    id: "STN-HOSP-01",
    name: "Kodaikanal Govt. Hospital (Trauma Center)",
    type: "Hospital Emergency Base",
    coords: { lat: 10.2355, lng: 77.4912 },
    address: "Hospital Road, Kodaikanal",
    contact: "+91 4542 240212 / 108",
    availableAmbulances: 2
  },
  {
    id: "STN-HOSP-02",
    name: "Van Allen Hospital, Kodaikanal",
    type: "Hospital Emergency Base",
    coords: { lat: 10.2335, lng: 77.4835 },
    address: "Observatory Road, Near Coaker's Walk",
    contact: "+91 4542 241273 / 108",
    availableAmbulances: 1
  },
  {
    id: "STN-HOSP-03",
    name: "Perumalmalai Primary Health Centre",
    type: "Hospital Clinic & First-Aid",
    coords: { lat: 10.2605, lng: 77.5150 },
    address: "SH-156 Perumalmalai Ghat Junction",
    contact: "+91 4542 240415 / 108",
    availableAmbulances: 1
  },
  {
    id: "STN-POL-01",
    name: "Kodaikanal Town Police HQ",
    type: "Police Station",
    coords: { lat: 10.2341, lng: 77.4880 },
    address: "Bazaar Road, Kodaikanal",
    contact: "+91 4542 240222 / 100",
    availablePatrols: 3
  },
  {
    id: "STN-FIRE-01",
    name: "Tamil Nadu Fire & Mountain Rescue Station",
    type: "Fire & Rescue Station",
    coords: { lat: 10.2310, lng: 77.4850 },
    address: "Observatory Road Junction",
    contact: "+91 4542 240101 / 101",
    availableRescueUnits: 2
  },
  {
    id: "STN-POL-02",
    name: "Ghat Road Police Checkpost (Dum Dum Parai)",
    type: "Highway Checkpost",
    coords: { lat: 10.2150, lng: 77.5120 },
    address: "SH-156 KM 8 Ghat Entry",
    contact: "+91 4542 240310",
    availablePatrols: 1
  }
];

// Historical Resolved Incidents for Audit Tab
const RESOLVED_INCIDENTS = [
  {
    incidentId: "HG-2026-023",
    vehicleId: "HG-BIKE-009",
    model: "Yamaha MT-15",
    riderName: "Senthil K.",
    location: "Upper Lake Road, near Golf Club",
    coords: { lat: 10.2330, lng: 77.4840 },
    severity: "Moderate",
    time: "Today 08:15 AM",
    status: "Resolved",
    resolution: "Minor skid in morning mist. Rider assisted by police patrol; no serious injuries."
  },
  {
    incidentId: "HG-2026-022",
    vehicleId: "HG-BIKE-012",
    model: "Royal Enfield Classic 350",
    riderName: "Mohan Raj",
    location: "Pillar Rocks Curve KM 4",
    coords: { lat: 10.2210, lng: 77.4710 },
    severity: "Critical",
    time: "Yesterday 16:40",
    status: "Resolved",
    resolution: "Front tire blowout on blind corner. Ambulance 01 dispatched within 5 mins; rider treated at Govt Hospital."
  }
];

/**
 * Computes straight-line Haversine distance in kilometers between two GPS points.
 */
function calculateDistanceKm(coordsA, coordsB) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371; // Earth radius in km
  const dLat = toRad(coordsB.lat - coordsA.lat);
  const dLng = toRad(coordsB.lng - coordsA.lng);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(coordsA.lat)) * Math.cos(toRad(coordsB.lat)) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Formats a distance in kilometers for display (includes meters under 1 km).
 */
function formatDistanceLabel(distKm) {
  if (typeof distKm !== 'number' || !Number.isFinite(distKm)) return '--';
  return distKm < 1
    ? `${distKm.toFixed(2)} km (${Math.round(distKm * 1000)} m)`
    : `${distKm.toFixed(2)} km`;
}

/**
 * Finds the nearest node with { coords } from a candidate array.
 */
function findNearestNode(coords, nodes) {
  if (!coords || typeof coords.lat !== 'number' || typeof coords.lng !== 'number' || !Array.isArray(nodes) || nodes.length === 0) {
    return null;
  }

  let best = null;
  let minKm = Infinity;

  nodes.forEach(item => {
    if (!item || !item.coords) return;
    const distKm = calculateDistanceKm(coords, item.coords);
    if (distKm < minKm) {
      minKm = distKm;
      best = item;
    }
  });

  return best ? { item: best, distanceKm: minKm } : null;
}

/**
 * Finds the nearest LoRa Receiver to a given GPS coordinate using Haversine distance.
 */
function findNearestLoraReceiver(coords) {
  const match = findNearestNode(coords, LORA_RECEIVERS);
  if (!match) return null;

  const estimatedRssi = Math.max(-115, Math.min(-55, Math.round(-60 - match.distanceKm * 7.5)));
  return {
    receiver: match.item,
    distanceKm: Number(match.distanceKm.toFixed(2)),
    estimatedRssi: `${estimatedRssi} dBm`
  };
}

/**
 * Finds the nearest Hospital station to a given GPS coordinate.
 */
function findNearestHospital(coords, stationsList = EMERGENCY_STATIONS) {
  const hospitals = (stationsList || EMERGENCY_STATIONS).filter(
    stn => stn.type && stn.type.toLowerCase().includes('hospital')
  );
  const match = findNearestNode(coords, hospitals);
  if (!match) return null;

  return {
    hospital: match.item,
    distanceKm: Number(match.distanceKm.toFixed(2)),
    distanceText: formatDistanceLabel(match.distanceKm)
  };
}

window.calculateDistanceKm = calculateDistanceKm;
window.formatDistanceLabel = formatDistanceLabel;
window.findNearestLoraReceiver = findNearestLoraReceiver;
window.findNearestHospital = findNearestHospital;
window.HILLGUARD_DATA = {
  config: HILLGUARD_CONFIG,
  loraReceivers: LORA_RECEIVERS,
  twoWheelers: SAMPLE_TWO_WHEELERS,
  extraCrashLocations: EXTRA_CRASH_LOCATIONS,
  emergencyStations: EMERGENCY_STATIONS,
  resolvedIncidents: RESOLVED_INCIDENTS
};
