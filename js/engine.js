/* ═══════════════════════════════════════════════════════════
   SEEDS OF TOMORROW — Shared Engine
   Particle system, scroll lights, reveal animations
   Inspired by richardmattka.com prototypes aesthetic
   ═══════════════════════════════════════════════════════════ */

// ─── CONFIG ───
const SOT = {
  particles: { count: 5000, nebula: 400, speed: 0.02 },
  lights: { count: 3, blur: 120, maxOpacity: 0.12 },
  colors: {
    lava: 0xFF5500, sig: 0x00D4FF, leaf: 0x00FF87,
    star: 0xE8EEF8, gold: 0xFFB84A
  }
};

// ─── THREE.JS SCENE ───
let renderer, scene, camera, clock;
let starField, nebulaField;
let mouseX = 0, mouseY = 0, targetX = 0, targetY = 0;
let scrollPos = 0;
let earthMesh, marsMesh, cloudsMesh;

function initScene(config = {}) {
  const canvas = document.getElementById('space-canvas');
  if (!canvas) return;

  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(innerWidth, innerHeight);

  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 1000);
  camera.position.z = 5;
  clock = new THREE.Clock();

  // Stars
  const starGeo = new THREE.BufferGeometry();
  const starCount = SOT.particles.count;
  const positions = new Float32Array(starCount * 3);
  const starSizes = new Float32Array(starCount);
  for (let i = 0; i < starCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 200;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 200;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 200;
    starSizes[i] = Math.random() * 0.08 + 0.03;
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  starField = new THREE.Points(starGeo, new THREE.PointsMaterial({
    color: SOT.colors.star, size: 0.07, sizeAttenuation: true,
    transparent: true, opacity: 0.8
  }));
  scene.add(starField);

  // Nebula particles (colored)
  const nebGeo = new THREE.BufferGeometry();
  const nc = SOT.particles.nebula;
  const np = new Float32Array(nc * 3), ncol = new Float32Array(nc * 3);
  for (let i = 0; i < nc; i++) {
    const r = Math.random() * 90 + 15;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(Math.random() * 2 - 1);
    np[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    np[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    np[i * 3 + 2] = r * Math.cos(phi);
    const t = Math.random();
    if (t < 0.33) { ncol[i * 3] = 1; ncol[i * 3 + 1] = 0.33; ncol[i * 3 + 2] = 0; }
    else if (t < 0.66) { ncol[i * 3] = 0; ncol[i * 3 + 1] = 0.83; ncol[i * 3 + 2] = 1; }
    else { ncol[i * 3] = 0; ncol[i * 3 + 1] = 1; ncol[i * 3 + 2] = 0.53; }
  }
  nebGeo.setAttribute('position', new THREE.BufferAttribute(np, 3));
  nebGeo.setAttribute('color', new THREE.BufferAttribute(ncol, 3));
  nebulaField = new THREE.Points(nebGeo, new THREE.PointsMaterial({
    vertexColors: true, size: 0.22, sizeAttenuation: true,
    transparent: true, opacity: 0.15
  }));
  scene.add(nebulaField);

  // Ambient + Sun
  scene.add(new THREE.AmbientLight(0x0A0A1A, 1.2));
  const sun = new THREE.DirectionalLight(0xFFF5DD, 2.2);
  sun.position.set(-12, 6, 8);
  scene.add(sun);

  // Add celestial bodies based on page config
  if (config.earth !== false) {
    const earthGeo = new THREE.SphereGeometry(2.2, 64, 64);
    const earthMat = new THREE.MeshStandardMaterial({ color: 0x0C2A5A, roughness: 0.8, metalness: 0.05 });
    earthMesh = new THREE.Mesh(earthGeo, earthMat);
    earthMesh.position.set(config.earthPos || [-8, 1, -7]);
    earthMesh.position.set(-8, 1, -7);

    // Volcanic cloud layer
    const cloudGeo = new THREE.SphereGeometry(2.26, 32, 32);
    const cloudMat = new THREE.MeshStandardMaterial({ color: 0x884422, transparent: true, opacity: 0.18, roughness: 1 });
    cloudsMesh = new THREE.Mesh(cloudGeo, cloudMat);
    earthMesh.add(cloudsMesh);

    // Ash layer
    const ashGeo = new THREE.SphereGeometry(2.35, 32, 32);
    const ashMat = new THREE.MeshStandardMaterial({ color: 0x3A3A4A, transparent: true, opacity: 0.12, roughness: 1 });
    earthMesh.add(new THREE.Mesh(ashGeo, ashMat));

    scene.add(earthMesh);

    // Lava glow
    const lavaLight = new THREE.PointLight(0xFF4400, 1.2, 12);
    lavaLight.position.set(-7, 2, -5);
    scene.add(lavaLight);
  }

  if (config.mars !== false) {
    const marsGeo = new THREE.SphereGeometry(1.8, 48, 48);
    const marsMat = new THREE.MeshStandardMaterial({ color: 0xC1440E, roughness: 0.88, metalness: 0 });
    marsMesh = new THREE.Mesh(marsGeo, marsMat);
    marsMesh.position.set(9, -2, -8);
    scene.add(marsMesh);
  }

  // Green forest glow (signature element)
  if (config.forestGlow !== false) {
    const forestLight = new THREE.PointLight(0x00FF87, 0.6, 20);
    forestLight.position.set(0, -3, -4);
    scene.add(forestLight);
  }

  // Events
  document.addEventListener('mousemove', e => {
    mouseX = (e.clientX / innerWidth - 0.5) * 2;
    mouseY = -(e.clientY / innerHeight - 0.5) * 2;
  });
  window.addEventListener('scroll', () => scrollPos = window.scrollY);
  window.addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  });

  animate();
}

function animate() {
  requestAnimationFrame(animate);
  if (!renderer) return;
  const t = clock.getElapsedTime();

  targetX += (mouseX - targetX) * 0.035;
  targetY += (mouseY - targetY) * 0.035;

  camera.position.x = targetX * 0.7;
  camera.position.y = targetY * 0.4 + scrollPos * 0.0004;
  camera.lookAt(0, 0, 0);

  if (earthMesh) {
    earthMesh.rotation.y = t * 0.05;
    if (cloudsMesh) cloudsMesh.rotation.y = -t * 0.02;
  }
  if (marsMesh) marsMesh.rotation.y = t * 0.035;

  renderer.render(scene, camera);
}

// ─── SCROLL LIGHT ORBS ───
// Inspired by richardmattka.com: ambient light orbs that drift and pulse on scroll
function initScrollLights() {
  const colors = ['rgba(255,85,0,', 'rgba(0,212,255,', 'rgba(0,255,135,'];
  const orbs = [];

  for (let i = 0; i < SOT.lights.count; i++) {
    const orb = document.createElement('div');
    orb.className = 'glow-orb';
    const size = 200 + Math.random() * 300;
    orb.style.cssText = `
      width:${size}px;height:${size}px;
      background:radial-gradient(circle,${colors[i % 3]}0.15),${colors[i % 3]}0));
      left:${Math.random() * 100}vw;top:${Math.random() * 100}vh;
    `;
    document.body.appendChild(orb);
    orbs.push({
      el: orb, x: Math.random() * innerWidth, y: Math.random() * innerHeight,
      vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.2,
      baseY: Math.random() * innerHeight, phase: Math.random() * Math.PI * 2
    });
  }

  let lastScroll = 0;
  function updateOrbs() {
    const scrollDelta = (scrollPos - lastScroll) * 0.01;
    lastScroll += (scrollPos - lastScroll) * 0.05;
    const t = performance.now() * 0.001;

    orbs.forEach((o, i) => {
      o.x += o.vx + Math.sin(t * 0.3 + o.phase) * 0.4;
      o.y = o.baseY + scrollPos * (0.15 + i * 0.08) + Math.sin(t * 0.2 + o.phase) * 40;

      // Wrap horizontally
      if (o.x < -200) o.x = innerWidth + 200;
      if (o.x > innerWidth + 200) o.x = -200;

      const opacity = Math.min(SOT.lights.maxOpacity, Math.abs(scrollDelta) * 0.5 + 0.04);
      o.el.style.transform = `translate(${o.x}px, ${o.y}px)`;
      o.el.style.opacity = opacity;
    });

    requestAnimationFrame(updateOrbs);
  }
  updateOrbs();
}

// ─── REVEAL ON SCROLL ───
function initReveal() {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) e.target.classList.add('visible');
    });
  }, { threshold: 0.07, rootMargin: '0px 0px -50px 0px' });

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

// ─── PARALLAX SECTIONS ───
function initParallax() {
  const parallaxEls = document.querySelectorAll('[data-parallax]');
  if (!parallaxEls.length) return;

  function updateParallax() {
    parallaxEls.forEach(el => {
      const speed = parseFloat(el.dataset.parallax) || 0.3;
      const rect = el.getBoundingClientRect();
      const offset = (rect.top - innerHeight / 2) * speed;
      el.style.transform = `translateY(${offset}px)`;
    });
    requestAnimationFrame(updateParallax);
  }
  updateParallax();
}

// ─── ACTIVE NAV TRACKING ───
function initNavTracking() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-links a');

  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(s => {
      if (scrollPos >= s.offsetTop - 120) current = s.id;
    });
    navLinks.forEach(a => {
      const href = a.getAttribute('href');
      if (href && href.includes('#')) {
        const hash = href.split('#')[1];
        a.classList.toggle('active', hash === current);
      }
    });
  });
}

// ─── C418-STYLE AMBIENT AUDIO ───
let audioCtx = null, isAudioOn = false;
let masterGain, reverbNode, ambientOscs = [], noteTimeout = null;

const C418_NOTES = [
  130.81, 155.56, 174.61, 196.00, 233.08,
  261.63, 311.13, 349.23, 392.00, 466.16,
  523.25, 622.25, 698.46, 784.00,
];
const MOTIFS = [
  [261.63, 392.00], [261.63, 349.23], [392.00, 523.25],
  [174.61, 261.63], [233.08, 349.23], [130.81, 196.00],
  [196.00, 261.63, 349.23], [261.63], [392.00], [174.61]
];

function buildReverb(ctx) {
  const conv = ctx.createConvolver();
  const len = ctx.sampleRate * 4;
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let i = 0; i < 2; i++) {
    const d = buf.getChannelData(i);
    for (let j = 0; j < len; j++) d[j] = (Math.random() * 2 - 1) * Math.pow(1 - j / len, 1.8);
  }
  conv.buffer = buf;
  return conv;
}

function createNote(freq, vol, dur, delay = 0) {
  if (!audioCtx || !isAudioOn) return;
  const o = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  const f = audioCtx.createBiquadFilter();
  f.type = 'lowpass'; f.frequency.value = freq * 3.5; f.Q.value = 0.8;
  o.type = 'sine'; o.frequency.value = freq;
  const t = audioCtx.currentTime + delay;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.06);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(f); f.connect(g); g.connect(reverbNode); g.connect(masterGain);
  o.start(t); o.stop(t + dur + 0.1);
}

function playPhrase() {
  if (!isAudioOn) return;
  const motif = MOTIFS[Math.floor(Math.random() * MOTIFS.length)];
  let t = 0;
  motif.forEach(freq => {
    createNote(freq, 0.06 + Math.random() * 0.04, 2.5 + Math.random() * 3.5, t);
    if (Math.random() > 0.7) createNote(freq * 2, 0.02, 3, t + 0.02);
    t += 0.6 + Math.random() * 1.2;
  });
}

function scheduleMusic() {
  if (!isAudioOn) return;
  noteTimeout = setTimeout(() => {
    if (!isAudioOn) return;
    playPhrase();
    scheduleMusic();
  }, (20 + Math.random() * 60) * 1000);
}

function initAudio() {
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  masterGain = audioCtx.createGain(); masterGain.gain.value = 0.7;
  reverbNode = buildReverb(audioCtx);
  reverbNode.connect(masterGain); masterGain.connect(audioCtx.destination);
  // Drone
  [[65.41, 0.018], [98.00, 0.012]].forEach(([freq, vol]) => {
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    const lfo = audioCtx.createOscillator(), lfog = audioCtx.createGain();
    o.type = 'sine'; o.frequency.value = freq;
    lfo.type = 'sine'; lfo.frequency.value = 0.04 + Math.random() * 0.03;
    lfog.gain.value = freq * 0.002;
    lfo.connect(lfog); lfog.connect(o.frequency);
    g.gain.value = vol; o.connect(g); g.connect(reverbNode);
    o.start(); lfo.start(); ambientOscs.push(o, lfo);
  });
  setTimeout(playPhrase, 3000);
  scheduleMusic();
}

function toggleAudio() {
  const btn = document.getElementById('btn-audio');
  if (!btn) return;
  if (!audioCtx) { initAudio(); isAudioOn = true; }
  else {
    if (isAudioOn) {
      ambientOscs.forEach(o => { try { o.stop(); } catch (e) {} });
      ambientOscs = []; clearTimeout(noteTimeout);
      audioCtx.close(); audioCtx = null; isAudioOn = false;
    } else { initAudio(); isAudioOn = true; }
  }
  btn.classList.toggle('on', isAudioOn);
}

// Click note
function playClickNote() {
  if (!audioCtx || !isAudioOn) return;
  const freq = C418_NOTES[Math.floor(Math.random() * C418_NOTES.length)];
  createNote(freq, 0.07, 1.2);
}

// ─── CLICK PARTICLES ───
function initClickParticles() {
  document.addEventListener('click', e => {
    const cols = ['#FF5500', '#00D4FF', '#00FF87', '#FFB84A', '#ffffff'];
    for (let i = 0; i < 7; i++) {
      const p = document.createElement('div');
      p.style.cssText = `
        position:fixed;width:3px;height:3px;border-radius:50%;
        pointer-events:none;z-index:9997;
        left:${e.clientX}px;top:${e.clientY}px;
        background:${cols[Math.floor(Math.random() * cols.length)]};
        animation:click-particle .7s ease-out forwards;
        --dx:${Math.cos(Math.PI * 2 * i / 7) * (25 + Math.random() * 35)}px;
        --dy:${Math.sin(Math.PI * 2 * i / 7) * (25 + Math.random() * 35)}px;
      `;
      document.body.appendChild(p);
      setTimeout(() => p.remove(), 900);
    }
    if (audioCtx && isAudioOn) playClickNote();
  });

  // Inject keyframe if not present
  if (!document.getElementById('sot-particles-style')) {
    const style = document.createElement('style');
    style.id = 'sot-particles-style';
    style.textContent = `
      @keyframes click-particle {
        0% { opacity:1; transform:translate(0,0) scale(1); }
        100% { opacity:0; transform:translate(var(--dx),var(--dy)) scale(0); }
      }
    `;
    document.head.appendChild(style);
  }
}

// ─── AUDIO CONTROLS HTML ───
function injectAudioControl() {
  const ctrl = document.createElement('div');
  ctrl.id = 'actl';
  ctrl.style.cssText = 'position:fixed;bottom:2rem;right:2rem;z-index:500;';
  ctrl.innerHTML = `
    <button class="abn" id="btn-audio" onclick="toggleAudio()" title="Toggle Ambient"
      style="background:rgba(7,12,24,.94);border:1px solid rgba(255,85,0,.22);
        backdrop-filter:blur(20px);color:var(--muted);cursor:pointer;transition:all .3s;
        display:flex;align-items:center;justify-content:center;width:52px;height:52px;
        position:relative;overflow:hidden;">
      <svg width="26" height="26" viewBox="0 0 26 26" fill="none" style="position:relative;z-index:1;">
        <circle cx="13" cy="13" r="10" stroke="currentColor" stroke-width="1" fill="none"/>
        <circle cx="13" cy="13" r="2.2" fill="currentColor" opacity=".65"/>
        <path d="M9.5 9.5C9.5 6.8 16.5 6.8 16.5 13C16.5 19.2 9.5 19.2 9.5 16.5" stroke="currentColor" stroke-width="1.1" fill="none"/>
      </svg>
    </button>
  `;
  document.body.appendChild(ctrl);
}

// ─── MASTER INIT ───
function initSOT(config = {}) {
  // Loader
  const loader = document.getElementById('loader');
  if (loader) {
    setTimeout(() => {
      loader.style.opacity = '0';
      setTimeout(() => loader.style.display = 'none', 800);
    }, 1200);
  }

  initScene(config);
  initScrollLights();
  initReveal();
  initParallax();
  initNavTracking();
  initClickParticles();
  injectAudioControl();
}

// Auto-init on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  const pageConfig = window.SOT_CONFIG || {};
  initSOT(pageConfig);
});
