// Orthographic Earth. Its inverse projection in the fragment shader and the
// forward projection for the map pins use the same camera in radians.
const rad = Math.PI / 180
const places = [
  [77.12, 28.7],
  [87.31, 22.32],
]
// The initial image, WebGL camera, markers and route share one fixed view.
export const indiaScale = 3.5
const longitude = 81 * rad
const latitude = 25 * rad
const radius = 230 * indiaScale
const contextOptions = {
  alpha: true,
  premultipliedAlpha: false,
  depth: false,
  antialias: false,
  powerPreference: 'low-power',
}
const vertex = `#version 300 es
out vec2 position;
void main(){
  vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2))*2.-1.;
  position=p;
  gl_Position=vec4(p,0.,1.);
}`
const fragment = `#version 300 es
precision highp float;
uniform sampler2D surface;
uniform sampler2D lights;
uniform sampler2D clouds;
uniform vec4 camera;
in vec2 position;
out vec4 result;
const float PI=3.141592653589793;
void main(){
  vec2 p=position/camera.z;
  float r=length(p);
  float sunward=dot(normalize(p+0.0001),vec2(.80,.60));
  float sunrise=pow(max(0.,sunward),5.);
  vec3 scatter=mix(vec3(.08,.26,.49),vec3(.41,.75,1.),.48+.52*sunward);
  float rim=max(0.,.58+.59*sunward);
  if(r>1.) {
    float d=r-1.;
    float alpha=(.59*exp(-d*80.)+.18*exp(-d*14.))*rim+sunrise*.16*exp(-d*6.);
    result=vec4(scatter+sunrise*.25,alpha);
    return;
  }
  vec3 n=vec3(p,sqrt(max(0.,1.-r*r)));
  float sinLat=sin(camera.y), cosLat=cos(camera.y);
  float lat=asin(clamp(n.y*cosLat+n.z*sinLat,-1.,1.));
  float lon=camera.x+atan(n.x,n.z*cosLat-n.y*sinLat);
  vec2 uv=vec2(.5+lon/(2.*PI),.5-lat/PI);
  vec3 day=texture(surface,uv).rgb;
  vec3 night=texture(lights,uv).rgb;
  float haze=texture(clouds,uv+vec2(camera.w,0.)).a;
  float ocean=smoothstep(.01,.16,day.b-day.r);
  float grey=dot(day,vec3(.27,.59,.14));
  vec3 land=mix(day,vec3(grey)*vec3(1.14,1.10,.99),.52);
  land=mix(land,vec3(.035,.128,.21)+day*.35,ocean);
  vec3 sun=normalize(vec3(.85,.65,.06));
  float incidence=dot(n,sun);
  float light=smoothstep(-.29,.44,incidence);
  float water=pow(max(0.,dot(normalize(sun+vec3(0.,0.,1.)),n)),23.)*ocean;
  vec3 lit=land*(.55+max(0.,incidence)*.84)+vec3(.045,.081,.12)+water*vec3(.28,.37,.43);
  float town=max(0.,night.r-.045);
  vec3 dark=vec3(.011,.021,.035)+night*.28+min(1.,town*1.9)*vec3(1.,.66,.29);
  vec3 color=mix(dark,lit,light);
  color+=haze*vec3(.82,.89,1.)*(.08+light*.8);
  color+=.028*vec3(.45,.7,1.)*n.z;
  float a=pow(1.-n.z,2.75);
  color=mix(color,scatter,a*min(1.,rim*1.25));
  color+=vec3(.66,.85,1.)*(pow(1.-n.z,6.)*rim*.94+sunrise*a*.64);
  color+=vec3(.29,.51,.78)*pow(max(0.,dot(n,sun)),9.)*.32;
  result=vec4(color,1.);
}`

function renderer(canvas, images) {
  const gl = canvas.getContext('webgl2', contextOptions)
  if (!gl) return null
  const program = gl.createProgram()
  for (const [kind, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ]) {
    const shader = gl.createShader(kind)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program)
    return null
  }
  gl.useProgram(program)
  const textures = images.map((img, i) => {
    const handle = gl.createTexture()
    gl.activeTexture(gl.TEXTURE0 + i)
    gl.bindTexture(gl.TEXTURE_2D, handle)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.uniform1i(gl.getUniformLocation(program, ['surface', 'lights', 'clouds'][i]), i)
    return handle
  })
  const uniform = gl.getUniformLocation(program, 'camera')
  return {
    paint(lon, lat, radius, cloudShift) {
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform4f(uniform, lon, lat, radius / 300, cloudShift)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    dispose() {
      textures.forEach((t) => gl.deleteTexture(t))
      gl.deleteProgram(program)
    },
  }
}

function project(longitude, latitude, lon, lat, r) {
  const a = longitude * rad - lon,
    b = latitude * rad
  return [
    300 + r * Math.cos(b) * Math.sin(a),
    300 - r * (Math.cos(lat) * Math.sin(b) - Math.sin(lat) * Math.cos(b) * Math.cos(a)),
  ]
}

// Compute these positions once so the first frame also lines up without WebGL.
const points = places.map(([x, y]) =>
  project(x, y, longitude, latitude, radius).map((v) => Number(v.toFixed(3))),
)
const [delhi, kgp] = points
export const campusMarkers = points.map(([x, y]) => ({
  left: (x / 6).toFixed(5) + '%',
  top: (y / 6).toFixed(5) + '%',
}))
const route = `M${delhi.join(' ')} Q${((delhi[0] + kgp[0]) / 2 + 14).toFixed(3)} ${(delhi[1] - radius * 0.091).toFixed(3)} ${kgp.join(' ')}`
export const campusLines = {
  route,
  flight: route,
  delhi: `M${delhi.join(' ')} L${Math.min(214, delhi[0] - 49).toFixed(3)} 168 H88`,
  kgp: `M${kgp.join(' ')} L${Math.max(403, kgp[0] + 49).toFixed(3)} 432 H512`,
}

// A deterministic star field with two bands of fine dust. Paint once per resize.
export function makeSky(canvas) {
  function paint() {
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const w = canvas.clientWidth,
      h = canvas.clientHeight
    if (!w || !h) return
    const scale = Math.min(1.6, devicePixelRatio)
    canvas.width = w * scale
    canvas.height = h * scale
    ctx.scale(scale, scale)
    let s = 2002
    const next = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296
    for (let i = 0; i < Math.min(w * h * 0.002, 3300); i++) {
      const x = w * next(),
        y = h * next(),
        k = next() ** 6 * (x > w * 0.27 && x < w * 0.78 ? 1 : 0.6)
      ctx.fillStyle = 'rgba(186,218,250,' + (0.12 + 0.6 * k) + ')'
      ctx.beginPath()
      ctx.arc(x, y, 0.25 + 0.74 * k, 0, 6.29)
      ctx.fill()
      if (k > 0.938) {
        const glint = ctx.createRadialGradient(x, y, 0, x, y, 4.8)
        glint.addColorStop(0, 'rgba(174,217,255,.39)')
        glint.addColorStop(1, 'rgba(115,176,255,0)')
        ctx.fillStyle = glint
        ctx.fillRect(x - 5, y - 5, 10, 10)
      }
    }
    ctx.globalCompositeOperation = 'lighter'
    ctx.translate(w * 0.53, h * 0.49)
    ctx.rotate(0.35)
    const base = Math.min(w * 0.6, h)
    for (let j = 0; j < 540; j++) {
      const q = next() - 0.5,
        x = q * base * 1.26
      const y = (0.042 * Math.sin(16 * q) + (next() + next() + next() - 1.5) * 0.158) * base
      const r = base * (0.008 + 0.22 * next() ** 3)
      const fog = ctx.createRadialGradient(x, y, r * 0.04, x, y, r)
      fog.addColorStop(0, 'rgba(68,123,169,' + (0.009 + next() * 0.045) + ')')
      fog.addColorStop(1, 'rgba(22,55,119,0)')
      ctx.fillStyle = fog
      ctx.fillRect(x - r, y - r, r * 2, r * 2)
    }
  }
  const resize = new ResizeObserver(paint)
  resize.observe(canvas)
  return {
    dispose() {
      resize.disconnect()
    },
  }
}

export function mountAtlas(el) {
  const canvas = el.querySelector('.study-planet')
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  let active = false
  let disposed = false
  let loading = false
  let model = null
  let frame = 0
  let lastPaint = 0
  let age = 0
  let generation = 0

  function paint(time) {
    frame = 0
    if (!active || disposed || document.hidden || !model) return
    // Only the clouds move. Selecting a campus never moves the camera.
    if (!lastPaint || time - lastPaint >= 48) {
      if (lastPaint && !motion.matches) age += Math.min(90, time - lastPaint)
      model.paint(longitude, latitude, radius, motion.matches ? 0 : age * 0.00000032)
      if (el.dataset.render !== 'webgl') el.dataset.render = 'webgl'
      lastPaint = time
    }
    if (!motion.matches) frame = requestAnimationFrame(paint)
  }

  function refresh() {
    cancelAnimationFrame(frame)
    lastPaint = 0
    if (active && !disposed && !document.hidden && model) frame = requestAnimationFrame(paint)
  }

  function measure() {
    const size = Math.min(
      1400,
      Math.max(1, Math.round(el.clientWidth * Math.min(1.85, devicePixelRatio))),
    )
    if (canvas.width === size && canvas.height === size) return
    canvas.width = canvas.height = size
    refresh()
  }

  async function init() {
    if (disposed || model || loading || !active) return
    loading = true
    const version = ++generation
    try {
      if (!canvas.getContext('webgl2', contextOptions)) {
        el.dataset.render = 'static'
        return
      }
      const maps = await Promise.all(
        ['day.jpg', 'night.jpg', 'clouds.png'].map(async (name) => {
          const image = new Image()
          image.src = '/education/' + name
          await image.decode()
          return image
        }),
      )
      if (disposed || version !== generation) return
      model = renderer(canvas, maps)
      if (model) refresh()
      else el.dataset.render = 'static'
    } catch {
      if (!disposed && version === generation) el.dataset.render = 'static'
    }
  }

  function lost(e) {
    e.preventDefault()
    generation++
    model = null
    loading = false
    el.dataset.render = 'static'
    refresh()
  }

  const watch = new IntersectionObserver(
    ([item]) => {
      active = item.isIntersecting
      if (active) init()
      refresh()
    },
    { rootMargin: '280px 0px' },
  )
  const resize = new ResizeObserver(measure)
  measure()
  watch.observe(el)
  resize.observe(el)
  document.addEventListener('visibilitychange', refresh)
  motion.addEventListener('change', refresh)
  canvas.addEventListener('webglcontextlost', lost)
  canvas.addEventListener('webglcontextrestored', init)
  return {
    dispose() {
      disposed = true
      watch.disconnect()
      resize.disconnect()
      cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange', refresh)
      motion.removeEventListener('change', refresh)
      canvas.removeEventListener('webglcontextlost', lost)
      canvas.removeEventListener('webglcontextrestored', init)
      model?.dispose()
    },
  }
}
