/**
 * The Greater Than Machine — Main Application Controller
 * Orchestrates 1,000 Hz Physics, PBR+Reflector+4xMSAA Scene, Cinema Camera,
 * Keynote Loop Mode & Clean-Feed 60fps WebM Video Export
 */

import { GoldbergPhysics, FIXED_DT, TOTAL_DURATION } from './physics.js';
import { CinemaScene } from './scene.js';
import { CameraDirector } from './camera.js';

const canvas = document.getElementById('cinema-canvas');
const phys = new GoldbergPhysics();
const scene = new CinemaScene(canvas);
const director = new CameraDirector(scene.camera, canvas);

// UI elements
const introCurtain = document.getElementById('intro-curtain');
const fadeCurtain = document.getElementById('fade-curtain');
const btnIgnite = document.getElementById('btn-ignite');
const btnPlay = document.getElementById('btn-play');
const iconPlay = document.getElementById('icon-play');
const iconPause = document.getElementById('icon-pause');
const btnRestart = document.getElementById('btn-restart');
const btnCamera = document.getElementById('btn-camera');
const btnHud = document.getElementById('btn-hud');
const btnLoop = document.getElementById('btn-loop');
const btnRecord = document.getElementById('btn-record');
const recFloatingPill = document.getElementById('rec-floating-pill');
const simStepsEl = document.getElementById('sim-steps');
const simTimeEl = document.getElementById('sim-time');
const simStageNumEl = document.getElementById('sim-stage-num');
const progressFillEl = document.getElementById('progress-fill');
const stageButtons = Array.from(document.querySelectorAll('.stage-btn'));
const toastEl = document.getElementById('toast');

let playing = false;
let accumulator = 0;
let lastFrameTime = null;
let smoothedDt = 1 / 60;
let hudVisible = true;
let hudBeforeRecord = true;
let loopMode = false;
let loopingResetting = false;
let toastTimeout = null;
let mediaRecorder = null;
let recordedChunks = [];

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toastEl.classList.remove('show'), 2600);
}

function setHudVisible(visible) {
  hudVisible = visible;
  document.body.classList.toggle('hud-hidden', !visible);
  btnHud.querySelector('.btn-label').textContent = visible ? 'HUD: ON' : 'HUD: OFF';
}

function setLoopMode(enabled) {
  loopMode = enabled;
  btnLoop.classList.toggle('active-toggle', enabled);
  btnLoop.querySelector('.btn-label').textContent = enabled ? 'LOOP: ON' : 'LOOP: OFF';
}

function updateStageNav(stageIdx) {
  simStageNumEl.textContent = String(stageIdx + 1).padStart(2, '0');
  stageButtons.forEach((btn, i) => {
    btn.classList.toggle('active', i === stageIdx);
    btn.classList.toggle('completed', i < stageIdx);
  });
}

function syncPlayIcons() {
  iconPlay.style.display = playing ? 'none' : 'block';
  iconPause.style.display = playing ? 'block' : 'none';
}

function formatClock(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${s.toFixed(1).padStart(4, '0')}`;
}

function startExperience() {
  introCurtain.classList.add('hidden');
  playing = true;
  syncPlayIcons();
  lastFrameTime = null;
  accumulator = 0;
}

function restartExperience() {
  phys.reset();
  scene.clearOrbTrail();
  accumulator = 0;
  lastFrameTime = null;
  scene.sync(phys);
  director.snapToState(phys);
  updateStageNav(0);
  playing = true;
  syncPlayIcons();
}

// Subscribe Scene Ripples, Camera Impact Punches & Stage Nav to 1,000 Hz Physics Events!
phys.onEvent((type, data) => {
  scene.handlePhysicsEvent(type, data);
  if (type === 'stageChange') {
    updateStageNav(data.stage);
  } else if (type === 'reveal') {
    director.triggerImpulse(0.22); // Weighty cinema impact punch when the Pendulum slams Master Switch!
  } else if (type === 'bumper') {
    director.triggerImpulse(0.032);
  } else if (type === 'shieldDeflect') {
    director.triggerImpulse(0.038);
  } else if (type === 'impact' && (data.kind === 'boostGate' || data.kind === 'bridgeLaunch' || data.kind === 'pinballLaunch')) {
    director.triggerImpulse(0.048);
  }
});

// UI Button Handlers
btnIgnite.addEventListener('click', () => startExperience());

btnPlay.addEventListener('click', () => {
  playing = !playing;
  syncPlayIcons();
});

btnRestart.addEventListener('click', () => {
  restartExperience();
  showToast('Chain reaction reset to Step 0');
});

btnCamera.addEventListener('click', () => {
  const next = director.cycleMode();
  const labels = { director: 'CAM: DIRECTOR', orbit: 'CAM: FREE ORBIT', overview: 'CAM: OVERVIEW' };
  btnCamera.querySelector('.btn-label').textContent = labels[next];
  showToast(next === 'orbit' ? 'Drag to orbit · Scroll to zoom' : `Camera: ${next.toUpperCase()}`);
});

btnHud.addEventListener('click', () => {
  setHudVisible(!hudVisible);
});

btnLoop.addEventListener('click', () => {
  setLoopMode(!loopMode);
  showToast(loopMode ? 'Keynote Loop ON — auto-fades & replays seamlessly' : 'Keynote Loop OFF');
});

stageButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const idx = Number(btn.dataset.stage);
    scene.clearOrbTrail();
    phys.seekToStage(idx);
    scene.sync(phys);
    director.snapToState(phys);
    updateStageNav(phys.stage);
    introCurtain.classList.add('hidden');
    playing = true;
    syncPlayIcons();
  });
});

// Built-in Clean-Feed 60fps Canvas WebM Video Recorder (auto-hides HUD for borderless cinema!)
function toggleRecording() {
  if (mediaRecorder && mediaRecorder.state === 'recording') {
    mediaRecorder.stop();
    return;
  }
  if (!canvas.captureStream || typeof MediaRecorder === 'undefined') {
    showToast('Video recording not supported in this browser');
    return;
  }
  try {
    hudBeforeRecord = hudVisible;
    setHudVisible(false);
    recFloatingPill.classList.add('visible');

    const videoStream = canvas.captureStream(60);
    const mimeOptions = [
      'video/webm;codecs=vp9',
      'video/webm;codecs=vp8',
      'video/webm',
    ];
    const mimeType = mimeOptions.find((m) => MediaRecorder.isTypeSupported(m)) || '';
    recordedChunks = [];
    mediaRecorder = new MediaRecorder(
      videoStream,
      mimeType ? { mimeType, videoBitsPerSecond: 12_000_000 } : undefined
    );

    mediaRecorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) recordedChunks.push(e.data);
    };
    mediaRecorder.onstop = () => {
      btnRecord.classList.remove('recording');
      btnRecord.querySelector('.btn-label').textContent = 'RECORD';
      recFloatingPill.classList.remove('visible');
      setHudVisible(hudBeforeRecord);

      const blob = new Blob(recordedChunks, { type: mimeType || 'video/webm' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'accenture-edge-google-business-group-goldberg.webm';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      showToast('Saved clean-feed 60fps WebM video!');
    };

    restartExperience();
    mediaRecorder.start(250);
    btnRecord.classList.add('recording');
    btnRecord.querySelector('.btn-label').textContent = 'STOP REC';
  } catch (err) {
    console.error(err);
    recFloatingPill.classList.remove('visible');
    setHudVisible(hudBeforeRecord);
    showToast('Could not start video recording');
  }
}

btnRecord.addEventListener('click', toggleRecording);
recFloatingPill.addEventListener('click', toggleRecording);

// Keyboard Shortcuts
window.addEventListener('keydown', (e) => {
  if (e.code === 'Space') {
    e.preventDefault();
    if (!introCurtain.classList.contains('hidden')) startExperience();
    else btnPlay.click();
  } else if (e.key === 'r' || e.key === 'R') {
    restartExperience();
  } else if (e.key === 'h' || e.key === 'H') {
    btnHud.click();
  } else if (e.key === 'l' || e.key === 'L') {
    btnLoop.click();
  } else if (e.key === 'c' || e.key === 'C') {
    btnCamera.click();
  } else if (e.key >= '1' && e.key <= '7') {
    const idx = Number(e.key) - 1;
    stageButtons[idx]?.click();
  }
});

window.addEventListener('resize', () => {
  scene.resize(window.innerWidth, window.innerHeight);
});

// Expose debug handle for automated inspection & stage timing verification
window.__goldberg = {
  phys,
  scene,
  director,
  seekToTime: (t) => {
    scene.clearOrbTrail();
    phys.seekToTime(t);
    scene.sync(phys);
    director.snapToState(phys);
    updateStageNav(phys.stage);
  },
  seekToStage: (idx) => {
    scene.clearOrbTrail();
    phys.seekToStage(idx);
    scene.sync(phys);
    director.snapToState(phys);
    updateStageNav(phys.stage);
  },
  setHud: (visible) => setHudVisible(visible),
  setLoop: (enabled) => setLoopMode(enabled),
};

// Initial scene setup, GPU shader/MSAA prewarm & URL param support (?autoplay=1&kiosk=1&stage=0)
scene.sync(phys);
director.snapToState(phys);
scene.prewarm();
updateStageNav(0);

const params = new URLSearchParams(window.location.search);
if (params.has('stage')) {
  const s = Number(params.get('stage'));
  if (!Number.isNaN(s)) {
    phys.seekToStage(s);
    scene.sync(phys);
    director.snapToState(phys);
    updateStageNav(phys.stage);
  }
}
if (params.get('kiosk') === '1') {
  setLoopMode(true);
  setHudVisible(false);
  startExperience();
} else if (params.get('autoplay') === '1') {
  startExperience();
}

// Seamless Keynote Fade-to-Black Loop Handler
function triggerKeynoteLoopRestart() {
  if (loopingResetting) return;
  loopingResetting = true;
  fadeCurtain.classList.add('active');
  setTimeout(() => {
    restartExperience();
    setTimeout(() => {
      fadeCurtain.classList.remove('active');
      loopingResetting = false;
    }, 120);
  }, 900);
}

// Main 60fps render loop driving 1,000 Hz fixed-timestep physics (jitter-free smoothed frame pacing)
function animate(now) {
  requestAnimationFrame(animate);

  if (lastFrameTime === null) {
    lastFrameTime = now;
    scene.render();
    return;
  }

  const instantDt = Math.min(0.033, Math.max(0.001, (now - lastFrameTime) / 1000));
  lastFrameTime = now;
  smoothedDt += (instantDt - smoothedDt) * 0.25;
  const frameDt = smoothedDt;

  if (playing) {
    accumulator += frameDt * phys.timeScale;
    let substeps = 0;
    const maxSubsteps = 36;
    while (accumulator >= FIXED_DT && substeps < maxSubsteps) {
      phys.step();
      accumulator -= FIXED_DT;
      substeps++;
    }

    if (phys.time >= TOTAL_DURATION) {
      if (mediaRecorder && mediaRecorder.state === 'recording') {
        mediaRecorder.stop();
        playing = false;
        syncPlayIcons();
      } else if (loopMode) {
        triggerKeynoteLoopRestart();
      } else {
        playing = false;
        syncPlayIcons();
        showToast('Chain reaction complete · Press R to replay');
      }
    }
  }

  scene.sync(phys);
  director.update(frameDt, phys);
  scene.render();

  // Update telemetry HUD
  simStepsEl.textContent = String(phys.steps).padStart(6, '0');
  simTimeEl.textContent = formatClock(phys.time);
  progressFillEl.style.width = `${Math.min(100, (phys.time / TOTAL_DURATION) * 100).toFixed(2)}%`;
}

requestAnimationFrame(animate);
