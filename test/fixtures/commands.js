module.exports = {
  /* 4.1 Scene */

  // 4.1.1 Scene Control
  '0x0002': {
    data: new Buffer('0403', 'hex'),
    object: { area: 4, scene: 3 }
  },

  // 4.1.2 Scene Control Response
  '0x0003': [
    {
      data: new Buffer('0201060A', 'hex'),
      object: { area: 2, scene: 1, channels: [
        { number: 1, status: false },
        { number: 2, status: true },
        { number: 3, status: false },
        { number: 4, status: true },
        { number: 5, status: false },
        { number: 6, status: false }
      ] }
    },
    {
      data: new Buffer('02010608', 'hex'),
      object: { area: 2, scene: 1, channels: [
        { number: 1, status: false },
        { number: 2, status: false },
        { number: 3, status: false },
        { number: 4, status: true },
        { number: 5, status: false },
        { number: 6, status: false }
      ] }
    }
  ],

  // 4.1.3 Read Status of Scene
  '0x000C': {
    data: new Buffer('06', 'hex'),
    object: { area: 6 }
  },

  // 4.1.4 Response Read Status of Scene
  '0x000D': {
    data: new Buffer('06FE', 'hex'),
    object: { area: 6, scene: 254 }
  },

  // 4.1.5 Broadcast Status of Scene
  '0xEFFF': {
    data: new Buffer('04FEFEFEFE060B', 'hex'),
    object: {
      areas: [
        { number: 1, scene: 254 },
        { number: 2, scene: 254 },
        { number: 3, scene: 254 },
        { number: 4, scene: 254 }
      ],
      channels: [
        { number: 1, status: true },
        { number: 2, status: true },
        { number: 3, status: false },
        { number: 4, status: true },
        { number: 5, status: false },
        { number: 6, status: false },
      ]
    }
  },

  // 4.1.6 Read Area Information

  // 4.1.7 Response Read Area Information
  '0x0005': {
    data: new Buffer('0269010404010200040003', 'hex'),
    object: {
      device: { type: 617, subnet: 1, id: 4 },
      areas: 4,
      channels: [
        { number: 1, area: 1 },
        { number: 2, area: 2 },
        { number: 3, area: 0 },
        { number: 4, area: 4 },
        { number: 5, area: 0 },
        { number: 6, area: 3 }
      ]
    }
  },

  // 4.1.8 Read Scene Information
  '0x0000': {
    data: new Buffer('0102', 'hex'),
    object: { area: 1, scene: 2 }
  },

  // 4.1.9 Read Scene Information Response
  '0x0001': [
    {
      data: new Buffer('010205AD326464323232', 'hex'),
      object: { area: 1, scene: 2, time: 1453, channels: [
        { number: 1, level: 50 },
        { number: 2, level: 100 },
        { number: 3, level: 100 },
        { number: 4, level: 50 },
        { number: 5, level: 50 },
        { number: 6, level: 50 },
      ] }
    },
    {
      data: new Buffer('010305A032646432', 'hex'),
      object: { area: 1, scene: 3, time: 1440, channels: [
        { number: 1, level: 50 },
        { number: 2, level: 100 },
        { number: 3, level: 100 },
        { number: 4, level: 50 }
      ] }
    }
  ],

  // 4.1.10 Modify Scene Information

  // 4.1.11 Response Modify Scene Information
  // TODO: add test

  /* 4.2 Sequence */

  // 4.2.1 Sequence Control
  '0x001A': {
    data: new Buffer('0102', 'hex'),
    object: { area: 1, sequence: 2 }
  },

  // 4.2.2 Response Sequence Control
  '0x001B': {
    data: new Buffer('020A', 'hex'),
    object: { area: 2, sequence: 10 }
  },

  // 4.2.3 Read Status of Sequence
  '0xE014': {
    data: new Buffer('08', 'hex'),
    object: { area: 8 }
  },

  // 4.2.4 Response Read Status of Sequence
  '0xE015': {
    data: new Buffer('08A0', 'hex'),
    object: { area: 8, sequence: 160 }
  },

  // 4.2.5 Broadcast Status of Sequence
  '0xF036': {
    data: new Buffer('0A050B370163', 'hex'),
    object: { areas: [
      { number: 1, sequence: 10 },
      { number: 2, sequence: 5 },
      { number: 3, sequence: 11 },
      { number: 4, sequence: 55 },
      { number: 5, sequence: 1 },
      { number: 6, sequence: 99 }
    ] }
  },

  /* 4.3 Channels */

  // 4.3.1 Single Channel Control
  '0x0031': {
    data: new Buffer('04640190', 'hex'),
    object: { channel: 4, level: 100, time: 400 }
  },

  // 4.3.2 Response Single Channel Control
  '0x0032': [
    {
      data: new Buffer('0AF864', 'hex'),
      object: { channel: 10, level: 100, success: true }
    },
    {
      data: new Buffer('06F532', 'hex'),
      object: { channel: 6, level: 50, success: false }
    }
  ],

  // 4.3.3 Read Status of Channels
  // '0x0033'

  // 4.3.4 Response Read Status of Channels
  '0x0034': {
    data: new Buffer('06643250006428', 'hex'),
    object: { channels: [
      { number: 1, level: 100 },
      { number: 2, level: 50 },
      { number: 3, level: 80 },
      { number: 4, level: 0 },
      { number: 5, level: 100 },
      { number: 6, level: 40 }
    ] }
  },

  // 4.3.5 Read Current Level of Channels
  // '0x0038'

  // 4.3.6 Response Read Current Level of Channels
  '0x0039': {
    data: new Buffer('06643250006428', 'hex'),
    object: { channels: [
      { number: 1, level: 100 },
      { number: 2, level: 50 },
      { number: 3, level: 80 },
      { number: 4, level: 0 },
      { number: 5, level: 100 },
      { number: 6, level: 40 }
    ] }
  },

  /* 5. Logic */

  // 5.1.1 Logic Control
  '0xF116': [
    { data: new Buffer('0100', 'hex'), object: { block: 1, status: false } },
    { data: new Buffer('FA01', 'hex'), object: { block: 250, status: true } },
  ],

  // 5.1.2 Response Logic Control
  '0xF117': [
    { data: new Buffer('0201', 'hex'), object: { block: 2, status: true } },
    { data: new Buffer('FB00', 'hex'), object: { block: 251, status: false } },
  ],

  // 5.1.3 Read Status of Logic Control
  '0xF112': [
    { data: new Buffer('05', 'hex'), object: { block: 5 } },
    { data: new Buffer('FF', 'hex'), object: { block: 255 } }
  ],

  // 5.1.4 Response Read Status of Logic Control
  '0xF113': [
    { data: new Buffer('0501', 'hex'), object: { block: 5, status: true } },
    { data: new Buffer('F900', 'hex'), object: { block: 249, status: false } },
  ],

  // 5.1.5 Broadcast Status of Status of Logic Control
  '0xF12F': [
    { data: new Buffer('0101', 'hex'), object: { block: 1, status: true } },
    { data: new Buffer('F501', 'hex'), object: { block: 245, status: true } },
  ],

  // 5.1.6 Read System Date and Time
  // 0xDA00

  // 5.1.7 Response Read System Date and Time
  '0xDA01': {
    data: new Buffer('F812020C16020E01', 'hex'),
    object: { success: true, date: new Date(2018, 1, 12, 22, 02, 14) }
  },

  // 5.1.8 Modify Read System Date and Time
  '0xDA02': {
    data: new Buffer('12020C161B1D01', 'hex'),
    object: { date: new Date(2018, 1, 12, 22, 27, 29) }
  },

  // 5.1.9 Response Modify Read System Date and Time
  '0xDA03': [
    { data: new Buffer('F8', 'hex'), object: { success: true } },
    { data: new Buffer('F5', 'hex'), object: { success: false } },
  ],

  // 5.1.10 Broadcast System Date and Time (Every Minute)
  '0xDA44': {
    data: new Buffer('12020C162C27', 'hex'),
    object: { date: new Date(2018, 1, 12, 22, 44, 39) }
  },

  /* 6. Universal Switch */

  // 6.1.1 UV Switch Control
  '0xE01C': [
    { data: new Buffer('10FF', 'hex'), object: { switch: 16, status: true } },
    { data: new Buffer('0500', 'hex'), object: { switch: 5, status: false } }
  ],

  // 6.1.2 Response UV Switch Control
  '0xE01D': [
    { data: new Buffer('0A01', 'hex'), object: { switch: 10, status: true } },
    { data: new Buffer('0200', 'hex'), object: { switch: 2, status: false } }
  ],

  // 6.1.3 Read Status of UV Switch
  '0xE018': [
    { data: new Buffer('0A', 'hex'), object: { switch: 10 } },
    { data: new Buffer('05', 'hex'), object: { switch: 5 } }
  ],

  // 6.1.4 Response Read Status of UV Switch
  '0xE019': [
    { data: new Buffer('0A01', 'hex'), object: { switch: 10, status: true } },
    { data: new Buffer('0500', 'hex'), object: { switch: 5, status: false } },
  ],

  // 6.1.5 Broadcast Status of Status of UV Switches
  '0xE017': {
    data: new Buffer('06010001010000', 'hex'),
    object: { switches: [
      { number: 1, status: true },
      { number: 2, status: false },
      { number: 3, status: true },
      { number: 4, status: true },
      { number: 5, status: false },
      { number: 6, status: false }
    ] }
  },

  /* 7. Curtain Switch */

  // 7.1.1 Curtain Switch Control
  '0xE3E0': [
    { data: new Buffer('0102', 'hex'), object: { curtain: 1, status: 2 } },
    { data: new Buffer('115A', 'hex'), object: { curtain: 17, status: 90 } }
  ],

  // 7.1.2 Response Curtain Switch Control
  '0xE3E1': [
    { data: new Buffer('0102', 'hex'), object: { curtain: 1, status: 2 } },
    { data: new Buffer('115A', 'hex'), object: { curtain: 17, status: 90 } },
    { data: new Buffer('11EE', 'hex'), object: { curtain: 17, status: 238 } }
  ],

  // 7.1.3 Read Status of Curtain Switch
  '0xE3E2': { data: new Buffer('04', 'hex'), object: { curtain: 4 } },

  // 7.1.4 Response Read Status of Curtain Switch
  '0xE3E3': [
    { data: new Buffer('0102', 'hex'), object: { curtain: 1, status: 2 } },
    { data: new Buffer('115A', 'hex'), object: { curtain: 17, status: 90 } }
  ],

  // 7.1.5 Broadcast Status of Status of Curtain Switches
  '0xE3E4': {
    data: new Buffer('00000201', 'hex'),
    object: { curtains: [
      { number: 1, level: 0, status: 2 },
      { number: 2, level: 0, status: 1 }
    ] }
  },

  /* 9. Panel Control */

  // 9.1.1 Panel Control
  '0xE3D8': [
    { data: new Buffer('0D64', 'hex'), object: { key: 13, value: 100 } },
    { data: new Buffer('0E32', 'hex'), object: { key: 14, value: 50 } },
  ],

  // 9.1.2 Response Panel Control
  '0xE3D9': [
    { data: new Buffer('0D64', 'hex'), object: { key: 13, value: 100 } },
    { data: new Buffer('0E32', 'hex'), object: { key: 14, value: 50 } },
  ],

  // 9.1.3 Read Status of Panel Control
  '0xE3DA': [
    { data: new Buffer('0D', 'hex'), object: { key: 13 } },
    { data: new Buffer('0E', 'hex'), object: { key: 14 } }
  ],

  // 9.1.4 Response Read Status of Panel Control
  '0xE3DB': [
    { data: new Buffer('0D64', 'hex'), object: { key: 13, value: 100 } },
    { data: new Buffer('0E32', 'hex'), object: { key: 14, value: 50 } },
  ],

  /* 11.1 Floor Heating Control from DLP */

  // 11.1.1 Read Floor Heating Status
  // '0x1944'

  // 11.1.2 Response Read Floor Heating Status
  '0x1945': {
    data: new Buffer('001800011414141401', 'hex'),
    object: {
      temperature: {
        type: 0,
        current: 24,
        normal: 20,
        day: 20,
        night: 20,
        away: 20
      },
      status: false,
      mode: 1,
      timer: 1
    }
  },

  // 11.1.3 Control Floor Heating Status
  '0x1946': {
    data: new Buffer('00010116161412', 'hex'),
    object: {
      temperature: {
        type: 0,
        normal: 22,
        day: 22,
        night: 20,
        away: 18
      },
      status: true,
      mode: 1
    }
  },

  // 11.1.4 Response Control Floor Heating Status
  '0x1947': {
    data: new Buffer('F800010116161412', 'hex'),
    object: {
      success: true,
      temperature: {
        type: 0,
        normal: 22,
        day: 22,
        night: 20,
        away: 18
      },
      status: true,
      mode: 1
    }
  },

  /* 11.2 Floor Heating Control from Floor Heating Module */

  // 11.2.1 Read Floor Heating Status
  '0x1C5E': [
    { data: new Buffer('01', 'hex'), object: { channel: 1 } },
    { data: new Buffer('0A', 'hex'), object: { channel: 10 } },
  ],

  // 11.2.2 Response Read Floor Heating Status
  '0x1C5F': {
    data: new Buffer('01210002181816140000011E010A', 'hex'),
    object: {
      channel: 1,
      work: { type: 2, status: true },
      temperature: { type: 0, normal: 24, day: 24, night: 22, away: 20, current: 0 },
      mode: 2,
      timer: 0,
      valve: true,
      PWD: 30,
      watering: { type: 0, status: true, time: 10 }
    }
  },

  // 11.2.3 Control Floor Heating Status
  '0x1C5C': {
    data: new Buffer('0121000218181614010A', 'hex'),
    object: {
      channel: 1,
      work: { type: 2, status: true },
      temperature: { type: 0, normal: 24, day: 24, night: 22, away: 20 },
      mode: 2,
      valve: true,
      watering: { time: 10 }
    }
  },

  // 11.2.4 Response Control Floor Heating Status
  '0x1C5D': {
    data: new Buffer('01210002181816140000011E010A', 'hex'),
    object: {
      channel: 1,
      work: { type: 2, status: true },
      temperature: { type: 0, normal: 24, day: 24, night: 22, away: 20, current: 0 },
      mode: 2,
      timer: 0,
      valve: true,
      PWD: 30,
      watering: { type: 0, status: true, time: 10 }
    }
  },

  /* 12.1 Read Sensors Status (8in1 DeviceType315) */

  // 12.1.1 Read Sensors Status
  '0xDB00': [
    { data: new Buffer('01', 'hex'), object: { logic: 1 } },
    { data: new Buffer('18', 'hex'), object: { logic: 24 } },
  ],

  // 12.1.2 Response Read Sensors Status
  '0xDB01': {
    data: new Buffer('010000010000012C', 'hex'),
    object: {
      movement: true,
      delay: 300,
      dryContacts: [
        { number: 1, status: true },
        { number: 2, status: false }
      ]
    }
  },

  /* 12.2 Read Sensors Status (8in1 DeviceType314) */

  // 12.2.1 Read Sensors Status
  // 0x1645

  // 12.2.2 Response Read Sensors Status
  '0x1646': [
    {
      data: new Buffer('F82D016A000000', 'hex'),
      object: {
        success: true,
        temperature: 25,
        brightness: 362,
        movement: false,
        dryContacts: [
          { number: 1, status: false },
          { number: 2, status: false }
        ]
      }
    },
    {
      data: new Buffer('F82D016A01010000', 'hex'),
      object: {
        success: true,
        temperature: 25,
        brightness: 362,
        movement: true,
        sonic: true,
        dryContacts: [
          { number: 1, status: false },
          { number: 2, status: false }
        ]
      }
    }
  ],

  /* 12.3 Read Sensors Status (12in1) */

  // Same codes as for 12.2

  // 12.3.3 Broadcast Sensors Status Automatically
  '0x1647': {
    data: new Buffer('2D03F701000001', 'hex'),
    object: {
      temperature: 25,
      brightness: 1015,
      movement: true,
      sonic: false,
      dryContacts: [
        { number: 1, status: false },
        { number: 2, status: true }
      ]
    }
  },

  /* 12.4 Read Sensors Status (SensorsInOne) */

  // 12.4.1 Read Sensors Status
  // 0x1604

  // 12.4.2 Response Read Sensors Status
  '0x1605': {
    data: new Buffer('F82C0108000001010100', 'hex'),
    object: {
      success: true,
      temperature: 24,
      brightness: 264,
      humidity: 0,
      air: 0,
      gas: 1,
      movement: true,
      dryContacts: [
        { number: 1, status: true },
        { number: 2, status: false }
      ]
    }
  },

  // 12.4.3 Broadcast Sensors Status
  '0x1630': {
    data: new Buffer('F82C01080000010100', 'hex'),
    object: {
      success: true,
      temperature: 24,
      brightness: 264,
      air: 0,
      gas: 0,
      movement: true,
      dryContacts: [
        { number: 1, status: true },
        { number: 2, status: false }
      ]
    }
  },

  /* 13.1 Read Temperature */

  // 13.1.1 Read Temperature
  '0xE3E7': [
    { data: new Buffer('01', 'hex'), object: { channel: 1 } },
    { data: new Buffer('FF', 'hex'), object: { channel: 255 } }
  ],

  // 13.1.2 Response Read Temperature
  '0xE3E8': [
    {
      data: new Buffer('0100', 'hex'),
      object: { channel: 1, temperature: 0 }
    },
    {
      data: new Buffer('0116', 'hex'),
      object: { channel: 1, temperature: 22 }
    },
    {
      data: new Buffer('018F', 'hex'),
      object: { channel: 1, temperature: -15 }
    },
  ],

  // 13.1.3 Broadcast Temperature
  '0xE3E5': [
    {
      data: new Buffer('011B0000D841', 'hex'),
      object: { channel: 1, temperature: 27 }
    },
    {
      data: new Buffer('01190000C841', 'hex'),
      object: { channel: 1, temperature: 25 }
    }
  ],

  /* 13.2 Read Temperature New */

  // 13.2.1 Read Temperature New
  '0x1948': {
    data: new Buffer('01', 'hex'),
    object: { channel: 1 }
  },

  // 13.2.2 Response Temperature
  '0x1949': [
    {
      data: new Buffer('019A99C141', 'hex'),
      object: { channel: 1, temperature: 24.200000762939453 }
    },
    {
      data: new Buffer('010000B441', 'hex'),
      object: { channel: 1, temperature: 22.5 }
    }
  ],

  /* 14. Security System */

  // 14.1.1 Security Zone Status
  '0x1520': {
    data: new Buffer('010305', 'hex'),
    object: {
      zone: 1,
      status: 3,
      armingStatus: 5
    }
  },

  // 14.1.3 Security Arm Control
  '0x1521': {
    data: new Buffer('010131323334', 'hex'),
    object: {
      area: 1,
      mode: 1,
      code: '1234'
    }
  },

  // 14.1.4 Security Arm Response
  '0x1522': {
    data: new Buffer('F80101', 'hex'),
    object: {
      success: true,
      area: 1,
      mode: 1
    }
  },

  // 14.1.5 Security Zone Bypass
  '0x1523': {
    data: new Buffer('0501', 'hex'),
    object: {
      zone: 5,
      bypass: true
    }
  },

  // 14.1.6 Security Zone Bypass Response
  '0x1524': {
    data: new Buffer('F80501', 'hex'),
    object: {
      success: true,
      zone: 5,
      bypass: true
    }
  },

  /* 15. Audio/Music Control */

  // 15.1.1 Music Control
  '0x0218': {
    data: new Buffer('01010032', 'hex'),
    object: {
      channel: 1,
      action: 1,
      volume: 0,
      source: 50
    }
  },

  // 15.1.2 Response Music Control
  '0x0219': {
    data: new Buffer('F801014B03', 'hex'),
    object: {
      success: true,
      channel: 1,
      status: 1,
      volume: 75,
      source: 3
    }
  },

  // 15.1.3 Read Music Control Status
  '0x021A': {
    data: new Buffer('01', 'hex'),
    object: {
      channel: 1
    }
  },

  // 15.1.4 Response Read Music Control Status
  '0x021B': [
    {
      data: new Buffer('01013203000054657374205472616368', 'hex'),
      object: {
        channel: 1,
        status: 1,
        volume: 50,
        source: 3,
        repeat: 0,
        shuffle: false,
        trackInfo: 'Test Trach'
      }
    },
    {
      data: new Buffer('010132030001', 'hex'),
      object: {
        channel: 1,
        status: 1,
        volume: 50,
        source: 3,
        repeat: 0,
        shuffle: true
      }
    }
  ],

  // 15.1.5 Music Zone Broadcast
  '0x021C': [
    {
      data: new Buffer('01016401', 'hex'),
      object: {
        channel: 1,
        status: 1,
        volume: 100,
        source: 1
      }
    },
    {
      data: new Buffer('02003204', 'hex'),
      object: {
        channel: 2,
        status: 0,
        volume: 50,
        source: 4
      }
    }
  ],

  /* 19. Energy Monitoring */

  // 19.1.2 Energy Meter Reading
  '0x1640': {
    data: new Buffer('0100000640000004B000DC0FA064', 'hex'),
    object: {
      channel: 1,
      power: 1600,
      energy: 1200,
      voltage: 220,
      current: 4000,
      powerFactor: 100
    }
  },

  // 19.1.3 Read Energy Meter
  '0x1641': {
    data: new Buffer('01', 'hex'),
    object: {
      channel: 1
    }
  },

  // 19.1.4 Reset Energy Counter
  '0x1642': {
    data: new Buffer('01', 'hex'),
    object: {
      channel: 1
    }
  },

  // 19.1.5 Reset Energy Counter Response
  '0x1643': {
    data: new Buffer('F801', 'hex'),
    object: {
      success: true,
      channel: 1
    }
  },

  /* Panel Page Navigation */

  // Panel Read Current Page
  '0xE003': {
    data: new Buffer('', 'hex'),
    object: {}
  },

  // Panel Page Response
  '0xE004': {
    data: new Buffer('010208', 'hex'),
    object: {
      pageType: 1,
      pageNumber: 2,
      totalPages: 8
    }
  },

  // Panel Navigate to Page
  '0xE005': {
    data: new Buffer('0103', 'hex'),
    object: {
      pageType: 1,
      pageNumber: 3
    }
  },

  // Panel Page Navigation Response
  '0xE006': {
    data: new Buffer('F80103', 'hex'),
    object: {
      success: true,
      pageType: 1,
      pageNumber: 3
    }
  }
};
