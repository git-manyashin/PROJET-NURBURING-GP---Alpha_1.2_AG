// ==================================================
// Custom A-Frame Components
// ==================================================

/**
 * 1. Delayed Sound Component
 * Plays an attached sound component after a specified delay.
 */
AFRAME.registerComponent('delayed-sound', {
    schema: {
        delay: { type: 'number', default: 2000 }
    },
    init: function () {
        setTimeout(() => {
            if (this.el.components.sound) {
                this.el.components.sound.playSound();
            }
        }, this.data.delay);
    }
});

/**
 * 2. Look-At-Camera Component (Billboard)
 * Ensures that 2D UI panels (like car info) always rotate to face the user.
 */
AFRAME.registerComponent('look-at-camera', {
    init: function () {
        this.targetPos = new THREE.Vector3();
    },
    tick: function () {
        let camera = this.el.sceneEl.camera;
        if (camera) {
            camera.getWorldPosition(this.targetPos);
            // Lock the Y axis so the UI panel doesn't tilt up/down, only left/right
            this.targetPos.y = this.el.object3D.position.y;
            this.el.object3D.lookAt(this.targetPos);
        }
    }
});

/**
 * 3. Keyboard Interaction Component
 * Simulates a click event on an object when a specific key is pressed while hovering over it.
 */
AFRAME.registerComponent('keyboard-interact', {
    schema: {
        key: { type: 'string', default: 'e' }
    },
    init: function () {
        this.hoveredEl = null;

        // Track when the raycaster intersects an object
        this.el.addEventListener('mouseenter', (evt) => {
            this.hoveredEl = evt.detail.intersectedEl;
        });

        // Clear tracking when raycaster leaves the object
        this.el.addEventListener('mouseleave', () => {
            this.hoveredEl = null;
        });

        // Trigger interaction on keydown
        window.addEventListener('keydown', (evt) => {
            if (evt.key.toLowerCase() === this.data.key.toLowerCase()) {
                if (this.hoveredEl) {
                    // Emit a click event manually on the hovered element
                    this.hoveredEl.emit('click');
                }
            }
        });
    }
});

/**
 * Component to move objects in a circular path (e.g., Michelin man).
 */
AFRAME.registerComponent('circle-motion', {
    schema: {
        radius: { default: 2.5 },
        speed: { default: 0.35 },
        centerX: { default: 9 },
        centerZ: { default: -32.1 },
        y: { default: 3.16 },
        rotationOffset: { default: 230 } // Adjusts facing direction if the model is rotated internally
    },

    tick: function (time) {
        const angle = time * 0.001 * this.data.speed;

        // Calculate circular coordinates
        const x = this.data.centerX + Math.cos(angle) * this.data.radius;
        const z = this.data.centerZ + Math.sin(angle) * this.data.radius;

        this.el.object3D.position.set(x, this.data.y, z);

        // Determine movement direction vector for proper rotation alignment
        const dx = -Math.sin(angle);
        const dz = Math.cos(angle);

        // Convert vector to rotation angle in degrees
        const rot = Math.atan2(dx, dz) * 180 / Math.PI;
        this.el.object3D.rotation.y = THREE.MathUtils.degToRad(rot + this.data.rotationOffset);
    }
});

/**
 * 4. Simple Collider Component
 * Prevents the camera/player from walking through specific solid objects.
 */
AFRAME.registerComponent('simple-collider', {
    schema: {
        objects: { type: 'string', default: '.solid' } // CSS selector for solid objects
    },
    init: function () {
        this.prevPosition = new THREE.Vector3();
        this.els = document.querySelectorAll(this.data.objects);
    },
    tick: function () {
        let cameraRig = this.el.object3D;
        let currentPos = cameraRig.position;
        let isColliding = false;

        // Re-fetch objects if the array is empty (happens if models load asynchronously)
        if (this.els.length === 0) {
            this.els = document.querySelectorAll(this.data.objects);
        }

        // Check distance to all solid objects
        for (let el of this.els) {
            if (!el.object3D) continue;

            let objPos = new THREE.Vector3();
            el.object3D.getWorldPosition(objPos);

            // Read collision radius from the HTML attribute, default to 2.5 meters
            let radius = parseFloat(el.getAttribute('data-radius')) || 2.5;

            // Calculate 2D distance on the XZ plane (ignore Y height)
            let dx = currentPos.x - objPos.x;
            let dz = currentPos.z - objPos.z;
            let distance = Math.sqrt(dx * dx + dz * dz);

            // If inside the radius, mark as colliding
            if (distance < radius) {
                isColliding = true;
                break;
            }
        }

        if (isColliding) {
            // Push player back to previous valid frame position
            currentPos.copy(this.prevPosition);
        } else {
            // Path is clear, save current position as a safe fallback for the next frame
            this.prevPosition.copy(currentPos);
        }
    }
});

/**
 * 5. Realistic Rain Component
 * Simulates heavy rain using THREE.LineSegments for optimal performance.
 */
AFRAME.registerComponent('simple-rain', {
    schema: {
        count: { type: 'number', default: 2500 },  // Number of raindrops
        color: { type: 'color', default: '#363d42' }, // Rain color
        speed: { type: 'number', default: 0.15 },  // Base falling speed
        dropLength: { type: 'number', default: 0.8 } // Drop length in meters
    },
    init: function () {
        let geometry = new THREE.BufferGeometry();
        let vertices = [];
        this.velocities = [];

        // Generate geometry: two points per raindrop (start and end of the line)
        for (let i = 0; i < this.data.count; i++) {
            let x = Math.random() * 100 - 50; // Random X spread
            let y = Math.random() * 40;       // Random Y spawn height
            let z = Math.random() * 100 - 50; // Random Z spread

            // Point 1: Top of the drop
            vertices.push(x, y, z);
            // Point 2: Bottom of the drop, extended downwards by dropLength
            vertices.push(x, y - this.data.dropLength, z);

            // Add slight randomness to speed for realism
            this.velocities.push(this.data.speed + Math.random() * 0.1);
        }

        geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));

        // Use LineBasicMaterial which is vastly more performant than creating 2500 individual meshes
        let material = new THREE.LineBasicMaterial({
            color: this.data.color,
            transparent: true,
            opacity: 0.4 // Slightly transparent for a realistic blur effect
        });

        // Combine into a single LineSegments object and add to the scene
        this.lines = new THREE.LineSegments(geometry, material);
        this.el.setObject3D('mesh', this.lines);
    },
    tick: function (time, delta) {
        if (!this.lines) return;

        let positions = this.lines.geometry.attributes.position.array;
        let index = 0;

        // Cap delta time to prevent drops teleporting/breaking if the browser tab was minimized
        let safeDelta = Math.min(delta, 50);

        for (let i = 0; i < this.data.count; i++) {
            let velocity = this.velocities[i] * (safeDelta / 16);

            // Move both the top and bottom points of the line downwards on the Y axis
            positions[index + 1] -= velocity; // Top point Y
            positions[index + 4] -= velocity; // Bottom point Y

            // If the bottom point hits the ground (Y < 0)
            if (positions[index + 4] < 0) {
                // Respawn the drop at the top
                positions[index + 1] = 40;
                positions[index + 4] = 40 - this.data.dropLength;
            }

            // Advance to the next line segment (2 points = 6 coordinate values)
            index += 6;
        }

        this.lines.geometry.attributes.position.needsUpdate = true;
    }
});
