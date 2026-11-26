p5.disableFriendlyErrors = true
// video
let video
// ml5 bodyPose
let bodyPose
let poses = []

const poseOptions = {
  // modelType: 'lite',
  modelType: 'SINGLEPOSE_THUNDER',//"SINGLEPOSE_LIGHTNING", //"MULTIPOSE_LIGHTNING", // "MULTIPOSE_LIGHTNING", , or "SINGLEPOSE_THUNDER".
  enableSmoothing: true,
  minPoseScore: 0.25,
  // multiPoseMaxDimension: 256,
  enableTracking: true,
  trackerType: "boundingBox", // "keypoint" or "boundingBox"
  // trackerConfig: {},
  // modelUrl: undefined,
  flipped: true,
}
// ml5 facemesh
const faceOptions = {
  maxFaces: 1,
  refineLandmarks: false,
  flipped: false
}
let faceMesh
let faces = []
// fruta
let nFruit
let fruitImages = []
const imagesRoutes = [
  'assets/coco.png',
  'assets/manzana.png',
  'assets/naranja.png',
  'assets/sandy.png'
]
let fFondo
let fruitsInterval = null
// super powers
let sPowers
// cartas
let cartaKame, cartaLaser, cartaBack

// portal
let portal

// mascara
let sMask, currentFondo, currentMascara

// mundos
//supers || fruits
let currentGame = 'supers'

// audios
let cargaKameAudio, fruitAudio, laserAudio, lanzaKameAudio

async function setup() {
  // 1280, 960
  createCanvas(1152, 864)
  // createCanvas(640, 480)
  // capture:
  // toma los dispositivos de video disponibles
  // busca la ps camera y la asigna si esta disponible, sino toma la camara integrada
  await navigator.mediaDevices.getUserMedia({ video: true })
  const devices = await navigator.mediaDevices.enumerateDevices()
  const videoDevices = devices.filter((d) => d.kind === "videoinput")
  const psCamara = videoDevices.find(
    (d) => !!d.label.match("USB Camera-B4.09.24.1")
  )

  const device = !!psCamara ? psCamara : videoDevices[0]

  video = createCapture(
    {
      video: {
        deviceId: { exact: device.deviceId },
      },
      audio: false,
    },
    {
      flipped: true,
    },
    () => {
      video.size(width / vidScale, height / vidScale)
      // video.size(width, height)
      video.hide()
      console.log("camera ready!")
    }
  )
// BlazePose
  //MoveNet
  bodyPose = await ml5.bodyPose('MoveNet', poseOptions)
  bodyPose.detectStart(video, onPoses)

  faceMesh = await ml5.faceMesh(faceOptions)
  faceMesh.detectStart(video, onFaces)

  fFondo = await loadImage('./assets/fondoNinja.png')
  fFondo.resize(width, height)

  for (const r of imagesRoutes) {
    fruitImages.push(loadImage(r))
  }
  fruitImages = await Promise.all(fruitImages)

  cartaKame = await loadImage('./assets/kame.png')
  cartaLaser = await loadImage('./assets/laser.jpeg')
  cartaBack = await loadImage('./assets/reverso.jpeg')
  // audio
  cargaKameAudio = await loadSound('./assets/cargaKame.mp3')
  cargaKameAudio.loop(true)
  lanzaKameAudio = await loadSound('./assets/lanzaKameShort.mp3')

  laserAudio = await loadSound('./assets/laser.mp3')
  laserAudio.loop(true)

  fruitAudio = await loadSound('./assets/katana.mp3')

  imageMode(CENTER)

  nFruit = new NFruit(fruitImages, fruitAudio)

  if (currentGame === 'fruits') {
    fruitsInterval = setInterval(() => nFruit.addFruit(), 2000)
   // fruitsInterval = setInterval(() => {
   //    nFruit.addFruit()
   //  }, 2000)
  }

  sPowers = new SuperPowers(cargaKameAudio, lanzaKameAudio, laserAudio)

  portal = new Portal()

  sMask = createImage(width, height)

}

function draw() {
  if (getAudioContext().state !== 'running') userStartAudio()
  // dibuja el video escalado al ancho y alto
  // image(video, width / 2, height / 2, width, height)
  // translate(-width/2, -height/2)


  currentFondo = currentGame === 'fruits' ? fFondo : video

  image(currentFondo, width / 2, height / 2, width, height)
  // image(sMask, width / 2, height / 2, width, height)

  // portal.render()
  // if (poses.length) {
    const pose = poses[0]
    const face = faces[0]
    if (currentGame === 'fruits') {
      nFruit.render(pose)
    } else {
      sPowers.render(pose, face)
      // if (sPowers.laserActive) {
      //   laserAudio.start()
      // } else {
      //   laserAudio.stop()
      // }
    }
    portal.detectPose(pose)
  // }
  // image(sPowers.pGraphics, width/2, height/2)
  // image(portal.pGraphics, width/2, height/2)
  // image(fFondo, width / 2, height / 2, width, height)
  currentGame === 'fruits' &&  nFruit.display()
  currentGame === 'supers' &&  image(sPowers.pGraphics, width/2, height/2)

  if (portal.changing) {
    currentMascara = currentGame === 'fruits' ? video : fFondo
    sMask = currentMascara.get()
    sMask.blend(portal.pGraphics, 0, 0, width, height, 0, 0, width, height, MULTIPLY)
    sMask.mask(portal.pGraphics)
    image(sMask, width/2, height/2, width, height)
    portal.render()
    if (portal.rad >= width/3) {

      if (currentGame === 'fruits') {
        currentGame = 'supers'
        clearInterval(fruitsInterval)
        fruitsInterval = null
        nFruit.reset()

      } else {
        currentGame = 'fruits'
        fruitsInterval ??= setInterval(() => nFruit.addFruit(), 2000)
        sPowers.reset()
      }
      portal.reset()
    }
  }
}

function onPoses(results) {
  poses = results
}

function onFaces (results) {
  faces = results
}

function keyPressed () {
  if (key === 'f') {
    fullscreen(true)
  }
}
