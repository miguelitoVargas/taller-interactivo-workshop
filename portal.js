class Portal {

  constructor () {
    this.pGraphics = createGraphics(width, height, P2D)
    this.particles = []
    this.angle = 0
    this.rad = 40
    this.angleStep = 8
    this.pGraphics.pixelDensity(1)
    this.changing = false
    // this.pGraphics.background(0)
  }
  arriba (w, nose) {
    return w.y < nose.y
  }
  lateral (w, s, ancho) {
    return abs(w.y - s.y) < 60 && abs(w.x - s.x) > ancho * 1.0
  }
  detectPose (pose) {
    if (!pose) return
    const {
      nose,
      left_shoulder,
      right_shoulder,
      left_wrist,
      right_wrist
    } = pose
    if (!keypointOk(nose) || !keypointOk(left_shoulder) || !keypointOk(right_shoulder) || !keypointOk(left_wrist) || !keypointOk(right_wrist)) {

      return

    }
    // let nose = p.nose
    // let lS = p.left_shoulder, rS = p.right_shoulder;
    // let lW = p.left_wrist, rW = p.right_wrist;

    // if (!visibles(nose, lS, rS, lW, rW)) return false;

    let ancho = abs(left_shoulder.x - right_shoulder.x)

    // let arriba = (w) => w.y < nose.y;
    // let lateral = (w, s) => abs(w.y - s.y) < 60 && abs(w.x - s.x) > ancho * 1.0;

    // un brazo arriba y el otro al lado (cualquiera de los dos)
    // return (arriba(lW) && lateral(rW, rS)) || (arriba(rW) && lateral(lW, lS));
    if ((this.arriba(left_wrist, nose) && this.lateral(right_wrist, right_shoulder, ancho)) || (this.arriba(right_wrist, nose) && this.lateral(left_wrist, left_shoulder, ancho))) {
      this.changing = true
    } else {
      this.changing = false
      this.pGraphics.clear()
      this.rad = 40
    }
  }
  reset () {
    this.rad = 40
    this.angle = 0
  }
  render () {
    // populate particles
    for (let i = 0; i < TWO_PI; i+=TWO_PI/this.angleStep) {
      // const vel = p5.Vector.random2D()
      const vel = createVector(random(-1, 1), random(-0.5, -1))
      vel.mult(4)
      // particles.push(new Particle(cos(angle) * rad, sin(angle) * rad, random(20, 50), vel.x, vel.y))
      this.particles.push(new Particle(cos(i) * this.rad, sin(i) * this.rad, random(5,15), vel.x, vel.y))
    }

    this.pGraphics.push()
    // this.pGraphics.background(0, 10)

    this.pGraphics.translate(width/2, height/2)

    this.pGraphics.rotate(this.angle)

    for (let particle of this.particles) {
      // particle.applyForce(wind)
      // particle.applyForce(grav)


      this.pGraphics.noStroke()
      particle.update()
      particle.updateLifeTime()
      // particle.show()

      this.pGraphics.fill(255, particle.lifetime)
      this.pGraphics.circle(particle.pos.x, particle.pos.y, particle.r*2)
    }

    this.pGraphics.pop()

    // update angle and radius
    this.angle += 0.05
    // this.angle = (this.angle + 0.00003)%TWO_PI
    this.rad = (this.rad + 1)//%(width + 50)

    // delete finished particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      this.particles[i].finished() && (this.particles.splice(i, 1))
    }
  }
}
