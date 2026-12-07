const canvas = document.getElementById('bg-canvas');
const loginStage = document.getElementById('login-stage');
const card = document.getElementById('login-card');
const form = document.getElementById('login-form');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const togglePwBtn = document.getElementById('toggle-pw');
const statusMsg = document.getElementById('status-msg');
const flashOverlay = document.getElementById('flash-overlay');
const dashboardView = document.getElementById('dashboard-view');
const welcomeUser = document.getElementById('welcome-user');
const logoutBtn = document.getElementById('logout-btn');

// --- Three.js Scene Setup ---
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 180);
camera.position.set(0, 0, 6.5);

const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

// 1. Ambient 3D Core (Login Screen)
const coreGroup = new THREE.Group();
scene.add(coreGroup);

const knotGeo = new THREE.TorusKnotGeometry(1.55, 0.42, 120, 18);
const knotMat = new THREE.MeshBasicMaterial({
  color: 0x00f5ff,
  wireframe: true,
  transparent: true,
  opacity: 0.24
});
const knotMesh = new THREE.Mesh(knotGeo, knotMat);
coreGroup.add(knotMesh);

const shellGeo = new THREE.IcosahedronGeometry(2.65, 1);
const shellMat = new THREE.MeshBasicMaterial({
  color: 0xff2a85,
  wireframe: true,
  transparent: true,
  opacity: 0.14
});
const shellMesh = new THREE.Mesh(shellGeo, shellMat);
coreGroup.add(shellMesh);

// Deep Starfield Particles
const particleCount = 750;
const positions = new Float32Array(particleCount * 3);
for (let i = 0; i < particleCount; i++) {
  positions[i * 3] = (Math.random() - 0.5) * 26;
  positions[i * 3 + 1] = (Math.random() - 0.5) * 18;
  positions[i * 3 + 2] = 6 - Math.random() * 72;
}
const particlesGeo = new THREE.BufferGeometry();
particlesGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
const particlesMat = new THREE.PointsMaterial({
  color: 0x00f5ff,
  size: 0.05,
  transparent: true,
  opacity: 0.65
});
const particles = new THREE.Points(particlesGeo, particlesMat);
scene.add(particles);

// 2. Extended Blue Neon Power Cable & High-Speed Light Surge
const cableGroup = new THREE.Group();
cableGroup.visible = false;
scene.add(cableGroup);

const cableCurve = new THREE.CatmullRomCurve3([
  new THREE.Vector3(-4.2, -1.8, 4.4),
  new THREE.Vector3(-1.6, -0.7, 0.5),
  new THREE.Vector3(1.5, 0.8, -5.0),
  new THREE.Vector3(-1.4, -0.5, -11.5),
  new THREE.Vector3(1.6, 0.7, -18.5),
  new THREE.Vector3(-1.2, -0.4, -26.0),
  new THREE.Vector3(1.1, 0.5, -34.0),
  new THREE.Vector3(-0.7, -0.2, -42.0),
  new THREE.Vector3(0.4, 0.15, -50.0),
  new THREE.Vector3(0, 0, -58.0)
]);

// Outer Neon Blue Cable Sheath
const outerTubeGeo = new THREE.TubeGeometry(cableCurve, 420, 0.19, 20, false);
const outerTubeMat = new THREE.MeshBasicMaterial({
  color: 0x0066ff,
  transparent: true,
  opacity: 0.36
});
const outerTube = new THREE.Mesh(outerTubeGeo, outerTubeMat);
cableGroup.add(outerTube);

// Inner Electric Cyan Core Wire
const innerTubeGeo = new THREE.TubeGeometry(cableCurve, 420, 0.06, 14, false);
const innerTubeMat = new THREE.MeshBasicMaterial({
  color: 0x00f5ff,
  transparent: true,
  opacity: 0.92
});
const innerTube = new THREE.Mesh(innerTubeGeo, innerTubeMat);
cableGroup.add(innerTube);

// 16 Accelerator Energy Rings along the Extended Cable
const pulseRings = [];
const ringCount = 16;
for (let i = 0; i < ringCount; i++) {
  const t = (i + 1) / (ringCount + 1);
  const pt = cableCurve.getPointAt(t);
  const tangent = cableCurve.getTangentAt(t);

  const ringGeo = new THREE.TorusGeometry(0.38, 0.016, 12, 48);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x00aaff,
    transparent: true,
    opacity: 0.42
  });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.position.copy(pt);
  ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tangent);
  cableGroup.add(ring);
  pulseRings.push({ mesh: ring, t });
}

// High-Speed Traveling Light Bolt + Glowing Aura
const boltGroup = new THREE.Group();
cableGroup.add(boltGroup);

const headGeo = new THREE.SphereGeometry(0.24, 20, 20);
const headMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
const boltHead = new THREE.Mesh(headGeo, headMat);
boltGroup.add(boltHead);

const auraGeo = new THREE.SphereGeometry(0.62, 20, 20);
const auraMat = new THREE.MeshBasicMaterial({
  color: 0x00f5ff,
  transparent: true,
  opacity: 0.58
});
const boltAura = new THREE.Mesh(auraGeo, auraMat);
boltGroup.add(boltAura);

// 28 Trailing Light Nodes
const trailNodes = [];
for (let i = 0; i < 28; i++) {
  const scale = 1 - i / 29;
  const nodeGeo = new THREE.SphereGeometry(0.2 * scale, 12, 12);
  const nodeMat = new THREE.MeshBasicMaterial({
    color: i < 8 ? 0xb8feff : 0x0088ff,
    transparent: true,
    opacity: 0.88 * scale
  });
  const node = new THREE.Mesh(nodeGeo, nodeMat);
  cableGroup.add(node);
  trailNodes.push(node);
}

// --- State & Interactions ---
let targetX = 0;
let targetY = 0;
let spinBoost = 1;
let isCableSequence = false;
let surgeStartTime = 0;
let flashTriggered = false;
const SURGE_DURATION_MS = 5000; // 5-second extended travel sequence

window.addEventListener('mousemove', (e) => {
  if (isCableSequence) return;
  const nx = (e.clientX / window.innerWidth) * 2 - 1;
  const ny = (e.clientY / window.innerHeight) * 2 - 1;
  targetX = nx * 0.45;
  targetY = ny * 0.45;

  const rect = card.getBoundingClientRect();
  const relX = e.clientX - rect.left;
  const relY = e.clientY - rect.top;

  card.style.setProperty('--mx', `${relX}px`);
  card.style.setProperty('--my', `${relY}px`);

  const rotateY = (relX / rect.width - 0.5) * 14;
  const rotateX = (relY / rect.height - 0.5) * -14;
  card.style.transform = `rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
});

window.addEventListener('mouseleave', () => {
  targetX = 0;
  targetY = 0;
  card.style.transform = 'rotateX(0deg) rotateY(0deg)';
});

passwordInput.addEventListener('focus', () => {
  knotMat.color.setHex(0xff2a85);
  spinBoost = 2.4;
});

passwordInput.addEventListener('blur', () => {
  knotMat.color.setHex(0x00f5ff);
  spinBoost = 1;
});

togglePwBtn.addEventListener('click', () => {
  const hidden = passwordInput.type === 'password';
  passwordInput.type = hidden ? 'text' : 'password';
  passwordInput.classList.toggle('has-toggle', hidden);
  togglePwBtn.textContent = hidden ? 'HIDE' : 'SHOW';
});

function startCableSurge(userEmail) {
  isCableSequence = true;
  surgeStartTime = performance.now();
  flashTriggered = false;

  loginStage.classList.add('is-hidden');
  coreGroup.visible = false;
  cableGroup.visible = true;

  welcomeUser.textContent = `Logged in as ${userEmail}`;
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const email = emailInput.value.trim();
  const password = passwordInput.value.trim();

  if (!email || !email.includes('@')) {
    statusMsg.textContent = 'Enter a valid email address.';
    emailInput.focus();
    return;
  }

  if (password.length < 6) {
    statusMsg.textContent = 'Password must be at least 6 characters.';
    passwordInput.focus();
    return;
  }

  statusMsg.textContent = '';
  startCableSurge(email);
});

logoutBtn.addEventListener('click', () => {
  dashboardView.classList.remove('visible');
  dashboardView.setAttribute('aria-hidden', 'true');

  isCableSequence = false;
  cableGroup.visible = false;
  coreGroup.visible = true;
  camera.fov = 60;
  camera.updateProjectionMatrix();
  camera.position.set(0, 0, 6.5);
  camera.lookAt(0, 0, 0);

  form.reset();
  loginStage.classList.remove('is-hidden');
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// --- Main Animation Loop ---
function animate(now) {
  requestAnimationFrame(animate);

  if (!isCableSequence) {
    knotMesh.rotation.x += 0.004 * spinBoost;
    knotMesh.rotation.y += 0.006 * spinBoost;
    shellMesh.rotation.y -= 0.0025 * spinBoost;
    particles.rotation.y += 0.0008;

    coreGroup.rotation.y += (targetX - coreGroup.rotation.y) * 0.05;
    coreGroup.rotation.x += (targetY - coreGroup.rotation.x) * 0.05;
  } else {
    const elapsed = now - surgeStartTime;
    const rawT = Math.min(1, elapsed / SURGE_DURATION_MS);

    // Smooth progressive acceleration curve along the long cable
    const surgeProgress = Math.pow(rawT, 1.55);

    const headPos = cableCurve.getPointAt(surgeProgress);
    boltGroup.position.copy(headPos);

    // Pulse and expand light intensity as current accelerates
    const pulse = 1 + Math.sin(rawT * 65) * 0.2;
    boltAura.scale.setScalar(pulse + surgeProgress * 1.9);

    // Position glowing trail nodes behind the light bolt
    for (let i = 0; i < trailNodes.length; i++) {
      const trailT = Math.max(0, surgeProgress - (i + 1) * 0.0065);
      const trailPos = cableCurve.getPointAt(trailT);
      trailNodes[i].position.copy(trailPos);
    }

    // Light up each accelerator ring as the current passes through
    pulseRings.forEach((ringObj) => {
      const dist = Math.abs(surgeProgress - ringObj.t);
      if (dist < 0.05) {
        ringObj.mesh.material.color.setHex(0xffffff);
        ringObj.mesh.material.opacity = 1;
        ringObj.mesh.scale.setScalar(1.45);
      } else if (surgeProgress > ringObj.t) {
        ringObj.mesh.material.color.setHex(0x00f5ff);
        ringObj.mesh.material.opacity = 0.65;
        ringObj.mesh.scale.setScalar(1.08);
      } else {
        ringObj.mesh.material.color.setHex(0x0088ff);
        ringObj.mesh.material.opacity = 0.35;
        ringObj.mesh.scale.setScalar(1);
      }
    });

    // Camera follows behind the high-speed current with subtle FOV speed warp
    const camT = Math.max(0, surgeProgress - 0.065);
    const camPoint = cableCurve.getPointAt(camT);
    camera.position.lerp(
      new THREE.Vector3(camPoint.x * 0.72, camPoint.y + 0.42, camPoint.z + 3.2),
      0.14
    );
    camera.lookAt(headPos);

    camera.fov = 60 + surgeProgress * 22;
    camera.updateProjectionMatrix();

    // Full-screen light flash at the end of the 5-second cable surge
    if (surgeProgress >= 0.96 && !flashTriggered) {
      flashTriggered = true;
      flashOverlay.classList.add('active');

      setTimeout(() => {
        cableGroup.visible = false;
        dashboardView.classList.add('visible');
        dashboardView.setAttribute('aria-hidden', 'false');
        flashOverlay.classList.remove('active');
      }, 360);
    }
  }

  renderer.render(scene, camera);
}

requestAnimationFrame(animate);
