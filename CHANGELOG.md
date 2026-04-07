## master

  * Merged improvements from Linax2015 fork (PR#3):
    - Fixed floor heating module MFH06 response commands (0x1C5F, 0x1C5D)
      * Added missing `current` temperature field
      * Corrected buffer structure and field offsets
    - Added panel control commands:
      * Panel brightness read (0xE010, 0xE011)
      * Panel other control (0xE0E0-0xE0E3)
      * Panel buttons page control (0xE12C-0xE12F)
      * Panel eco mode (0xE138-0xE13B)
    - Fixed response parsing for panel commands (0xE013, 0xE14F)
  
  * Integrated features from Homey HDL implementation:
    - Enhanced sensor support (0x1646):
      * Added extended environmental parameters: humidity, soundLevel, co2, alcoholLevel
      * Added air quality monitoring: pm25, ch2o, voc
      * Added weather station data: atmosphericPressure, windSpeed, rainfall
      * Added UV intensity monitoring
      * Conditional field parsing based on buffer length
    - UV sensor broadcast command (0x1636)
    - Security system commands (0x1520-0x1524):
      * Zone status monitoring with trigger/bypass/tamper/battery states
      * Arm/disarm control with PIN code support (Away, Stay, Night, Vacation modes)
      * Zone bypass functionality
    - Audio/Music control commands (0x0218-0x021C):
      * Multi-zone audio control (volume, source selection, playback)
      * Music status reading and broadcasting
      * Track information with string encoding/decoding
    - Energy monitoring commands (0x1640-0x1643):
      * Comprehensive power metering (power, energy, voltage, current, power factor)
      * Energy counter reset functionality
    - Panel page navigation commands (0xE003-0xE006):
      * Read current panel page
      * Navigate to specific pages by type and number
  
  * Documentation improvements:
    - Created comprehensive COMMANDS.md with 80+ commands across 19 categories
    - Created detailed DEVICES.md with device types, usage patterns, and examples
    - Added Security Systems, Audio Systems, and Energy Monitoring sections
    - Enhanced Multi-Sensors documentation with all extended environmental parameters
    - Added practical examples for all new command categories
  
  * Allow to reuse same UDP address
  * Socket events on `Bus` instance
  * Enable UDP broadcast
  * Add address getter to `Device` instance

## 0.5.0

  * Add Logic Control and Date Time commands

## 0.4.0

  * Add commands for Sequence, Scene, Area, Curtain Switch, Floor Heating,
    Panel Control, Sensors and Read Temperature sections of
    system specification
  * Add missing Channels and Universal Switch commands

## 0.3.0

  * URL syntax for configuration
  * Send commands without additional data
  * Outgoing commands logging

## 0.2.0

  * Universal Switch Control command
  * Fix `Bus` object address initialization
  * Reimplement `Channel` class as `EventEmitter`

**BREAKING:** `channel.level` is a simple property now,
use `channel.control` function instead.

## 0.1.1

  * Support old versions of nodejs (>=0.12)

## 0.1.0

  Base features:

  * Receive and send SmartBus commands
  * Simple DSL for "Single Channel Control" command
