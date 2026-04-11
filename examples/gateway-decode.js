/**
 * Example: Connect to an HDL SmartBus gateway and decode incoming messages.
 *
 * Copy .env.example to .env and fill in your values before running.
 *
 * Usage:
 *   node examples/gateway-decode.js
 */

'use strict';

require('dotenv').config();

var SmartBus = require('../index');

var DEVICE  = process.env.HDL_DEVICE  || '1.50';
var GATEWAY = process.env.HDL_GATEWAY;
var PORT    = parseInt(process.env.HDL_PORT, 10) || 6000;

if (!GATEWAY) {
  console.error('Error: HDL_GATEWAY is not set. Copy .env.example to .env and fill in your gateway IP.');
  process.exit(1);
}

// Connect to the gateway
var bus = new SmartBus({
  device: DEVICE,
  gateway: GATEWAY,
  port: PORT
});

// --- Connection events ---

bus.on('listening', function () {
  console.log('Listening for HDL SmartBus messages...');
});

bus.on('error', function (err) {
  console.error('Bus error:', err.message);
});

bus.on('close', function () {
  console.log('Bus connection closed.');
});

// --- Decode ALL commands on the bus ---

bus.on('command', function (command) {
  console.log('--- Command received ---');
  console.log('  Code  :', '0x' + command.code.toString(16).toUpperCase().padStart(4, '0'));
  console.log('  From  :', command.sender.subnet + '.' + command.sender.id);
  console.log('  To    :', command.target.subnet + '.' + command.target.id);

  if (Buffer.isBuffer(command.data)) {
    // Raw buffer – no built-in parser for this command code
    console.log('  Data  : (raw)', command.data.toString('hex'));
  } else {
    // Structured object decoded by the library
    console.log('  Data  :', JSON.stringify(command.data, null, 4));
  }
});

// --- Listen for broadcast messages only ---

bus.on('broadcast', function (command) {
  console.log('[broadcast] code=0x' + command.code.toString(16).toUpperCase().padStart(4, '0'),
    'from=' + command.sender.subnet + '.' + command.sender.id);
});

// --- Decode a specific command code (e.g. 0x0032 = single-channel control) ---

bus.on(0x0032, function (command) {
  console.log('[0x0032] Channel control from', command.sender.subnet + '.' + command.sender.id);
  console.log('  channel:', command.data.channel, '| level:', command.data.level);
});

// --- Listen for commands from a specific device ---

var sensor = bus.device('1.20');

sensor.on(0x1647, function (data, target) {
  console.log('[sensor 1.20] motion/sensor event 0x1647');
  console.log('  data  :', JSON.stringify(data));
  console.log('  target:', target.subnet + '.' + target.id);
});

// --- Graceful shutdown on Ctrl+C ---

process.on('SIGINT', function () {
  console.log('\nShutting down...');
  bus.close();
  process.exit(0);
});
