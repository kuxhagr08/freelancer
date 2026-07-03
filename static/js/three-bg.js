/**
 * NexusWeb — 3D Particle Background using Three.js
 * Light theme with floating particles & connecting lines
 */

(function () {
  const canvas = document.getElementById('three-canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 1, 2000);
  camera.position.z = 600;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0); // transparent

  // ---- Particle System ----
  const particleCount = 120;
  const positions = new Float32Array(particleCount * 3);
  const colors = new Float32Array(particleCount * 3);

  const palette = [
    new THREE.Color('#7c3aed'),
    new THREE.Color('#ec4899'),
    new THREE.Color('#06b6d4'),
    new THREE.Color('#f59e0b'),
    new THREE.Color('#10b981'),
    new THREE.Color('#a78bfa'),
  ];

  for (let i = 0; i < particleCount; i++) {
    positions[i * 3]     = (Math.random() - 0.5) * window.innerWidth * 1.5;
    positions[i * 3 + 1] = (Math.random() - 0.5) * window.innerHeight * 1.5;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 400;

    const color = palette[Math.floor(Math.random() * palette.length)];
    colors[i * 3]     = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const material = new THREE.PointsMaterial({
    size: 5,
    vertexColors: true,
    transparent: true,
    opacity: 0.55,
    sizeAttenuation: true,
  });

  const particles = new THREE.Points(geometry, material);
  scene.add(particles);

  // ---- Floating 3D Spheres ----
  const sphereMeshes = [];
  const sphereData = [
    { size: 80, x: -300, y: 200, z: -200, color: '#7c3aed', opacity: 0.08 },
    { size: 120, x: 350, y: -150, z: -300, color: '#ec4899', opacity: 0.07 },
    { size: 60,  x: 200, y: 250, z: -100, color: '#06b6d4', opacity: 0.09 },
    { size: 50,  x: -250, y: -200, z: -150, color: '#f59e0b', opacity: 0.07 },
  ];

  sphereData.forEach(d => {
    const geo = new THREE.SphereGeometry(d.size, 32, 32);
    const mat = new THREE.MeshPhongMaterial({
      color: new THREE.Color(d.color),
      transparent: true,
      opacity: d.opacity,
      wireframe: false,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(d.x, d.y, d.z);
    scene.add(mesh);
    sphereMeshes.push({ mesh, speed: 0.003 + Math.random() * 0.003 });
  });

  // ---- Lighting ----
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
  scene.add(ambientLight);

  const dirLight = new THREE.DirectionalLight(0x7c3aed, 1.5);
  dirLight.position.set(1, 1, 1);
  scene.add(dirLight);

  const dirLight2 = new THREE.DirectionalLight(0xec4899, 1);
  dirLight2.position.set(-1, -1, 1);
  scene.add(dirLight2);

  // ---- Mouse Tracking ----
  let mouseX = 0, mouseY = 0;
  window.addEventListener('mousemove', (e) => {
    mouseX = (e.clientX - window.innerWidth / 2) * 0.0003;
    mouseY = (e.clientY - window.innerHeight / 2) * 0.0003;
  });

  // ---- Animation Loop ----
  let frame = 0;
  function animate() {
    requestAnimationFrame(animate);
    frame++;

    // Rotate entire particle field slowly
    particles.rotation.y += 0.0008 + mouseX * 0.5;
    particles.rotation.x += 0.0003 + mouseY * 0.3;

    // Animate floating spheres
    sphereMeshes.forEach((item, i) => {
      item.mesh.rotation.x += item.speed;
      item.mesh.rotation.y += item.speed * 0.7;
      item.mesh.position.y += Math.sin(frame * 0.01 + i) * 0.3;
    });

    // Camera subtle drift
    camera.position.x += (mouseX * 50 - camera.position.x) * 0.05;
    camera.position.y += (-mouseY * 50 - camera.position.y) * 0.05;
    camera.lookAt(scene.position);

    renderer.render(scene, camera);
  }

  animate();

  // ---- Resize ----
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
})();
