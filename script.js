 const canvas = document.getElementById('bg-canvas');
const loginStage = document.getElementById('login-stage');
const card = document.getElementById('login-card');

// Views & Switch Buttons
const loginView = document.getElementById('login-view');
const signupView = document.getElementById('signup-view');
const showSignupBtn = document.getElementById('show-signup-btn');
const showLoginBtn = document.getElementById('show-login-btn');

// Login Form Elements
const form = document.getElementById('login-form');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const togglePwBtn = document.getElementById('toggle-pw');
const statusMsg = document.getElementById('status-msg');

// Signup Form Elements
const signupForm = document.getElementById('signup-form');
const signupNameInput = document.getElementById('signup-name');
const signupEmailInput = document.getElementById('signup-email');
const signupPasswordInput = document.getElementById('signup-password');
const signupConfirmInput = document.getElementById('signup-confirm');
const toggleSignupPwBtn = document.getElementById('toggle-signup-pw');
const signupStatusMsg = document.getElementById('signup-status-msg');

// Dashboard & Overlay
const flashOverlay = document.getElementById('flash-overlay');
const dashboardView = document.getElementById('dashboard-view');
const welcomeUser = document.getElementById('welcome-user');
const logoutBtn = document.getElementById('logout-btn');

// --- Three.js Scene Setup ---
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 240);
camera.position.set(0, 0, 6.5);

const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

// 1. Ambient 3D Core (Login / Signup Screen)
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
const particleCount = 950;
const positions = new Float32Array(particleCount * 3);
for (let i = 0; i < particleCount; i++) {
  positions[i * 3] = (Math.random() - 0.5) * 28;
  positions[i * 3 + 1] = (Math.random() - 0.5) * 20;
  positions[i * 3 + 2] = 8 - Math.random() * 120;
}
const particlesGeo = new THREE.BufferGeometry();
particlesGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
const particlesMat = new THREE.PointsMaterial({
  color: 0x00f5ff,
  size: 0.055,
  transparent: true,
  opacity: 0.7
});
const particles = new THREE.Points(particlesGeo, particlesMat);
scene.add(particles);

// 2. Background Tech Effect Group (Visible during Cable Light Travel)
const techBgGroup = new THREE.Group();
techBgGroup.visible = false;
scene.add(techBgGroup);

const bottomGrid = new THREE.GridHelper(180, 90, 0x00f5ff, 0x004488);
bottomGrid.position.set(0, -4.5, -60);
bottomGrid.material.transparent = true;
bottomGrid.material.opacity = 0.28;
techBgGroup.add(bottomGrid);

const topGrid = new THREE.GridHelper(180, 90, 0xff2a85, 0x1e2952);
topGrid.position.set(0, 4.5, -60);
topGrid.material.transparent = true;
topGrid.material.opacity = 0.22;
techBgGroup.add(topGrid);

const dataBeams = [];
const beamCount = 70;
for (let i = 0; i < beamCount; i++) {
  const beamLen = 2.5 + Math.random() * 5.5;
  const beamGeo = new THREE.BoxGeometry(0.03, 0.03, beamLen);
  const beamMat = new THREE.MeshBasicMaterial({
    color: i % 3 === 0 ? 0xff2a85 : 0x00f5ff,
    transparent: true,
    opacity: 0.45 + Math.random() * 0.4
  });
  const beam = new THREE.Mesh(beamGeo, beamMat);

  const angle = Math.random() * Math.PI * 2;
  const radius = 3.2 + Math.random() * 7.5;
  beam.position.set(
    Math.cos(angle) * radius,
    Math.sin(angle) * radius,
    5 - Math.random() * 130
  );
  techBgGroup.add(beam);
  dataBeams.push({ mesh: beam, speed: 0.8 + Math.random() * 1.4 });
}

const techNodes = [];
const nodeCount = 36;
const cubeGeo = new THREE.BoxGeometry(0.65, 0.65, 0.65);
const octaGeo = new THREE.OctahedronGeometry(0.55, 0);

for (let i = 0; i < nodeCount; i++) {
  const geo = i % 2 === 0 ? cubeGeo : octaGeo;
  const mat = new THREE.MeshBasicMaterial({
    color: i % 2 === 0 ? 0x00f5ff : 0x0088ff,
    wireframe: true,
    transparent: true,
    opacity: 0.38
  });
  const node = new THREE.Mesh(geo, mat);
  const angle = Math.random() * Math.PI * 2;
  const radius = 3.5 + Math.random() * 6.5;
  node.position.set(
    Math.cos(angle) * radius,
    Math.sin(angle) * radius,
    -5 - Math.random() * 115
  );
  techBgGroup.add(node);
  techNodes.push({
    mesh: node,
    rotX: (Math.random() - 0.5) * 0.08,
    rotY: (Math.random() - 0.5) * 0.08
  });
}

// 3. Extended Blue Neon Power Cable & High-Speed Light Surge
const cableGroup = new THREE.Group();
cableGroup.visible = false;
scene.add(cableGroup);

const cableCurve = new THREE.CatmullRomCurve3([
  new THREE.Vector3(-4.2, -1.8, 4.4),
  new THREE.Vector3(-1.8, -0.8, -2.0),
  new THREE.Vector3(1.8, 0.9, -12.0),
  new THREE.Vector3(-1.7, -0.7, -24.0),
  new THREE.Vector3(1.9, 0.8, -38.0),
  new THREE.Vector3(-1.5, -0.6, -54.0),
  new THREE.Vector3(1.4, 0.6, -70.0),
  new THREE.Vector3(-0.9, -0.3, -86.0),
  new THREE.Vector3(0.5, 0.2, -102.0),
  new THREE.Vector3(0, 0, -118.0)
]);

const outerTubeGeo = new THREE.TubeGeometry(cableCurve, 520, 0.2, 20, false);
const outerTubeMat = new THREE.MeshBasicMaterial({
  color: 0x0066ff,
  transparent: true,
  opacity: 0.34
});
const outerTube = new THREE.Mesh(outerTubeGeo, outerTubeMat);
cableGroup.add(outerTube);

const innerTubeGeo = new THREE.TubeGeometry(cableCurve, 520, 0.065, 14, false);
const innerTubeMat = new THREE.MeshBasicMaterial({
  color: 0x00f5ff,
  transparent: true,
  opacity: 0.92
});
const innerTube = new THREE.Mesh(innerTubeGeo, innerTubeMat);
cableGroup.add(innerTube);

const pulseRings = [];
const ringCount = 24;
for (let i = 0; i < ringCount; i++) {
  const t = (i + 1) / (ringCount + 1);
  const pt = cableCurve.getPointAt(t);
  const tangent = cableCurve.getTangentAt(t);

  const ringGeo = new THREE.TorusGeometry(0.42, 0.018, 12, 48);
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

const boltGroup = new THREE.Group();
cableGroup.add(boltGroup);

const headGeo = new THREE.SphereGeometry(0.26, 20, 20);
const headMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
const boltHead = new THREE.Mesh(headGeo, headMat);
boltGroup.add(boltHead);

const auraGeo = new THREE.SphereGeometry(0.7, 20, 20);
const auraMat = new THREE.MeshBasicMaterial({
  color: 0x00f5ff,
  transparent: true,
  opacity: 0.65
});
const boltAura = new THREE.Mesh(auraGeo, auraMat);
boltGroup.add(boltAura);

const trailNodes = [];
const trailCount = 42;
for (let i = 0; i < trailCount; i++) {
  const scale = 1 - i / (trailCount + 1);
  const nodeGeo = new THREE.SphereGeometry(0.22 * scale, 12, 12);
  const nodeMat = new THREE.MeshBasicMaterial({
    color: i < 12 ? 0xffffff : i < 24 ? 0x00f5ff : 0x0066ff,
    transparent: true,
    opacity: 0.92 * scale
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
const SURGE_DURATION_MS = 5000;

// Switch to Create Account Form
showSignupBtn.addEventListener('click', (e) => {
  e.preventDefault();
  statusMsg.textContent = '';
  loginView.classList.add('auth-hidden');
  signupView.classList.remove('auth-hidden', 'card-switch-anim');
  void signupView.offsetWidth;
  signupView.classList.add('card-switch-anim');
  knotMat.color.setHex(0xff2a85);
});

// Switch Back to Login Form
showLoginBtn.addEventListener('click', (e) => {
  e.preventDefault();
  signupStatusMsg.textContent = '';
  signupView.classList.add('auth-hidden');
  loginView.classList.remove('auth-hidden', 'card-switch-anim');
  void loginView.offsetWidth;
  loginView.classList.add('card-switch-anim');
  knotMat.color.setHex(0x00f5ff);
});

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

[passwordInput, signupPasswordInput, signupConfirmInput].forEach((inp) => {
  inp.addEventListener('focus', () => {
    knotMat.color.setHex(0xff2a85);
    spinBoost = 2.4;
  });
  inp.addEventListener('blur', () => {
    knotMat.color.setHex(signupView.classList.contains('auth-hidden') ? 0x00f5ff : 0xff2a85);
    spinBoost = 1;
  });
});

togglePwBtn.addEventListener('click', () => {
  const hidden = passwordInput.type === 'password';
  passwordInput.type = hidden ? 'text' : 'password';
  passwordInput.classList.toggle('has-toggle', hidden);
  togglePwBtn.textContent = hidden ? 'HIDE' : 'SHOW';
});

toggleSignupPwBtn.addEventListener('click', () => {
  const hidden = signupPasswordInput.type === 'password';
  signupPasswordInput.type = hidden ? 'text' : 'password';
  signupPasswordInput.classList.toggle('has-toggle', hidden);
  toggleSignupPwBtn.textContent = hidden ? 'HIDE' : 'SHOW';
});

function startCableSurge(displayIdentity) {
  isCableSequence = true;
  surgeStartTime = performance.now();
  flashTriggered = false;

  loginStage.classList.add('is-hidden');
  coreGroup.visible = false;
  cableGroup.visible = true;
  techBgGroup.visible = true;

  welcomeUser.textContent = displayIdentity;
}

// Login Form Submit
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
  startCableSurge(`Logged in as ${email}`);
});

// Create Account Form Submit
signupForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = signupNameInput.value.trim();
  const email = signupEmailInput.value.trim();
  const password = signupPasswordInput.value.trim();
  const confirm = signupConfirmInput.value.trim();

  if (name.length < 2) {
    signupStatusMsg.textContent = 'Enter your full name.';
    signupNameInput.focus();
    return;
  }

  if (!email || !email.includes('@')) {
    signupStatusMsg.textContent = 'Enter a valid email address.';
    signupEmailInput.focus();
    return;
  }

  if (password.length < 6) {
    signupStatusMsg.textContent = 'Password must be at least 6 characters.';
    signupPasswordInput.focus();
    return;
  }

  if (password !== confirm) {
    signupStatusMsg.textContent = 'Passwords do not match.';
    signupConfirmInput.focus();
    return;
  }

  signupStatusMsg.textContent = '';
  startCableSurge(`Account created for ${name} (${email})`);
});

logoutBtn.addEventListener('click', () => {
  dashboardView.classList.remove('visible');
  dashboardView.setAttribute('aria-hidden', 'true');

  isCableSequence = false;
  cableGroup.visible = false;
  techBgGroup.visible = false;
  coreGroup.visible = true;
  knotMat.color.setHex(0x00f5ff);
  particlesMat.size = 0.055;
  camera.fov = 60;
  camera.updateProjectionMatrix();
  camera.position.set(0, 0, 6.5);
  camera.lookAt(0, 0, 0);

  form.reset();
  signupForm.reset();
  signupView.classList.add('auth-hidden');
  loginView.classList.remove('auth-hidden');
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

    const surgeProgress = Math.pow(rawT, 2.1);

    const headPos = cableCurve.getPointAt(surgeProgress);
    boltGroup.position.copy(headPos);

    const pulse = 1 + Math.sin(rawT * 130) * 0.28;
    boltAura.scale.setScalar(pulse + surgeProgress * 2.4);

    const trailSpacing = 0.0035 + surgeProgress * 0.0075;
    for (let i = 0; i < trailNodes.length; i++) {
      const trailT = Math.max(0, surgeProgress - (i + 1) * trailSpacing);
      const trailPos = cableCurve.getPointAt(trailT);
      trailNodes[i].position.copy(trailPos);
    }

    pulseRings.forEach((ringObj) => {
      const dist = Math.abs(surgeProgress - ringObj.t);
      if (dist < 0.06) {
        ringObj.mesh.material.color.setHex(0xffffff);
        ringObj.mesh.material.opacity = 1;
        ringObj.mesh.scale.setScalar(1.65);
      } else if (surgeProgress > ringObj.t) {
        ringObj.mesh.material.color.setHex(0x00f5ff);
        ringObj.mesh.material.opacity = 0.7;
        ringObj.mesh.scale.setScalar(1.12);
      } else {
        ringObj.mesh.material.color.setHex(0x0088ff);
        ringObj.mesh.material.opacity = 0.32;
        ringObj.mesh.scale.setScalar(1);
      }
    });

    const gridOffset = ((elapsed * 0.04) % 2);
    bottomGrid.position.z = -60 + gridOffset;
    topGrid.position.z = -60 + gridOffset;

    dataBeams.forEach((b) => {
      b.mesh.position.z += b.speed * (1.2 + surgeProgress * 3.8);
      if (b.mesh.position.z > camera.position.z + 6) {
        b.mesh.position.z = camera.position.z - 125;
      }
    });

    techNodes.forEach((n) => {
      n.mesh.rotation.x += n.rotX;
      n.mesh.rotation.y += n.rotY;
      n.mesh.position.z += 0.45 + surgeProgress * 2.2;
      if (n.mesh.position.z > camera.position.z + 6) {
        n.mesh.position.z = camera.position.z - 115;
      }
    });

    const posAttr = particlesGeo.attributes.position;
    const speedFactor = 0.35 + surgeProgress * 2.6;
    for (let i = 0; i < particleCount; i++) {
      let z = posAttr.getZ(i) + speedFactor;
      if (z > camera.position.z + 5) {
        z = camera.position.z - 115;
      }
      posAttr.setZ(i, z);
    }
    posAttr.needsUpdate = true;
    particlesMat.size = 0.055 + surgeProgress * 0.06;

    const camT = Math.max(0, surgeProgress - 0.055);
    const camPoint = cableCurve.getPointAt(camT);
    const shakeAmount = surgeProgress * 0.065;
    const shakeX = (Math.random() - 0.5) * shakeAmount;
    const shakeY = (Math.random() - 0.5) * shakeAmount;

    camera.position.lerp(
      new THREE.Vector3(
        camPoint.x * 0.72 + shakeX,
        camPoint.y + 0.38 + shakeY,
        camPoint.z + 2.8
      ),
      0.18
    );
    camera.lookAt(headPos);

    camera.fov = 60 + surgeProgress * 52;
    camera.updateProjectionMatrix();

    if (surgeProgress >= 0.96 && !flashTriggered) {
      flashTriggered = true;
      flashOverlay.classList.add('active');

      setTimeout(() => {
        cableGroup.visible = false;
        techBgGroup.visible = false;
        dashboardView.classList.add('visible');
        dashboardView.setAttribute('aria-hidden', 'false');
        flashOverlay.classList.remove('active');
      }, 360);
    }
  }

  renderer.render(scene, camera);
}

requestAnimationFrame(animate);
