# HDL SmartBus Commands Reference

Complete reference guide for all HDL SmartBus protocol commands supported by this library.

## Table of Contents

- [Overview](#overview)
- [Data Types](#data-types)
- [Scene Control (4.1)](#scene-control-41)
- [Sequence Control (4.2)](#sequence-control-42)
- [Channel Control (4.3)](#channel-control-43)
- [Logic Control (5.1)](#logic-control-51)
- [Universal Switch (6.1)](#universal-switch-61)
- [Curtain Control (7.1)](#curtain-control-71)
- [Panel Control (9.1)](#panel-control-91)
- [AC Control (10.1)](#ac-control-101)
- [Floor Heating (11)](#floor-heating-11)
- [Sensors (12)](#sensors-12)
- [Temperature (13)](#temperature-13)
- [Security System (14)](#security-system-14)
- [Audio/Music Control (15)](#audiomusic-control-15)
- [Energy Monitoring (19)](#energy-monitoring-19)
- [Undocumented Panel Features (99.1)](#undocumented-panel-features-991)
- [Future/Unimplemented](#futureunimplemented)

---

## Overview

This library implements the HDL SmartBus (Buspro) protocol based on the official specification document "Operation Code of HDL Buspro v1.111.pdf" available from http://hdlautomation.com.

All commands have been tested on real HDL installations and include community-verified fixes for documentation errors in the official specification.

### Command Structure

Each command consists of:
- **Code**: Hexadecimal operation code (e.g., 0x0031)
- **Data**: Object with command-specific parameters
- **Response**: Optional response code from target device

### Usage Pattern

```javascript
// Send a command
bus.send('1.4', 0x0031, { channel: 1, level: 100, time: 0 }, function(err) {
  // Command sent
});

// Receive a command
bus.on(0x0032, function(command) {
  console.log('Channel response:', command.data);
});
```

---

## Data Types

The library uses several common data encoding patterns:

### word
16-bit unsigned integer (big-endian byte order)
- **Range**: 0-65535
- **Encoding**: High byte, Low byte

### status
Boolean success/failure indicator
- `0xF8` = true (success)
- `0xF5` = false (failure)

### date
DateTime object encoding
- **Format**: YY MM DD HH MM SS (6 bytes)
- **Year**: Offset from 2000 (e.g., 26 = 2026)

---

## Scene Control (4.1)

### 0x0002 - Scene Control
Activate a scene in a specific area.

**Request:**
```javascript
{
  area: Number,    // Area number (1-254)
  scene: Number    // Scene number (1-254)
}
```

**Response:** 0x0003

**Example:**
```javascript
bus.send('1.10', 0x0002, { area: 1, scene: 5 });
```

---

### 0x0003 - Scene Control Response
Confirms scene activation with affected channel statuses.

**Response:**
```javascript
{
  area: Number,      // Area number
  scene: Number,     // Scene number
  channels: [        // Array of affected channels
    {
      number: Number,  // Channel number (1-based)
      status: Boolean  // Channel on/off status
    }
  ]
}
```

---

### 0x000C - Read Status of Scene
Query the current scene in an area.

**Request:**
```javascript
{
  area: Number    // Area number (1-254)
}
```

**Response:** 0x000D

---

### 0x000D - Response Read Status of Scene
Returns the active scene in an area.

**Response:**
```javascript
{
  area: Number,    // Area number
  scene: Number    // Active scene number
}
```

---

### 0xEFFF - Broadcast Status of Scene
Automatic broadcast of current scene/channel states across the bus.

**Broadcast:**
```javascript
{
  areas: [            // Array of areas with active scenes
    {
      number: Number,  // Area number
      scene: Number    // Active scene in this area
    }
  ],
  channels: [         // Array of channel statuses
    {
      number: Number,  // Channel number (1-based)
      status: Boolean  // On/off status
    }
  ]
}
```

---

### 0x0004 - Read Area Information
Request device area and channel configuration.

**Request:** No data required

**Response:** 0x0005

---

### 0x0005 - Response Read Area Information
Returns device configuration details.

**Response:**
```javascript
{
  device: {
    type: Number,      // Device type code
    subnet: Number,    // Device subnet
    id: Number         // Device ID
  },
  areas: Number,       // Total number of areas
  channels: [          // Channel to area mappings
    {
      number: Number,  // Channel number (1-based)
      area: Number     // Assigned area number
    }
  ]
}
```

---

### 0x0000 - Read Scene Information
Query detailed scene configuration including channel levels and timing.

**Request:**
```javascript
{
  area: Number,    // Area number
  scene: Number    // Scene number
}
```

**Response:** 0x0001

---

### 0x0001 - Response Read Scene Information
Returns complete scene configuration.

**Response:**
```javascript
{
  area: Number,        // Area number
  scene: Number,       // Scene number
  time: Number,        // Transition time in seconds (0-65535)
  channels: [          // Array of channel levels
    {
      number: Number,  // Channel number (1-based)
      level: Number    // Brightness level (0-100)
    }
  ]
}
```

---

### 0x0008 - Modify Scene Information
Update scene configuration (Request only, documented as broken in spec).

**Request:** Implementation not provided

**Response:** 0x0009

---

### 0x0009 - Response Modify Scene Information
Confirms scene modification.

**Response:**
```javascript
{
  success: Boolean    // true (0xF8) or false (0xF5)
}
```

---

## Sequence Control (4.2)

### 0x001A - Sequence Control
Activate a sequence in an area.

**Request:**
```javascript
{
  area: Number,      // Area number (1-254)
  sequence: Number   // Sequence number (1-254)
}
```

**Response:** 0x001B

**Example:**
```javascript
bus.send('1.10', 0x001A, { area: 2, sequence: 3 });
```

---

### 0x001B - Response Sequence Control
Confirms sequence activation.

**Response:**
```javascript
{
  area: Number,      // Area number
  sequence: Number   // Sequence number
}
```

---

### 0xE014 - Read Status of Sequence
Query active sequence in an area.

**Request:**
```javascript
{
  area: Number    // Area number
}
```

**Response:** 0xE015

---

### 0xE015 - Response Read Status of Sequence
Returns the active sequence.

**Response:**
```javascript
{
  area: Number,      // Area number
  sequence: Number   // Active sequence number
}
```

---

### 0xF036 - Broadcast Status of Sequence
Automatic broadcast of active sequences.

**Broadcast:**
```javascript
{
  areas: [            // Array of areas with sequences
    {
      number: Number,  // Area number (1-based)
      sequence: Number // Active sequence number
    }
  ]
}
```

---

## Channel Control (4.3)

### 0x0031 - Single Channel Control
Set a channel brightness level with optional transition time.

**Request:**
```javascript
{
  channel: Number,   // Channel number (1-248)
  level: Number,     // Brightness level (0-100)
  time: Number       // Transition time in seconds (0-65535)
}
```

**Response:** 0x0032

**Example:**
```javascript
// Set channel 5 to 75% brightness over 3 seconds
bus.send('1.4', 0x0031, { channel: 5, level: 75, time: 3 });
```

**DSL Helper:**
```javascript
var dimmer = bus.device('1.4');
var channel = dimmer.channel(5);
channel.control(75, { time: 3 }, function(err) {
  console.log('Channel control complete');
});
```

---

### 0x0032 - Response Single Channel Control
Confirms channel control command execution.

**Response:**
```javascript
{
  success: Boolean,  // Command accepted
  channel: Number,   // Channel number
  level: Number,     // Current/target level (0-100)
  time: Number       // Transition time in seconds
}
```

**Event Listening:**
```javascript
var channel = bus.device('1.4').channel(5);
channel.on('status', function(data) {
  console.log('Channel level:', channel.level);
});
```

---

### 0x0033 - Read Status of Channels
Query current level of a specific channel.

**Request:**
```javascript
{
  channel: Number    // Channel number (1-248)
}
```

**Response:** 0x0034

---

### 0x0034 - Response Read Status of Channels
Returns channel level information.

**Response:**
```javascript
{
  channels: [         // Array of channel states
    {
      number: Number,  // Channel number (1-based)
      level: Number    // Current brightness (0-100)
    }
  ]
}
```

---

### 0x0038 - Read Current Level of Channels
Query all channel levels from a device (Request only).

**Request:** No data required

**Response:** 0x0039

---

### 0x0039 - Response Read Current Level of Channels
Returns all channel levels.

**Response:**
```javascript
{
  channels: [         // Array of all channels
    {
      number: Number,  // Channel number (1-based)
      level: Number    // Current brightness (0-100)
    }
  ]
}
```

---

## Logic Control (5.1)

### 0xF116 - Logic Control
Control a logic block (relay or virtual switch).

**Request:**
```javascript
{
  block: Number,     // Logic block number (1-254)
  status: Boolean    // On (true) or Off (false)
}
```

**Response:** 0xF117

**Example:**
```javascript
bus.send('1.10', 0xF116, { block: 1, status: true });
```

---

### 0xF117 - Response Logic Control
Confirms logic block control.

**Response:**
```javascript
{
  block: Number,     // Logic block number
  status: Boolean    // Current status
}
```

---

### 0xF112 - Read Status of Logic Control
Query logic block status.

**Request:**
```javascript
{
  block: Number    // Logic block number
}
```

**Response:** 0xF113

---

### 0xF113 - Response Read Status of Logic Control
Returns logic block status.

**Response:**
```javascript
{
  block: Number,     // Logic block number
  status: Boolean    // Current status
}
```

---

### 0xF12F - Broadcast Status of Logic Control
Automatic broadcast of logic block state changes.

**Broadcast:**
```javascript
{
  block: Number,     // Logic block number
  status: Boolean    // New status
}
```

---

### 0xDA00 - Read System Date and Time
Request current system time from device.

**Request:** No data required

**Response:** 0xDA01

---

### 0xDA01 - Response Read System Date and Time
Returns system date and time.

**Response:**
```javascript
{
  success: Boolean,  // Query successful
  date: Date         // JavaScript Date object
}
```

---

### 0xDA02 - Modify System Date and Time
Set system date and time on device.

**Request:**
```javascript
{
  date: Date    // JavaScript Date object
}
```

**Response:** 0xDA03

---

### 0xDA03 - Response Modify System Date and Time
Confirms time update.

**Response:**
```javascript
{
  success: Boolean    // Update successful
}
```

---

### 0xDA44 - Broadcast System Date and Time
Automatic time synchronization broadcast.

**Broadcast:**
```javascript
{
  date: Date    // Current system time
}
```

---

## Universal Switch (6.1)

### 0xE01C - UV Switch Control
Control a universal switch (relay/output).

**Request:**
```javascript
{
  switch: Number,    // Switch number (1-254)
  status: Boolean    // On (true) or Off (false)
}
```

**Response:** 0xE01D

**Example:**
```javascript
bus.send('1.20', 0xE01C, { switch: 3, status: true });
```

---

### 0xE01D - Response UV Switch Control
Confirms switch control.

**Response:**
```javascript
{
  switch: Number,    // Switch number
  status: Boolean    // Current status
}
```

---

### 0xE018 - Read Status of UV Switch
Query switch status.

**Request:**
```javascript
{
  switch: Number    // Switch number
}
```

**Response:** 0xE019

---

### 0xE019 - Response Read Status of UV Switch
Returns switch status.

**Response:**
```javascript
{
  switch: Number,    // Switch number
  status: Boolean    // Current status
}
```

---

### 0xE017 - Broadcast Status of UV Switches
Automatic broadcast of switch state changes.

**Broadcast:**
```javascript
{
  switches: [         // Array of switch states
    {
      number: Number,  // Switch number (1-based)
      status: Boolean  // Current status
    }
  ]
}
```

---

## Curtain Control (7.1)

### 0xE3E0 - Curtain Switch Control
Control curtain/blind motor.

**Request:**
```javascript
{
  curtain: Number,   // Curtain number (1-254)
  status: Number     // 0=Stop, 1=Open, 2=Close
}
```

**Response:** 0xE3E1

**Example:**
```javascript
// Open curtain 1
bus.send('1.15', 0xE3E0, { curtain: 1, status: 1 });

// Close curtain 2
bus.send('1.15', 0xE3E0, { curtain: 2, status: 2 });

// Stop curtain 3
bus.send('1.15', 0xE3E0, { curtain: 3, status: 0 });
```

---

### 0xE3E1 - Response Curtain Switch Control
Confirms curtain command.

**Response:**
```javascript
{
  curtain: Number,   // Curtain number
  status: Number     // Current command (0/1/2)
}
```

---

### 0xE3E2 - Read Status of Curtain Switch
Query curtain position/status.

**Request:**
```javascript
{
  curtain: Number    // Curtain number
}
```

**Response:** 0xE3E3

---

### 0xE3E3 - Response Read Status of Curtain Switch
Returns curtain status.

**Response:**
```javascript
{
  curtain: Number,   // Curtain number
  status: Number     // Current status
}
```

---

### 0xE3E4 - Broadcast Status of Curtain Switches
Automatic broadcast of curtain states.

**Broadcast:**
```javascript
{
  curtains: [         // Array of curtain states
    {
      number: Number,  // Curtain number (implicit, array index)
      level: Number,   // Position level (0-100)
      status: Number   // Movement status (0/1/2)
    }
  ]
}
```

---

## Panel Control (9.1)

Basic panel control commands (see section 99.1 for extended features).

### 0xE3D8 - Panel Control
Send control command to DLP panel.

**Request:**
```javascript
{
  key: Number,       // Key/parameter ID
  value: Number      // Value to set
}
```

**Response:** 0xE3D9

---

### 0xE3D9 - Response Panel Control
Confirms panel control.

**Response:**
```javascript
{
  key: Number,       // Key/parameter ID
  value: Number      // Current value
}
```

---

### 0xE3DA - Read Status of Panel Control
Query panel parameter.

**Request:**
```javascript
{
  key: Number    // Key/parameter ID
}
```

**Response:** 0xE3DB

---

### 0xE3DB - Response Read Status of Panel Control
Returns panel parameter value.

**Response:**
```javascript
{
  key: Number,       // Key/parameter ID
  value: Number      // Current value
}
```

---

## AC Control (10.1)

### 0x193A - Control AC Status (New Type)
Control air conditioner (new protocol).

**Request:**
```javascript
{
  acno: Number,           // AC unit number (1-254)
  acstatus: Boolean,      // On/Off
  setupmode: Number,      // 0=Cool, 1=Heat, 2=Fan, 3=Auto, 4=Dry
  setupspeed: Number,     // 0=Auto, 1=High, 2=Med, 3=Low
  temperature: {
    type: Number,         // 0=Celsius, 1=Fahrenheit
    now: Number,          // Current temperature
    cooling: Number,      // Cooling setpoint
    heating: Number,      // Heating setpoint
    auto: Number,         // Auto mode setpoint
    dry: Number           // Dry mode setpoint
  },
  modeandfan: Number,     // Combined mode/fan (typically 48)
  currentmode: Number,    // Active mode temperature
  sweep: Number           // Sweep/swing setting
}
```

**Response:** 0x193B

**Example:**
```javascript
// Turn on AC #1 in cooling mode at 22°C
bus.send('1.25', 0x193A, {
  acno: 1,
  acstatus: true,
  setupmode: 0,
  setupspeed: 0,
  temperature: {
    type: 0,
    now: 25,
    cooling: 22,
    heating: 20,
    auto: 22,
    dry: 22
  },
  modeandfan: 48,
  currentmode: 22,
  sweep: 0
});
```

---

### 0x193B - Response Control AC Status
Confirms AC control command (same structure as 0x193A).

---

## Floor Heating (11)

### Floor Heating from DLP (11.1)

#### 0x1944 - Read Floor Heating Status
Request floor heating status (DLP control).

**Request:** No data required

**Response:** 0x1945

---

#### 0x1945 - Response Read Floor Heating Status
Returns floor heating status from DLP.

**Response:**
```javascript
{
  status: Boolean,        // Heating on/off
  mode: Number,           // Operating mode
  temperature: {
    type: Number,         // 0=Celsius, 1=Fahrenheit
    current: Number,      // Current temperature (signed)
    normal: Number,       // Normal mode setpoint
    day: Number,          // Day mode setpoint
    night: Number,        // Night mode setpoint
    away: Number          // Away mode setpoint
  },
  timer: Number           // Timer setting
}
```

---

#### 0x1946 - Control Floor Heating Status
Control floor heating from DLP.

**Request:**
```javascript
{
  status: Boolean,        // Turn on/off
  mode: Number,           // Operating mode
  temperature: {
    type: Number,         // 0=Celsius, 1=Fahrenheit
    normal: Number,       // Normal setpoint
    day: Number,          // Day setpoint
    night: Number,        // Night setpoint
    away: Number          // Away setpoint
  }
}
```

**Response:** 0x1947

---

#### 0x1947 - Response Control Floor Heating Status
Confirms floor heating control.

**Response:**
```javascript
{
  success: Boolean,       // Command accepted
  status: Boolean,        // Current on/off
  mode: Number,           // Current mode
  temperature: {
    type: Number,
    normal: Number,
    day: Number,
    night: Number,
    away: Number
  }
}
```

---

### Floor Heating from Module (11.2)

Module-controlled floor heating (MFH06) with enhanced features. **Note:** Official documentation had errors; this implementation includes community-verified fixes.

#### 0x1C5E - Read Floor Heating Status
Request status from floor heating module.

**Request:**
```javascript
{
  channel: Number    // Channel number (1-6)
}
```

**Response:** 0x1C5F

---

#### 0x1C5F - Response Read Floor Heating Status
Returns comprehensive floor heating status.

**Response:**
```javascript
{
  channel: Number,        // Channel number
  work: {
    type: Number,         // Work type (high nibble)
    status: Boolean       // Working status (low nibble)
  },
  temperature: {
    type: Number,         // 0=Celsius, 1=Fahrenheit
    normal: Number,       // Normal mode setpoint
    day: Number,          // Day mode setpoint
    night: Number,        // Night mode setpoint
    away: Number,         // Away mode setpoint
    current: Number       // Current temperature (ADDED - was missing in docs)
  },
  mode: Number,           // Operating mode
  timer: Number,          // Timer setting
  valve: Boolean,         // Valve state
  PWD: Number,            // PWD parameter
  watering: {
    type: Number,         // Watering type (high nibble)
    status: Boolean,      // Watering status (low nibble)
    time: Number          // Watering time
  }
}
```

**Fix Note:** Official documentation incorrectly omitted `temperature.current` at buffer index 9, causing all subsequent field offsets to be wrong. This has been corrected based on Home Assistant community verification.

---

#### 0x1C5C - Control Floor Heating Status
Send control command to floor heating module.

**Request:**
```javascript
{
  channel: Number,        // Channel number (1-6)
  work: {
    type: Number,
    status: Boolean
  },
  temperature: {
    type: Number,
    normal: Number,
    day: Number,
    night: Number,
    away: Number
  },
  mode: Number,
  valve: Boolean,
  watering: {
    time: Number
  }
}
```

**Response:** 0x1C5D

---

#### 0x1C5D - Response Control Floor Heating Status
Confirms floor heating control (identical structure to 0x1C5F).

**Fix Note:** Official documentation incorrectly showed truncated response. Response is identical to 0x1C5F.

**Example:**
```javascript
// Set floor heating channel 1 to 23°C in normal mode
bus.send('1.30', 0x1C5C, {
  channel: 1,
  work: { type: 0, status: true },
  temperature: {
    type: 0,
    normal: 23,
    day: 24,
    night: 20,
    away: 18
  },
  mode: 0,
  valve: true,
  watering: { time: 0 }
});
```

---

## Sensors (12)

### 8-in-1 Sensor DeviceType315 (12.1)

#### 0xDB00 - Read Sensors Status
Request sensor readings.

**Request:**
```javascript
{
  sensor: Number    // Sensor number
}
```

**Response:** 0xDB01

---

#### 0xDB01 - Response Read Sensors Status
Returns sensor readings.

**Response:**
```javascript
{
  success: Boolean,
  temperature: Number,     // Temperature value
  brightness: Number       // Brightness value (lux)
}
```

---

### 8-in-1 Sensor DeviceType314 (12.2)

#### 0x1645 - Read Sensors Status
Request comprehensive sensor data.

**Request:** No data required

**Response:** 0x1646

---

#### 0x1646 - Response Read Sensors Status
Returns multiple sensor readings with extended environmental data.

**Response:**
```javascript
{
  success: Boolean,
  temperature: Number,          // Temperature (offset -20, °C)
  brightness: Number,           // Brightness (lux)
  movement: Boolean,            // Motion detected
  sonic: Boolean,               // Sonic sensor (if available)
  dryContacts: [                // Dry contact states
    {
      number: Number,
      status: Boolean
    }
  ],
  
  // Extended sensor fields (if available):
  humidity: Number,             // Relative humidity (0-100%)
  soundLevel: Number,           // Sound level (dB or 0-255)
  co2: Number,                  // CO2 level (ppm)
  alcoholLevel: Number,         // Alcohol sensor reading
  pm25: Number,                 // PM2.5 air quality (μg/m³)
  ch2o: Number,                 // Formaldehyde level (μg/m³)
  voc: Number,                  // Volatile Organic Compounds (ppb)
  atmosphericPressure: Number,  // Atmospheric pressure (hPa)
  windSpeed: Number,            // Wind speed (km/h or m/s)
  rainfall: Number,             // Rainfall amount (mm)
  uvIntensity: Number           // UV intensity (0-255)
}
```

**Example:**
```javascript
bus.on(0x1646, function(command) {
  var sensor = command.data;
  console.log('Temperature:', sensor.temperature, '°C');
  console.log('Brightness:', sensor.brightness, 'lux');
  console.log('Motion:', sensor.movement ? 'Detected' : 'None');
  
  if (sensor.humidity !== undefined) {
    console.log('Humidity:', sensor.humidity, '%');
  }
  if (sensor.co2 !== undefined) {
    console.log('CO2:', sensor.co2, 'ppm');
  }
  if (sensor.pm25 !== undefined) {
    console.log('PM2.5:', sensor.pm25, 'μg/m³');
  }
  if (sensor.voc !== undefined) {
    console.log('VOC:', sensor.voc, 'ppb');
  }
});
```

---

### 12-in-1 Sensor (12.3)

#### 0x1647 - Broadcast Sensors Status
Automatic broadcast from 12-in-1 sensor.

**Broadcast:**
```javascript
{
  temperature: Number,     // Temperature (offset -20)
  brightness: Number,      // Brightness (lux)
  movement: Boolean,       // Motion detected
  sonic: Boolean,          // Sonic sensor triggered
  dryContacts: [           // Up to 2 contacts
    {
      number: Number,
      status: Boolean
    }
  ]
}
```

---

#### 0x1636 - UV Sensor Broadcast
UV index sensor broadcast.

**Broadcast:**
```javascript
{
  uvIndex: Number    // UV index (0-11+)
                     // 0-2: Low
                     // 3-5: Moderate
                     // 6-7: High
                     // 8-10: Very High
                     // 11+: Extreme
}
```

**Example:**
```javascript
bus.on(0x1636, function(command) {
  var uv = command.data.uvIndex;
  var level = ['Low', 'Low', 'Low', 'Moderate', 'Moderate', 'Moderate', 
               'High', 'High', 'Very High', 'Very High', 'Very High', 'Extreme'];
  console.log('UV Index:', uv, '-', level[Math.min(uv, 11)]);
});
```

---

### SensorsInOne (12.4)

#### 0x1604 - Read Sensors Status
Request all-in-one sensor data.

**Request:** No data required

**Response:** 0x1605

---

#### 0x1605 - Response Read Sensors Status
Returns comprehensive environmental data.

**Response:**
```javascript
{
  success: Boolean,
  temperature: Number,     // Temperature (offset -20, °C)
  brightness: Number,      // Brightness (lux)
  humidity: Number,        // Relative humidity (%)
  air: Number,             // Air quality reading
  gas: Number,             // Gas sensor reading
  movement: Boolean,       // Motion detected
  dryContacts: [           // Up to 2 dry contacts
    {
      number: Number,
      status: Boolean
    }
  ]
}
```

**Example:**
```javascript
bus.on(0x1605, function(command) {
  var data = command.data;
  console.log('Temperature:', data.temperature, '°C');
  console.log('Humidity:', data.humidity, '%');
  console.log('Brightness:', data.brightness, 'lux');
  console.log('Motion:', data.movement ? 'Detected' : 'None');
});
```

---

#### 0x1630 - Broadcast Sensors Status
Automatic broadcast from all-in-one sensor.

**Broadcast:**
```javascript
{
  temperature: Number,
  brightness: Number,
  humidity: Number,
  air: Number,
  gas: Number,
  movement: Boolean
}
```

---

## Temperature (13)

### 0xE3E7 - Read Temperature
Request temperature from specific channel.

**Request:**
```javascript
{
  channel: Number    // Temperature sensor channel
}
```

**Response:** 0xE3E8

---

### 0xE3E8 - Response Read Temperature
Returns temperature reading.

**Response:**
```javascript
{
  channel: Number,       // Sensor channel
  temperature: Number    // Temperature value
}
```

---

### 0xE3E5 - Broadcast Temperature
Automatic temperature broadcast.

**Broadcast:**
```javascript
{
  channel: Number,       // Sensor channel
  temperature: Number    // Temperature (32-bit float)
}
```

---

### Temperature New Protocol (13.2)

#### 0x1948 - Read Temperature New
Request temperature using new protocol.

**Request:**
```javascript
{
  channel: Number    // Temperature sensor channel
}
```

**Response:** 0x1949

---

#### 0x1949 - Response Temperature
Returns temperature as 32-bit float.

**Response:**
```javascript
{
  channel: Number,       // Sensor channel
  temperature: Number    // Temperature (32-bit float, high precision)
}
```

---

## Security System (14)

### 0x1520 - Security Zone Status
Broadcast or response containing security zone status.

**Response:**
```javascript
{
  zone: Number,         // Zone number (1-16)
  status: Number,       // 0=Normal, 1=Triggered, 2=Bypassed, 3=Fault
  armingStatus: Number  // 0=Disarmed, 1=Armed Home, 2=Armed Away, 3=Armed Night
}
```

**Example:**
```javascript
bus.on(0x1520, function(command) {
  var zone = command.data;
  console.log('Zone', zone.zone, 'Status:', zone.status);
  console.log('System:', ['Disarmed', 'Armed Home', 'Armed Away', 'Armed Night'][zone.armingStatus]);
});
```

---

### 0x1521 - Security Arm Control
Arm or disarm security system.

**Request:**
```javascript
{
  area: Number,     // Security area (1-4)
  mode: Number,     // 0=Disarm, 1=Arm Home, 2=Arm Away, 3=Panic
  code: String      // PIN code (optional, e.g., "1234")
}
```

**Response:** 0x1522

**Example:**
```javascript
// Arm system in Away mode with PIN
bus.send('1.30', 0x1521, {
  area: 1,
  mode: 2,     // Arm Away
  code: '1234'
}, function(err) {
  console.log('Security system armed');
});

// Disarm system
bus.send('1.30', 0x1521, {
  area: 1,
  mode: 0,     // Disarm
  code: '1234'
});

// Panic alarm
bus.send('1.30', 0x1521, {
  area: 1,
  mode: 3      // Panic
});
```

---

### 0x1522 - Security Arm Response
Confirms arm/disarm command.

**Response:**
```javascript
{
  success: Boolean,    // Command accepted
  area: Number,        // Security area
  mode: Number         // Current arming mode
}
```

---

### 0x1523 - Security Zone Bypass
Bypass or unbypass a security zone.

**Request:**
```javascript
{
  zone: Number,       // Zone number (1-16)
  bypass: Boolean     // true=bypass, false=unbypass
}
```

**Response:** 0x1524

**Example:**
```javascript
// Bypass zone 3 (e.g., to open window while system is armed)
bus.send('1.30', 0x1523, { zone: 3, bypass: true });

// Unbypass zone 3
bus.send('1.30', 0x1523, { zone: 3, bypass: false });
```

---

### 0x1524 - Security Zone Bypass Response
Confirms zone bypass/unbypass.

**Response:**
```javascript
{
  success: Boolean,    // Command accepted
  zone: Number,        // Zone number
  bypass: Boolean      // Current bypass state
}
```

---

## Audio/Music Control (15)

### 0x0218 - Music Control
Control multi-zone audio system.

**Request:**
```javascript
{
  channel: Number,   // Audio zone (1-8)
  action: Number,    // 0=Stop, 1=Play, 2=Pause, 3=Next, 4=Prev, 5=VolumeUp, 6=VolumeDown
  volume: Number,    // Volume level (0-100)
  source: Number     // Input source (1-8)
}
```

**Response:** 0x0219

**Example:**
```javascript
// Play music in zone 1, source 2, volume 50%
bus.send('1.35', 0x0218, {
  channel: 1,
  action: 1,      // Play
  volume: 50,
  source: 2
});

// Pause zone 1
bus.send('1.35', 0x0218, {
  channel: 1,
  action: 2,      // Pause
  volume: 50,
  source: 2
});

// Next track
bus.send('1.35', 0x0218, {
  channel: 1,
  action: 3,      // Next
  volume: 50,
  source: 2
});

// Volume up
bus.send('1.35', 0x0218, {
  channel: 1,
  action: 5,      // Volume Up
  volume: 55,
  source: 2
});
```

---

### 0x0219 - Response Music Control
Confirms music control command and returns status.

**Response:**
```javascript
{
  success: Boolean,     // Command accepted
  channel: Number,      // Audio zone
  status: Number,       // 0=Stopped, 1=Playing, 2=Paused
  volume: Number,       // Current volume (0-100)
  source: Number,       // Active source
  trackInfo: String     // Current track/station name (optional)
}
```

**Example:**
```javascript
bus.on(0x0219, function(command) {
  var music = command.data;
  console.log('Zone', music.channel);
  console.log('Status:', ['Stopped', 'Playing', 'Paused'][music.status]);
  console.log('Volume:', music.volume + '%');
  console.log('Source:', music.source);
  if (music.trackInfo) {
    console.log('Playing:', music.trackInfo);
  }
});
```

---

### 0x021A - Read Music Control Status
Query current music system status.

**Request:**
```javascript
{
  channel: Number    // Audio zone (1-8)
}
```

**Response:** 0x021B

---

### 0x021B - Response Read Music Control Status
Returns detailed music system status.

**Response:**
```javascript
{
  channel: Number,      // Audio zone
  status: Number,       // 0=Stopped, 1=Playing, 2=Paused
  volume: Number,       // Volume (0-100)
  source: Number,       // Active source
  repeat: Number,       // 0=Off, 1=One, 2=All
  shuffle: Boolean,     // Shuffle mode
  trackInfo: String     // Current track (optional)
}
```

---

### 0x021C - Music Zone Broadcast
Automatic broadcast of music zone state changes.

**Broadcast:**
```javascript
{
  channel: Number,      // Audio zone
  status: Number,       // Playing status
  volume: Number,       // Current volume
  source: Number        // Active source
}
```

**Example:**
```javascript
bus.on(0x021C, function(command) {
  var zone = command.data;
  console.log('Music Zone', zone.channel, 'updated');
  console.log('Volume:', zone.volume + '%');
});
```

---

## Energy Monitoring (19)

### 0x1640 - Energy Meter Reading
Broadcast or response with comprehensive power meter data.

**Response:**
```javascript
{
  channel: Number,        // Meter channel (1-16)
  power: Number,          // Current power (Watts)
  energy: Number,         // Total energy (Wh)
  voltage: Number,        // Voltage (V * 10, e.g., 2300 = 230.0V)
  current: Number,        // Current (A * 100, e.g., 550 = 5.50A)
  powerFactor: Number     // Power factor (0-100%)
}
```

**Example:**
```javascript
bus.on(0x1640, function(command) {
  var meter = command.data;
  console.log('Channel:', meter.channel);
  console.log('Power:', meter.power, 'W');
  console.log('Energy:', (meter.energy / 1000).toFixed(2), 'kWh');
  console.log('Voltage:', (meter.voltage / 10).toFixed(1), 'V');
  console.log('Current:', (meter.current / 100).toFixed(2), 'A');
  console.log('Power Factor:', meter.powerFactor + '%');
});
```

---

### 0x1641 - Read Energy Meter
Request energy meter readings.

**Request:**
```javascript
{
  channel: Number    // Meter channel (1-16)
}
```

**Response:** 0x1640

---

### 0x1642 - Reset Energy Counter
Reset accumulated energy counter for a channel.

**Request:**
```javascript
{
  channel: Number    // Meter channel (1-16)
}
```

**Response:** 0x1643

**Example:**
```javascript
// Reset energy counter for channel 1
bus.send('1.40', 0x1642, { channel: 1 }, function(err) {
  console.log('Energy counter reset');
});
```

---

### 0x1643 - Reset Energy Counter Response
Confirms energy counter reset.

**Response:**
```javascript
{
  success: Boolean,    // Reset successful
  channel: Number      // Channel that was reset
}
```

---

## Undocumented Panel Features (99.1)

These commands are not in the official HDL specification but are supported by DLP panels. They have been reverse-engineered and verified through community use.

### 0xE010 - Read Panel Brightness
Request panel brightness settings.

**Request:** No data required

**Response:** 0xE011

---

### 0xE011 - Response Read Panel Brightness
Returns brightness settings.

**Response:**
```javascript
{
  backlight: Number,      // Backlight brightness (0-100)
  statusLights: Number    // Status LED brightness (0-100)
}
```

---

### 0xE003 - Read Current Panel Page
Request current panel page information.

**Request:** No data required

**Response:** 0xE004

---

### 0xE004 - Panel Page Response
Returns current panel page and navigation information.

**Response:**
```javascript
{
  pageType: Number,      // 0=Main, 1=Lighting, 2=HVAC, 3=Music, 4=Security, etc.
  pageNumber: Number,    // Current page number within type
  totalPages: Number     // Total pages available in this type
}
```

**Example:**
```javascript
bus.on(0xE004, function(command) {
  var page = command.data;
  var types = ['Main', 'Lighting', 'HVAC', 'Music', 'Security', 'Settings'];
  console.log('Page Type:', types[page.pageType]);
  console.log('Page:', page.pageNumber, 'of', page.totalPages);
});
```

---

### 0xE005 - Navigate to Panel Page
Navigate panel to specific page.

**Request:**
```javascript
{
  pageType: Number,      // Page category
  pageNumber: Number     // Page number within category
}
```

**Response:** 0xE006

**Example:**
```javascript
// Navigate to Lighting page 2
bus.send('1.12', 0xE005, {
  pageType: 1,    // Lighting
  pageNumber: 2
});

// Navigate to Main page
bus.send('1.12', 0xE005, {
  pageType: 0,    // Main
  pageNumber: 1
});
```

---

### 0xE006 - Panel Page Navigation Response
Confirms page navigation.

**Response:**
```javascript
{
  success: Boolean,      // Navigation successful
  pageType: Number,      // Current page type
  pageNumber: Number     // Current page number
}
```

---

### 0xE012 - Panel Brightness/Lock Control
Set panel brightness and auto-lock.

**Request:**
```javascript
{
  backlight: Number,      // Backlight brightness (0-100)
  statusLights: Number,   // Status LED brightness (0-100)
  autoLock: Number        // Auto-lock timeout (seconds, 0=disabled)
}
```

**Response:** 0xE013

**Example:**
```javascript
// Set panel backlight to 80%, status lights to 50%, auto-lock after 30 seconds
bus.send('1.12', 0xE012, { 
  backlight: 80, 
  statusLights: 50, 
  autoLock: 30 
});
```

---

### 0xE013 - Panel Brightness/Lock Response
Confirms brightness/lock changes.

**Response:**
```javascript
{
  success: Boolean    // Command accepted
}
```

---

### 0xE0E0 - Read Panel Other
Request advanced panel settings.

**Request:** No data required

**Response:** 0xE0E1

---

### 0xE0E1 - Response Read Panel Other
Returns advanced panel configuration.

**Response:**
```javascript
{
  success: Boolean,
  reciveir: Number,           // Receiver settings
  mindimmingvalue: Number,    // Minimum dimming value (%)
  showtemperature: Number,    // Show temperature (boolean)
  showdateandtime: Number,    // Show date/time (boolean)
  longpresstime: Number,      // Long press duration (ms)
  doubleclicktime: Number     // Double-click window (ms)
}
```

---

### 0xE0E2 - Panel Other Control
Configure advanced panel settings.

**Request:**
```javascript
{
  reciveir: Number,
  mindimmingvalue: Number,
  showtemperature: Number,
  showdateandtime: Number,
  longpresstime: Number,
  doubleclicktime: Number
}
```

**Response:** 0xE0E3

---

### 0xE0E3 - Response Panel Other Control
Confirms advanced settings update.

**Response:**
```javascript
{
  success: Boolean
}
```

---

### 0xE12C - Read Panel Buttons Page
Request panel button page configuration.

**Request:** No data required

**Response:** 0xE12D

---

### 0xE12D - Response Read Panel Buttons Page
Returns button page assignments.

**Response:**
```javascript
{
  buttonpage1: Number,        // Page 1 configuration
  buttonpage2: Number,        // Page 2 configuration
  buttonpage3: Number,        // Page 3 configuration
  buttonpage4: Number,        // Page 4 configuration
  acpage: Number,             // AC control page
  musicpage: Number,          // Music control page
  floorheatingpage: Number    // Floor heating page
}
```

---

### 0xE12E - Panel Buttons Page Control
Configure panel button pages.

**Request:**
```javascript
{
  buttonpage1: Number,
  buttonpage2: Number,
  buttonpage3: Number,
  buttonpage4: Number,
  acpage: Number,
  musicpage: Number,
  floorheatingpage: Number
}
```

**Response:** 0xE12F

---

### 0xE12F - Response Panel Buttons Page Control
Confirms button page configuration.

**Response:**
```javascript
{
  success: Boolean
}
```

---

### 0xE138 - Read Panel Eco Mode
Request panel eco mode settings.

**Request:** No data required

**Response:** 0xE139

---

### 0xE139 - Response Read Panel Eco Mode
Returns eco mode configuration.

**Response:**
```javascript
{
  ecoDelaySec: Number,                    // Eco delay in seconds
  standbyBacklight: Number,               // Standby backlight level
  returnStandbyPage: Number,              // Return to standby page
  returnStandbyPageDelay: Number,         // Delay before return (sec)
  clickSound: Number,                     // Click sound enabled
  triggerButtonWhenLcdWakeUp: Number,     // Trigger on wake
  standbyStatusLights: Number,            // Status lights in standby
  proximitySensorTriggerKey: Number,      // Proximity sensor key
  proximitySensorEnable: Number,          // Enable proximity sensor
  proximitySensorSensitivity: Number      // Sensitivity (0-100)
}
```

---

### 0xE13A - Panel Eco Mode Control
Configure panel eco mode settings.

**Request:**
```javascript
{
  ecoDelaySec: Number,
  standbyBacklight: Number,
  returnStandbyPage: Number,
  returnStandbyPageDelay: Number,
  clickSound: Number,
  triggerButtonWhenLcdWakeUp: Number,
  standbyStatusLights: Number,
  proximitySensorTriggerKey: Number,
  proximitySensorEnable: Number,
  proximitySensorSensitivity: Number
}
```

**Response:** 0xE13B

**Example:**
```javascript
// Enable eco mode with 30s delay, proximity sensor enabled
bus.send('1.12', 0xE13A, {
  ecoDelaySec: 30,
  standbyBacklight: 10,
  returnStandbyPage: 1,
  returnStandbyPageDelay: 60,
  clickSound: 1,
  triggerButtonWhenLcdWakeUp: 1,
  standbyStatusLights: 50,
  proximitySensorTriggerKey: 0,
  proximitySensorEnable: 1,
  proximitySensorSensitivity: 50
});
```

---

### 0xE13B - Response Panel Eco Mode Control
Confirms eco mode configuration.

**Response:**
```javascript
{
  success: Boolean
}
```

---

### 0xE14E - Panel Button Color
Configure individual button colors.

**Request:**
```javascript
{
  button: Number,         // Button number (1-based)
  color: {
    on: [R, G, B],       // RGB values when button is ON (0-255 each)
    off: [R, G, B]       // RGB values when button is OFF (0-255 each)
  }
}
```

**Response:** 0xE14F

**Example:**
```javascript
// Set button 1 to green when on, red when off
bus.send('1.12', 0xE14E, {
  button: 1,
  color: {
    on: [0, 255, 0],      // Green
    off: [255, 0, 0]      // Red
  }
});
```

---

### 0xE14F - Panel Button Color Response
Confirms button color update.

**Response:**
```javascript
{
  button: Number    // Button number updated
}
```

---

## Future/Unimplemented

The following commands are documented in the HDL specification but not yet implemented in this library:

### 8. GPRS Control
- 0xE3D4 - GPRS Control
- 0xE3D5 - Response GPRS Control

### 10. AC Control (Old Protocol)
- 0x1938 - Read AC Status
- 0x1939 - Response Read AC Status

### 11. Floor Heating Settings
- 0x1940-0x1943 - DLP as Master settings
- 0x1D1D, 0x1D1E, 0x1D1F - Day/Night time settings

### 14. Security Module
- 0x011E, 0x011F - Read security module
- 0x0104, 0x0105 - Arm security module
- 0x010C, 0x010D - Alarm security module

### 15. Music Control
- 0x0218, 0x0219 - Music control
- 0x021A, 0x021B - Read music status

### 16. Dry Contact
- 0x15D0, 0x15D1 - Broadcast dry contact
- 0x15CE, 0x15CF - Read dry contact status

### 17. DLP Music Play Control
- 0x192E, 0x192F - Z-audio current status

### 18. Z-audio Command
- 0x1364, 0x1365 - Read play lists

### 19. Power Meter
- 0xD902, 0xD903 - Read voltage
- 0xD908, 0xD909 - Read current
- 0xD90A, 0xD90B - Read power
- 0xD904, 0xD905 - Read power factor
- 0xD91A, 0xD91B - Read electricity

### 20. Universal Control
- 0x16A4, 0x16A5 - Read UV control setup
- 0x16A6, 0x16A7 - Universal control

### 21. Analog Value
- 0xE440, 0xE441 - Read analog value

---

## Contributing

If you implement any of the missing commands or discover additional undocumented commands, please contribute back to the project!

### Known Documentation Issues

The following issues with the official HDL documentation have been corrected in this implementation:

1. **0x1C5F/0x1C5D (Floor Heating)**: Missing `temperature.current` field at buffer index 9, causing all subsequent field offsets to be incorrect.
2. **0x1C5D**: Documentation showed truncated response; actual response is identical to 0x1C5F.
3. **0x0008**: Documented as "Modify Scene Information" but noted as broken.

These corrections are based on Home Assistant community testing and real-world device verification.

---

## References

- **Official Specification**: "Operation Code of HDL Buspro v1.111.pdf" from http://hdlautomation.com
- **Device Catalog**: http://hdlautomation.com/products.html
- **Community**: Home Assistant HDL SmartBus integration
- **Testing**: All implemented commands tested on real HDL installations

---

*Last Updated: January 2026*
