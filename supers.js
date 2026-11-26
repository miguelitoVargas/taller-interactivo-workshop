class SuperPowers {
  constructor (cargaKameSound, lanzaKameSound, laserSound) {
    this.pGraphics = createGraphics(width, height, WEBGL)
    // kame o laser
    this.powerMode = 'laser'
    // kame
    this.charge = 0
    this.chispas = []
    this.rayos = []
    this.tracking = false
    this.anchoHombros = 120
    this.mX = 0
    this.mY = 0
    this.pmX = 0
    this.pmY = 0
    this.pose = {}
    this.lanzaKame = false
    // face
    this.face = {}
    this.ojoLaser = { cerrado: false, ear: 1, base: 0, ok: false, hasta: 0 }
    this.laserFx = { fase: 0, inicio: 0, ultimo: null } // fase: 0 off, 1 brillo, 2 disparo
    this.chispasLaser = []
    // modos
    this.wasInsideLeft = false
    this.isInsideLeft = false
    this.wasInsideRight = false
    this.isInsideRight = false
    // graphics
    this.pGraphics.translate(-width/2, -height/2)
    //sound
    this.cargaKameSound = cargaKameSound
    this.lanzaKameSound = lanzaKameSound
    this.laserSound = laserSound
  }
  render (pose, face) {
    this.pose = pose
    this.face = face
    if (this.powerMode === 'kame') {
      if (this.pose) this.renderKame()
    } else {
      if (this.face) {
        this.evalBlink()
        this.renderLaser()

      } else {
        this.pGraphics.clear()
        if(this.laserSound.isPlaying()) this.laserSound.stop()
      }
    }
    this.renderModeCards()

  }
  mPecho (point) {
    const {
      left_shoulder,
      right_shoulder
    } = this.pose
    const hombroY = scalePoint((left_shoulder.y + right_shoulder.y) / 2)
    return scalePoint(point.x) > scalePoint(left_shoulder.x) && scalePoint(point.x) < scalePoint(right_shoulder.x) && scalePoint( point.y) > hombroY && scalePoint(point.y) < hombroY + this.anchoHombros * 2.0
  }
  drawKameRay () {
    this.pGraphics.clear()
    this.pGraphics.blendMode(ADD)
    this.pGraphics.noStroke()

    for (let i = this.rayos.length - 1; i >= 0; i--) {
      let r = this.rayos[i]
      r.t+=3

      let largo = min(r.t * 45, 1000)
      let alfa = r.t < 45 ? 1 : map(r.t, 45, 70, 1, 0)
      let grosor = 40 + r.fuerza * 50

      for (let d = 0; d < largo; d += 8) {
        let k = d / largo
        let vibra = sin(d * 0.05 - frameCount * 0.5) * 4
        let x = r.x + r.dx * d - r.dy * vibra
        let y = r.y + r.dy * d + r.dx * vibra
        let g = grosor * (1 - k * 0.25)

        this.pGraphics.fill(30, 120, 255, 40 * alfa)
        this.pGraphics.circle(x, y, g * 1.8)
        this.pGraphics.fill(80, 190, 255, 70 * alfa)
        this.pGraphics.circle(x, y, g)
        this.pGraphics.fill(220, 245, 255, 120 * alfa)
        this.pGraphics.circle(x, y, g * 0.4)

      }

      this.pGraphics.fill(200, 240, 255, 180 * alfa)
      this.pGraphics.circle(r.x + r.dx * largo, r.y + r.dy * largo, grosor * 1.3)

      if (r.t > 70) this.rayos.splice(i, 1)

      if (!this.rayos.length) this.lanzaKame = false
    }

    this.pGraphics.blendMode(BLEND)

  }
  drawCharge (c, px, py) {
    this.pGraphics.clear()
    this.pGraphics.blendMode(ADD)
    this.pGraphics.noStroke()

    for (let i = 4; i > 0; i--) {
      this.pGraphics.fill(40, 140, 255, 35)
      this.pGraphics.circle(px, py, (20 + c * 70) * (1 + i * 0.3))
    }
    this.pGraphics.fill(200, 240, 255, 160)
    this.pGraphics.circle(px, py, 10 + c * 40)

    let N = 60
    for (let brazo = 0; brazo < 3; brazo++) {
      for (let i = 0; i < N; i++) {
        let t = i / N
        let ang = i * 0.22 + frameCount * 0.14 + (brazo * TWO_PI) / 3
        let r = t * 110 * c
        let x = px + cos(ang) * r + random(-2, 2)
        let y = py + sin(ang) * r + random(-2, 2)

        this.pGraphics.fill(60 - t * 40, 150 + t * 60, 255, 90)
        this.pGraphics.circle(x, y, (1 - t) * 22 * c + 3)
      }
    }

    for (let i = 0; i < 2; i++) {
      let a = random(TWO_PI)
      let r = random(20, 90) * c
      this.chispas.push({
        x: px + cos(a) * r,
        y: py + sin(a) * r,
        vx: random(-1, 1),
        vy: random(-3, -1),
        vida: 35,
      })
    }
    for (let i = this.chispas.length - 1; i >= 0; i--) {
      let s = this.chispas[i]
      this.pGraphics.fill(120, 200, 255, map(s.vida, 0, 35, 0, 200))
      this.pGraphics.circle(s.x, s.y, map(s.vida, 0, 35, 1, 7))
      s.x += s.vx
      s.y += s.vy
      s.vida--
      if (s.vida <= 0) this.chispas.splice(i, 1)
    }

    this.pGraphics.blendMode(BLEND)
  }
  renderKame () {
    const {
      left_wrist,
      right_wrist,
      left_shoulder,
      right_shoulder
    } = this.pose

    if (keypointOk(left_wrist) && keypointOk(right_wrist)) {

      this.anchoHombros = max(dist(left_shoulder.x, left_shoulder.y, right_shoulder.x, right_shoulder.y) * vidScale, this.anchoHombros)
      const d = dist(left_wrist.x, left_wrist.y, right_wrist.x, right_wrist.y) * vidScale / this.anchoHombros
      const manosJuntas = d < 1
      this.mX = scalePoint((left_wrist.x + right_wrist.x)/2)
      this.mY = scalePoint((left_wrist.y + right_wrist.y)/2)

      if (this.tracking) {

        if (keypointOk(left_shoulder) && keypointOk(right_shoulder)) {

          if (this.mPecho(left_wrist) && this.mPecho(right_wrist) && manosJuntas && !this.lanzaKame) {

            this.charge = min(2, this.charge + 0.04)

          } else {
            this.charge = max(0, this.charge - 0.015)
          }
        }

        if (this.charge >= 0.03 && !this.lanzaKame) {
          this.drawCharge(this.charge, this.mX, this.mY)

          if(!this.cargaKameSound.isPlaying()) this.cargaKameSound.play()

        } else {
          this.pGraphics.clear()
          if(this.cargaKameSound.isPlaying()) this.cargaKameSound.stop()

        }

        if (this.lanzaKame) {

          if (this.cargaKameSound.isPlaying()) this.cargaKameSound.stop()
          if (!this.lanzaKameSound.isPlaying()) this.lanzaKameSound.start()
          this.drawKameRay()
        }

        if (this.charge > 0.5) {
          const d = dist(this.mX, this.mY, this.pmX, this.pmY)
          if (d > 60 && manosJuntas && !this.lanzaKame) {

            if (this.cargaKameSound.isPlaying()) this.cargaKameSound.stop()

            this.lanzaKame = true

            let dx = this.mX - this.pmX
            let dy = this.mY - this.pmY
            let dir = createVector(dx, dy)
            dir.normalize();

            this.rayos.push({
              x: this.mX,
              y: this.mY,
              dx: dir.x,
              dy: dir.y,
              t: 0,
              fuerza: this.charge
            })
            this.charge =0
          }
        }

      } else {
        this.tracking = true
      }

      this.pmX = this.mX
      this.pmY = this.mY

    } else {
      this.tracking = false
      this.pGraphics.clear()
      // this.resetKame()
      if (this.cargaKameSound.isPlaying()) this.cargaKameSound.stop()
      if (this.lanzaKameSound.isPlaying()) this.lanzaKameSound.stop()
    }
  }
  renderLaser () {
    if (this.laserFx.fase === 0) return

    //
    const d = this.eyeData()
    if (d) {
      this.laserFx.ultimo = d
    } else {
      this.laserFx.fase = 0
      return
    }
    let ms = millis() - this.laserFx.inicio
    if (this.laserFx.fase === 1 && ms > T_CARGA) {
      this.laserFx.fase = 2
      this.laserFx.inicio = millis()
      ms = 0
    }
    if (this.laserFx.fase === 2 && ms > DURACION_LASER) {
      this.laserFx.fase = 0
      this.ojoLaser.hasta = millis() + 400
      return
    }
    this.pGraphics.clear()
    this.pGraphics.blendMode(ADD)
    this.pGraphics.noStroke()
    let ojos = [d.o1, d.o2]

    // ---- fase 1: los ojos empiezan a brillar ----
    if (this.laserFx.fase === 1) {
      let p = ms / T_CARGA
      for (let o of ojos) {
        this.eyeGlow(o, p)
      }
      this.pGraphics.blendMode(BLEND)
      return
    }

    // ---- fase 2: rayos láser finos y sostenidos, hacia el frente ----
    let fade = ms > DURACION_LASER - 600 ? map(ms, DURACION_LASER - 600, DURACION_LASER, 1, 0) : 1
    let largoMax = min(ms * 10, 1500)
    let ojosOrd = d.o1.x < d.o2.x ? [d.o1, d.o2] : [d.o2, d.o1]


    // laserAudio.amp(fade)
    // laserAudio.play()
    for (let i = 0; i < 2; i++) {
      let o = ojosOrd[i]
      let lado = i === 0 ? -1 : 1 // ojo izquierdo / derecho en pantalla

      // dirección: sale hacia afuera y adelante del ojo, y sigue hacia donde giras/inclinas la cabeza
      let ang = atan2(d.vy * 1.6, d.vx * 1.6 + lado * ABERTURA_LASER)
      let dx = cos(ang), dy = sin(ang)

      // cortar el rayo en el borde del canvas
      let tmax = Infinity
      if (dx > 0) {
        tmax = min(tmax, (width - o.x) / dx)
      } else if (dx < 0) {
        tmax = min(tmax, (0 - o.x) / dx)
      }
      if (dy > 0) {
        tmax = min(tmax, (height - o.y) / dy)
      } else if (dy < 0) {
        tmax = min(tmax, (0 - o.y) / dy)
      }
      let largo = max(0, min(largoMax, tmax))
      let x2 = o.x + dx * largo
      let y2 = o.y + dy * largo

      let parpadeo = random(0.8, 1.0) * fade
      let pulso = 1 + sin(frameCount * 0.9 + i) * 0.12

      this.pGraphics.strokeCap(ROUND)
      this.pGraphics.stroke(255, 20, 0, 45 * parpadeo)
      this.pGraphics.strokeWeight(22 * pulso)
      this.pGraphics.line(o.x, o.y, x2, y2)
      this.pGraphics.stroke(255, 70, 20, 110 * parpadeo)
      this.pGraphics.strokeWeight(10 * pulso)
      this.pGraphics.line(o.x, o.y, x2, y2)
      this.pGraphics.stroke(255, 170, 60, 200 * parpadeo)
      this.pGraphics.strokeWeight(4.5 * pulso)
      this.pGraphics.line(o.x, o.y, x2, y2)
      this.pGraphics.stroke(255, 250, 220, 255 * parpadeo)
      this.pGraphics.strokeWeight(2)
      this.pGraphics.line(o.x, o.y, x2, y2)
      this.pGraphics.noStroke()
      this.eyeGlow(o, parpadeo)

      // impacto al final del rayo (si llegó al borde)
      if (largo >= tmax - 1 && fade > 0.2) {
        for (let r = 4; r > 0; r--) {
         this.pGraphics.fill(255, 90, 20, 30 * parpadeo)
         this.pGraphics.circle(x2, y2, (14 + r * 14) * pulso)
        }
        this.pGraphics.fill(255, 240, 200, 200 * parpadeo)
        this.pGraphics.circle(x2, y2, 12 * pulso)
        for (let n = 0; n < 3; n++) {
          let a = random(TWO_PI)
          let v = random(2, 7)
          this.chispasLaser.push({ x: x2, y: y2, vx: cos(a) * v, vy: sin(a) * v, vida: 22 })
        }
      }
    }
    //
    // chispas del impacto
    this.pGraphics.noStroke()
    for (let i = this.chispasLaser.length - 1; i >= 0; i--) {
      let c = this.chispasLaser[i];
      this.pGraphics.fill(255, map(c.vida, 0, 22, 80, 220), 40, map(c.vida, 0, 22, 0, 255))
      this.pGraphics.circle(c.x, c.y, map(c.vida, 0, 22, 1, 5))
      c.x += c.vx
      c.y += c.vy
      c.vy += 0.15
      c.vida--
      if (c.vida <= 0) this.chispasLaser.splice(i, 1)
      if (!this.chispasLaser.length) {
      }
    }

    this.pGraphics.blendMode(BLEND)


    if (width * (1 - ms / DURACION_LASER) > 2) {
      // this.laserSound.start()
      if (!this.laserSound.isPlaying()) this.laserSound.play()
    } else {
      this.laserSound.stop()

    }

    // barra de tiempo restante
    this.pGraphics.noStroke()
    this.pGraphics.fill(255, 90, 40)
    this.pGraphics.rect(0, height - 10, width * (1 - ms / DURACION_LASER), 10)
  }
  eyeGlow (o, p) {
   this.pGraphics.noStroke()
    for (let r = 4; r > 0; r--) {
    this.pGraphics.fill(255, 40, 0, 40 * p)
    this.pGraphics.circle(o.x, o.y, (10 + r * 12) * (0.4 + p))
    }
    this.pGraphics.fill(255, 140, 40, 180 * p)
    this.pGraphics.circle(o.x, o.y, 12 * (0.5 + p))
    this.pGraphics.fill(255, 245, 210, 255 * p)
    this.pGraphics.circle(o.x, o.y, 5 * (0.5 + p))
  }
  eyeData () {
    if (!this.face) return null

    const k = this.face.keypoints
    const o1 = this.eyeMid(33, 133)
    const o2 = this.eyeMid(362, 263)

    const mid = { x: (o1.x + o2.x) / 2, y: (o1.y + o2.y) / 2 }

    const nariz = { x: width - scalePoint(k[1].x), y: scalePoint(k[1].y) }
    const anchoCara = max(dist(o1.x, o1.y, o2.x, o2.y), 1)
    const vx = constrain(((nariz.x - mid.x) / anchoCara) * 2, -1, 1)
    const vy = constrain(((nariz.y - mid.y) / anchoCara - 0.8) * 1.5, -1, 1)
    return { o1, o2, vx, vy }
  }
  eyeMid (a, b) {
    const k = this.face.keypoints
    return { x: width - (scalePoint(k[a].x) + scalePoint(k[b].x)) / 2, y: (scalePoint(k[a].y) + scalePoint(k[b].y)) / 2 }
  }
  ear(k, pares, esqA, esqB) {
    let alto = 0
    for (let p of pares) {
      alto += dist(k[p[0]].x, k[p[0]].y, k[p[1]].x, k[p[1]].y)
      alto /= pares.length
    }
    return alto / dist(k[esqA].x, k[esqA].y, k[esqB].x, k[esqB].y)

  }
  evalBlink () {
    if (!this.face) {
      this.ojoLaser.ok = false
      return
    }
    let k = this.face.keypoints
    let e1 = this.ear(k, [[159, 145], [160, 144], [158, 153]], 33, 133)
    let e2 = this.ear(k, [[386, 374], [385, 380], [387, 373]], 362, 263)
    this.ojoLaser.ear = (e1 + e2) / 2
    this.ojoLaser.ok = true

    // referencia personal: cuánto abres el ojo normalmente (se adapta sola)
    if (this.ojoLaser.base === 0) {
      this.ojoLaser.base = this.ojoLaser.ear
    }
    if (this.ojoLaser.ear > this.ojoLaser.base * 0.9) {
      this.ojoLaser.base = lerp(this.ojoLaser.base, this.ojoLaser.ear, this.ojoLaser.ear > this.ojoLaser.base ? 0.15 : 0.03)
    }

    let cerrado = this.ojoLaser.ear < this.ojoLaser.base * FACTOR_PARPADEO

    // dispara en cuanto el ojo se cierra (flanco), sin esperar a que se abra
    if (cerrado && !this.ojoLaser.cerrado && this.laserFx.fase === 0 && millis() > this.ojoLaser.hasta) {
      this.lanzarLasers()
    }
    this.ojoLaser.cerrado = cerrado
  }
  lanzarLasers () {
    if (this.laserFx.fase !== 0) return
    this.laserFx.fase = 1
    this.laserFx.inicio = millis()
    this.chispasLaser = []
  }
  reset () {
    this.resetLasers()
    this.resetKame()
    this.pGraphics.clear()
  }
  resetLasers () {
    this.laserFx = { fase: 0, inicio: 0, ultimo: null }
    this.ojoLaser = { cerrado: false, ear: 1, base: 0, ok: false, hasta: millis() + 500 }

    if (this.laserSound.isPlaying()) this.laserSound.stop()

  }
  resetKame () {
    this.charge = 0
    this.chispas = []
    this.rayos = []
    if(this.cargaKameSound.isPlaying()) this.cargaKameSound.stop()
    if(this.lanzaKameSound.isPlaying()) this.lanzaKameSound.stop()
  }
  isInsideCard (px, py, sx, sy, s, h) {
    return px > sx && px < sx + s && py > sy && py < sy + h
  }
  renderModeCards () {
    // left kame, right lasers
    // this.powerMode === 'kame' ? fill('red') : fill('aliceblue')
    // square(width/3/2, 2*height/3, 200)
    // this.powerMode === 'laser' ? fill('red') : fill('aliceblue')
    // square(2*width/3, 2*height/3, 200)
    const cw = width/3/2
    if (this.powerMode === 'kame') {
      image(cartaKame, cw, 200, CARTA_W, CARTA_H)
    } else {
      image(cartaBack, cw, 200, CARTA_W, CARTA_H)
    }
    if (this.powerMode === 'laser') {
      image(cartaLaser, width - cw, 200, CARTA_W, CARTA_H)
    } else {
      image(cartaBack, width - cw, 200, CARTA_W, CARTA_H)
    }


    if (!this.pose) return
    const {
      left_wrist,
      right_wrist
    } = this.pose

    let isInsideLC = this.isInsideCard(scalePoint(right_wrist.x), scalePoint(right_wrist.y), cw, 200, CARTA_W, CARTA_H) || this.isInsideCard(scalePoint(left_wrist.x), scalePoint(left_wrist.y), cw, 200, CARTA_W, CARTA_H)
    let isInsideRC = this.isInsideCard(scalePoint(right_wrist.x), scalePoint(right_wrist.y), width - cw, 200, CARTA_W, CARTA_H) || this.isInsideCard(scalePoint(left_wrist.x), scalePoint(left_wrist.y), width - cw, 200, CARTA_W, CARTA_H)

    if (!this.wasInsideLeft && isInsideLC) {
      if (this.powerMode !== 'kame') {
        this.powerMode = 'kame'
        this.pGraphics.clear()
        this.resetLasers()
        // rotate card
      }
    }
    if (!this.wasInsideRight && isInsideRC) {
      if (this.powerMode !== 'laser') {
        this.powerMode = 'laser'
        this.pGraphics.clear()
        this.resetKame()
        // rotate card
      }
    }

    this.wasInsideLeft = isInsideLC
    this.wasInsideRight = isInsideRC

  }
}
