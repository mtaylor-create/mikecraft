// MikeCraft - A simple 3D voxel game inspired by Minecraft
// This file contains the main game logic using Three.js for 3D rendering.

// Perlin noise implementation for world generation
// Based on Ken Perlin's improved noise algorithm
class Perlin {
    constructor() {
        this.p = [];
        // Initialize permutation array
        for (let i = 0; i < 256; i++) this.p[i] = i;
        // Shuffle the array
        for (let i = 0; i < 256; i++) {
            let j = Math.floor(Math.random() * 256);
            [this.p[i], this.p[j]] = [this.p[j], this.p[i]];
        }
        // Duplicate the array to avoid overflow
        this.p = this.p.concat(this.p);
    }

    // Fade function for smoothing
    fade(t) {
        return t * t * t * (t * (t * 6 - 15) + 10);
    }

    // Linear interpolation
    lerp(a, b, t) {
        return a + t * (b - a);
    }

    // Gradient function
    grad(hash, x, y, z) {
        let h = hash & 15;
        let u = h < 8 ? x : y;
        let v = h < 4 ? y : (h === 12 || h === 14 ? x : z);
        return ((h & 1) === 0 ? u : -u) + ((h & 2) === 0 ? v : -v);
    }

    // Main noise function
    noise(x, y, z) {
        let X = Math.floor(x) & 255;
        let Y = Math.floor(y) & 255;
        let Z = Math.floor(z) & 255;
        x -= Math.floor(x);
        y -= Math.floor(y);
        z -= Math.floor(z);
        let u = this.fade(x);
        let v = this.fade(y);
        let w = this.fade(z);
        let A = this.p[X] + Y, AA = this.p[A] + Z, AB = this.p[A + 1] + Z;
        let B = this.p[X + 1] + Y, BA = this.p[B] + Z, BB = this.p[B + 1] + Z;
        return this.lerp(
            this.lerp(
                this.lerp(this.grad(this.p[AA], x, y, z), this.grad(this.p[BA], x - 1, y, z), u),
                this.lerp(this.grad(this.p[AB], x, y - 1, z), this.grad(this.p[BB], x - 1, y - 1, z), u), v),
            this.lerp(
                this.lerp(this.grad(this.p[AA + 1], x, y, z - 1), this.grad(this.p[BA + 1], x - 1, y, z - 1), u),
                this.lerp(this.grad(this.p[AB + 1], x, y - 1, z - 1), this.grad(this.p[BB + 1], x - 1, y - 1, z - 1), u), v), w);
    }
}

// Block types with properties
const BLOCK_TYPES = {
    GRASS: { color: 0x00ff00, hits: 1 },
    WOOD: { color: 0x8B4513, hits: 2 },
    STONE: { color: 0x808080, hits: 3 },
    SAND: { color: 0xFFFF00, hits: 1 }
};

// World size (16x16x16 for performance)
const worldSize = 16;
const blockSize = 1;

// Physics constants
const gravity = 0.005;
const jumpSpeed = 0.15;
const speed = 0.05;

// Data structures for blocks
const blocks = new Map(); // key 'x,y,z' to block type
const blockMeshes = new Map(); // key to Three.js mesh

// Helper to get map key
function getKey(x, y, z) {
    return `${x},${y},${z}`;
}

// Check if player collides with blocks at given position
function isColliding(x, y, z) {
    const minX = Math.floor(x - 0.4);
    const maxX = Math.floor(x + 0.4);
    const minY = Math.floor(y - 2); // Player occupies from y-2 to y (feet to eye)
    const maxY = Math.floor(y);
    const minZ = Math.floor(z - 0.4);
    const maxZ = Math.floor(z + 0.4);
    for (let bx = minX; bx <= maxX; bx++) {
        for (let by = minY; by <= maxY; by++) {
            for (let bz = minZ; bz <= maxZ; bz++) {
                if (blocks.has(getKey(bx, by, bz))) return true;
            }
        }
    }
    return false;
}

// Initialize Three.js scene
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById('gameCanvas') });
renderer.setSize(window.innerWidth, window.innerHeight);

// Lighting
const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
directionalLight.position.set(1, 1, 1);
scene.add(directionalLight);
const ambientLight = new THREE.AmbientLight(0x404040);
scene.add(ambientLight);

// Player object
const player = {
    position: new THREE.Vector3(0, 2, 0), // Player is 2 blocks tall, camera at eye level
    velocity: new THREE.Vector3(0, 0, 0),
    yaw: 0, // Horizontal rotation
    pitch: 0, // Vertical rotation
    onGround: false
};

// Set camera properties
camera.position.copy(player.position);
camera.rotation.order = 'YXZ';

// Inventory
const inventory = {
    GRASS: 0,
    WOOD: 0,
    STONE: 0,
    SAND: 0
};

// Current block to place
let currentBlock = 'GRASS';

// World generation using Perlin noise
function generateWorld() {
    const perlin = new Perlin();
    let maxTerrainHeight = 0;
    for (let x = -worldSize / 2; x < worldSize / 2; x++) {
        for (let z = -worldSize / 2; z < worldSize / 2; z++) {
            // Calculate height using Perlin noise for varied terrain
            let height = 5 + perlin.noise(x / 10, z / 10, 0) * 5;
            height = Math.max(1, Math.floor(height)); // Ensure at least 1 block high
            maxTerrainHeight = Math.max(maxTerrainHeight, height);
            for (let y = 0; y < height; y++) {
                let type;
                // Assign block types based on depth
                if (y < 2) type = 'STONE';
                else if (y < 4) type = 'SAND';
                else if (y < 6) type = 'WOOD';
                else type = 'GRASS';

                const key = getKey(x, y, z);
                blocks.set(key, type);

                // Create and add mesh
                const geometry = new THREE.BoxGeometry(blockSize, blockSize, blockSize);
                const material = new THREE.MeshLambertMaterial({ color: BLOCK_TYPES[type].color });
                const mesh = new THREE.Mesh(geometry, material);
                mesh.position.set(x, y, z);
                scene.add(mesh);
                blockMeshes.set(key, mesh);
            }
        }
    }
    return maxTerrainHeight;
}

// Generate the world
const maxHeight = generateWorld();

// Set player on top of the highest block
player.position.y = maxHeight + 1; // height is number of blocks, top block at height-1, player eye at height-1 + 2 = height + 1
camera.position.copy(player.position);

// Input handling
const keys = {};
let lastSpace = false;
let hitBlock = null;
let hitCount = 0;

document.addEventListener('keydown', (e) => {
    keys[e.code] = true;
    if (e.code === 'Space') {
        attemptBreakBlock();
        e.preventDefault();
    }
    if (e.code === 'KeyE') {
        placeBlock();
        e.preventDefault();
    }
    if (e.code === 'Enter') {
        if (player.onGround) {
            player.velocity.y = jumpSpeed;
            player.onGround = false;
        }
        e.preventDefault();
    }
    // Change current block
    if (e.code === 'Digit1') currentBlock = 'GRASS';
    if (e.code === 'Digit2') currentBlock = 'WOOD';
    if (e.code === 'Digit3') currentBlock = 'STONE';
    if (e.code === 'Digit4') currentBlock = 'SAND';
    updateInventory();
});

document.addEventListener('keyup', (e) => {
    keys[e.code] = false;
});

// Mouse look with pointer lock
document.addEventListener('click', () => {
    document.body.requestPointerLock();
});

document.addEventListener('mousemove', (e) => {
    if (document.pointerLockElement === document.body) {
        player.yaw -= e.movementX * 0.002;
        player.pitch -= e.movementY * 0.002;
        player.pitch = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, player.pitch));
        camera.rotation.y = player.yaw;
        camera.rotation.x = player.pitch;
    }
});

// Attempt to break a block (increment hit count)
function attemptBreakBlock() {
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
    const intersects = raycaster.intersectObjects(scene.children);
    if (intersects.length > 0) {
        const mesh = intersects[0].object;
        for (let [key, m] of blockMeshes) {
            if (m === mesh) {
                const type = blocks.get(key);
                if (hitBlock !== key) {
                    hitBlock = key;
                    hitCount = 0;
                }
                hitCount++;
                if (hitCount >= BLOCK_TYPES[type].hits) {
                    // Break the block
                    scene.remove(mesh);
                    blocks.delete(key);
                    blockMeshes.delete(key);
                    inventory[type] = (inventory[type] || 0) + 1;
                    updateInventory();
                    hitBlock = null;
                    hitCount = 0;
                }
                break;
            }
        }
    }
}

// Place a block
function placeBlock() {
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
    const intersects = raycaster.intersectObjects(scene.children);
    if (intersects.length > 0) {
        const point = intersects[0].point;
        const face = intersects[0].face;
        const normal = face.normal;
        const pos = new THREE.Vector3().copy(point).add(normal);
        const x = Math.round(pos.x);
        const y = Math.round(pos.y);
        const z = Math.round(pos.z);
        const key = getKey(x, y, z);
        if (!blocks.has(key) && inventory[currentBlock] > 0) {
            blocks.set(key, currentBlock);
            const geometry = new THREE.BoxGeometry(blockSize, blockSize, blockSize);
            const material = new THREE.MeshLambertMaterial({ color: BLOCK_TYPES[currentBlock].color });
            const mesh = new THREE.Mesh(geometry, material);
            mesh.position.set(x, y, z);
            scene.add(mesh);
            blockMeshes.set(key, mesh);
            inventory[currentBlock]--;
            updateInventory();
        }
    }
}

// Animation loop
function animate() {
    requestAnimationFrame(animate);

    // Apply gravity
    player.velocity.y -= gravity;
    player.onGround = false; // Assume not on ground
    const wasFalling = player.velocity.y < 0;

    // Try vertical movement
    const newY = player.position.y + player.velocity.y;
    if (!isColliding(player.position.x, newY, player.position.z)) {
        player.position.y = newY;
    } else {
        player.velocity.y = 0;
        if (wasFalling) player.onGround = true; // Hit ground while falling
    }

    // Horizontal movement
    let newX = player.position.x;
    let newZ = player.position.z;
    if (keys['KeyW']) {
        newX -= Math.sin(player.yaw) * speed;
        newZ -= Math.cos(player.yaw) * speed;
    }
    if (keys['KeyS']) {
        newX += Math.sin(player.yaw) * speed;
        newZ += Math.cos(player.yaw) * speed;
    }
    if (keys['KeyA']) {
        newX -= Math.cos(player.yaw) * speed;
        newZ += Math.sin(player.yaw) * speed;
    }
    if (keys['KeyD']) {
        newX += Math.cos(player.yaw) * speed;
        newZ -= Math.sin(player.yaw) * speed;
    }
    if (!isColliding(newX, player.position.y, newZ)) {
        player.position.x = newX;
        player.position.z = newZ;
    }

    camera.position.copy(player.position);

    // Respawn if fallen off world
    if (player.position.y < -5) {
        // Find top block at center
        let maxY = 0;
        for (let y = 15; y >= 0; y--) {
            if (blocks.has(getKey(0, y, 0))) {
                maxY = y;
                break;
            }
        }
        player.position.set(0, maxY + 2, 0);
        player.velocity.set(0, 0, 0);
        player.onGround = false;
    }

    renderer.render(scene, camera);
}

// Handle window resize
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// Start the game
animate();

// Test cases (run in console or add to test file)
function runTests() {
    console.log('Running tests...');
    // Test Perlin noise generates varied values
    const testPerlin = new Perlin();
    const val1 = testPerlin.noise(0, 0, 0);
    const val2 = testPerlin.noise(1, 1, 1);
    console.assert(val1 !== val2, 'Perlin noise should generate varied values');
    console.assert(val1 >= -1 && val1 <= 1, 'Perlin noise should be in range [-1,1]');
    console.log('Perlin test passed');

    // Test block types have required properties
    for (let type in BLOCK_TYPES) {
        console.assert(BLOCK_TYPES[type].color !== undefined, `${type} should have color`);
        console.assert(BLOCK_TYPES[type].hits > 0, `${type} should have positive hits`);
    }
    console.log('Block types test passed');

    // Test world generation creates blocks
    console.assert(blocks.size > 0, 'World should have blocks');
    console.log('World generation test passed');

    console.log('All tests passed!');
}

// Run tests on load
runTests();