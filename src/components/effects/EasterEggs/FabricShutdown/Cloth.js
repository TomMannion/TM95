/**
 * Verlet Integration Cloth Physics Engine
 * Based on the Three.js official cloth example and RobertoLovece/Cloth implementation
 * Enhanced with realistic physics: velocity-dependent drag and Perlin noise turbulence
 *
 * The simulation runs every frame for ~2800 points, so the hot loops are
 * written allocation-free: forces are scalars, turbulence layers are sampled
 * on a sparse grid and interpolated, and positions are written into one
 * persistent Float32Array shared with the mesh's BufferAttribute.
 */

import { createNoise3D } from 'simplex-noise';

// Create noise generator for realistic turbulence
const noise3D = createNoise3D();

// Constraint stiffness per stick type. Structural sticks hold the weave
// together; shear diagonals are softer so folds can still form.
const STRUCTURAL_STIFFNESS = 0.28;
const SHEAR_STIFFNESS = 0.14;
const CONSTRAINT_ITERATIONS = 3;

// The two coarse turbulence layers vary slowly in space, so they are sampled
// every COARSE_STEP grid points and bilinearly interpolated in between.
const COARSE_STEP = 4;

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
      this.acceleration.x -= (velocityX / speed) * dragMagnitude;
      this.acceleration.y -= (velocityY / speed) * dragMagnitude;
      this.acceleration.z -= (velocityZ / speed) * dragMagnitude;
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

  applyForce(x, y, z) {
    this.acceleration.x += x;
    this.acceleration.y += y;
    this.acceleration.z += z;
  }

  pin() {
    this.pinned = true;
  }

  unpin() {
    this.pinned = false;
  }
}

class Stick {
  constructor(pointA, pointB, stiffness) {
    this.pointA = pointA;
    this.pointB = pointB;
    this.stiffness = stiffness;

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
    const offsetX = dx * difference * this.stiffness;
    const offsetY = dy * difference * this.stiffness;
    const offsetZ = dz * difference * this.stiffness;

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

    // Persistent buffers - written in place every frame, never reallocated
    this.positionsArray = new Float32Array((segmentsX + 1) * (segmentsY + 1) * 3);

    // Coarse turbulence sample grids (large + medium layer, x and z channels)
    this.coarseCols = Math.floor(segmentsX / COARSE_STEP) + 1;
    this.coarseRows = Math.floor(segmentsY / COARSE_STEP) + 1;
    const coarseSize = this.coarseCols * this.coarseRows;
    this.coarseTurbX = new Float32Array(coarseSize);
    this.coarseTurbZ = new Float32Array(coarseSize);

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
          this.sticks.push(
            new Stick(this.points[index], this.points[index + 1], STRUCTURAL_STIFFNESS)
          );
        }

        // Vertical stick
        if (y < this.segmentsY) {
          this.sticks.push(
            new Stick(
              this.points[index],
              this.points[index + this.segmentsX + 1],
              STRUCTURAL_STIFFNESS
            )
          );
        }
      }
    }

    // Add diagonal sticks for better stability (shear constraints)
    for (let y = 0; y < this.segmentsY; y++) {
      for (let x = 0; x < this.segmentsX; x++) {
        const index = y * (this.segmentsX + 1) + x;

        // Diagonal 1
        this.sticks.push(
          new Stick(this.points[index], this.points[index + this.segmentsX + 2], SHEAR_STIFFNESS)
        );

        // Diagonal 2
        this.sticks.push(
          new Stick(
            this.points[index + 1],
            this.points[index + this.segmentsX + 1],
            SHEAR_STIFFNESS
          )
        );
      }
    }
  }

  startUnpinning() {
    this.unpinning = true;
    this.unpinStartTime = this.time;
  }

  /**
   * Sample the two coarse turbulence layers (large + medium) at every
   * COARSE_STEP-th grid point. sampleCoarseTurbulence + the bilinear reads in
   * update() replace per-point sampling: the layers' spatial frequency is low
   * enough that interpolation is visually identical, and it cuts the number
   * of noise3D calls per frame by ~60%.
   */
  sampleCoarseTurbulence() {
    const spatialScale = 0.3;
    const timeScale = 0.8;
    const gridW = this.segmentsX + 1;

    let i = 0;
    for (let cy = 0; cy < this.coarseRows; cy++) {
      const gy = Math.min(cy * COARSE_STEP, this.segmentsY);
      for (let cx = 0; cx < this.coarseCols; cx++) {
        const gx = Math.min(cx * COARSE_STEP, this.segmentsX);
        const p = this.points[gy * gridW + gx].position;

        // Layer 1: Large-scale turbulence (slow, big movements)
        // Layer 2: Medium-scale turbulence (moderate frequency)
        this.coarseTurbX[i] =
          noise3D(p.x * spatialScale * 0.5, p.y * spatialScale * 0.5, this.time * timeScale * 0.3) * 1.5 +
          noise3D(p.x * spatialScale, p.y * spatialScale, this.time * timeScale * 0.6) * 0.8;
        this.coarseTurbZ[i] =
          noise3D(p.x * spatialScale * 0.5 + 100, p.y * spatialScale * 0.5, this.time * timeScale * 0.3) * 1.5 +
          noise3D(p.x * spatialScale + 200, p.y * spatialScale, this.time * timeScale * 0.6) * 0.8;
        i++;
      }
    }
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

    this.sampleCoarseTurbulence();

    // Apply forces to all points - scalar math only, no per-point allocations
    const spatialScale = 0.3;
    const timeScale = 0.8;
    const invStep = 1 / COARSE_STEP;
    const coarseCols = this.coarseCols;
    const coarseRows = this.coarseRows;

    for (let y = 0; y <= this.segmentsY; y++) {
      // Bilinear cell + weight along y for the coarse turbulence grids
      const fy = Math.min(y * invStep, coarseRows - 1);
      const cy0 = Math.floor(fy);
      const cy1 = Math.min(cy0 + 1, coarseRows - 1);
      const wy = fy - cy0;

      for (let x = 0; x <= this.segmentsX; x++) {
        const point = this.points[y * (this.segmentsX + 1) + x];
        const p = point.position;

        const fx = Math.min(x * invStep, coarseCols - 1);
        const cx0 = Math.floor(fx);
        const cx1 = Math.min(cx0 + 1, coarseCols - 1);
        const wx = fx - cx0;

        // Bilinear interpolation of the combined large+medium layers
        const i00 = cy0 * coarseCols + cx0;
        const i10 = cy0 * coarseCols + cx1;
        const i01 = cy1 * coarseCols + cx0;
        const i11 = cy1 * coarseCols + cx1;

        const coarseX =
          (this.coarseTurbX[i00] * (1 - wx) + this.coarseTurbX[i10] * wx) * (1 - wy) +
          (this.coarseTurbX[i01] * (1 - wx) + this.coarseTurbX[i11] * wx) * wy;
        const coarseZ =
          (this.coarseTurbZ[i00] * (1 - wx) + this.coarseTurbZ[i10] * wx) * (1 - wy) +
          (this.coarseTurbZ[i01] * (1 - wx) + this.coarseTurbZ[i11] * wx) * wy;

        // Layer 3: Fine-scale turbulence (high frequency, small movements) -
        // sampled per point to keep the detail the coarse grid can't carry
        const fineX =
          noise3D(p.x * spatialScale * 2.0, p.y * spatialScale * 2.0, this.time * timeScale * 1.2) * 0.4;
        const fineZ =
          noise3D(p.x * spatialScale * 2.0 + 300, p.y * spatialScale * 2.0, this.time * timeScale * 1.2) * 0.4;

        // Gravity + base wind + multi-scale turbulence in one accumulation.
        // Minimal Y-axis turbulence (gravity dominates vertical motion)
        point.applyForce(
          gravity.x + wind.x + coarseX + fineX,
          gravity.y + wind.y,
          gravity.z + wind.z + coarseZ + fineZ
        );
      }
    }

    // Update point positions using normalized delta
    for (let i = 0; i < this.points.length; i++) {
      this.points[i].update(normalizedDelta);
    }

    // Apply constraints multiple times for stability
    for (let iter = 0; iter < CONSTRAINT_ITERATIONS; iter++) {
      for (let i = 0; i < this.sticks.length; i++) {
        this.sticks[i].constrain();
      }
    }
  }

  /**
   * Write current point positions into the persistent array and return it.
   * The same Float32Array instance backs the mesh's position BufferAttribute,
   * so the caller only needs to flag needsUpdate.
   */
  getPositions() {
    const positions = this.positionsArray;
    for (let i = 0; i < this.points.length; i++) {
      const p = this.points[i].position;
      positions[i * 3] = p.x;
      positions[i * 3 + 1] = p.y;
      positions[i * 3 + 2] = p.z;
    }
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

        // Two triangles per quad, wound counter-clockwise as seen from the
        // camera (+z) so FrontSide faces the viewer - this lets the mesh
        // render the screenshot on the front and a fabric tint on the back
        indices.push(a, b, c);
        indices.push(b, d, c);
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
