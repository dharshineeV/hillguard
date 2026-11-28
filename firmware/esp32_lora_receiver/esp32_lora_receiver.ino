/*
 * =====================================================================================
 * HILLGUARD - ESP32 LoRa Receiver (Control Room Station - Laptop 2)
 * =====================================================================================
 * Hardware:
 *   - ESP32 DevKit v1
 *   - Semtech SX1278 LoRa Module (433 MHz)
 *   - USB Connection to Control Room Laptop running HillGuard CAD Dashboard
 *
 * Pin Configuration (Matches Existing Hardware):
 *   - LoRa SS (NSS / CS) : GPIO 5
 *   - LoRa RST           : GPIO 14
 *   - LoRa DIO0          : GPIO 26
 *   - SPI SCK            : GPIO 18
 *   - SPI MISO           : GPIO 19
 *   - SPI MOSI           : GPIO 23
 *
 * Radio Settings:
 *   - Carrier Frequency  : 433.0 MHz (433E6)
 *   - Spreading Factor   : 10 (SF10)
 *   - Signal Bandwidth   : 125 kHz (125E3)
 *   - Sync Word          : 0x34
 *   - Coding Rate        : 4/5
 *   - Preamble Length    : 8 symbols
 *
 * Serial Output Format:
 *   Prints received packets to USB Serial at 115200 baud with RSSI appended:
 *   ACC,<id>,<lat>,<lon>,<gps fix>,<impact g>,<tilt>,<rollover>,<speed>,RSSI=<rssi>
 *
 *   Example:
 *   ACC,VEH01,9.925200,78.119800,1,3.5,75,1,45,RSSI=-68
 * =====================================================================================
 */

#include <SPI.h>
#include <LoRa.h>

// --- PIN DEFINITIONS ---
#define LORA_SS    5
#define LORA_RST   14
#define LORA_DIO0  26
#define LORA_SCK   18
#define LORA_MISO  19
#define LORA_MOSI  23

// On-board LED indicator (GPIO 2 on most ESP32 DevKits)
#define LED_PIN    2

// --- LORA RADIO PARAMETERS ---
#define LORA_FREQUENCY  433E6      // 433 MHz
#define LORA_SF         10         // Spreading Factor 10
#define LORA_BW         125E3      // Bandwidth 125 kHz
#define LORA_SYNC_WORD  0x34       // Private Network Sync Word

unsigned long lastHeartbeat = 0;
const unsigned long HEARTBEAT_INTERVAL = 15000; // 15 seconds

void setup() {
  // Initialize USB Serial communication at 115200 baud
  Serial.begin(115200);
  while (!Serial && millis() < 3000); // Allow time for USB serial enumeration

  pinMode(LED_PIN, OUTPUT);
  digitalWrite(LED_PIN, LOW);

  Serial.println();
  Serial.println("==================================================");
  Serial.println("  HILLGUARD - ESP32 LoRa 433MHz Receiver");
  Serial.println("  Control Room Emergency Command Bridge");
  Serial.println("==================================================");

  // Initialize hardware SPI with custom pins
  SPI.begin(LORA_SCK, LORA_MISO, LORA_MOSI, LORA_SS);

  // Setup LoRa transceiver module pins
  LoRa.setPins(LORA_SS, LORA_RST, LORA_DIO0);
  LoRa.setSPI(SPI);

  // Initialize LoRa radio at 433 MHz
  Serial.print("[INIT] Initializing SX1278 at 433 MHz... ");
  if (!LoRa.begin(LORA_FREQUENCY)) {
    Serial.println("FAILED!");
    Serial.println("[ERROR] SX1278 not detected. Check wiring: SS=5, RST=14, DIO0=26, SCK=18, MISO=19, MOSI=23");
    while (1) {
      digitalWrite(LED_PIN, HIGH);
      delay(200);
      digitalWrite(LED_PIN, LOW);
      delay(200);
    }
  }
  Serial.println("SUCCESS!");

  // Configure matching LoRa radio parameters
  LoRa.setSpreadingFactor(LORA_SF);
  LoRa.setSignalBandwidth(LORA_BW);
  LoRa.setSyncWord(LORA_SYNC_WORD);
  LoRa.setCodingRate4(5);
  LoRa.enableCrc();

  Serial.printf("[CONFIG] Freq: 433 MHz | SF: %d | BW: 125 kHz | SyncWord: 0x%02X\n", LORA_SF, LORA_SYNC_WORD);
  Serial.println("[READY] Listening for incoming accident packets...");
  Serial.println("[STATUS] RECEIVER_ONLINE");

  // Flash LED twice to indicate ready
  for (int i = 0; i < 2; i++) {
    digitalWrite(LED_PIN, HIGH);
    delay(100);
    digitalWrite(LED_PIN, LOW);
    delay(100);
  }
}

void loop() {
  // Check if a LoRa packet has been received
  int packetSize = LoRa.parsePacket();
  if (packetSize) {
    String incomingPacket = "";
    while (LoRa.available()) {
      incomingPacket += (char)LoRa.read();
    }
    incomingPacket.trim();

    // Retrieve signal telemetry
    int rssi = LoRa.packetRssi();
    float snr = LoRa.packetSnr();

    // Flash LED on packet arrival
    digitalWrite(LED_PIN, HIGH);

    // If the packet starts with ACC, format and transmit over USB Serial
    if (incomingPacket.startsWith("ACC")) {
      // Format: ACC,<id>,<lat>,<lon>,<gps fix>,<impact g>,<tilt>,<rollover>,<speed>,RSSI=<rssi>
      Serial.printf("%s,RSSI=%d\n", incomingPacket.c_str(), rssi);
    } else {
      // Forward raw message with RSSI
      Serial.printf("%s,RSSI=%d\n", incomingPacket.c_str(), rssi);
    }

    digitalWrite(LED_PIN, LOW);
  }

  // Periodic receiver heartbeat to confirm USB Serial health
  if (millis() - lastHeartbeat >= HEARTBEAT_INTERVAL) {
    lastHeartbeat = millis();
    Serial.println("[HEARTBEAT] RECEIVER_ALIVE,FREQ=433MHz,SF=10,SYNC=0x34");
  }
}
