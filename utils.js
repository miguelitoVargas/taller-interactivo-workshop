// escala de video
const vidScale = 2
// confianza del punto
const keypointOk = (point) => {
  return point.confidence >= 0.3
}
// escalar algun punto
const scalePoint = (point) => {
  return point * vidScale
}
// constantes laser
const FACTOR_PARPADEO = 0.8      // sube (ej. 0.85) para más sensibilidad, baja (0.7) para menos
const DURACION_LASER = 10000     // ms que dura el láser (10 s)
const ABERTURA_LASER = 0.9       // 0 = rayos paralelos al frente, más alto = se abren hacia los lados
const T_CARGA = 250              // ms de brillo en los ojos antes del rayo
// escala de cartas
const CARTA_W = 228
const CARTA_H = 320
