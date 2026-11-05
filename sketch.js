// video
let video
const vidScale = 2

// ml5 bodyPose
let bodyPose
let poses = []

const poseOptions = {
  modelType: 'full',
  // modelType: "SINGLEPOSE_LIGHTNING", //"MULTIPOSE_LIGHTNING", // "MULTIPOSE_LIGHTNING", , or "SINGLEPOSE_THUNDER".
  enableSmoothing: true,
  minPoseScore: 0.25,
  // multiPoseMaxDimension: 256,
  enableTracking: true,
  trackerType: "boundingBox", // "keypoint" or "boundingBox"
  // trackerConfig: {},
  // modelUrl: undefined,
  flipped: true,
}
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


async function setup() {
  createCanvas(1280, 960)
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
  bodyPose = await ml5.bodyPose('BlazePose', poseOptions)
  bodyPose.detectStart(video, onPoses)

  fFondo = await loadImage('./assets/fondoNinja.png')
  for (const r of imagesRoutes) {
    fruitImages.push(loadImage(r))
  }
  fruitImages = await Promise.all(fruitImages)

  nFruit = new NFruit(fruitImages, vidScale)

  setInterval(() => {
    nFruit.addFruit()
  }, 2000)

  imageMode(CENTER)

}

function draw() {
  // dibuja el video escalado al ancho y alto
  // image(video, width / 2, height / 2, width, height)
  image(fFondo, width / 2, height / 2, width, height)

  if (poses.length) {
    const pose = poses[0]
    nFruit.render(pose)
  }

  nFruit.display()
}

function onPoses(results) {
  poses = results
}

function mousePressed() {
  // fullscreen(true)
  console.log(nFruit.fruits.length)
}
