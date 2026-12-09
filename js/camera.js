/**
 * Cinematic Director Camera — Second-Order Critically Damped Cinema Rig
 * Eliminates acceleration kinks & phase-transition stutters across all 7 Acts
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// Second-order critically damped spring (velocity-continuous, zero sudden jerks!)
function smoothDampVec3(current, target, velocity, smoothTime, dt) {
  const omega = 2.0 / Math.max(0.05, smoothTime);
  const x = omega * dt;
  const exp = 1.0 / (1.0 + x + 0.48 * x * x + 0.235 * x * x * x);

  const dx = current.x - target.x;
  const dy = current.y - target.y;
  const dz = current.z - target.z;

  const tx = (velocity.x + omega * dx) * dt;
  const ty = (velocity.y + omega * dy) * dt;
  const tz = (velocity.z + omega * dz) * dt;

  velocity.x = (velocity.x - omega * tx) * exp;
  velocity.y = (velocity.y - omega * ty) * exp;
  velocity.z = (velocity.z - omega * tz) * exp;

  current.x = target.x + (dx + tx) * exp;
  current.y = target.y + (dy + ty) * exp;
  current.z = target.z + (dz + tz) * exp;
}

export class CameraDirector {
  constructor(camera, domElement) {
    this.camera = camera;
    this.mode = 'director'; // 'director' | 'orbit' | 'overview'

    this.controls = new OrbitControls(camera, domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.maxPolarAngle = Math.PI * 0.485;
    this.controls.minDistance = 4;
    this.controls.maxDistance = 68;
    this.controls.enabled = false;

    this.currentPos = camera.position.clone();
    this.currentTarget = new THREE.Vector3(-21.5, 10.6, 11.2);
    this.posVel = new THREE.Vector3();
    this.tgtVel = new THREE.Vector3();
    this.desiredPos = this.currentPos.clone();
    this.desiredTarget = this.currentTarget.clone();

    // Spring-damped subtle impact camera impulse + smooth cinematic FOV breathing
    this.shakeIntensity = 0;
    this.shakePhase = 0;
    this.currentFov = camera.fov;
  }

  triggerImpulse(strength = 0.05) {
    this.shakeIntensity = Math.min(0.26, Math.max(this.shakeIntensity, strength));
  }

  setMode(mode) {
    this.mode = mode;
    this.controls.enabled = mode === 'orbit';
    if (mode === 'orbit') {
      this.controls.target.copy(this.currentTarget);
      this.controls.update();
    }
  }

  cycleMode() {
    const order = ['director', 'orbit', 'overview'];
    const next = order[(order.indexOf(this.mode) + 1) % order.length];
    this.setMode(next);
    return next;
  }

  snapToState(phys) {
    this._computeTargets(phys);
    this.currentPos.copy(this.desiredPos);
    this.currentTarget.copy(this.desiredTarget);
    this.posVel.set(0, 0, 0);
    this.tgtVel.set(0, 0, 0);
    this.shakeIntensity = 0;
    this.currentFov = this._desiredFov(phys);
    this.camera.fov = this.currentFov;
    this.camera.updateProjectionMatrix();
    this.camera.position.copy(this.currentPos);
    this.camera.lookAt(this.currentTarget);
  }

  _desiredFov(phys) {
    if (this.mode === 'overview') return 46;
    if (phys.stage === 6) {
      // Majestic cinema lens widen (42° -> 48°) across the Grand Reveal crane pull-back!
      const pull = Math.min(1, phys.reveal.elapsed / 5.5);
      const smooth = pull * pull * (3 - 2 * pull);
      return 42.5 + smooth * 5.8;
    }
    if (phys.stage === 5 && phys.pendulum.released) return 41.5; // intense focus on pendulum strike
    if (phys.stage === 4) return 42.5;
    return 44.0;
  }

  _computeTargets(phys) {
    const orb = phys.orb;

    if (this.mode === 'overview') {
      const ang = phys.time * 0.07;
      this.desiredPos.set(Math.sin(ang) * 14, 24.5, 24.0);
      this.desiredTarget.set(-2.5, 4.5, -5.5);
      return;
    }

    // ACT 1: Continuous unified dolly across drop -> wave chute -> ballistic leap (zero phase jumps!)
    if (phys.stage === 0) {
      const progress = Math.min(1, Math.max(0, (orb.x + 24.0) / 13.0));
      this.desiredPos.set(
        orb.x + 3.6 - progress * 0.9,
        Math.max(7.2, orb.y + 2.4),
        orb.z + 10.6 - progress * 1.1
      );
      this.desiredTarget.set(
        orb.x + 1.4,
        Math.max(4.4, orb.y - 0.1),
        orb.z - 1.2
      );
      return;
    }

    if (phys.stage === 1) {
      if (!phys.elevator.triggered) {
        let leadIdx = 0;
        for (let i = 0; i < phys.dominoes.length; i++) {
          if (phys.dominoes[i].falling) leadIdx = i;
        }
        const lead = phys.dominoes[leadIdx];
        this.desiredPos.set(lead.x + 2.2, 5.8, lead.z + 11.4);
        this.desiredTarget.set(lead.x + 0.4, 3.2, lead.z);
      } else {
        const ey = phys.elevator.orbY;
        this.desiredPos.set(9.8, ey + 2.4, 16.5);
        this.desiredTarget.set(3.8, ey, 8.2);
      }
      return;
    }

    if (phys.stage === 2) {
      if (orb.phase === 'helix') {
        const ang = 1.05 + orb.u * 0.95;
        this.desiredPos.set(9.5 + Math.cos(ang) * 13.4, Math.max(7.2, orb.y + 2.4), 6.0 + Math.sin(ang) * 13.4);
        this.desiredTarget.set(9.5, 7.6, 4.4);
      } else {
        this.desiredPos.set(17.8, 7.6, 1.5);
        this.desiredTarget.set(10.8, 3.6, -2.5);
      }
      return;
    }

    if (phys.stage === 3) {
      const driftX = (orb.x - 2.0) * 0.22;
      const driftZ = (orb.z + 5.5) * 0.14;
      this.desiredPos.set(2.1 + driftX, 10.6, 7.4 + driftZ);
      this.desiredTarget.set(1.8 + driftX * 0.6, 3.6, -6.5 + driftZ * 0.4);
      return;
    }

    if (phys.stage === 4) {
      this.desiredPos.set(-10.3, 6.2, 5.2);
      this.desiredTarget.set(-10.5, 4.1, -7.2);
      return;
    }

    if (phys.stage === 5) {
      if (!phys.pendulum.released) {
        const camX = -3.8 + (orb.u - 0.5) * 1.2;
        this.desiredPos.set(camX, 5.8, -1.6);
        this.desiredTarget.set(-4.6, 4.9, -13.5);
      } else {
        this.desiredPos.set(5.6, 5.4, -4.6);
        this.desiredTarget.set(0.0, 3.2, -13.5);
      }
      return;
    }

    // ACT 7: GRAND REVEAL — Pure Cinema unobstructed crane pull-back
    const el = phys.reveal.elapsed;
    const pull = Math.min(1, el / 5.5);
    const smooth = pull * pull * (3 - 2 * pull);
    const sway = Math.sin(el * 0.35) * 1.1 * smooth;

    this.desiredPos.set(
      sway,
      7.4 + smooth * 6.4,
      -5.5 + smooth * 14.0
    );
    this.desiredTarget.set(
      0,
      8.4 + smooth * 4.0,
      -22.2
    );
  }

  update(dt, phys) {
    if (this.mode === 'orbit') {
      this.controls.update();
      return;
    }

    this._computeTargets(phys);

    const posSmooth = phys.stage === 6 ? 0.85 : phys.stage === 0 ? 0.55 : 0.48;
    const tgtSmooth = phys.stage === 6 ? 0.72 : phys.stage === 0 ? 0.42 : 0.38;

    smoothDampVec3(this.currentPos, this.desiredPos, this.posVel, posSmooth, dt);
    smoothDampVec3(this.currentTarget, this.desiredTarget, this.tgtVel, tgtSmooth, dt);

    // Smooth cinematic FOV breathing
    const targetFov = this._desiredFov(phys);
    const nextFov = this.currentFov + (targetFov - this.currentFov) * (1 - Math.exp(-2.2 * dt));
    if (Math.abs(nextFov - this.camera.fov) > 0.005) {
      this.currentFov = nextFov;
      this.camera.fov = nextFov;
      this.camera.updateProjectionMatrix();
    }

    // Damped high-frequency tactile impact punch (Pendulum slam, Boost Gate, Pinball bumpers, SOC deflects)
    if (this.shakeIntensity > 0.001) {
      this.shakePhase += dt * 44.0;
      const sx = Math.sin(this.shakePhase * 1.13) * this.shakeIntensity;
      const sy = Math.cos(this.shakePhase * 1.67) * this.shakeIntensity * 0.85;
      this.camera.position.set(this.currentPos.x + sx, this.currentPos.y + sy, this.currentPos.z);
      this.shakeIntensity *= Math.exp(-7.5 * dt);
    } else {
      this.camera.position.copy(this.currentPos);
    }
    this.camera.lookAt(this.currentTarget);
  }
}
