import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const containerDiv = document.getElementById("gridContainer");

// Scene
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xcfd8dc);

// Camera
const camera = new THREE.PerspectiveCamera(
  55,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
camera.position.set(15, 10, 25);

// Renderer
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = false;
containerDiv.appendChild(renderer.domElement);

// Lighting
scene.add(new THREE.AmbientLight(0xffffff, 0.4));
const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
dirLight.position.set(10, 20, 10);
dirLight.castShadow = false;
scene.add(dirLight);

// Grid + Ground
const grid = new THREE.GridHelper(60, 60);
scene.add(grid);

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(60, 60),
  new THREE.MeshStandardMaterial({ color: 0xdddddd, roughness: 1 })
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = false;
scene.add(ground);

// Controls
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 2, 0);
controls.update();

// === Texture Loader ===
const loader = new THREE.TextureLoader();
const rustColor = loader.load("https://cdn.jsdelivr.net/gh/PolyHaven/textures/rusty_metal_02_diff_1k.jpg");
const rustNormal = loader.load("https://cdn.jsdelivr.net/gh/PolyHaven/textures/rusty_metal_02_nor_gl_1k.jpg");
const rustRough = loader.load("https://cdn.jsdelivr.net/gh/PolyHaven/textures/rusty_metal_02_rough_1k.jpg");

// === Create realistic container ===
function createContainer(x, y, z, color) {
  const length = 2.5, height = 1, width = 1;
  const geometry = new THREE.BoxGeometry(length, height, width);

  const material = new THREE.MeshStandardMaterial({
    map: rustColor,
    normalMap: rustNormal,
    roughnessMap: rustRough,
    color: new THREE.Color(color),
    metalness: 0.5,
    roughness: 0.6,
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y + height / 2, z);
  mesh.castShadow = false;
  mesh.receiveShadow = false;

  // Add label (simulated Maersk-like)

const labelCanvas = document.createElement("canvas");
labelCanvas.width = 256;
labelCanvas.height = 64;
const ctx = labelCanvas.getContext("2d");

// Blue background (Maersk style)
ctx.fillStyle = "#0088cc";
ctx.fillRect(0, 0, 256, 64);

// White text
ctx.font = "bold 32px sans-serif";
ctx.fillStyle = "white";
ctx.textAlign = "center";
ctx.textBaseline = "middle";
ctx.fillText("MAERSK", 128, 32); // center vertically

// Create texture
const labelTexture = new THREE.CanvasTexture(labelCanvas);

// Reduce edge contrast / remove black border by disabling anti-aliasing shadow
const labelMaterial = new THREE.MeshBasicMaterial({
  map: labelTexture,
  transparent: true,
  side: THREE.DoubleSide, // ✅ visible from both sides
});

// Plane geometry for label
const labelGeom = new THREE.PlaneGeometry(2, 0.5);
const label = new THREE.Mesh(labelGeom, labelMaterial);

// Position label slightly above container center and a tiny offset in Z
label.position.set(0, 0.5, width / 2 + 0.01);

// Add label to container
mesh.add(label);


  scene.add(mesh);
  return mesh;
}

// === Stack of containers ===
const colors = [0x1976d2, 0xd32f2f, 0x388e3c, 0xf9a825, 0x6a1b9a];
const rows = 5, cols = 5, maxHeight = 3, spacing = 3;

for (let i = 0; i < rows; i++) {
  for (let j = 0; j < cols; j++) {
    const stack = Math.floor(Math.random() * maxHeight) + 1;
    for (let h = 0; h < stack; h++) {
      const color = colors[Math.floor(Math.random() * colors.length)];
      createContainer((i - rows / 2) * spacing, h, (j - cols / 2) * spacing, color);
    }
  }
}

// Resize
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Animate
function animate() {
  requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}
animate();
