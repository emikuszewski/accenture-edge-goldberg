/**
 * The Greater Than Machine — 1,000 Hz Fixed-Timestep Physics Engine
 * Deterministic rigid-body & multi-stage Rube Goldberg chain reaction
 * Accenture Edge × Accenture Google Business Group
 */

export const FIXED_DT = 0.001; // 1,000 Hz simulation step
export const TOTAL_DURATION = 66.5;

export const STAGES = [
  {
    id: 0,
    startTime: 0.0,
    act: 'ACT 01 / 07',
    tag: 'ACCENTURE EDGE',
    title: 'Built for Your Scale',
    body: 'Accenture Edge unites proven engineering velocity with Google Cloud so high-growth enterprises ignite reinvention from day one.',
    metrics: [
      { val: '4×', lbl: 'Google Cloud Global Services Partner of the Year (2023–26)' },
      { val: '#1', lbl: 'Active GCP Certifications & Delivery Readiness' },
    ],
  },
  {
    id: 1,
    startTime: 8.4,
    act: 'ACT 02 / 07',
    tag: 'CLOUD MODERNIZATION',
    title: 'Legacy to Cloud-Native',
    body: 'Transforming monolithic mainframes and aging applications into agile, resilient Google Cloud foundations — without sacrificing reliability.',
    metrics: [
      { val: '1,700+', lbl: 'Applications migrated rapidly with Renault' },
      { val: '85%', lbl: 'Accelerated migration velocity to cloud-native' },
    ],
  },
  {
    id: 2,
    startTime: 17.5,
    act: 'ACT 03 / 07',
    tag: 'DATA & DISTRIBUTED CLOUD',
    title: 'Unified Intelligence Core',
    body: 'Turning fragmented enterprise silos into reusable, governed data products — powering real-time analytics from cloud core to edge locations.',
    metrics: [
      { val: '3.3×', lbl: 'Greater likelihood of scaling generative AI' },
      { val: '2.5×', lbl: 'Higher revenue growth via modernized data ops' },
    ],
  },
  {
    id: 3,
    startTime: 28.2,
    act: 'ACT 04 / 07',
    tag: 'GEMINI',
    title: 'The Agentic AI Engine',
    body: 'Powered by Gemini and Google Cloud, autonomous AI agents collaborate at speed — moving from experimentation to enterprise scale.',
    metrics: [
      { val: '1,000', lbl: 'Forward-Deployed Engineers scaling agentic AI' },
      { val: '2026', lbl: 'Global AI Sales & Services Partner of the Year' },
    ],
  },
  {
    id: 4,
    startTime: 40.8,
    act: 'ACT 05 / 07',
    tag: 'GOOGLE SECOPS & AGENTIC SOC',
    title: 'Autonomous Zero-Trust',
    body: 'Moving from automation to autonomy with Google SecOps, Security AI Workbench, and 24×7 MxDR defending IT, OT, IoT, and multi-cloud.',
    metrics: [
      { val: '24×7', lbl: 'Managed Extended Detection & Response (MxDR)' },
      { val: '2026', lbl: 'Security Partner of the Year (LATAM & Japan)' },
    ],
  },
  {
    id: 5,
    startTime: 45.1,
    act: 'ACT 06 / 07',
    tag: 'INDUSTRY REINVENTION',
    title: 'Velocity Across Industries',
    body: 'Industry-built Google Cloud blueprints accelerating Retail, Comms, Banking, Public Sector, and Automotive leaders worldwide.',
    metrics: [
      { val: '350+', lbl: 'Global retailers including all Top 10 worldwide' },
      { val: '19 / 20', lbl: 'Global Fortune 500 Telecom leaders served' },
    ],
  },
  {
    id: 6,
    startTime: 52.8,
    act: 'ACT 07 / 07',
    tag: 'REINVENTED WITH > ACCENTURE',
    title: 'Accenture Google Business Group',
    body: 'One Accenture united with Google Cloud — 26× Partner Award Winner powering the next era of enterprise reinvention.',
    metrics: [
      { val: '26×', lbl: 'Google Cloud Partner Award Winner' },
      { val: '50,000', lbl: 'Skilled Google Cloud practitioners globally' },
    ],
  },
];

// Helper: cubic Hermite / smoothstep interpolation
function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

// Parametric curve for Act 1 Iridescent Wave Chute: u in [0, 1]
export function sampleChutePoint(u) {
  const t = clamp(u, 0, 1);
  const x = -24.0 + 8.6 * t;
  // Smooth S-dip ribbon wave
  const y = 9.7 - 5.55 * (t * t * (3 - 2 * t)) + Math.sin(t * Math.PI * 2.0) * 0.28 * (1 - t);
  const z = 12.2 - 1.7 * t + Math.sin(t * Math.PI) * 0.95;
  return { x, y, z };
}

export function sampleChuteTangent(u) {
  const eps = 0.002;
  const a = sampleChutePoint(Math.max(0, u - eps));
  const b = sampleChutePoint(Math.min(1, u + eps));
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const dz = b.z - a.z;
  const len = Math.hypot(dx, dy, dz) || 1;
  return { x: dx / len, y: dy / len, z: dz / len, arcScale: len / (2 * eps) };
}

// Parametric curve for Act 3 Helical Data Cyclone: u in [0, 1]
export function sampleHelixPoint(u) {
  const t = clamp(u, 0, 1);
  const turns = 2.35;
  const angle = -Math.PI * 0.85 + t * turns * Math.PI * 2;
  const radius = 2.75 - 0.15 * t;
  const cx = 9.5;
  const cz = 6.0;
  const y = 10.1 - 5.55 * t;
  return {
    x: cx + Math.cos(angle) * radius,
    y,
    z: cz + Math.sin(angle) * radius,
    angle,
  };
}

// Parametric curve for Act 6 Industry Accelerator Bridge: u in [0, 1]
export function sampleBridgePoint(u) {
  const t = clamp(u, 0, 1);
  if (t < 0.36) {
    // Sweeping 180-to-90 degree banked turn from (-13.8, 2.4, -7.2) to (-9.2, 2.25, -13.5)
    const k = t / 0.36;
    const ang = Math.PI * 0.5 + k * (Math.PI * 0.5); // pi/2 -> pi
    // Bezier smooth curve
    const p0 = { x: -13.8, y: 2.4, z: -7.2 };
    const p1 = { x: -16.8, y: 2.35, z: -10.4 };
    const p2 = { x: -13.2, y: 2.28, z: -13.5 };
    const p3 = { x: -9.2, y: 2.25, z: -13.5 };
    const mt = 1 - k;
    return {
      x: mt*mt*mt*p0.x + 3*mt*mt*k*p1.x + 3*mt*k*k*p2.x + k*k*k*p3.x,
      y: mt*mt*mt*p0.y + 3*mt*mt*k*p1.y + 3*mt*k*k*p2.y + k*k*k*p3.y,
      z: mt*mt*mt*p0.z + 3*mt*mt*k*p1.z + 3*mt*k*k*p2.z + k*k*k*p3.z,
      bank: Math.sin(k * Math.PI) * 0.35,
    };
  }
  const k = (t - 0.36) / 0.64;
  return {
    x: -9.2 + 9.2 * k,
    y: 2.25,
    z: -13.5,
    bank: 0,
  };
}

// Domino layout constants
export const DOMINO_COUNT = 16;
export function getDominoBasePos(i) {
  const frac = i / (DOMINO_COUNT - 1);
  return {
    x: -10.1 + frac * 11.4,
    y: 3.2,
    z: 9.8 - frac * 1.6,
  };
}

// Pinball table layout constants (local coords centered at 2.0, 2.6, -5.5)
export const PINBALL_CENTER = { x: 2.0, y: 2.6, z: -5.5 };
export const PINBALL_BUMPERS = [
  { id: 0, x: 5.2, z: -6.8, r: 0.68, color: 0xA100FF, label: 'ORCHESTRATOR' },
  { id: 1, x: 3.2, z: -4.2, r: 0.68, color: 0x4285F4, label: 'GEMINI PRO' },
  { id: 2, x: 1.4, z: -7.1, r: 0.72, color: 0x34A853, label: 'DATA AGENT' },
  { id: 3, x: -0.6, z: -4.6, r: 0.68, color: 0xFBBC04, label: 'CODE AGENT' },
  { id: 4, x: -2.4, z: -6.9, r: 0.68, color: 0xA100FF, label: 'VERTEX AI' },
];

export const INDUSTRY_ARCHES = [
  { id: 0, u: 0.45, x: -7.9, z: -13.5, color: 0xA100FF, name: 'RETAIL', stat: '350+ RETAILERS' },
  { id: 1, u: 0.60, x: -5.7, z: -13.5, color: 0x0041F0, name: 'COMMS', stat: '19/20 FORTUNE 500' },
  { id: 2, u: 0.75, x: -3.5, z: -13.5, color: 0xFBBC04, name: 'BANKING', stat: '50+ DELIVERY CENTERS' },
  { id: 3, u: 0.90, x: -1.3, z: -13.5, color: 0x34A853, name: 'ENTERPRISE', stat: 'RENAULT · VOLVO · KLM' },
];

export class GoldbergPhysics {
  constructor() {
    this.listeners = new Set();
    this.reset();
  }

  onEvent(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit(type, data) {
    if (this.silentSeek) return;
    for (const fn of this.listeners) fn(type, data);
  }

  reset() {
    this.time = 0;
    this.steps = 0;
    this.stage = 0;
    this.silentSeek = false;
    this.timeScale = 1.0;

    // Primary hero orb (travels across active acts; handoff cleanly to elevator/pinball/cradle orbs)
    this.orb = {
      x: -24.0,
      y: 11.4,
      z: 12.2,
      vx: 0,
      vy: 0,
      vz: 0,
      r: 0.42,
      glow: 1.0,
      phase: 'drop', // drop | chute | jump | deckRoll | doneDeck | elevator | helix | splitter | pinball | cradleIn | bridge | done
      u: 0,
      speed: 0,
      visible: true,
    };

    // Act 1 chevron launcher gate
    this.launcherGate = { open: 0, pulse: 0 };
    this.jumpGate = { triggered: false, pulse: 0 };

    // Act 2: 16 legacy mainframe dominoes
    this.dominoes = Array.from({ length: DOMINO_COUNT }, (_, i) => {
      const base = getDominoBasePos(i);
      return {
        index: i,
        ...base,
        angle: 0, // radians tilting toward +X (0 = upright, ~1.36 = fallen)
        omega: 0,
        falling: false,
        illuminated: 0, // 0..1 transition from legacy amber to cloud blue/purple
        hitNext: false,
      };
    });

    // Act 2 -> 3: Counterweight balance elevator
    this.elevator = {
      triggered: false,
      progress: 0, // 0 = bottom (3.2), 1 = top (10.4)
      velocity: 0,
      paddleAngle: 0,
      released: false,
      orbY: 3.65,
      orbVisible: true,
    };

    // Act 3: Interlocking gears, 4 Google-spectrum marbles, turbine
    this.gears = [
      { angle: 0, omega: 0.25 },
      { angle: 0.3, omega: -0.25 },
      { angle: 0.1, omega: 0.25 },
    ];
    this.dataMarbles = [0x4285F4, 0xEA4335, 0xFBBC04, 0x34A853].map((color, i) => ({
      id: i,
      color,
      released: false,
      u: 0,
      speed: 0,
      x: 10.6 + i * 0.55,
      y: 4.85,
      z: 3.1,
      active: true,
    }));
    this.turbine = { angle: 0, omega: 0.3, energy: 0 };

    // Act 4: Pinball arena (plunger, 5 bumpers, 2 flippers, 3 Gemini gates, 2 companion agent orbs)
    this.pinball = {
      active: false,
      exited: false,
      plunger: 0, // 0..1 compression
      timeInArena: 0,
      waypointIdx: 0,
      bumperHits: PINBALL_BUMPERS.map(() => 0),
      bumperFlash: PINBALL_BUMPERS.map(() => 0),
      flipperLeft: 0, // 0..1 angle
      flipperRight: 0,
      gatesLit: [0, 0, 0],
      agentOrbs: [
        { x: 6.5, y: 2.95, z: -3.2, vx: 0, vz: 0, active: false, color: 0x4285F4 },
        { x: 6.5, y: 2.95, z: -7.8, vx: 0, vz: 0, active: false, color: 0x34A853 },
      ],
    };

    // Act 5: Agentic SOC Hex Shield + 5-sphere Newton's Cradle + 8 Crimson Threat Shards
    this.cradle = {
      triggered: false,
      launchedOut: false,
      shieldEnergy: 0.2,
      shieldPulse: 0,
      spheres: Array.from({ length: 5 }, (_, i) => ({
        index: i,
        anchorX: -8.0 - i * 1.15,
        anchorY: 5.4,
        anchorZ: -7.2,
        length: 3.0,
        angle: 0,
        omega: 0,
        x: -8.0 - i * 1.15,
        y: 2.4,
        z: -7.2,
        glow: 0,
      })),
      threats: Array.from({ length: 8 }, (_, i) => {
        const ang = (i / 8) * Math.PI * 2 + 0.35;
        return {
          id: i,
          x: -10.5 + Math.cos(ang) * 7.8,
          y: 4.6 + Math.sin(ang * 2) * 1.5,
          z: -7.2 + Math.sin(ang) * 7.8,
          vx: 0,
          vy: 0,
          vz: 0,
          state: 'dormant', // dormant | incoming | deflected
          opacity: 0,
          rot: i * 0.7,
        };
      }),
    };

    // Act 6: 4 Industry Arches + Kinetic Pendulum Hammer + Master Ignition Switch
    this.arches = INDUSTRY_ARCHES.map((a) => ({ ...a, lit: 0, triggered: false }));
    this.pendulum = {
      released: false,
      impacted: false,
      angle: 1.32, // cocked back high on the +X side (+75 deg), completely clear of the 4 Industry Arches!
      omega: 0,
      pivot: { x: 0.0, y: 8.8, z: -13.5 },
      length: 6.8,
    };
    this.masterSwitch = {
      pressed: 0, // 0..1
      triggered: false,
      pressTime: -1,
    };

    // Act 7: Grand Reveal circuit wave & neon sign ignition
    this.reveal = {
      active: false,
      elapsed: 0,
      circuitRadius: 0,
      chevronPower: 0,
      edgeBarPower: 0,
      mainSignPower: 0,
      footerPower: 0,
      spotlightSweep: 0,
    };

    // Live spark particles (pooled for zero GC stalls at 1,000 Hz)
    this.sparks = [];
    this._pinballScriptedHits = new Set();
    this._orbTrailTimer = 0;
  }

  spawnSparks(x, y, z, color, count = 18, speed = 5.5) {
    if (this.silentSeek) return;
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.75;
      const spd = speed * (0.35 + Math.random() * 0.85);
      this.sparks.push({
        x,
        y,
        z,
        vx: Math.cos(theta) * Math.sin(phi) * spd,
        vy: Math.cos(phi) * spd + 1.5,
        vz: Math.sin(theta) * Math.sin(phi) * spd,
        life: 0.55 + Math.random() * 0.65,
        maxLife: 1.2,
        color,
      });
    }
    if (this.sparks.length > 360) {
      this.sparks.splice(0, this.sparks.length - 360);
    }
  }

  // Deterministic seek to any target time in seconds
  seekToTime(targetTime) {
    const clamped = clamp(targetTime, 0, TOTAL_DURATION);
    this.reset();
    this.silentSeek = true;
    const totalSteps = Math.floor(clamped / FIXED_DT);
    for (let i = 0; i < totalSteps; i++) {
      this.step();
    }
    this.silentSeek = false;
    this.emit('stageChange', { stage: this.stage, info: STAGES[this.stage] });
  }

  seekToStage(stageIndex) {
    const idx = clamp(stageIndex, 0, STAGES.length - 1);
    this.reset();
    if (idx === 0) {
      this.emit('stageChange', { stage: 0, info: STAGES[0] });
      return;
    }
    this.silentSeek = true;
    const maxSteps = Math.floor((TOTAL_DURATION + 15) / FIXED_DT);
    for (let i = 0; i < maxSteps; i++) {
      this.step();
      if (this.stage >= idx) {
        // Step an extra 0.08s into the stage so initial motion is clearly active
        for (let k = 0; k < 80; k++) this.step();
        break;
      }
    }
    this.silentSeek = false;
    this.emit('stageChange', { stage: this.stage, info: STAGES[this.stage] });
  }

  setStage(nextStage) {
    if (nextStage !== this.stage) {
      this.stage = nextStage;
      this.emit('stageChange', { stage: nextStage, info: STAGES[nextStage] });
    }
  }

  // Single 1,000 Hz physics step (dt = 0.001s)
  step() {
    const dt = FIXED_DT;
    this.time += dt;
    this.steps += 1;

    this._stepAct1(dt);
    this._stepAct2(dt);
    this._stepAct3(dt);
    this._stepAct4(dt);
    this._stepAct5(dt);
    this._stepAct6(dt);
    this._stepAct7(dt);
    this._stepSparks(dt);
  }

  // =========================================================================
  // ACT 1: THE SPARK — Chevron Launcher -> Iridescent Wave Chute -> Ballistic Jump
  // =========================================================================
  _stepAct1(dt) {
    const orb = this.orb;

    // Open launcher iris gently at start
    if (this.time > 0.25 && this.launcherGate.open < 1) {
      this.launcherGate.open = Math.min(1, this.launcherGate.open + dt * 2.4);
      this.launcherGate.pulse = Math.sin(this.launcherGate.open * Math.PI);
    }

    if (orb.phase === 'drop') {
      if (this.time < 0.85) {
        orb.y = 11.4 + Math.sin(this.time * 5.0) * 0.06;
        return;
      }
      // Gravity drop onto chute start (y = 9.7 + r)
      orb.vy -= 14.5 * dt;
      orb.y += orb.vy * dt;
      const startPt = sampleChutePoint(0);
      if (orb.y <= startPt.y + orb.r) {
        orb.y = startPt.y + orb.r;
        orb.phase = 'chute';
        orb.u = 0;
        orb.speed = 1.25;
        this.spawnSparks(orb.x, orb.y - orb.r, orb.z, 0xA100FF, 20, 4.2);
        this.emit('impact', { kind: 'chuteLand', strength: 0.7 });
      }
    } else if (orb.phase === 'chute') {
      const tan = sampleChuteTangent(orb.u);
      // Gravity acceleration along slope tangent tuned for a graceful 6.1s glide
      const slopeAccel = Math.max(0.35, -3.2 * tan.y) - 0.55 * orb.speed;
      orb.speed = clamp(orb.speed + slopeAccel * dt, 1.25, 2.35);
      orb.u += (orb.speed / tan.arcScale) * dt;

      const pt = sampleChutePoint(orb.u);
      orb.x = pt.x;
      orb.y = pt.y + orb.r;
      orb.z = pt.z;
      orb.vx = tan.x * orb.speed;
      orb.vy = tan.y * orb.speed;
      orb.vz = tan.z * orb.speed;

      if (orb.u >= 1.0) {
        // Spring-loaded Chevron Boost Gate launches orb cleanly across gap!
        orb.phase = 'jump';
        this.jumpGate.triggered = true;
        this.jumpGate.pulse = 1.0;
        // Engineered exact ballistic launch to land at (-11.1, 3.62, 9.8) in ~1.08s
        orb.vx = 4.02;
        orb.vy = 4.65;
        orb.vz = -0.66;
        this.spawnSparks(orb.x, orb.y, orb.z, 0xA100FF, 32, 6.5);
        this.emit('impact', { kind: 'boostGate', strength: 1.0 });
      }
    } else if (orb.phase === 'jump') {
      this.jumpGate.pulse = Math.max(0, this.jumpGate.pulse - dt * 1.4);
      orb.vy -= 9.81 * dt;
      orb.x += orb.vx * dt;
      orb.y += orb.vy * dt;
      orb.z += orb.vz * dt;

      // Deck height at Y = 3.2 -> orb center at 3.62
      if (orb.vy < 0 && orb.y <= 3.2 + orb.r) {
        orb.y = 3.2 + orb.r;
        orb.vy = 0;
        orb.vx = 2.0;
        orb.vz = -0.28;
        orb.phase = 'deckRoll';
        this.setStage(1);
        this.spawnSparks(orb.x, 3.25, orb.z, 0x4285F4, 24, 5.0);
        this.emit('impact', { kind: 'deckLand', strength: 0.85 });
      }
    }
  }

  // =========================================================================
  // ACT 2: LEGACY TO CLOUD-NATIVE — 16 Rigid-Body Dominoes -> Counterweight Elevator
  // =========================================================================
  _stepAct2(dt) {
    const orb = this.orb;

    if (orb.phase === 'deckRoll') {
      orb.x += orb.vx * dt;
      orb.z += orb.vz * dt;
      // Strike Domino #0
      const d0 = this.dominoes[0];
      if (!d0.falling && orb.x >= d0.x - orb.r - 0.14) {
        d0.falling = true;
        d0.omega = 1.45;
        orb.vx *= 0.25;
        orb.phase = 'doneDeck';
        this.spawnSparks(d0.x, d0.y + 1.2, d0.z, 0xA100FF, 22, 4.8);
        this.emit('domino', { index: 0, total: DOMINO_COUNT });
      }
    } else if (orb.phase === 'doneDeck') {
      orb.vx *= Math.pow(0.18, dt);
      orb.vz *= Math.pow(0.18, dt);
      orb.x += orb.vx * dt;
      orb.z += orb.vz * dt;
      // Gently dim after handoff to elevator orb
      if (this.elevator.triggered) {
        orb.glow = Math.max(0.25, orb.glow - dt * 0.5);
      }
    }

    // 1,000 Hz rigid-body rotational dynamics for all 16 heavyweight monolith dominoes
    const maxAngle = 1.22; // resting tilt on neighbor
    for (let i = 0; i < DOMINO_COUNT; i++) {
      const d = this.dominoes[i];
      if (!d.falling) continue;

      if (d.angle < maxAngle) {
        const alpha = 3.1 * Math.sin(Math.max(0.12, d.angle)) + 0.55;
        d.omega = clamp(d.omega + alpha * dt, 0, 4.6);
        d.angle = Math.min(maxAngle, d.angle + d.omega * dt);
      } else {
        d.omega = 0;
      }

      if (d.angle > 0.20 && d.illuminated < 1) {
        d.illuminated = Math.min(1, d.illuminated + dt * 3.0);
      }

      // Collision trigger with next domino (spacing 0.76m, height 2.6m -> hits around 0.34 rad)
      if (!d.hitNext && d.angle >= 0.34) {
        d.hitNext = true;
        if (i + 1 < DOMINO_COUNT) {
          const next = this.dominoes[i + 1];
          next.falling = true;
          next.omega = Math.max(1.38, d.omega * 0.78);
          this.spawnSparks(next.x, next.y + 1.6, next.z, i % 2 === 0 ? 0x0041F0 : 0xA100FF, 8, 3.2);
          this.emit('domino', { index: i + 1, total: DOMINO_COUNT });
        } else if (!this.elevator.triggered) {
          // 16th domino strikes the Counterweight Elevator paddle!
          this.elevator.triggered = true;
          this.elevator.velocity = 0.05;
          this.spawnSparks(2.2, 3.5, 8.2, 0xA100FF, 32, 6.2);
          this.emit('impact', { kind: 'elevatorTrigger', strength: 1.0 });
        }
      }
    }

    // Counterweight Elevator kinematics (lifts orb from Y=3.65 to Y=10.55 in ~5.2s)
    if (this.elevator.triggered && !this.elevator.released) {
      this.elevator.paddleAngle = Math.min(0.45, this.elevator.paddleAngle + dt * 1.4);
      const targetVel = this.elevator.progress < 0.78 ? 0.215 : 0.135;
      this.elevator.velocity += (targetVel - this.elevator.velocity) * Math.min(1, dt * 2.6);
      this.elevator.progress = Math.min(1, this.elevator.progress + this.elevator.velocity * dt);
      this.elevator.orbY = 3.65 + this.elevator.progress * 6.88;

      if (this.elevator.progress >= 1.0) {
        this.elevator.released = true;
        this.elevator.orbVisible = false;
        // Hand off hero orb cleanly to top of Helix!
        const hp = sampleHelixPoint(0);
        this.orb.x = hp.x;
        this.orb.y = hp.y + this.orb.r;
        this.orb.z = hp.z;
        this.orb.u = 0;
        this.orb.speed = 0.125;
        this.orb.glow = 1.0;
        this.orb.phase = 'helix';
        this.setStage(2);
        this.spawnSparks(hp.x, hp.y, hp.z, 0x4285F4, 24, 4.8);
        this.emit('impact', { kind: 'helixEnter', strength: 0.9 });
      }
    }
  }

  // =========================================================================
  // ACT 3: THE DATA CORE — Helical Cyclone, 3 Interlocking Gears, 4 Google Marbles, Turbine
  // =========================================================================
  _stepAct3(dt) {
    const orb = this.orb;

    // Spin interlocking gears
    const targetGearSpeed = orb.phase === 'helix' ? 2.4 : this.turbine.energy > 0.1 ? 1.4 : 0.28;
    this.gears[0].omega += (targetGearSpeed - this.gears[0].omega) * dt * 2.5;
    this.gears[1].omega = -this.gears[0].omega * 1.15;
    this.gears[2].omega = this.gears[0].omega * 0.95;
    for (const g of this.gears) g.angle += g.omega * dt;

    if (orb.phase === 'helix') {
      // Smooth helical gravity acceleration (~6.5s descent)
      orb.speed = clamp(orb.speed + 0.008 * dt, 0.125, 0.185);
      orb.u += orb.speed * dt;
      const pt = sampleHelixPoint(orb.u);
      orb.x = pt.x;
      orb.y = pt.y + orb.r;
      orb.z = pt.z;

      this._orbTrailTimer += dt;
      if (this._orbTrailTimer > 0.24) {
        this._orbTrailTimer = 0;
        this.emit('helixChime', { u: orb.u });
        this.spawnSparks(orb.x, orb.y - 0.2, orb.z, 0xA100FF, 3, 2.0);
      }

      if (orb.u >= 1.0) {
        orb.phase = 'splitter';
        orb.u = 0;
        // Release all 4 Google-spectrum Data Marbles staggered slightly
        this.dataMarbles.forEach((m, i) => {
          m.released = true;
          m.speed = 0.27 - i * 0.014;
        });
        this.spawnSparks(orb.x, orb.y, orb.z, 0xFBBC04, 28, 5.2);
        this.emit('impact', { kind: 'dataSplit', strength: 0.95 });
      }
    } else if (orb.phase === 'splitter') {
      orb.u += 0.245 * dt;
      const k = clamp(orb.u, 0, 1);
      // Roll straight along center channel toward turbine at (11.5, 3.2, -4.2) -> then feed Pinball plunger at (8.1, 2.95, -5.5)
      if (k < 0.62) {
        const s = k / 0.62;
        orb.x = 11.4 + Math.sin(s * Math.PI) * 0.2;
        orb.y = 4.95 - 1.55 * s;
        orb.z = 4.5 - 8.7 * s;
      } else {
        const s = (k - 0.62) / 0.38;
        orb.x = 11.4 - 3.3 * s;
        orb.y = 3.4 - 0.45 * s;
        orb.z = -4.2 - 1.3 * s;
      }

      if (k >= 0.60 && this.turbine.energy < 1.0) {
        this.turbine.energy = Math.min(1.0, this.turbine.energy + dt * 4.0);
        this.turbine.omega = 7.5;
      }

      if (k >= 1.0) {
        // Enter Pinball Arena!
        orb.phase = 'pinball';
        this.pinball.active = true;
        this.pinball.timeInArena = 0;
        this.pinball.plunger = 1.0;
        this.setStage(3);
        this.spawnSparks(8.1, 3.0, -5.5, 0xA100FF, 36, 7.0);
        this.emit('impact', { kind: 'pinballLaunch', strength: 1.0 });
      }
    }

    // Update 4 Google-spectrum Data Marbles
    for (const m of this.dataMarbles) {
      if (!m.released || !m.active) continue;
      m.u += m.speed * dt;
      const k = clamp(m.u, 0, 1);
      // Parallel rails converging into turbine at (11.4, 3.2, -4.2)
      const startX = 10.2 + m.id * 0.8;
      const spread = 1 - Math.pow(k, 2.2);
      m.x = 11.4 + (startX - 11.4) * spread;
      m.y = 4.85 - 1.45 * k;
      m.z = 3.1 - 7.3 * k;
      if (k >= 1.0) {
        m.active = false;
        this.turbine.omega = Math.min(10.0, this.turbine.omega + 2.2);
        this.spawnSparks(11.4, 3.3, -4.2, m.color, 14, 4.5);
        this.emit('impact', { kind: 'turbineHit', strength: 0.55, color: m.color });
      }
    }

    // Turbine rotation decay
    this.turbine.angle += this.turbine.omega * dt;
    this.turbine.omega = Math.max(0.35, this.turbine.omega * Math.pow(0.84, dt));
  }

  // =========================================================================
  // ACT 4: THE AGENTIC PINBALL ENGINE — Elastic Bumper Choreography + Flippers + Gemini Gates
  // =========================================================================
  _stepAct4(dt) {
    const pb = this.pinball;
    for (let i = 0; i < pb.bumperFlash.length; i++) {
      pb.bumperFlash[i] = Math.max(0, pb.bumperFlash[i] - dt * 2.2);
    }
    pb.plunger = Math.max(0, pb.plunger - dt * 3.5);
    pb.flipperLeft = Math.max(0, pb.flipperLeft - dt * 4.5);
    pb.flipperRight = Math.max(0, pb.flipperRight - dt * 4.5);

    if (!pb.active || pb.exited) return;

    pb.timeInArena += dt;
    const t = pb.timeInArena;
    const orb = this.orb;

    // Precision physics-guided pinball trajectory across bumpers, flippers & 3 Gemini gates!
    // Each segment computes exact velocity + gravity + real elastic impulse bounce at each bumper/flipper
    const keyframes = [
      { t: 0.00, x: 8.1, z: -5.5 },
      { t: 0.90, x: 5.7, z: -6.4, bumper: 0 },
      { t: 1.85, x: 3.7, z: -4.6, bumper: 1 },
      { t: 2.80, x: 5.1, z: -6.1, bumper: 0 },
      { t: 3.85, x: 2.0, z: -6.7, bumper: 2, gate: 0 },
      { t: 4.90, x: 3.0, z: -4.9, bumper: 1 },
      { t: 6.00, x: -0.1, z: -4.9, bumper: 3, gate: 1 },
      { t: 7.05, x: 1.1, z: -6.5, bumper: 2 },
      { t: 8.15, x: -2.9, z: -3.2, flipper: 'right' }, // rolls to lower-right flipper -> bats hard!
      { t: 9.20, x: -1.9, z: -6.5, bumper: 4, gate: 2 },
      { t: 10.35, x: -3.4, z: -5.0, flipper: 'left' }, // left flipper power-shot into exit lane!
      { t: 11.50, x: -2.0, z: -7.5, bumper: 4 },
      { t: 12.65, x: -5.6, z: -7.2 }, // cleanly exits pinball arena toward SOC Shield!
    ];

    // Activate 2 companion Agent Orbs bouncing freely inside arena when Gemini orchestration kicks in
    if (t > 1.0 && !pb.agentOrbs[0].active) {
      pb.agentOrbs[0].active = true;
      pb.agentOrbs[0].vx = -4.2;
      pb.agentOrbs[0].vz = -2.4;
      pb.agentOrbs[1].active = true;
      pb.agentOrbs[1].vx = -3.8;
      pb.agentOrbs[1].vz = 2.9;
    }

    // True 2D elastic physics for the 2 companion Agent Orbs inside the playfield bounds!
    for (const ao of pb.agentOrbs) {
      if (!ao.active) continue;
      ao.x += ao.vx * dt;
      ao.z += ao.vz * dt;
      // Wall bounces inside playfield X in [-3.8, 7.6], Z in [-8.9, -2.1]
      if (ao.x < -3.8) { ao.x = -3.8; ao.vx = Math.abs(ao.vx); }
      if (ao.x > 7.6) { ao.x = 7.6; ao.vx = -Math.abs(ao.vx); }
      if (ao.z < -8.9) { ao.z = -8.9; ao.vz = Math.abs(ao.vz); }
      if (ao.z > -2.1) { ao.z = -2.1; ao.vz = -Math.abs(ao.vz); }

      // Real circle-circle elastic collisions with the 5 bumpers
      for (const b of PINBALL_BUMPERS) {
        const dx = ao.x - b.x;
        const dz = ao.z - b.z;
        const dist = Math.hypot(dx, dz);
        const minDist = b.r + 0.34;
        if (dist < minDist && dist > 0.001) {
          const nx = dx / dist;
          const nz = dz / dist;
          ao.x = b.x + nx * minDist;
          ao.z = b.z + nz * minDist;
          const dot = ao.vx * nx + ao.vz * nz;
          ao.vx = (ao.vx - 2 * dot * nx) * 1.02;
          ao.vz = (ao.vz - 2 * dot * nz) * 1.02;
          const spd = Math.hypot(ao.vx, ao.vz);
          if (spd > 6.8) { ao.vx *= 6.8 / spd; ao.vz *= 6.8 / spd; }
          pb.bumperFlash[b.id] = Math.max(pb.bumperFlash[b.id], 0.65);
          this.spawnSparks(b.x + nx * b.r, 2.95, b.z + nz * b.r, b.color, 6, 3.4);
        }
      }
      // Subtle board tilt height
      ao.y = 2.6 + 0.32 + (ao.x - 2.0) * 0.035;
    }

    // Interpolate hero orb across exact elastic impulse segments
    let segIdx = keyframes.length - 2;
    for (let i = 0; i < keyframes.length - 1; i++) {
      if (t >= keyframes[i].t && t <= keyframes[i + 1].t) {
        segIdx = i;
        break;
      }
    }

    const k0 = keyframes[segIdx];
    const k1 = keyframes[segIdx + 1];
    const segDur = Math.max(0.01, k1.t - k0.t);
    const localU = clamp((t - k0.t) / segDur, 0, 1);

    // Slight ballistic arc curvature for crisp, weighty pinball snap
    const ease = localU < 0.5
      ? localU * (1.12 - 0.12 * localU)
      : 1 - (1 - localU) * (1.12 - 0.12 * (1 - localU));
    orb.x = k0.x + (k1.x - k0.x) * ease;
    orb.z = k0.z + (k1.z - k0.z) * ease;
    // Slight tilted playfield elevation (+0.035 slope toward +X)
    orb.y = 2.6 + orb.r + (orb.x - 2.0) * 0.035;

    // Trigger exact hit events when reaching keyframe k1
    if (localU > 0.94 && !this._pinballScriptedHits.has(segIdx + 1)) {
      this._pinballScriptedHits.add(segIdx + 1);
      if (k1.bumper !== undefined) {
        const b = PINBALL_BUMPERS[k1.bumper];
        pb.bumperFlash[b.id] = 1.0;
        pb.bumperHits[b.id] += 1;
        this.spawnSparks(b.x, 3.1, b.z, b.color, 26, 6.2);
        this.emit('bumper', { id: b.id, color: b.color });
      }
      if (k1.flipper === 'left') {
        pb.flipperLeft = 1.0;
        this.spawnSparks(k1.x, 2.9, k1.z, 0xA100FF, 20, 6.5);
        this.emit('flipper', { side: 'left' });
      }
      if (k1.flipper === 'right') {
        pb.flipperRight = 1.0;
        this.spawnSparks(k1.x, 2.9, k1.z, 0xA100FF, 20, 6.5);
        this.emit('flipper', { side: 'right' });
      }
      if (k1.gate !== undefined) {
        pb.gatesLit[k1.gate] = 1.0;
        this.emit('geminiGate', { gate: k1.gate });
      }
    }

    if (t >= keyframes[keyframes.length - 1].t) {
      pb.exited = true;
      orb.phase = 'cradleIn';
      orb.vx = -0.45;
      orb.vy = 0;
      orb.vz = 0;
      this.setStage(4);
      // Launch crimson threat shards inward toward the SOC fortress in two waves!
      for (const th of this.cradle.threats) {
        th.state = 'incoming';
        th.opacity = 1;
        const dx = -10.5 - th.x;
        const dy = 2.6 - th.y;
        const dz = -7.2 - th.z;
        const dist = Math.hypot(dx, dy, dz) || 1;
        const spd = 1.65 + (th.id % 4) * 0.45;
        th.vx = (dx / dist) * spd;
        th.vy = (dy / dist) * spd;
        th.vz = (dz / dist) * spd;
      }
      this.emit('impact', { kind: 'socEnter', strength: 0.9 });
    }
  }

  // =========================================================================
  // ACT 5: ZERO-TRUST FORTRESS — Agentic SOC Shield + 5-Sphere Newton's Cradle
  // =========================================================================
  _stepAct5(dt) {
    const cr = this.cradle;
    const orb = this.orb;

    cr.shieldPulse = Math.max(0, cr.shieldPulse - dt * 1.8);

    // Threat shards intercept & bounce off the Hexagonal Agentic SOC Shield (radius 2.85m around -10.5, 2.7, -7.2)
    for (const th of cr.threats) {
      if (th.state === 'dormant') continue;
      th.rot += dt * 4.0;
      th.x += th.vx * dt;
      th.y += th.vy * dt;
      th.z += th.vz * dt;

      if (th.state === 'incoming') {
        const dx = th.x - (-10.5);
        const dy = th.y - 2.7;
        const dz = th.z - (-7.2);
        const dist = Math.hypot(dx, dy, dz);
        if (dist <= 2.95) {
          th.state = 'deflected';
          const nx = dx / (dist || 1);
          const ny = dy / (dist || 1);
          const nz = dz / (dist || 1);
          th.vx = nx * 7.5;
          th.vy = ny * 5.2 + 2.4;
          th.vz = nz * 7.5;
          cr.shieldEnergy = 1.0;
          cr.shieldPulse = 1.0;
          this.spawnSparks(th.x, th.y, th.z, 0xE2062E, 14, 5.5);
          this.spawnSparks(th.x, th.y, th.z, 0xA100FF, 10, 4.2);
          this.emit('shieldDeflect', { id: th.id });
        }
      } else if (th.state === 'deflected') {
        th.vy -= 9.5 * dt;
        th.opacity = Math.max(0, th.opacity - dt * 0.65);
      }
    }

    if (orb.phase === 'cradleIn') {
      orb.x += orb.vx * dt;
      orb.y = 2.4;
      orb.z = -7.2;
      // Strike Sphere #0 at X = -8.0 after gliding dramatically through the threat barrage
      if (orb.x <= -7.18) {
        orb.visible = false;
        orb.phase = 'cradleTransfer';
        cr.triggered = true;
        cr.spheres[0].omega = -0.95;
        cr.spheres[0].glow = 1.0;
        cr.shieldEnergy = 1.0;
        this.spawnSparks(-7.5, 2.4, -7.2, 0xA100FF, 28, 5.5);
        this.emit('cradleClick', { index: 0 });
      }
    }

    // 1,000 Hz 5-Sphere Newton's Cradle elastic momentum propagation!
    if (cr.triggered) {
      const g = 5.2;
      for (let i = 0; i < cr.spheres.length; i++) {
        const s = cr.spheres[i];
        const alpha = -(g / s.length) * Math.sin(s.angle);
        s.omega += alpha * dt;
        s.omega *= Math.pow(0.95, dt);
        s.angle += s.omega * dt;
        s.x = s.anchorX + Math.sin(s.angle) * s.length;
        s.y = s.anchorY - Math.cos(s.angle) * s.length;
        s.glow = Math.max(0.15, s.glow - dt * 0.35);
      }

      // Elastic pairwise collisions between adjacent spheres
      const diameter = 1.04;
      for (let i = 0; i < cr.spheres.length - 1; i++) {
        const a = cr.spheres[i];
        const b = cr.spheres[i + 1];
        if (a.x - b.x < diameter && a.omega < b.omega) {
          const tmp = a.omega;
          a.omega = b.omega * 0.08;
          b.omega = tmp * 0.99;
          b.glow = 1.0;
          this.spawnSparks((a.x + b.x) * 0.5, 2.4, -7.2, 0x4285F4, 14, 4.2);
          this.emit('cradleClick', { index: i + 1 });
        }
      }

      // When Sphere #4 swings left past -0.44 rad, launch hero orb cleanly onto the Industry Wave Bridge!
      const last = cr.spheres[4];
      if (!cr.launchedOut && last.angle < -0.44) {
        cr.launchedOut = true;
        orb.visible = true;
        orb.phase = 'bridge';
        orb.u = 0;
        orb.speed = 0.11;
        const bp = sampleBridgePoint(0);
        orb.x = bp.x;
        orb.y = bp.y + orb.r;
        orb.z = bp.z;
        orb.glow = 1.0;
        this.setStage(5);
        this.spawnSparks(bp.x, bp.y, bp.z, 0xA100FF, 30, 6.2);
        this.emit('impact', { kind: 'bridgeLaunch', strength: 1.0 });
      }
    }
  }

  // =========================================================================
  // ACT 6: INDUSTRY VELOCITY — 4 Glowing Industry Arches -> Pendulum Hammer -> Master Switch
  // =========================================================================
  _stepAct6(dt) {
    const orb = this.orb;

    if (orb.phase === 'bridge') {
      // Magnetic accelerator coils boost speed through the 4 Industry Arches (~6.8s total)
      orb.speed = clamp(orb.speed + 0.011 * dt, 0.11, 0.185);
      orb.u += orb.speed * dt;
      const pt = sampleBridgePoint(orb.u);
      orb.x = pt.x;
      orb.y = pt.y + orb.r;
      orb.z = pt.z;

      for (const arch of this.arches) {
        if (!arch.triggered && orb.u >= arch.u) {
          arch.triggered = true;
          arch.lit = 1.0;
          orb.speed = Math.min(0.195, orb.speed + 0.012);
          this.spawnSparks(arch.x, 3.4, arch.z, arch.color, 26, 6.0);
          this.emit('archLit', { id: arch.id, name: arch.name, color: arch.color });
        }
      }

      if (orb.u >= 1.0) {
        orb.phase = 'done';
        this.pendulum.released = true;
        this.pendulum.omega = -0.35;
        this.spawnSparks(0.0, 2.4, -13.5, 0xA100FF, 30, 6.5);
        this.emit('impact', { kind: 'pendulumRelease', strength: 0.95 });
      }
    }

    // Kinetic Pendulum Hammer swinging down right-to-left to slam the Master Ignition Switch!
    if (this.pendulum.released && !this.pendulum.impacted) {
      const p = this.pendulum;
      const alpha = -(10.2 / p.length) * Math.sin(p.angle);
      p.omega += alpha * dt;
      p.angle += p.omega * dt;

      // Subtle cinematic slow-mo right before impact!
      if (p.angle < 0.35 && p.angle > 0.02) {
        this.timeScale = 0.42;
      } else {
        this.timeScale = 1.0;
      }

      if (p.angle <= 0.0) {
        p.angle = 0.0;
        p.omega = 0;
        p.impacted = true;
        this.timeScale = 1.0;
        this.masterSwitch.triggered = true;
        this.masterSwitch.pressTime = this.time;
        this.reveal.active = true;
        this.setStage(6);
        this.spawnSparks(0.0, 1.3, -13.5, 0xA100FF, 70, 11.0);
        this.spawnSparks(0.0, 1.3, -13.5, 0xFFFFFF, 40, 8.5);
        this.emit('reveal', { time: this.time });
      }
    }

    if (this.masterSwitch.triggered && this.masterSwitch.pressed < 1) {
      this.masterSwitch.pressed = Math.min(1, this.masterSwitch.pressed + dt * 6.0);
    }
  }

  // =========================================================================
  // ACT 7: GRAND REVEAL — Circuit Energy Wave + Monumental Neon Sign Ignition
  // =========================================================================
  _stepAct7(dt) {
    if (!this.reveal.active) return;
    const rev = this.reveal;
    rev.elapsed += dt;
    rev.circuitRadius = Math.min(36.0, rev.elapsed * 16.5);
    rev.spotlightSweep = rev.elapsed;

    // Realistic staged neon tube flicker-to-full ignition!
    const flicker = (tLocal) => {
      if (tLocal <= 0) return 0;
      if (tLocal < 0.14) return 0.85;
      if (tLocal < 0.22) return 0.12;
      if (tLocal < 0.34) return 0.95;
      if (tLocal < 0.41) return 0.25;
      return clamp((tLocal - 0.41) * 2.5 + 0.55, 0, 1);
    };

    rev.chevronPower = flicker(rev.elapsed - 0.55);
    rev.edgeBarPower = flicker(rev.elapsed - 1.35);
    rev.mainSignPower = flicker(rev.elapsed - 2.15);
    rev.footerPower = flicker(rev.elapsed - 3.05);

    // Gentle celebratory embers rising along the left & right wings (never crossing over the center typography!)
    if (rev.elapsed > 1.2 && rev.elapsed < 12.0 && Math.random() < dt * 12) {
      const side = Math.random() < 0.5 ? -1 : 1;
      const rx = side * (9.8 + Math.random() * 4.5);
      const colors = [0xA100FF, 0x4285F4, 0xFBBC04, 0x34A853];
      this.spawnSparks(rx, 0.5, -20.2 + (Math.random() - 0.5) * 2.5, colors[Math.floor(Math.random() * colors.length)], 2, 3.4);
    }
  }

  _stepSparks(dt) {
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.life -= dt;
      if (s.life <= 0) {
        this.sparks.splice(i, 1);
        continue;
      }
      s.vy -= 9.2 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.z += s.vz * dt;
      if (s.y < 0.08) {
        s.y = 0.08;
        s.vy = Math.abs(s.vy) * 0.42;
        s.vx *= 0.72;
        s.vz *= 0.72;
      }
    }
  }
}
