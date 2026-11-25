/*
 * For each particle generated the system must have:
 * 1. initial position
 * 2. initial velocity - speed and direction -
 * 3. initial size
 * 4. initial color
 * 5. initial transparency
 * 6. shape
 * 7. lifetime
 *
 */

class Particle {
  constructor (x, y, m = 1, vx = 0, vy = 0) {
    this.pos = createVector(x, y)
    this.vel = createVector(vx, vy)//p5.Vector.random2D()
    // this.vel.mult(random(0.5, 2))
    this.vel.mult(random(0.5, 2))
    this.acc = createVector(0, 0)
    this.mass = m
    this.r = sqrt(this.mass) * 2
    this.lifetime = 255
  }

  addRandVel (n) {
    this.vel = p5.Vector.random2D()
    this.vel.mult(random(n))

  }
  limitAccVel (acc, vel) {
    this.acc.setMag(acc)
    this.vel.limit(vel)

  }

  //DRAG FORCE
  //
  // Fd = -1/2pv^2ACdv->
  //
  // p -rho- = density, constant
  // A = surface area, constant
  // v^2 = speed squared, magnitude of velocity vector
  // Cd = drag coefficient, constant
  // v-> = velocity vector
  //
  // simplified
  // Fd = -1 * Cd * v^2 * v->
  drag (Cd) {

    // direction of drag
    let drag = this.vel.copy()
    drag.normalize()
    drag.mult(-1)

    const speed = this.vel.magSq()
    drag.setMag(Cd * speed)
    this.applyForce(drag)

  }

  // friction = -1 * u * N * vel
  // u = friction coefficient
  // N = normal force
  friction () {
    const diff = height - (this.pos.y + this.r)
    if (diff < 1 ) {

      // direction of friction
      let friction = this.vel.copy()
      friction.normalize()
      friction.mult(-1)

      // magnitude of friction
      const normal = this.mass
      friction.setMag(mu * normal)

      this.applyForce(friction)
    }
  }

  // F = M x A
  applyForce (force) {
    // M = 1
    const f = p5.Vector.div(force, this.mass)
    this.acc.add(f)
    // this.acc.limit(1)
    // this.acc.setMag(0.1)

  }

  /*
   *
   * F = M1.M2 / d^2 * G
   * F = M1.M2 / ||r||2 * G * dir
   */

  attract (a) {
    const force = p5.Vector.sub(this.pos, a.pos)
    const distance = constrain(force.magSq(), 100, 1000)
    const G = 2

    const strength = G * (this.mass * a.mass) / distance
    force.setMag(strength)
    a.applyForce(force)

  }

  edges () {
    if (this.pos.y >= height - this.r) {
      this.pos.y = height - this.r
      this.vel.y *= -1
    } else if (this.pos.y <= this.r) {
      this.pos.y = this.r
      this.vel.y *= -1

    }
    if (this.pos.x >= width - this.r) {
      this.pos.x = width - this.r
      this.vel.x *= -1
    } else if (this.pos.x <= this.r) {
      this.pos.x = this.r
      this.vel.x *= -1

    }
  }
  update () {
    // let mouse = createVector(mouseX, mouseY)
    // // this.acc = p5.Vector.random2D()
    // this.acc = p5.Vector.sub(mouse, this.pos)
    // this.acc.limit(0.1)

    this.vel.add(this.acc)
    // this.vel.limit(5)

    this.pos.add(this.vel)
    this.acc.set(0 ,0)

    // this.lifetime -= 5
  }
  updateLifeTime () {
    this.lifetime -= 10

  }

  show () {
    stroke(255, this.lifetime)
    fill(255, this.lifetime)
    // strokeWeight(2)
    // noStroke()
    // point(this.pos.x, this.pos.y)
    // if (this.finished()) {
    //   fill('green')

    // }
    circle(this.pos.x, this.pos.y, this.r *2)
  }

  finished () {
    return this.lifetime < 0
  }
}
