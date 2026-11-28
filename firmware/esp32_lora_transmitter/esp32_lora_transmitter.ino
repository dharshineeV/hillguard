/*
  =====================================================================================
  HILLGUARD - Smart Two-Wheeler Emergency Accident Detection Transmitter
  =====================================================================================
  This code monitors tilt (MPU6050) and GPS (NEO-6M).
  When a crash occurs, it transmits the accident telemetry along with the
  Rider Name, Mobile Number, and Registration over LoRa (433 MHz).

  You can change the Rider Name and Mobile Number to ANY random values below!
  The website will dynamically receive and display whatever you set here.

  Wiring Connections:
    - ESP32 DevKit v1
    - LoRa SX1278 (433 MHz):
        SS / NSS -> GPIO 5
        RST      -> GPIO 14
        DIO0     -> GPIO 2
        SCK      -> GPIO 18
        MISO     -> GPIO 19
        MOSI     -> GPIO 23
    - MPU6050 Accelerometer & Gyroscope:
        SDA -> GPIO 21
        SCL -> GPIO 22
    - NEO-6M GPS Module (HardwareSerial 2):
        GPS TX -> GPIO 16 (ESP32 RX2)
        GPS RX -> GPIO 17 (ESP32 TX2)
    - Active Buzzer:
        Signal -> GPIO 25
  =====================================================================================
*/

#include <Wire.h>
#include <SPI.h>
#include <LoRa.h>
#include <TinyGPSPlus.h>
#include <HardwareSerial.h>

// =====================================================================================
// [1] CONFIGURE YOUR RIDER & VEHICLE DETAILS HERE
// You can set ANY random name, phone number, vehicle ID, or registration number here!
// The website will read these exact values directly from the LoRa radio packet.
// =====================================================================================
String VEHICLE_ID  = "VH123";             // e.g. "VH123", "TN58-01", "BIKE-99"
String RIDER_NAME  = "Ajay";              // e.g. "Ajay", "Rohan S.", "Karthik"
String RIDER_PHONE = "+91 94420 12345";   // e.g. "+91 98765 43210", "+91 94433 22110"
String REG_NUMBER  = "TN-57-VEH01";       // e.g. "TN-57-VEH01", "TN-58-BZ-4512"
// =====================================================================================

// --- HARDWARE PIN DEFINITIONS ---
#define LORA_SS    5
#define LORA_RST   14
#define LORA_DIO0  2

#define GPS_RX     16
#define GPS_TX     17

#define BUZZER     25
#define CANCEL_PIN 4
#define TOUCH_THRESHOLD 30
#define USE_CANCEL false        // Set true only if a physical touch wire is on GPIO 4

// --- ACCIDENT DETECTION PARAMETERS ---
#define LORA_FREQ          433E6
#define MPU_ADDR           0x68
#define TILT_TRIGGER_ANGLE 60.0         // Lean angle >= 60 deg triggers crash alert
#define REARM_ANGLE        50.0         // System resets once motorcycle is upright
#define IMPACT_G           3.0          // High-G collision threshold (in G-force)
#define ALERT_DELAY_MS     5000         // 5 second warning buzzer before sending alert
#define ALERT_REPEAT       3            // Number of repeat packets sent
#define ALERT_GAP_MS       1000         // Gap in ms between repeat packets

TinyGPSPlus gps;
HardwareSerial gpsSerial(2);

float ax = 0, ay = 0, az = 0;
float lastImpactG = 0, lastTilt = 0;

enum State { NORMAL, ALARM, CANCELLED, SENT };
State state = NORMAL;
unsigned long alarmStart = 0, lastPrint = 0;

// --- MPU6050 FUNCTIONS ---
void mpuWrite(uint8_t reg, uint8_t val) {
  Wire.beginTransmission(MPU_ADDR);
  Wire.write(reg);
  Wire.write(val);
  Wire.endTransmission();
}

void mpuInit() {
  mpuWrite(0x6B, 0x00);   // Wake up MPU6050
  mpuWrite(0x1C, 0x10);   // Full-scale range: +-8g
}

bool mpuRead() {
  Wire.beginTransmission(MPU_ADDR);
  Wire.write(0x3B);
  if (Wire.endTransmission(false) != 0) return false;
  if (Wire.requestFrom(MPU_ADDR, 6) != 6) return false;
  int16_t rax = (Wire.read() << 8) | Wire.read();
  int16_t ray = (Wire.read() << 8) | Wire.read();
  int16_t raz = (Wire.read() << 8) | Wire.read();
  ax = rax / 4096.0; 
  ay = ray / 4096.0; 
  az = raz / 4096.0;
  return true;
}

float accelMag() {
  return sqrt(ax * ax + ay * ay + az * az);
}

float tiltAngle() {
  float mag = accelMag();
  if (mag < 0.1) return 0;
  float c = constrain(az / mag, -1.0, 1.0);
  return acos(c) * 180.0 / PI;
}

// --- GPS & BUZZER ---
void feedGPS() {
  while (gpsSerial.available()) {
    gps.encode(gpsSerial.read());
  }
}

void buzzerOn()  { digitalWrite(BUZZER, HIGH); }
void buzzerOff() { digitalWrite(BUZZER, LOW); }

void printBanner(const char* reason) {
  Serial.println();
  Serial.println("==================================================");
  Serial.println("         HILLGUARD ACCIDENT DETECTED!             ");
  Serial.println("==================================================");
  Serial.printf("Vehicle ID : %s\n", VEHICLE_ID.c_str());
  Serial.printf("Rider Name : %s\n", RIDER_NAME.c_str());
  Serial.printf("Mobile No  : %s\n", RIDER_PHONE.c_str());
  Serial.printf("Plate Reg  : %s\n", REG_NUMBER.c_str());
  Serial.printf("Trigger    : %s\n", reason);
  Serial.printf("Tilt Angle : %.1f deg\n", lastTilt);
  Serial.printf("Impact G   : %.2f g\n", lastImpactG);
  if (gps.location.isValid()) {
    Serial.printf("Location   : %.6f, %.6f (Speed: %.1f km/h)\n", gps.location.lat(), gps.location.lng(), gps.speed.kmph());
  } else {
    Serial.println("Location   : GPS searching for 3D fix (indoors)...");
  }
  Serial.println("==================================================");
}

// --- LORA EMERGENCY PACKET DISPATCH ---
void sendAlert() {
  bool fix = gps.location.isValid();
  double lat = fix ? gps.location.lat() : 0.0;
  double lon = fix ? gps.location.lng() : 0.0;
  float spd = gps.speed.isValid() ? gps.speed.kmph() : 0.0;
  bool rollover = lastTilt >= TILT_TRIGGER_ANGLE;

  // Format: ACC,<id>,<lat>,<lon>,<fix>,<impact g>,<tilt>,<rollover>,<speed>,<name>,<phone>,<reg>
  String msg = "ACC,";
  msg += VEHICLE_ID;              msg += ",";
  msg += String(lat, 6);          msg += ",";
  msg += String(lon, 6);          msg += ",";
  msg += fix ? "1" : "0";         msg += ",";
  msg += String(lastImpactG, 1);  msg += ",";
  msg += String(lastTilt, 0);     msg += ",";
  msg += rollover ? "1" : "0";    msg += ",";
  msg += String(spd, 0);          msg += ",";
  msg += RIDER_NAME;              msg += ",";
  msg += RIDER_PHONE;             msg += ",";
  msg += REG_NUMBER;

  LoRa.beginPacket();
  LoRa.print(msg);
  LoRa.endPacket();

  Serial.println("[LoRa TX Packet] -> " + msg);
}

// --- SETUP ---
void setup() {
  Serial.begin(115200);
  pinMode(BUZZER, OUTPUT);
  buzzerOff();

  Wire.begin(21, 22);
  mpuInit();

  gpsSerial.begin(9600, SERIAL_8N1, GPS_RX, GPS_TX);

  // Initialize LoRa Module
  LoRa.setPins(LORA_SS, LORA_RST, LORA_DIO0);
  if (!LoRa.begin(LORA_FREQ)) {
    Serial.println("LoRa init FAILED - Check wiring (SS=5, RST=14, DIO0=2)");
    while (true) {
      buzzerOn(); delay(100); buzzerOff(); delay(200);
    }
  }

  // Radio Configuration matching HillGuard Control Room
  LoRa.setTxPower(17);
  LoRa.setSpreadingFactor(10);
  LoRa.setSignalBandwidth(125E3);
  LoRa.setSyncWord(0x34);

  // Ready Chirp
  buzzerOn(); delay(150); buzzerOff(); delay(100); buzzerOn(); delay(150); buzzerOff();
  Serial.println();
  Serial.println("==================================================");
  Serial.println(" HILLGUARD TRANSMITTER READY - MONITORING ACTIVE  ");
  Serial.printf(" Vehicle ID   : %s\n", VEHICLE_ID.c_str());
  Serial.printf(" Rider Name   : %s\n", RIDER_NAME.c_str());
  Serial.printf(" Mobile No    : %s\n", RIDER_PHONE.c_str());
  Serial.printf(" Plate Reg    : %s\n", REG_NUMBER.c_str());
  Serial.println(" Frequency    : 433 MHz | SF10 | Sync 0x34        ");
  Serial.println(" Sector       : Thiruparankundram, Madurai        ");
  Serial.println("==================================================");
}

// --- MAIN LOOP ---
void loop() {
  feedGPS();

  if (!mpuRead()) {
    if (millis() - lastPrint > 1000) {
      lastPrint = millis();
      Serial.println("[WARNING] MPU6050 not responding - check SDA=21, SCL=22");
    }
    delay(50);
    return;
  }

  float mag  = accelMag();
  float tilt = tiltAngle();

  switch (state) {
    case NORMAL:
      buzzerOff();
      if (tilt >= TILT_TRIGGER_ANGLE || mag > IMPACT_G) {
        lastTilt = tilt;
        lastImpactG = mag;
        buzzerOn();
        printBanner(tilt >= TILT_TRIGGER_ANGLE ? "TILT THRESHOLD EXCEEDED (>=60 DEG)" : "HIGH-G IMPACT DETECTED");
        alarmStart = millis();
        state = ALARM;
      }
      break;

    case ALARM:
      buzzerOn();
      if (mag > lastImpactG) lastImpactG = mag;
      lastTilt = tilt;

      // Optional false-alarm cancellation via touch/wire
      if (USE_CANCEL && touchRead(CANCEL_PIN) < TOUCH_THRESHOLD) {
        buzzerOff();
        Serial.println(">> Alert CANCELLED by rider touch sensor");
        state = CANCELLED;
        break;
      }

      if (millis() - lastPrint > 1000) {
        lastPrint = millis();
        int left = (ALERT_DELAY_MS - (millis() - alarmStart)) / 1000 + 1;
        Serial.printf("CRASH ALARM ACTIVE | Tilt: %.0f deg | Transmitting in %d s...\n", tilt, left);
      }

      // If alarm persists for 5 seconds without cancel -> Transmit
      if (millis() - alarmStart >= ALERT_DELAY_MS) {
        Serial.println(">> Dispatching emergency distress packets over LoRa 433MHz...");
        for (int i = 0; i < ALERT_REPEAT; i++) {
          sendAlert();
          unsigned long t = millis();
          while (millis() - t < ALERT_GAP_MS) feedGPS();
        }
        Serial.println(">> Emergency alert dispatched successfully.");
        state = SENT;
      }
      break;

    case SENT:
      // Keep buzzer sounding while vehicle is tilted
      if (tilt >= TILT_TRIGGER_ANGLE) buzzerOn(); else buzzerOff();

      // Automatically re-arm when motorcycle is lifted back upright
      if (tilt < REARM_ANGLE) {
        buzzerOff();
        Serial.println(">> Vehicle upright - System re-armed and ready.");
        state = NORMAL;
      }
      break;

    case CANCELLED:
      buzzerOff();
      if (tilt < REARM_ANGLE) {
        Serial.println(">> System re-armed - Monitoring resumed.");
        state = NORMAL;
      }
      break;
  }

  // Periodic status output in serial monitor during normal riding
  if (state == NORMAL && millis() - lastPrint > 1000) {
    lastPrint = millis();
    bool fix = gps.location.isValid();
    Serial.printf("[NORMAL] Tilt: %2.0f° | Impact: %1.2fg | GPS: %s\n", 
      tilt, mag, fix ? "3D LOCK OK" : "Searching...");
  }

  delay(10);
}
