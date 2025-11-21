/**
 * Verlet Integration Cloth Physics Engine
 * Based on the Three.js official cloth example and RobertoLovece/Cloth implementation
 * Enhanced with realistic physics: velocity-dependent drag and Perlin noise turbulence
 */

import { createNoise3D } from 'simplex-noise';

// Create noise generator for realistic turbulence
const noise3D = createNoise3D();

class Point {
  constructor(x, y, z) {
    this.position = { x, y, z };
    this.previousPosition = { x, y, z };
    this.acceleration = { x: 0, y: 0, z: 0 };
    this.pinned = false;
  }

  update(deltaTime) {
    if (this.pinned) return;

    // Verlet integration: position += (position - previousPosition) + acceleration * dt²
    const velocityX = this.position.x - this.previousPosition.x;
    const velocityY = this.position.y - this.previousPosition.y;
    const velocityZ = this.position.z - this.previousPosition.z;

    // Calculate velocity magnitude for drag calculation
    const speed = Math.sqrt(velocityX * velocityX + velocityY * velocityY + velocityZ * velocityZ);

    // Apply velocity-dependent drag (realistic air resistance)
    // Drag force proportional to velocity² opposing the direction of motion
    if (speed > 0.001) {
      const dragCoefficient = 0.015; // Tuned for fabric-like behavior
      const dragMagnitude = dragCoefficient * speed * speed;

      // Normalize velocity and apply drag in opposite direction
      const velocityNormX = velocityX / speed;
      const velocityNormY = velocityY / speed;
      const velocityNormZ = velocityZ / speed;

      this.acceleration.x -= velocityNormX * dragMagnitude;
      this.acceleration.y -= velocityNormY * dragMagnitude;
      this.acceleration.z -= velocityNormZ * dragMagnitude;
    }

    // Store current position
    const tempX = this.position.x;
    const tempY = this.position.y;
    const tempZ = this.position.z;

    // Update position (no damping needed - drag handles it)
    this.position.x += velocityX + this.acceleration.x * deltaTime * deltaTime;
    this.position.y += velocityY + this.acceleration.y * deltaTime * deltaTime;
    this.position.z += velocityZ + this.acceleration.z * deltaTime * deltaTime;

    // Update previous position
    this.previousPosition.x = tempX;
    this.previousPosition.y = tempY;
    this.previousPosition.z = tempZ;

    // Reset acceleration
    this.acceleration.x = 0;
    this.acceleration.y = 0;
    this.acceleration.z = 0;
  }

  applyForce(force) {
    this.acceleration.x += force.x;
    this.acceleration.y += force.y;
    this.acceleration.z += force.z;
  }

  pin() {
    this.pinned = true;
  }

  unpin() {
    this.pinned = false;
  }
}

class Stick {
  constructor(pointA, pointB) {
    this.pointA = pointA;
    this.pointB = pointB;

    // Calculate rest length
    const dx = pointB.position.x - pointA.position.x;
    const dy = pointB.position.y - pointA.position.y;
    const dz = pointB.position.z - pointA.position.z;
    this.length = Math.sqrt(dx * dx + dy * dy + dz * dz);
  }

  constrain() {
    const dx = this.pointB.position.x - this.pointA.position.x;
    const dy = this.pointB.position.y - this.pointA.position.y;
    const dz = this.pointB.position.z - this.pointA.position.z;
    const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);

    if (distance === 0) return;

    const difference = (this.length - distance) / distance;
    // Ultra-soft stiffness for very floppy fabric behavior
    const stiffness = 0.01;
    const offsetX = dx * difference * stiffness;
    const offsetY = dy * difference * stiffness;
    const offsetZ = dz * difference * stiffness;

    // Apply constraint
    if (!this.pointA.pinned) {
      this.pointA.position.x -= offsetX;
      this.pointA.position.y -= offsetY;
      this.pointA.position.z -= offsetZ;
    }

    if (!this.pointB.pinned) {
      this.pointB.position.x += offsetX;
      this.pointB.position.y += offsetY;
      this.pointB.position.z += offsetZ;
    }
  }
}

export class Cloth {
  constructor(width, height, segmentsX, segmentsY) {
    this.width = width;
    this.height = height;
    this.segmentsX = segmentsX;
    this.segmentsY = segmentsY;

    this.points = [];
    this.sticks = [];

    this.time = 0;
    this.unpinStartTime = 0;
    this.unpinning = false;

    this.init();
  }

  init() {
    // Create points grid
    for (let y = 0; y <= this.segmentsY; y++) {
      for (let x = 0; x <= this.segmentsX; x++) {
        const px = (x / this.segmentsX - 0.5) * this.width;
        const py = (y / this.segmentsY - 0.5) * this.height;
        const pz = 0;

        const point = new Point(px, py, pz);

        // Pin the top row initially
        if (y === 0) {
          point.pin();
        }

        this.points.push(point);
      }
    }

    // Create horizontal and vertical sticks (structural constraints)
    for (let y = 0; y <= this.segmentsY; y++) {
      for (let x = 0; x <= this.segmentsX; x++) {
        const index = y * (this.segmentsX + 1) + x;

        // Horizontal stick
        if (x < this.segmentsX) {
          const stick = new Stick(this.points[index], this.points[index + 1]);
          this.sticks.push(stick);
        }

        // Vertical stick
        if (y < this.segmentsY) {
          const stick = new Stick(
            this.points[index],
            this.points[index + this.segmentsX + 1]
          );
          this.sticks.push(stick);
        }
      }
    }

    // Add diagonal sticks for better stability (shear constraints)
    for (let y = 0; y < this.segmentsY; y++) {
      for (let x = 0; x < this.segmentsX; x++) {
        const index = y * (this.segmentsX + 1) + x;

        // Diagonal 1
        const stick1 = new Stick(
          this.points[index],
          this.points[index + this.segmentsX + 2]
        );
        this.sticks.push(stick1);

        // Diagonal 2
        const stick2 = new Stick(
          this.points[index + 1],
          this.points[index + this.segmentsX + 1]
        );
        this.sticks.push(stick2);
      }
    }
  }

  startUnpinning() {
    this.unpinning = true;
    this.unpinStartTime = this.time;
  }

  update(deltaTime, gravity, wind) {
    // Normalize delta time to prevent slow physics on high refresh rate displays (120Hz+)
    // Cap at 20ms (50fps equivalent) to ensure consistent fall speed across all devices
    const normalizedDelta = Math.min(deltaTime, 0.02);

    this.time += normalizedDelta;

    // Progressive unpinning - release pins in waves from left to right
    if (this.unpinning) {
      const unpinDuration = 0.8; // Time to unpin all top points
      const elapsed = this.time - this.unpinStartTime;

      for (let x = 0; x <= this.segmentsX; x++) {
        const unpinTime = (x / this.segmentsX) * unpinDuration;
        if (elapsed >= unpinTime && this.points[x].pinned) {
          this.points[x].unpin();
        }
      }
    }

    // Apply forces to all points
    this.points.forEach((point) => {
      // Gravity
      point.applyForce(gravity);

      // Realistic turbulence using Perlin noise (chaotic, non-repeating)
      // Multi-scale noise for natural air turbulence patterns

      // Spatial scale for noise sampling
      const spatialScale = 0.3;
      const timeScale = 0.8;

      // Layer 1: Large-scale turbulence (slow, big movements)
      const largeTurbulence = {
        x: noise3D(
          point.position.x * spatialScale * 0.5,
          point.position.y * spatialScale * 0.5,
          this.time * timeScale * 0.3
        ) * 1.5,
        z: noise3D(
          point.position.x * spatialScale * 0.5 + 100,
          point.position.y * spatialScale * 0.5,
          this.time * timeScale * 0.3
        ) * 1.5,
      };

      // Layer 2: Medium-scale turbulence (moderate frequency)
      const mediumTurbulence = {
        x: noise3D(
          point.position.x * spatialScale,
          point.position.y * spatialScale,
          this.time * timeScale * 0.6
        ) * 0.8,
        z: noise3D(
          point.position.x * spatialScale + 200,
          point.position.y * spatialScale,
          this.time * timeScale * 0.6
        ) * 0.8,
      };

      // Layer 3: Fine-scale turbulence (high frequency, small movements)
      const fineTurbulence = {
        x: noise3D(
          point.position.x * spatialScale * 2.0,
          point.position.y * spatialScale * 2.0,
          this.time * timeScale * 1.2
        ) * 0.4,
        z: noise3D(
          point.position.x * spatialScale * 2.0 + 300,
          point.position.y * spatialScale * 2.0,
          this.time * timeScale * 1.2
        ) * 0.4,
      };

      // Combine base wind with multi-scale turbulence
      // Minimal Y-axis turbulence (gravity dominates vertical motion)
      const windForce = {
        x: wind.x + largeTurbulence.x + mediumTurbulence.x + fineTurbulence.x,
        y: wind.y, // No Y turbulence - gravity dominates
        z: wind.z + largeTurbulence.z + mediumTurbulence.z + fineTurbulence.z,
      };
      point.applyForce(windForce);
    });

    // Update point positions using normalized delta
    this.points.forEach((point) => {
      point.update(normalizedDelta);
    });

    // Apply constraints multiple times for stability
    // Reduced from 5 to 2 iterations to allow more flexibility and fabric-like behavior
    const iterations = 2;
    for (let i = 0; i < iterations; i++) {
      this.sticks.forEach((stick) => {
        stick.constrain();
      });
    }
  }

  getPositions() {
    const positions = new Float32Array(this.points.length * 3);
    this.points.forEach((point, i) => {
      positions[i * 3] = point.position.x;
      positions[i * 3 + 1] = point.position.y;
      positions[i * 3 + 2] = point.position.z;
    });
    return positions;
  }

  getIndices() {
    const indices = [];
    for (let y = 0; y < this.segmentsY; y++) {
      for (let x = 0; x < this.segmentsX; x++) {
        const a = y * (this.segmentsX + 1) + x;
        const b = a + 1;
        const c = a + this.segmentsX + 1;
        const d = c + 1;

        // Two triangles per quad
        indices.push(a, c, b);
        indices.push(b, c, d);
      }
    }
    return new Uint16Array(indices);
  }

  getUVs() {
    const uvs = new Float32Array((this.segmentsX + 1) * (this.segmentsY + 1) * 2);
    let index = 0;
    for (let y = 0; y <= this.segmentsY; y++) {
      for (let x = 0; x <= this.segmentsX; x++) {
        uvs[index++] = x / this.segmentsX;
        uvs[index++] = y / this.segmentsY;
      }
    }
    return uvs;
  }
}
