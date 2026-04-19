# NitiBox — IoT Room Monitor

A real-time room occupancy monitoring system using an **ESP32** microcontroller and a **React web dashboard**. Sensors detect presence, sound, and light levels, then stream data to Firebase Realtime Database for live visualization.

---

## Table of Contents

- [Overview](#overview)
- [Hardware Components](#hardware-components)
- [System Architecture](#system-architecture)
- [Room Status Logic](#room-status-logic)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
  - [ESP32 Firmware](#esp32-firmware)
  - [Web Dashboard](#web-dashboard)
- [Firebase Setup](#firebase-setup)
- [Dependencies](#dependencies)

---

## Overview

NitiBox monitors a room and classifies its occupancy status into three states — **Available**, **Moderately Busy**, or **Very Busy** — using a combination of radar presence detection and sound level analysis. The status is shown in real time on an RGB LED on the device and on the web dashboard.

---

## Hardware Components

| Component | Model | Role |
|-----------|-------|------|
| Microcontroller | ESP32 | Main controller, WiFi, Firebase |
| Presence Radar | LD2410C | Detects moving & stationary people |
| Sound Sensor | KY-038 | Measures ambient noise level |
| Light Sensor | KY-018 | Measures ambient light level |
| Active Buzzer | KY-012 | Audio alert on presence + movement |
| RGB LED | Common-cathode | Visual status indicator |

### Pin Mapping

| Pin | GPIO | Description |
|-----|------|-------------|
| Sound (KY-038) | GPIO 34 | Analog input |
| Light (KY-018) | GPIO 35 | Analog input |
| Buzzer (KY-012) | GPIO 33 | Digital output |
| RGB Red | GPIO 13 | LED Red channel |
| RGB Green | GPIO 12 | LED Green channel |
| RGB Blue | GPIO 14 | LED Blue channel |
| Radar RX | GPIO 16 | Serial2 RX |
| Radar TX | GPIO 17 | Serial2 TX |

---

## System Architecture

```
[ESP32 + Sensors]
       │
       │  WiFi (MQTT-less, direct RTDB writes every 2s)
       ▼
[Firebase Realtime Database]
  /room/sensor
       │
       │  onValue listener (real-time)
       ▼
[React Dashboard (Vite + Tailwind + Recharts)]
```

---

## Room Status Logic

| LED Color | Status | Condition |
|-----------|--------|-----------|
| 🟢 Green | Available | No presence detected |
| 🟡 Yellow | Moderately Busy | Presence detected, sound below threshold |
| 🔵 Blue | Very Busy | Presence + movement + loud sound |

Sound threshold is configurable via `SOUND_THRESHOLD` in the firmware (default: `2000` on a 12-bit ADC scale of 0–4095).

---

## Project Structure

```
IOT/
├── nitibox-sketch/
│   └── nitibox-sketch.ino       # ESP32 Arduino firmware
└── nitibox-dashboard/
    ├── src/
    │   ├── App.jsx               # Root component, tab routing
    │   ├── firebase.js           # Firebase config
    │   ├── hooks/
    │   │   └── useSensorData.js  # Real-time data hook
    │   └── components/
    │       ├── Header.jsx
    │       └── tabs/
    │           ├── OverviewTab.jsx
    │           ├── NitiTab.jsx
    │           └── ResidentTab.jsx
    ├── index.html
    ├── package.json
    └── vite.config.js
```

---

## Getting Started

### ESP32 Firmware

1. Open `nitibox-sketch/nitibox-sketch.ino` in the **Arduino IDE**.
2. Install required libraries via **Library Manager**:
   - `ld2410` by ncmreynolds
   - `Firebase ESP Client` by Mobizt
3. Update WiFi credentials:
   ```cpp
   #define WIFI_SSID     "your-wifi-name"
   #define WIFI_PASSWORD "your-wifi-password"
   ```
4. Update Firebase credentials (see [Firebase Setup](#firebase-setup)):
   ```cpp
   #define API_KEY      "your-api-key"
   #define DATABASE_URL "your-database-url"
   config.signer.tokens.legacy_token = "your-database-secret";
   ```
5. Select board **ESP32 Dev Module** and upload.

### Web Dashboard

```bash
cd nitibox-dashboard
npm install
npm run dev
```

Then open `http://localhost:5173` in your browser.

To build for production:
```bash
npm run build
```

---

## Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/) and create a project.
2. Enable **Realtime Database** and set rules to allow read/write.
3. Copy your **API Key** and **Database URL** into the firmware constants.
4. Copy your **Database Secret** (Project Settings → Service Accounts → Database Secrets) into `config.signer.tokens.legacy_token`.
5. Add your Firebase config to `src/firebase.js` in the dashboard.

---

## Dependencies

### Firmware (Arduino)
- `ld2410` — LD2410C radar library
- `Firebase ESP Client` — Firebase Realtime Database client

### Dashboard (Node.js)
| Package | Version | Purpose |
|---------|---------|---------|
| React | ^19.2.4 | UI framework |
| Firebase | ^12.12.0 | Realtime Database client |
| Recharts | ^3.8.1 | Sensor data charts |
| Vite | ^8.0.4 | Build tool |
| Tailwind CSS | — | Styling |
