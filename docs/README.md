# HDL SmartBus Documentation

Complete documentation for the HDL SmartBus Node.js library.

## Quick Start

- **[Installation & Usage](../README.md)** - Get started with the library
- **[Commands Reference](COMMANDS.md)** - All HDL protocol commands (73+ commands)
- **[Devices Reference](DEVICES.md)** - HDL device types and capabilities

---

## Documentation Structure

### [Commands Reference](COMMANDS.md)
Complete reference for all 73+ implemented HDL SmartBus protocol commands, organized by category:

- **Scene Control** - Activate and manage scenes
- **Channel Control** - Dimmer and relay control
- **Logic Control** - Automation and timers
- **Sensors** - Motion, temperature, multi-sensors
- **Climate Control** - Floor heating and AC
- **Panel Control** - Touch panel configuration
- **And more...**

Each command includes:
- Request/response data structures
- JavaScript usage examples
- Parameter descriptions
- Device compatibility notes

### [Devices Reference](DEVICES.md)
Comprehensive guide to HDL SmartBus device types:

- **Lighting Control** - Dimmers, relays, switches
- **Climate Control** - Floor heating, AC controllers
- **Sensors** - Motion, temperature, multi-sensors
- **Panels** - Touch panels, keypads
- **Integration** - Gateways, dry contacts

Each device category includes:
- Common model numbers
- Supported commands
- Configuration examples
- Best practices

---

## Quick Reference

### Basic Usage

```javascript
var SmartBus = require('smart-bus');

// Initialize connection
var bus = new SmartBus('hdl://1.50@192.168.1.250:6000');

// Send command
bus.send('1.4', 0x0031, { channel: 1, level: 100, time: 0 });

// Receive command
bus.on(0x0032, function(command) {
  console.log('Channel response:', command.data);
});
```

### Most Common Commands

| Command | Description | Usage |
|---------|-------------|-------|
| 0x0031 | Single Channel Control | `{ channel: 1, level: 100, time: 0 }` |
| 0x0002 | Scene Control | `{ area: 1, scene: 5 }` |
| 0xE01C | Universal Switch | `{ switch: 1, status: true }` |
| 0xE3E0 | Curtain Control | `{ curtain: 1, status: 1 }` (1=Open, 2=Close) |
| 0xF116 | Logic Control | `{ block: 1, status: true }` |
| 0x1C5C | Floor Heating | `{ channel: 1, work: {...}, temperature: {...} }` |
| 0x1521 | Security Arm | `{ partition: 1, armMode: 1, pinCode: '1234' }` |
| 0x0218 | Music Control | `{ zoneNumber: 1, command: 1, value: 50 }` |
| 0x1641 | Energy Meter | `{ channel: 1 }` (read power consumption) |

See [Commands Reference](COMMANDS.md) for complete command list with 80+ commands across 19 categories.

---

## Common Scenarios

### 1. Control a Dimmer

```javascript
var dimmer = bus.device('1.4');
var lights = dimmer.channel(1);

// Set brightness to 75% over 3 seconds
lights.control(75, { time: 3 }, function(err) {
  if (err) return console.error(err);
  console.log('Lights dimmed');
});

// Listen for status updates
lights.on('status', function() {
  console.log('Current level:', lights.level);
});
```

See: [Lighting Control](DEVICES.md#lighting-control) | [Channel Commands](COMMANDS.md#channel-control-43)

---

### 2. Activate a Scene

```javascript
// Activate scene 3 in area 1
bus.send('1.10', 0x0002, { area: 1, scene: 3 }, function(err) {
  if (err) return console.error(err);
  console.log('Scene activated');
});

// Listen for scene activations
bus.on(0x0002, function(command) {
  console.log('Scene', command.data.scene, 'activated in area', command.data.area);
});
```

See: [Scene Control](COMMANDS.md#scene-control-41)

---

### 3. Monitor Sensors

```javascript
var sensor = bus.device('1.20');

// Listen for sensor broadcasts
sensor.on(0x1605, function(data) {
  console.log('Temperature:', data.temperature, '°C');
  console.log('Humidity:', data.humidity, '%');
  console.log('Brightness:', data.brightness, 'lux');
  console.log('Motion:', data.movement ? 'Detected' : 'None');
});
```

See: [Sensors](DEVICES.md#sensors) | [Sensor Commands](COMMANDS.md#sensors-12)

---

### 4. Control Floor Heating

```javascript
var heating = bus.device('1.30');

// Set temperature to 23°C
heating.send(0x1C5C, {
  channel: 1,
  work: { type: 0, status: true },
  temperature: {
    type: 0,      // Celsius
    normal: 23,
    day: 24,
    night: 20,
    away: 18
  },
  mode: 0,
  valve: true,
  watering: { time: 0 }
});

// Monitor temperature
bus.on(0x1C5F, function(command) {
  console.log('Current:', command.data.temperature.current, '°C');
  console.log('Setpoint:', command.data.temperature.normal, '°C');
});
```

See: [Floor Heating](DEVICES.md#floor-heating-controllers) | [Floor Heating Commands](COMMANDS.md#floor-heating-11)

---

### 5. Configure Touch Panel

```javascript
var panel = bus.device('1.12');

// Set brightness and enable eco mode
panel.send(0xE012, {
  backlight: 80,
  statusLights: 50,
  autoLock: 30
});

panel.send(0xE13A, {
  ecoDelaySec: 30,
  standbyBacklight: 10,
  proximitySensorEnable: 1,
  proximitySensorSensitivity: 50
});

// Customize button color
panel.send(0xE14E, {
  button: 1,
  color: {
    on: [0, 255, 0],    // Green
    off: [255, 0, 0]    // Red
  }
});
```

See: [Touch Panels](DEVICES.md#touch-panels-dlp) | [Panel Commands](COMMANDS.md#undocumented-panel-features-991)

---

### 5. Security System Control

```javascript
var security = bus.device('1.20');

// Arm system in Away mode
bus.send('1.20', 0x1521, {
  partition: 1,
  armMode: 1,         // 0=Disarm, 1=Away, 2=Stay, 3=Night
  pinCode: '1234'
});

// Monitor zone status
bus.on(0x1520, function(command) {
  var zone = command.data;
  console.log('Zone', zone.zoneNumber);
  console.log('Triggered:', zone.triggered);
  console.log('Bypassed:', zone.bypassed);
  if (zone.lowBattery) console.warn('Low battery!');
});

// Bypass a zone
bus.send('1.20', 0x1523, {
  partition: 1,
  zoneNumber: 5,
  bypass: true,
  pinCode: '1234'
});
```

See: [Security Systems](DEVICES.md#security-systems) | [Security Commands](COMMANDS.md#security-system-14)

---

### 6. Multi-Zone Audio Control

```javascript
var music = bus.device('1.30');

// Control zone 1 volume
bus.send('1.30', 0x0218, {
  zoneNumber: 1,
  command: 1,         // Volume control
  value: 50           // 50%
});

// Change to Bluetooth source
bus.send('1.30', 0x0218, {
  zoneNumber: 1,
  command: 2,         // Source selection
  value: 3            // Source 3
});

// Play/Pause
bus.send('1.30', 0x0218, {
  zoneNumber: 1,
  command: 3,         // Playback control
  value: 1            // Play (0=Stop, 1=Play, 2=Pause)
});

// Monitor status
bus.on(0x021C, function(command) {
  var status = command.data;
  console.log('Zone', status.zoneNumber);
  console.log('Volume:', status.volume);
  console.log('Source:', status.source);
  console.log('Playing:', status.playing);
  if (status.trackInfo) {
    console.log('Now Playing:', status.trackInfo);
  }
});
```

See: [Audio Systems](DEVICES.md#audio--music-systems) | [Music Commands](COMMANDS.md#audiomusic-control-15)

---

### 7. Energy Monitoring

```javascript
var meter = bus.device('1.40');

// Read current power consumption
bus.send('1.40', 0x1641, { channel: 1 });

// Process meter readings
bus.on(0x1640, function(command) {
  var reading = command.data;
  console.log('Power:', reading.power, 'W');
  console.log('Energy:', reading.energy, 'kWh');
  console.log('Voltage:', reading.voltage, 'V');
  console.log('Current:', reading.current, 'A');
  console.log('Power Factor:', reading.powerFactor);
});

// Track daily consumption
var dailyStart = {};

bus.on(0x1640, function(command) {
  var ch = command.data.channel;
  if (!dailyStart[ch]) dailyStart[ch] = command.data.energy;
  
  var consumed = command.data.energy - dailyStart[ch];
  console.log('Channel', ch, 'consumed:', consumed.toFixed(2), 'kWh today');
});

// Reset energy counter at midnight
bus.send('1.40', 0x1642, {
  channel: 1,
  resetType: 1
});
```

See: [Energy Monitoring](DEVICES.md#energy-monitoring) | [Energy Commands](COMMANDS.md#energy-monitoring-19)

---

### 8. Environmental Monitoring

```javascript
var sensor = bus.device('1.22');

// Enhanced environmental sensor
bus.on(0x1646, function(command) {
  var data = command.data;
  
  console.log('=== Air Quality ===');
  console.log('CO2:', data.co2, 'ppm');
  console.log('PM2.5:', data.pm25, 'μg/m³');
  console.log('VOC:', data.voc, 'ppb');
  console.log('Formaldehyde:', data.ch2o, 'mg/m³');
  
  // Air quality alerts
  if (data.co2 > 1000) console.warn('Ventilation needed!');
  if (data.pm25 > 50) console.warn('High particulate matter!');
});

// UV monitoring
bus.on(0x1636, function(command) {
  var uvIndex = command.data.uvIntensity;
  var level = uvIndex < 3 ? 'Low' : uvIndex < 6 ? 'Moderate' : 
              uvIndex < 8 ? 'High' : 'Very High';
  console.log('UV Index:', uvIndex, '(' + level + ')');
});
```

See: [Multi-Sensors](DEVICES.md#multi-sensors-all-in-one) | [Sensor Commands](COMMANDS.md#sensors-12)

---

## Advanced Topics

### Multiple Gateways

```javascript
// Option 1: Separate instances
var gateway1 = new SmartBus('hdl://1.50@192.168.1.250:6000');
var gateway2 = new SmartBus('hdl://1.51@192.168.1.251:6000');

// Option 2: Broadcast mode (all gateways on same network)
var bus = new SmartBus('hdl://1.50@192.168.1.255:6000');
bus.on('listening', function() {
  bus.setBroadcast(true);
});
```

### Device Impersonation (sendAs)

```javascript
// Send command AS device 1.10 TO device 1.4
bus.sendAs('1.10', '1.4', 0x0032, {
  success: true,
  channel: 1,
  level: 75,
  time: 0
});
```

See: [Device Impersonation](DEVICES.md#device-impersonation-sendas)

### Device Discovery

```javascript
var devices = {};

bus.on('command', function(command) {
  var addr = command.sender.toString();
  
  if (!devices[addr]) {
    devices[addr] = {
      address: addr,
      type: command.sender.type,
      firstSeen: new Date()
    };
    console.log('Discovered:', addr, 'Type:', command.sender.type);
  }
});
```

See: [Device Detection](DEVICES.md#device-detection)

---

## Protocol Information

### Addressing

- **Format**: `subnet.id` (e.g., `1.50`)
- **Subnet Range**: 1-254
- **ID Range**: 1-254
- **Broadcast**: `255.255` (0xFF.0xFF)

### Communication

- **Physical Layer**: RS-485 bus
- **Protocol**: HDL SmartBus (Buspro)
- **Voltage**: 12V DC bus power
- **Network**: UDP over Ethernet via gateway
- **Port**: 6000 (default)

### Message Structure

```
[Header][Constant][Length][Sender][Type][Code][Target][Data][CRC]
```

- **Header**: Gateway address (16 bytes)
- **Constant**: Fixed bytes (16 bytes)
- **Length**: Message length
- **Sender**: Source device address (subnet.id)
- **Type**: Device type code (16-bit)
- **Code**: Command operation code (16-bit)
- **Target**: Destination address (subnet.id)
- **Data**: Command-specific payload
- **CRC**: CRC16-XMODEM checksum

---

## Known Issues & Fixes

### HDL Documentation Errors

The following errors in the official HDL documentation have been corrected:

1. **Floor Heating (0x1C5F/0x1C5D)**
   - **Error**: Missing `temperature.current` field at buffer[9]
   - **Fix**: Added current temperature field, corrected all subsequent offsets
   - **Verification**: Home Assistant community testing

2. **Floor Heating Response (0x1C5D)**
   - **Error**: Documented as truncated response
   - **Fix**: Response is identical to 0x1C5F (full structure)

3. **Sensor Commands (0x1605)**
   - **Error**: Various buffer structure inconsistencies
   - **Fix**: Corrected encoding/decoding, added humidity field

See: [Commands Reference - Known Issues](COMMANDS.md#contributing)

---

## Testing

The library includes comprehensive test coverage:

```bash
npm test
```

- **181 passing tests** covering all implemented commands
- Test fixtures for each command encode/decode
- Validated against real HDL devices

---

## Contributing

Contributions welcome! Areas of interest:

1. **Implement missing commands** (sections 14-21 in spec)
2. **Add device type detection** logic
3. **Improve error handling**
4. **Add more usage examples**
5. **Document additional undocumented commands**

See: [GitHub Repository](https://github.com/mihaiburada/smart-bus)

---

## Resources

### Official Documentation
- [HDL Automation Website](http://hdlautomation.com)
- [Product Catalog](http://hdlautomation.com/products.html)
- Operation Code of HDL Buspro v1.111.pdf

### Community
- [Home Assistant HDL Integration](https://www.home-assistant.io/integrations/hdl/)
- [GitHub Issues](https://github.com/mihaiburada/smart-bus/issues)

### Related Projects
- [caligo-mentis/smart-bus](https://github.com/caligo-mentis/smart-bus) - Original implementation
- [mrgadget/smart-bus](https://github.com/mrgadget/smart-bus) - Fork with sendAs
- [Linax2015/smart-bus](https://github.com/Linax2015/smart-bus) - Floor heating fixes

---

## License

MIT License - See [LICENSE.md](../LICENSE.md)

---

## Changelog

See [CHANGELOG.md](../CHANGELOG.md) for version history and changes.

---

*Documentation generated: January 2026*
