/*
 * Room Monitor — ESP32
 * Sensors : LD2410C (radar), KY-038 (sound), KY-018 (light), KY-012 (buzzer)
 * RGB LED : R=D13  G=D12  B=D14  (common-cathode, HIGH = ON)
 *
 * Room Status Logic
 * ─────────────────────────────────────────────────────────────────
 *  GREEN  │ Available       │ ไม่มีคนในห้อง
 *  YELLOW │ Moderately Busy │ มีคนอยู่บ้าง  (presence, not very loud)
 *  BLUE   │ Very Busy       │ มีคนเยอะ + เสียงดัง
 * ─────────────────────────────────────────────────────────────────
 *
 * Firebase RTDB path: /room/sensor
 * Required libraries (install via Arduino Library Manager):
 *   • ld2410  by ncmreynolds
 *   • Firebase ESP Client  by Mobizt
 */

#include <ld2410.h>
#include <WiFi.h>
#include <Firebase_ESP_Client.h>
#include "addons/RTDBHelper.h"    // part of Firebase ESP Client library

// ─── WiFi ──────────────────────────────────────────────────────────
#define WIFI_SSID     "Earth"
#define WIFI_PASSWORD "12345678"

// ─── Firebase ──────────────────────────────────────────────────────
#define API_KEY      "AIzaSyAAYgGHB_L7yKOIg83BCPt6Q0axNuLEL9E"
#define DATABASE_URL "https://nitibox-6dde8-default-rtdb.asia-southeast1.firebasedatabase.app/"

// ─── Pin Definitions ───────────────────────────────────────────────
const int soundPin  = 34;   // KY-038  (analog)
const int lightPin  = 35;   // KY-018  (analog)
const int buzzerPin = 33;   // KY-012  Active Buzzer

const int redPin    = 13;   // RGB – Red
const int greenPin  = 12;   // RGB – Green
const int bluePin   = 14;   // RGB – Blue

// ─── Radar ─────────────────────────────────────────────────────────
#define MONITOR_SERIAL Serial
#define RADAR_SERIAL   Serial2
ld2410 radar;

// ─── Firebase Objects ──────────────────────────────────────────────
FirebaseData   fbdo;
FirebaseAuth   auth;
FirebaseConfig config;
bool signupOK = false;

// ─── Timing ────────────────────────────────────────────────────────
unsigned long sendDataPrevMillis = 0;
const unsigned long FIREBASE_INTERVAL = 2000;   // ms between DB writes

// ─── Sound Threshold ───────────────────────────────────────────────
// ESP32 ADC is 12-bit (0-4095). Adjust this value to match your
// environment. Higher = requires louder sound to trigger "Very Busy".
const int SOUND_THRESHOLD = 2000;

// ─── Room Status ───────────────────────────────────────────────────
enum RoomStatus {
  AVAILABLE,          // GREEN
  MODERATELY_BUSY,    // YELLOW
  VERY_BUSY           // BLUE
};

// ───────────────────────────────────────────────────────────────────
// Helper: set RGB LED colour
// ───────────────────────────────────────────────────────────────────
void setLED(RoomStatus status) {
  switch (status) {
    case AVAILABLE:
      digitalWrite(redPin,   LOW);
      digitalWrite(greenPin, HIGH);
      digitalWrite(bluePin,  LOW);
      break;

    case MODERATELY_BUSY:         // Red + Green = Yellow
      digitalWrite(redPin,   HIGH);
      digitalWrite(greenPin, HIGH);
      digitalWrite(bluePin,  LOW);
      break;

    case VERY_BUSY:
      digitalWrite(redPin,   LOW);
      digitalWrite(greenPin, LOW);
      digitalWrite(bluePin,  HIGH);
      break;
  }
}

// ───────────────────────────────────────────────────────────────────
// Helper: map RoomStatus → human-readable string
// ───────────────────────────────────────────────────────────────────
String statusToString(RoomStatus s) {
  switch (s) {
    case AVAILABLE:       return "Available";
    case MODERATELY_BUSY: return "Moderately Busy";
    case VERY_BUSY:       return "Very Busy";
  }
  return "Unknown";
}

// ───────────────────────────────────────────────────────────────────
void setup() {
  MONITOR_SERIAL.begin(115200);
  RADAR_SERIAL.begin(256000, SERIAL_8N1, 16, 17);

  // ── Pin Modes ──────────────────────────────────────────────────
  pinMode(soundPin,  INPUT);
  pinMode(lightPin,  INPUT);
  pinMode(buzzerPin, OUTPUT);
  pinMode(redPin,    OUTPUT);
  pinMode(greenPin,  OUTPUT);
  pinMode(bluePin,   OUTPUT);

  // ── Buzzer Test Sequence ───────────────────────────────────────
  digitalWrite(buzzerPin, HIGH); delay(200);
  digitalWrite(buzzerPin, LOW);  delay(100);
  digitalWrite(buzzerPin, HIGH); delay(200);
  digitalWrite(buzzerPin, LOW);

  // ── LED starts GREEN (available) ──────────────────────────────
  setLED(AVAILABLE);

  // ── Radar Init ────────────────────────────────────────────────
  MONITOR_SERIAL.println("\nChecking Radar Sensor...");
  if (radar.begin(RADAR_SERIAL)) {
    MONITOR_SERIAL.println("LD2410C Radar connected successfully!");
  } else {
    MONITOR_SERIAL.println("LD2410C Radar not found. Check wiring.");
  }

  // ── WiFi ──────────────────────────────────────────────────────
  MONITOR_SERIAL.print("\nConnecting to WiFi: ");
  MONITOR_SERIAL.print(WIFI_SSID);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    MONITOR_SERIAL.print(".");
  }
  MONITOR_SERIAL.println("\nWiFi connected!");
  MONITOR_SERIAL.print("IP address: ");
  MONITOR_SERIAL.println(WiFi.localIP());

  // ── Firebase ──────────────────────────────────────────────────
  config.api_key     = API_KEY;
  config.database_url = DATABASE_URL;

  // Use Database Secret — no Authentication setup required
  config.signer.tokens.legacy_token = "PASTE_YOUR_DATABASE_SECRET_HERE";
  signupOK = true;
  MONITOR_SERIAL.println("Firebase: Using legacy database secret");

  Firebase.begin(&config, &auth);
  Firebase.reconnectWiFi(true);
}

// ───────────────────────────────────────────────────────────────────
void loop() {
  radar.read();

  // ── Read Sensors ───────────────────────────────────────────────
  int  soundValue = analogRead(soundPin);
  int  lightValue = analogRead(lightPin);
  bool presence   = false;
  bool moving     = false;
  bool stationary = false;
  int  movingDist     = 0;
  int  stationaryDist = 0;

  // ── Radar Status ───────────────────────────────────────────────
  if (radar.isConnected()) {
    presence   = radar.presenceDetected();
    moving     = radar.movingTargetDetected();
    stationary = radar.stationaryTargetDetected();
    if (moving)     movingDist     = radar.movingTargetDistance();
    if (stationary) stationaryDist = radar.stationaryTargetDistance();
  }

  // ── Determine Room Status ──────────────────────────────────────
  bool loudSound = (soundValue > SOUND_THRESHOLD);
  RoomStatus currentStatus;

  if (!presence) {
    currentStatus = AVAILABLE;
  } else if (moving && loudSound) {
    currentStatus = VERY_BUSY;       // Active movement + loud noise
  } else {
    currentStatus = MODERATELY_BUSY; // Some presence but quieter
  }

  // ── Update LED & Buzzer ────────────────────────────────────────
  setLED(currentStatus);
  digitalWrite(buzzerPin, (presence && moving) ? HIGH : LOW);

  // ── Serial Logging ─────────────────────────────────────────────
  String statusStr = statusToString(currentStatus);

  MONITOR_SERIAL.print("SND: ");   MONITOR_SERIAL.print(soundValue);
  MONITOR_SERIAL.print(" | LGT: "); MONITOR_SERIAL.print(lightValue);

  if (radar.isConnected()) {
    if (presence) {
      MONITOR_SERIAL.print(" | [PRESENCE]");
      if (moving) {
        MONITOR_SERIAL.print(" Moving: ");
        MONITOR_SERIAL.print(movingDist);
        MONITOR_SERIAL.print("cm");
      }
      if (stationary) {
        MONITOR_SERIAL.print(" Stationary: ");
        MONITOR_SERIAL.print(stationaryDist);
        MONITOR_SERIAL.print("cm");
      }
    } else {
      MONITOR_SERIAL.print(" | [VACANT]");
    }
  } else {
    MONITOR_SERIAL.print(" | [RADAR DISCONNECTED]");
  }

  MONITOR_SERIAL.print(" | STATUS: "); MONITOR_SERIAL.print(statusStr);
  MONITOR_SERIAL.print(" | LOUD: ");   MONITOR_SERIAL.print(loudSound ? "YES" : "NO");
  MONITOR_SERIAL.println();

  // ── Firebase Publish ───────────────────────────────────────────
  if (Firebase.ready() && signupOK &&
      (millis() - sendDataPrevMillis > FIREBASE_INTERVAL)) {

    sendDataPrevMillis = millis();

    FirebaseJson json;
    json.set("soundValue",          soundValue);
    json.set("lightValue",          lightValue);
    json.set("loudSound",           loudSound);
    json.set("presence",            presence);
    json.set("movingTarget",        moving);
    json.set("stationaryTarget",    stationary);
    json.set("movingDistance",      movingDist);
    json.set("stationaryDistance",  stationaryDist);
    json.set("status",              statusStr);
    json.set("timestamp/.sv",       "timestamp");  // Firebase server time

    if (Firebase.RTDB.setJSON(&fbdo, "/room/sensor", &json)) {
      MONITOR_SERIAL.println("Firebase: ✓ Data sent");
    } else {
      MONITOR_SERIAL.print("Firebase Error: ");
      MONITOR_SERIAL.println(fbdo.errorReason());
    }
  }

  delay(200);
}
