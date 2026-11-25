class NFruit {
  constructor (images, audioFile) {
    this.images = images
    this.fruits = []
    this.tracking = false
    this.currX = 0
    this.currY = 0
    this.prevX = 0
    this.prevY = 0
    this.rGraphics = createGraphics(width, height, P2D)
    this.audioFile = audioFile

  }

  addFruit () {
    this.fruits.push(new Fruit(random(75, width-75), 75, 150, random(this.images)))
  }
  reset () {
    this.rGraphics.clear()
    this.fruits = []
  }

  render (pose) {
    if (!pose) return
    const { right_wrist } = pose

    if (keypointOk(right_wrist)) {

      // circle(right_wrist.x * this.vidScale, right_wrist.y * this.vidScale, 20)
      this.currX = right_wrist.x * vidScale
      this.currY = right_wrist.y * vidScale

      if (this.tracking) {

          for (const fruit of this.fruits) {
            let d = dist(this.currX, this.currY, fruit.pos.x, fruit.pos.y)
            let speed = dist(this.currX, this.currY, this.prevX, this.prevY)
            this.rGraphics.stroke("red")
            this.rGraphics.strokeWeight(10)
            // this.rGraphics.line(this.prevX, this.prevY, this.currX, this.currY)
            this.rGraphics.bezier(this.prevX, this.prevY, this.prevX, this.prevY,this.currX, this.currY,this.currX, this.currY)

            if (speed > 30) {
              // rGraphics.stroke("red")
              // rGraphics.strokeWeight(5)
              // rGraphics.line(prevX, prevY, currX, currY)

              if (d < fruit.size / 2 && !fruit.sliced) {

                this.audioFile.play()
                let sliceAngle = atan2(this.currY - this.prevY, this.currX - this.prevX)
                fruit.split(sliceAngle)
                this.rGraphics.clear()
              } else {
                // this.rGraphics.clear()
              }
            }

          }
      } else {
        this.tracking = true
      }
      this.prevX = this.currX
      this.prevY = this.currY
    } else {
      this.tracking = false
      this.rGraphics.clear()
    }

  }

  display () {
    image(this.rGraphics, width / 2, height / 2)

    for (const f of this.fruits) {
      f.update()
      f.show()
      // console.log(width)

    }
    for (let i = 0; i < this.fruits.length; i++) {
      if (this.fruits[i].lifetime === 0) this.fruits[i] = null
    }
    this.fruits = this.fruits.filter(f => f)
  }
}


class Fruit extends Particle {
  constructor(x, y, size, img) {
    super(x, y)
    this.size = size
    this.img = img
    this.angle = 0
    this.sliced = false
    this.leftHalf = null
    this.rightHalf = null
    this.leftPart = null
    this.rightPart = null

  }

  update() {

    let grav = createVector(0, 0.1)
    this.applyForce(grav)
    if (!!this.leftPart && !!this.rightPart) {
      this.leftPart.applyForce(grav)
      this.rightPart.applyForce(grav)
      this.rightPart.update()
      this.leftPart.update()
    }
    if (!this.sliced && this.pos.y > height + 150){
      this.lifetime = 0
    } else if (this.sliced && (this.leftPart.pos.y > height + 150 && this.rightPart.pos.y > height + 150)) {
      this.lifetime = 0
    }
    super.update()

  }
  show() {
    if (!this.sliced) {
      image(this.img, this.pos.x, this.pos.y, this.size, this.size)
    } else {
      const halfW = this.size / 2
      // Dibujar mitad izquierda orientada al ángulo de corte
      push()
      translate(this.leftPart.pos.x, this.leftPart.pos.y)
      rotate(this.leftPart.pos.heading())
      image(this.leftHalf, -halfW / 2, 0, halfW, this.size)
      pop()

      // Dibujar mitad derecha orientada al ángulo de corte
      push()
      translate(this.rightPart.pos.x, this.rightPart.pos.y)
      rotate(this.rightPart.pos.heading())
      image(this.rightHalf, halfW / 2, 0, halfW, this.size)
      pop()
    }
  }
  split(sliceAngle) {
    this.angle = sliceAngle + HALF_PI
    let w = this.img.width
    let h = this.img.height
    // Crear gráficos separados para cada mitad
    this.leftHalf = createGraphics(w / 2, h)
    this.leftHalf.image(this.img, 0, 0, w, h, 0, 0, w / 2, h)

    this.rightHalf = createGraphics(w / 2, h)
    this.rightHalf.image(this.img, -w / 2, 0, w, h, 0, 0, w, h)

    this.leftPart = new Particle(this.pos.x, this.pos.y)
    this.rightPart = new Particle(this.pos.x, this.pos.y)
    this.sliced = true

    let pushForce = 2.5
    let perpAngle1 = sliceAngle - HALF_PI
    let perpAngle2 = sliceAngle + HALF_PI

    this.leftPart.applyForce(
      createVector(cos(perpAngle1) * pushForce, sin(perpAngle1) * pushForce - 1)
    )
    this.rightPart.applyForce(
      createVector(cos(perpAngle2) * pushForce, sin(perpAngle2) * pushForce - 1)
    )
  }
}

