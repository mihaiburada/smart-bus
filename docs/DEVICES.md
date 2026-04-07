# HDL SmartBus Devices Reference

Complete reference guide for HDL SmartBus device types and their capabilities.

## Table of Contents

- [Overview](#overview)
- [Device Addressing](#device-addressing)
- [Device Types](#device-types)
- [Lighting Control](#lighting-control)
- [Logic & Relays](#logic--relays)
- [Sensors](#sensors)
- [Climate Control](#climate-control)
- [Panels & Interfaces](#panels--interfaces)
- [Integration Devices](#integration-devices)
- [Security Systems](#security-systems)
- [Audio & Music Systems](#audio--music-systems)
- [Energy Monitoring](#energy-monitoring)
- [Device Detection](#device-detection)

---

## Overview

HDL SmartBus devices communicate over a proprietary bus protocol using RS-485 physical layer. Each device has a unique address and device type code that identifies its capabilities.

### Device Categories

1. **Lighting Control** - Dimmers, relay modules, universal switches
2. **Logic & Automation** - Logic modules, timers, scene controllers
3. **Sensors** - Motion, temperature, multi-sensors
4. **Climate Control** - Floor heating, AC control, thermostats
5. **Panels** - Touch panels, keypads, wall switches
6. **Integration** - Gateways, dry contact modules, curtain controllers

---

## Device Addressing

### Address Format

Each device is identified by a unique address consisting of:

```
subnet.id
```

- **Subnet**: 1-254 (network segment)
- **ID**: 1-254 (device identifier within subnet)

**Examples:**
```javascript
'1.10'    // Subnet 1, Device 10
'2.45'    // Subnet 2, Device 45
'254.1'   // Subnet 254, Device 1
```

### Address Usage

```javascript
// Initialize bus with connector address
var bus = new SmartBus('hdl://1.50@192.168.1.250:6000');

// Get device instance
var dimmer = bus.device('1.4');
var logic = bus.device('2.15');

// Send command to device
bus.send('1.10', 0x0031, { channel: 1, level: 100 });

// Using device object
dimmer.send(0x0031, { channel: 1, level: 100 });
```

### Special Addresses

- **0.0** - System/broadcast (typically not used)
- **255.255** (0xFF.0xFF) - Broadcast to all devices
- **Gateway Address** - Usually 1.50 or similar, reserved for IP gateway

---

## Device Types

Device types are 16-bit codes that identify device capabilities. Common device type codes:

| Code | Device Category | Description |
|------|----------------|-------------|
| 0x0001-0x00FF | Lighting Control | Dimmers, relays, universal switches |
| 0x0100-0x01FF | Logic & Automation | Logic modules, timers |
| 0x0200-0x02FF | Climate Control | AC, heating controllers |
| 0x0300-0x03FF | Sensors | Motion, temperature, multi-sensors |
| 0x0400-0x04FF | Panels | Touch panels, keypads |
| 0x0500-0x05FF | Integration | Gateways, dry contact modules |

### Device Type Detection

```javascript
bus.on('command', function(command) {
  // Device type is automatically populated
  console.log('Sender type:', command.sender.type);
  console.log('Sender address:', command.sender.toString());
});
```

---

## Lighting Control

### Dimmer Modules

Universal dimming modules for LED, incandescent, and fluorescent lighting.

#### Common Models
- **MRDA/S** series - 4/6/8/12 channel dimmers
- **DLM/S** series - Modular DIN rail dimmers
- **MRD** series - Trailing edge dimmers

#### Supported Commands
- 0x0031 - Single Channel Control
- 0x0032 - Response Single Channel Control  
- 0x0033 - Read Channel Status
- 0x0034 - Response Channel Status
- 0x0038/0x0039 - Read All Channel Levels

#### Channel Configuration
- **Channels**: 4, 6, 8, or 12 channels per module
- **Load**: Typically 1A per channel (LED), up to 250W incandescent
- **Dimming Range**: 0-100%
- **Transition Time**: 0-65535 seconds

#### Usage Example

```javascript
// Get dimmer device
var dimmer = bus.device('1.4');

// Control single channel with DSL
var spotlights = dimmer.channel(2);

// Set level with transition
spotlights.control(75, { time: 3 }, function(err) {
  console.log('Spotlights set to 75% over 3 seconds');
});

// Listen for status updates
spotlights.on('status', function() {
  console.log('Spotlights level:', spotlights.level);
});

// Direct command approach
bus.send('1.4', 0x0031, {
  channel: 2,
  level: 75,
  time: 3
});
```

---

### Universal Switch Modules

Relay modules for on/off control of loads.

#### Common Models
- **MRU/S** series - 4/8/16 channel relays
- **MRUS** series - Compact universal switches
- **MR12V** series - 12V relay modules

#### Supported Commands
- 0xE01C - UV Switch Control
- 0xE01D - Response UV Switch Control
- 0xE018 - Read Switch Status
- 0xE019 - Response Switch Status
- 0xE017 - Broadcast Switch Status

#### Specifications
- **Channels**: 4, 8, or 16 relays per module
- **Load**: Typically 16A per channel
- **Response Time**: <100ms
- **Feedback**: Instant status broadcast

#### Usage Example

```javascript
// Control universal switch
var relay = bus.device('1.20');

relay.send(0xE01C, { switch: 3, status: true }, function(err) {
  console.log('Relay 3 turned ON');
});

// Listen for status broadcasts
relay.on(0xE017, function(data) {
  console.log('Switch states updated:', data.switches);
});
```

---

### Curtain/Blind Controllers

Motor controllers for curtains, blinds, and shades.

#### Common Models
- **MCU** series - Curtain motor controllers
- **MBM** series - Blind motor controllers

#### Supported Commands
- 0xE3E0 - Curtain Control (0=Stop, 1=Open, 2=Close)
- 0xE3E1 - Response Curtain Control
- 0xE3E2 - Read Curtain Status
- 0xE3E3 - Response Curtain Status
- 0xE3E4 - Broadcast Curtain Status

#### Motor Control

```javascript
var curtainController = bus.device('1.15');

// Open curtain 1
curtainController.send(0xE3E0, { curtain: 1, status: 1 });

// Close curtain 1
curtainController.send(0xE3E0, { curtain: 1, status: 2 });

// Stop curtain 1
curtainController.send(0xE3E0, { curtain: 1, status: 0 });

// Listen for position updates
curtainController.on(0xE3E4, function(data) {
  data.curtains.forEach(function(curtain, index) {
    console.log('Curtain', index + 1, '- Position:', curtain.level + '%');
  });
});
```

---

## Logic & Relays

### Logic Modules

Programmable logic modules for automation scenarios.

#### Common Models
- **MHRCU** series - Logic & relay combinations
- **MBUS** series - Bus couplers with logic
- **Logic DLP** - Panel-based logic

#### Supported Commands
- 0xF116 - Logic Control
- 0xF117 - Response Logic Control
- 0xF112 - Read Logic Status
- 0xF113 - Response Logic Status
- 0xF12F - Broadcast Logic Status

#### Logic Blocks
- **Virtual Switches**: Software-based on/off states
- **Timers**: Schedule-based automation
- **Conditions**: Logic gates for complex automation

#### Usage Example

```javascript
var logic = bus.device('1.10');

// Trigger logic block 1
logic.send(0xF116, { block: 1, status: true }, function(err) {
  console.log('Logic block 1 activated');
});

// Query logic status
logic.send(0xF112, { block: 1 }, function(err) {
  // Response received via 0xF113 event
});

// Monitor logic changes
bus.on(0xF12F, function(command) {
  console.log('Logic block', command.data.block, 'status:', command.data.status);
});
```

---

## Sensors

### Motion Sensors

Passive infrared (PIR) motion detection.

#### Common Models
- **MS08** - 8-in-1 multi-sensor (DeviceType314/315)
- **MS12** - 12-in-1 multi-sensor
- **MPM** - Ceiling mount PIR

#### Supported Commands
- 0x1646 - Sensor Status Response (8-in-1 Type 314)
- 0x1647 - Broadcast Sensor Status (12-in-1)
- 0x1605 - Comprehensive Sensor Response

#### Features
- **Detection Range**: 8-12m typical
- **Coverage**: 110-180° horizontal
- **Response Time**: <1s
- **Additional Sensors**: Temperature, brightness, dry contacts

#### Usage Example

```javascript
var sensor = bus.device('1.20');

// Listen for motion broadcasts
sensor.on(0x1647, function(data) {
  if (data.movement) {
    console.log('Motion detected!');
    console.log('Temperature:', data.temperature, '°C');
    console.log('Brightness:', data.brightness, 'lux');
  }
});
```

---

### Temperature Sensors

Precision temperature monitoring.

#### Supported Commands
- 0xE3E7 - Read Temperature
- 0xE3E8 - Response Temperature
- 0xE3E5 - Broadcast Temperature
- 0x1948 - Read Temperature (New Protocol)
- 0x1949 - Response Temperature (32-bit float)

#### Usage Example

```javascript
// Request temperature
bus.send('1.20', 0x1948, { channel: 1 });

// Listen for temperature broadcasts
bus.on(0xE3E5, function(command) {
  console.log('Temperature reading:', command.data.temperature.toFixed(2), '°C');
});
```

---

### Multi-Sensors (All-in-One)

Comprehensive environmental monitoring with extended capabilities.

#### Common Models
- **MS-SIW** - SensorsInOne wall mount
- **MS08Mn.433** - 8-in-1 with wireless
- **MS12** - 12-in-1 multi-sensor with extended parameters

#### Supported Commands
- 0x1604 - Read Sensors
- 0x1605 - Response Sensors (Temperature, Humidity, Brightness, Air Quality, Gas, Motion, Dry Contacts)
- 0x1630 - Broadcast Sensors
- 0x1646 - Enhanced Sensor Response (with extended environmental data)
- 0x1636 - UV Sensor Broadcast

#### Measured Parameters

**Standard Parameters:**
- **Temperature**: -20°C to +60°C
- **Brightness**: 0-65535 lux
- **Motion**: PIR detection
- **Dry Contacts**: 2 inputs

**Extended Environmental Parameters** (0x1646):
- **Humidity**: 0-100% RH
- **Sound Level**: 0-100 dB
- **CO2**: 0-5000 ppm
- **Alcohol Level**: 0-1000 ppm
- **PM2.5**: Particulate matter (μg/m³)
- **CH2O**: Formaldehyde (mg/m³)
- **VOC**: Volatile organic compounds (ppb)
- **Atmospheric Pressure**: 300-1100 hPa
- **Wind Speed**: 0-100 m/s
- **Rainfall**: 0-999 mm
- **UV Intensity**: 0-11+ UV index

#### UV Sensor Support

The UV sensor provides UV index readings for sun exposure monitoring:

```javascript
// Listen for UV sensor broadcasts
bus.on(0x1636, function(command) {
  var uvIndex = command.data.uvIntensity;
  
  var exposure;
  if (uvIndex < 3) exposure = 'Low';
  else if (uvIndex < 6) exposure = 'Moderate';
  else if (uvIndex < 8) exposure = 'High';
  else if (uvIndex < 11) exposure = 'Very High';
  else exposure = 'Extreme';
  
  console.log('UV Index:', uvIndex);
  console.log('Exposure Level:', exposure);
});
```

#### Usage Example

```javascript
var multiSensor = bus.device('1.22');

// Request all sensor data
bus.send('1.22', 0x1604);

// Process comprehensive sensor response
bus.on(0x1605, function(command) {
  var data = command.data;
  
  console.log('=== Environmental Data ===');
  console.log('Temperature:', data.temperature, '°C');
  console.log('Humidity:', data.humidity, '%');
  console.log('Brightness:', data.brightness, 'lux');
  console.log('Air Quality:', data.air);
  console.log('Gas Level:', data.gas);
  console.log('Motion:', data.movement ? 'Detected' : 'None');
  
  data.dryContacts.forEach(function(contact) {
    console.log('Contact', contact.number, ':', contact.status ? 'Closed' : 'Open');
  });
});

// Process enhanced environmental data
bus.on(0x1646, function(command) {
  var data = command.data;
  
  console.log('=== Extended Environmental Monitoring ===');
  console.log('Temperature:', data.temperature, '°C');
  console.log('Humidity:', data.humidity, '%');
  console.log('CO2:', data.co2, 'ppm');
  console.log('PM2.5:', data.pm25, 'μg/m³');
  console.log('VOC:', data.voc, 'ppb');
  console.log('Formaldehyde:', data.ch2o, 'mg/m³');
  console.log('Sound Level:', data.soundLevel, 'dB');
  console.log('Atmospheric Pressure:', data.atmosphericPressure, 'hPa');
  
  // Weather station data (if available)
  if (data.windSpeed !== undefined) {
    console.log('Wind Speed:', data.windSpeed, 'm/s');
    console.log('Rainfall:', data.rainfall, 'mm');
  }
  
  // UV monitoring (if available)
  if (data.uvIntensity !== undefined) {
    console.log('UV Index:', data.uvIntensity);
  }
});

// Set up air quality monitoring
function checkAirQuality() {
  bus.on(0x1646, function(command) {
    var data = command.data;
    var alerts = [];
    
    if (data.co2 > 1000) alerts.push('High CO2 level');
    if (data.pm25 > 50) alerts.push('High particulate matter');
    if (data.voc > 500) alerts.push('High VOC level');
    if (data.ch2o > 0.1) alerts.push('High formaldehyde');
    
    if (alerts.length > 0) {
      console.warn('Air Quality Alert:', alerts.join(', '));
      // Trigger ventilation or alert
    }
  });
}

checkAirQuality();
```

---

## Climate Control

### Floor Heating Controllers

Underfloor heating control modules.

#### Common Models
- **MFH06** - 6-channel floor heating module
- **MFH04** - 4-channel floor heating module
- **FH-DLP** - DLP-based floor heating control

#### Control Modes

**DLP Control (11.1)**
- Commands: 0x1944-0x1947
- Use Case: Central panel controls heating

**Module Control (11.2)**
- Commands: 0x1C5E-0x1C5D
- Use Case: Standalone module with local thermostat

#### Supported Commands

**DLP Control:**
- 0x1944 - Read Floor Heating Status
- 0x1945 - Response Floor Heating Status
- 0x1946 - Control Floor Heating
- 0x1947 - Response Control

**Module Control:**
- 0x1C5E - Read Floor Heating Status
- 0x1C5F - Response Floor Heating Status
- 0x1C5C - Control Floor Heating
- 0x1C5D - Response Control

#### Temperature Modes
- **Normal**: Default comfortable temperature
- **Day**: Active/occupied temperature
- **Night**: Sleeping temperature
- **Away**: Energy-saving temperature

#### Features
- **Channels**: Up to 6 zones per module
- **Temperature Range**: 5°C to 35°C
- **Temperature Type**: Celsius or Fahrenheit
- **Valve Control**: PWM control for zone valves
- **Watering Protection**: Prevents overheating
- **Timer**: Schedule-based control

#### Usage Example

```javascript
var floorHeating = bus.device('1.30');

// Read status from channel 1
bus.send('1.30', 0x1C5E, { channel: 1 });

// Set channel 2 to 23°C in normal mode
floorHeating.send(0x1C5C, {
  channel: 2,
  work: { type: 0, status: true },
  temperature: {
    type: 0,           // Celsius
    normal: 23,
    day: 24,
    night: 20,
    away: 18
  },
  mode: 0,             // Normal mode
  valve: true,
  watering: { time: 0 }
}, function(err) {
  console.log('Floor heating configured');
});

// Monitor temperature updates
bus.on(0x1C5F, function(command) {
  var data = command.data;
  console.log('Channel', data.channel);
  console.log('Current:', data.temperature.current, '°C');
  console.log('Setpoint:', data.temperature.normal, '°C');
  console.log('Valve:', data.valve ? 'Open' : 'Closed');
});
```

---

### Air Conditioning Controllers

Central AC and VRF system control.

#### Common Models
- **MHAC.01** - AC module (old protocol)
- **MHAC.02** - AC module (new protocol 0x193A)

#### Supported Commands
- 0x193A - Control AC Status (New Type)
- 0x193B - Response Control AC Status

#### AC Modes
- **0 - Cooling**: Air conditioning mode
- **1 - Heating**: Heat pump mode
- **2 - Fan**: Fan only (no heating/cooling)
- **3 - Auto**: Automatic mode selection
- **4 - Dry**: Dehumidification mode

#### Fan Speeds
- **0 - Auto**: Automatic fan speed
- **1 - High**: Maximum airflow
- **2 - Medium**: Moderate airflow
- **3 - Low**: Minimum airflow

#### Usage Example

```javascript
var ac = bus.device('1.25');

// Turn on AC unit 1 in cooling mode
ac.send(0x193A, {
  acno: 1,                    // AC unit number
  acstatus: true,             // Turn on
  setupmode: 0,               // Cooling
  setupspeed: 0,              // Auto fan
  temperature: {
    type: 0,                  // Celsius
    now: 26,                  // Current temperature
    cooling: 22,              // Cooling setpoint
    heating: 20,              // Heating setpoint
    auto: 22,                 // Auto mode setpoint
    dry: 22                   // Dry mode setpoint
  },
  modeandfan: 48,             // Combined parameter (typically 48)
  currentmode: 22,            // Active setpoint
  sweep: 0                    // Swing/sweep (0=off)
}, function(err) {
  console.log('AC configured');
});

// Monitor AC status
bus.on(0x193B, function(command) {
  var data = command.data;
  console.log('AC #' + data.acno);
  console.log('Status:', data.acstatus ? 'ON' : 'OFF');
  console.log('Mode:', ['Cool', 'Heat', 'Fan', 'Auto', 'Dry'][data.setupmode]);
  console.log('Temperature:', data.temperature.now, '°C');
  console.log('Setpoint:', data.currentmode, '°C');
});
```

---

## Panels & Interfaces

### Touch Panels (DLP)

Advanced touch screen control panels.

#### Common Models
- **DLP** series - Color touch panels (4", 5.7", 8", 10")
- **MPL** series - Monochrome button panels
- **MDB** series - Button panels with display

#### Supported Commands

**Basic Panel Control:**
- 0xE3D8-0xE3DB - Panel Control/Status

**Brightness & Lock:**
- 0xE010-0xE013 - Brightness and auto-lock

**Advanced Configuration:**
- 0xE0E0-0xE0E3 - Advanced settings (receiver, dimming, timing)
- 0xE12C-0xE12F - Button page configuration
- 0xE138-0xE13B - Eco mode settings
- 0xE14E-0xE14F - Button color customization

#### Panel Features
- **Pages**: Multiple screens for different control zones
- **Customization**: Button colors, labels, layouts
- **Eco Mode**: Automatic backlight dimming and standby
- **Proximity Sensor**: Wake panel on approach
- **Status Lights**: RGB feedback LEDs
- **Auto-Lock**: Security timeout

#### Configuration Example

```javascript
var panel = bus.device('1.12');

// Set panel brightness
panel.send(0xE012, {
  backlight: 80,        // 80% backlight
  statusLights: 50,     // 50% status LEDs
  autoLock: 30          // Lock after 30 seconds
});

// Configure eco mode
panel.send(0xE13A, {
  ecoDelaySec: 30,                      // Enter eco after 30s
  standbyBacklight: 10,                 // 10% in standby
  returnStandbyPage: 1,                 // Return to home page
  returnStandbyPageDelay: 60,           // After 60s
  clickSound: 1,                        // Enable click sound
  triggerButtonWhenLcdWakeUp: 1,        // Don't trigger on wake
  standbyStatusLights: 30,              // 30% LEDs in standby
  proximitySensorEnable: 1,             // Enable proximity sensor
  proximitySensorSensitivity: 50        // 50% sensitivity
});

// Customize button color
panel.send(0xE14E, {
  button: 1,
  color: {
    on: [0, 255, 0],    // Green when on
    off: [100, 100, 100] // Grey when off
  }
});

// Configure button pages
panel.send(0xE12E, {
  buttonpage1: 1,       // Page layout for button page 1
  buttonpage2: 2,
  buttonpage3: 3,
  buttonpage4: 4,
  acpage: 10,           // AC control page
  musicpage: 11,        // Music control page
  floorheatingpage: 12  // Floor heating page
});
```

---

### Wall Switches & Keypads

Physical button panels for scene and device control.

#### Common Models
- **MPxx** series - 2/4/6/8 button panels
- **MKxx** series - Keypads with displays

#### Features
- **Button Actions**: Single press, long press, double click
- **LED Feedback**: Status indication per button
- **Scene Activation**: Direct scene recall
- **Channel Control**: Single channel dimming

#### Button Programming

Buttons typically send scene control commands (0x0002) or can be programmed for custom functions through logic modules.

```javascript
// Listen for button press (scene activation)
bus.on(0x0002, function(command) {
  if (command.sender.toString() === '1.8') {  // Wall switch at 1.8
    console.log('Button pressed - Area:', command.data.area, 'Scene:', command.data.scene);
    
    // Perform custom action
    if (command.data.scene === 1) {
      // "All On" button pressed
      bus.send('1.4', 0x0031, { channel: 1, level: 100, time: 0 });
    }
  }
});
```

---

## Integration Devices

### IP Gateway

Bridge between Ethernet/Wi-Fi and HDL SmartBus.

#### Common Models
- **MHRCU.433** - Bus coupler with RF
- **IP Module** - Ethernet gateway
- **Smart-Bus IP** - Wi-Fi gateway

#### Features
- **Protocol**: UDP broadcast or unicast
- **Port**: Default 6000
- **Addressing**: Typically 1.50 or configurable
- **Multiple Gateways**: Support multiple physical gateways

#### Gateway Configuration

```javascript
// Single gateway
var bus = new SmartBus({
  device: '1.50',
  gateway: '192.168.1.250',
  port: 6000
});

// Multiple gateways
var gateway1 = new SmartBus('hdl://1.50@192.168.1.250:6000');
var gateway2 = new SmartBus('hdl://1.51@192.168.1.251:6000');

// Broadcast mode (all gateways on same network)
var bus = new SmartBus('hdl://1.50@192.168.1.255:6000');
bus.on('listening', function() {
  bus.setBroadcast(true);
});
```

---

### Dry Contact Modules

Binary input modules for integration with third-party devices.

#### Common Models
- **MDT** series - Dry contact input modules
- **MIO** series - Input/output modules

#### Inputs
- **Detection**: Contact closure or voltage presence
- **Debouncing**: Built-in debounce filtering
- **Speed**: <10ms response time

#### Usage

Dry contacts typically appear in sensor responses (e.g., 0x1605, 0x1647) as part of multi-sensor data.

```javascript
bus.on(0x1605, function(command) {
  command.data.dryContacts.forEach(function(contact) {
    console.log('Contact', contact.number + ':', contact.status ? 'CLOSED' : 'OPEN');
    
    // Trigger action on contact closure
    if (contact.status && contact.number === 1) {
      console.log('Security alarm triggered!');
    }
  });
});
```

---

## Security Systems

Security system integration modules for alarm systems and access control.

### Security Control Modules

HDL SmartBus security modules provide integration with alarm panels and zone monitoring.

#### Common Models
- **MSP** series - Security Panel Interface
- **MSZ** series - Zone Expander Modules
- **MSKP** series - Security Keypads

#### Supported Commands
- 0x1520 - Security Zone Status
- 0x1521 - Security Arm Control
- 0x1522 - Security Arm Response
- 0x1523 - Security Zone Bypass
- 0x1524 - Security Zone Bypass Response

#### Configuration
- **Zones**: Up to 32 security zones per module
- **Partition Support**: Multi-partition systems
- **PIN Codes**: 4-6 digit codes for arming/disarming
- **Arm Modes**: Disarm, Away, Stay, Night, Vacation

#### Usage Example

```javascript
// Get security module
var security = bus.device('1.20');

// Arm system in Away mode
bus.send('1.20', 0x1521, {
  partition: 1,
  armMode: 1,     // Away
  pinCode: '1234'
});

// Listen for zone status
bus.on(0x1520, function(command) {
  var status = command.data;
  console.log('Zone', status.zoneNumber);
  console.log('Status:', status.triggered ? 'Triggered' : 'Normal');
  console.log('Bypassed:', status.bypassed);
  console.log('Tampered:', status.tampered);
  console.log('Low Battery:', status.lowBattery);
});

// Bypass zone 5
bus.send('1.20', 0x1523, {
  partition: 1,
  zoneNumber: 5,
  bypass: true,
  pinCode: '1234'
});
```

---

## Audio & Music Systems

Multi-zone audio control and music distribution systems.

### Music Matrix Systems

HDL SmartBus audio modules provide centralized control of multi-zone audio systems.

#### Common Models
- **MHRCU.433** series - Music Control Unit
- **MPWMA** series - Zone Amplifier Modules
- **MMS** series - Music Source Selectors

#### Supported Commands
- 0x0218 - Music Control
- 0x0219 - Music Control Response
- 0x021A - Read Music Status
- 0x021B - Music Status Response
- 0x021C - Music Broadcast Status

#### Configuration
- **Zones**: Up to 16 audio zones per system
- **Sources**: Multiple input sources (FM, USB, Line In, Bluetooth)
- **Control**: Volume, source selection, play/pause, track navigation
- **Audio Formats**: MP3, AAC, WMA, WAV

#### Usage Example

```javascript
// Get music controller
var music = bus.device('1.30');

// Control zone volume
bus.send('1.30', 0x0218, {
  zoneNumber: 1,
  command: 1,        // Volume control
  value: 50          // 50%
});

// Change source
bus.send('1.30', 0x0218, {
  zoneNumber: 1,
  command: 2,        // Source selection
  value: 3           // Source 3 (e.g., Bluetooth)
});

// Play/Pause control
bus.send('1.30', 0x0218, {
  zoneNumber: 1,
  command: 3,        // Playback control
  value: 1           // Play
});

// Listen for status updates
bus.on(0x021C, function(command) {
  var status = command.data;
  console.log('Zone:', status.zoneNumber);
  console.log('Volume:', status.volume);
  console.log('Source:', status.source);
  console.log('Playing:', status.playing);
  if (status.trackInfo) {
    console.log('Track:', status.trackInfo);
  }
});

// Read current status
bus.send('1.30', 0x021A, {
  zoneNumber: 1
});
```

---

## Energy Monitoring

Power and energy monitoring modules for consumption tracking.

### Energy Meter Modules

HDL SmartBus energy meters provide comprehensive power monitoring and energy tracking.

#### Common Models
- **MPEM** series - Power Energy Meter
- **MPM** series - Multi-Circuit Power Monitor
- **MPCM** series - Current Monitoring Modules

#### Supported Commands
- 0x1640 - Energy Meter Reading
- 0x1641 - Read Energy Meter
- 0x1642 - Reset Energy Counter
- 0x1643 - Energy Counter Reset Response

#### Measurement Capabilities
- **Power**: Real-time power consumption (Watts)
- **Energy**: Accumulated energy (kWh)
- **Voltage**: Line voltage (V)
- **Current**: Line current (A)
- **Power Factor**: Efficiency measurement
- **Multi-Channel**: Up to 12 channels per module

#### Usage Example

```javascript
// Get energy meter
var meter = bus.device('1.40');

// Request current readings
bus.send('1.40', 0x1641, {
  channel: 1
});

// Listen for meter readings
bus.on(0x1640, function(command) {
  var reading = command.data;
  console.log('Channel:', reading.channel);
  console.log('Power:', reading.power, 'W');
  console.log('Energy:', reading.energy, 'kWh');
  console.log('Voltage:', reading.voltage, 'V');
  console.log('Current:', reading.current, 'A');
  console.log('Power Factor:', reading.powerFactor);
});

// Reset energy counter
bus.send('1.40', 0x1642, {
  channel: 1,
  resetType: 1     // Reset accumulated energy
});

// Track daily consumption
var dailyEnergy = {};

bus.on(0x1640, function(command) {
  var data = command.data;
  if (!dailyEnergy[data.channel]) {
    dailyEnergy[data.channel] = data.energy;
  }
  
  var consumption = data.energy - dailyEnergy[data.channel];
  console.log('Channel', data.channel, 'daily consumption:', consumption, 'kWh');
});

// Reset tracking at midnight
setInterval(function() {
  var now = new Date();
  if (now.getHours() === 0 && now.getMinutes() === 0) {
    dailyEnergy = {};
  }
}, 60000);
```

---

## Device Detection

### Automatic Device Discovery

Devices broadcast their presence and status automatically on the bus.

```javascript
var discoveredDevices = {};

bus.on('command', function(command) {
  var address = command.sender.toString();
  
  if (!discoveredDevices[address]) {
    discoveredDevices[address] = {
      address: address,
      subnet: command.sender.subnet,
      id: command.sender.id,
      type: command.sender.type,
      firstSeen: new Date(),
      commands: []
    };
    
    console.log('New device discovered:', address, 'Type:', command.sender.type);
  }
  
  // Track command types from this device
  if (discoveredDevices[address].commands.indexOf(command.code) === -1) {
    discoveredDevices[address].commands.push(command.code);
  }
});

// List all discovered devices after 30 seconds
setTimeout(function() {
  console.log('=== Discovered Devices ===');
  for (var addr in discoveredDevices) {
    var device = discoveredDevices[addr];
    console.log(addr, '- Type:', device.type, '- Commands:', device.commands.length);
  }
}, 30000);
```

---

### Query Device Information

Request device capabilities and configuration.

```javascript
// Query area information (shows device type and channel configuration)
bus.send('1.4', 0x0004, function(err) {
  // Response will be received via 0x0005 event
});

bus.on(0x0005, function(command) {
  if (command.sender.toString() === '1.4') {
    console.log('Device:', command.sender.toString());
    console.log('Type:', command.data.device.type);
    console.log('Total Areas:', command.data.areas);
    console.log('Channels:', command.data.channels.length);
  }
});
```

---

## Device Impersonation (sendAs)

This fork includes a special `sendAs` function that allows sending commands as any device address, useful for:

- **Status Updates**: Impersonate device to send status when device doesn't broadcast
- **Integration**: Act as virtual device for third-party integration
- **Testing**: Simulate device responses

### Usage

```javascript
// Send command AS device 1.10 TO device 1.4
bus.sendAs('1.10', '1.4', 0x0032, {
  success: true,
  channel: 1,
  level: 75,
  time: 0
}, function(err) {
  console.log('Sent status update impersonating 1.10');
});

// Use case: Dali module doesn't send status
// Impersonate the Dali module to broadcast status
bus.on(0x0031, function(command) {
  if (command.target.toString() === '1.25') {  // Dali at 1.25
    // Mirror the command back as status response
    bus.sendAs('1.25', command.sender, 0x0032, {
      success: true,
      channel: command.data.channel,
      level: command.data.level,
      time: 0
    });
  }
});
```

---

## Device Best Practices

### 1. Address Planning

- **Subnet Organization**: Group devices by floor or functional area
- **ID Assignment**: Sequential numbering within subnet
- **Documentation**: Maintain address map

### 2. Device Monitoring

```javascript
// Track device health
var deviceHealth = {};

bus.on('command', function(command) {
  var addr = command.sender.toString();
  deviceHealth[addr] = {
    lastSeen: new Date(),
    messageCount: (deviceHealth[addr]?.messageCount || 0) + 1
  };
});

// Check for offline devices
setInterval(function() {
  var now = Date.now();
  for (var addr in deviceHealth) {
    var lastSeen = deviceHealth[addr].lastSeen.getTime();
    if (now - lastSeen > 300000) {  // 5 minutes
      console.warn('Device', addr, 'may be offline');
    }
  }
}, 60000);
```

### 3. Error Handling

```javascript
// Always handle errors in callbacks
bus.send('1.4', 0x0031, { channel: 1, level: 100, time: 0 }, function(err) {
  if (err) {
    console.error('Command failed:', err.message);
    // Retry logic here
    return;
  }
  console.log('Command sent successfully');
});

// Handle socket errors
bus.on('error', function(err) {
  console.error('Bus error:', err);
});
```

### 4. Graceful Shutdown

```javascript
// Close bus connection cleanly
process.on('SIGINT', function() {
  console.log('Shutting down...');
  bus.close(function() {
    console.log('HDL Bus closed');
    process.exit(0);
  });
});
```

---

## Device Compatibility

### Tested Devices

This library has been tested with:

- **MRDA series** - 4/6/8/12 channel dimmers ✓
- **MRU series** - Universal relay modules ✓
- **MS08** - 8-in-1 multi-sensors ✓
- **MFH06** - 6-channel floor heating module ✓
- **DLP panels** - Touch screen panels ✓
- **MPL panels** - Button panels with LED ✓
- **Logic modules** - MHRCU series ✓

### Compatibility Notes

1. **Firmware Versions**: Newer firmware may support additional commands
2. **Regional Variants**: Some models have regional-specific features
3. **Custom Programming**: Logic modules may have custom command implementations
4. **Third-Party**: Some third-party HDL-compatible devices may have variations

---

## Troubleshooting

### Device Not Responding

1. **Check Address**: Verify device address is correct
2. **Network**: Ensure gateway is on same network
3. **Bus Voltage**: Check bus voltage (12V DC nominal)
4. **Wiring**: Verify A/B polarity is correct

### Incorrect Status

1. **Broadcast Mode**: Enable broadcast to receive all messages
2. **Filtering**: Check gateway isn't filtering certain addresses
3. **Timing**: Allow time for device response

### Command Not Working

1. **Device Support**: Verify device supports that command code
2. **Data Format**: Check data object structure matches spec
3. **Permissions**: Some commands require special authorization

---

## Further Reading

- [Commands Reference](COMMANDS.md) - Complete command documentation
- [README.md](../README.md) - Library usage and API
- [HDL Website](http://hdlautomation.com) - Official device catalog
- [Home Assistant Integration](https://www.home-assistant.io/integrations/hdl/) - HA integration examples

---

*Last Updated: January 2026*
