import { useEffect, useImperativeHandle, useRef, useState } from 'react'
import gsap from 'gsap'
import { img, reducedMotion } from '../lib/util'

const VERT = `attribute vec2 p; varying vec2 v; void main(){ v = p*.5+.5; gl_Position = vec4(p,0.,1.); }`
// Coordinates are measured on the print (0..1, y down).
// Ink climbs up out of the brushstroke, arriving as blots that sharpen into
// lines. Afterwards the near water and boats ride a slow swell and smoke drifts.
const FRAG = `precision highp float;
varying vec2 v; uniform sampler2D t; uniform float p, time;
const float ASPECT = 1.588;
float h(vec2 q){ return fract(sin(dot(q, vec2(127.1,311.7)))*43758.5453); }
float n(vec2 q){ vec2 i=floor(q), f=fract(q); f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 q){ float a=.5, s=0.; for(int i=0;i<4;i++){ s+=a*n(q); q=q*2.03+7.1; a*=.5; } return s; }
float box(vec2 q, vec2 lo, vec2 hi, float s){
  vec2 a = smoothstep(lo-s, lo+s, q)*(1.-smoothstep(hi-s, hi+s, q)); return a.x*a.y; }
void main(){
  vec2 q = vec2(v.x, 1.-v.y), u = q;

  // long, slow swell: the distant shore stays put
  float near = smoothstep(.36, .72, q.y);
  u.y += near*(.0042*sin(q.x*6. - time*.9) + .0016*sin(q.x*15. + q.y*9. - time*1.4));
  u.x += near*.0016*sin(q.y*12. + time*.8);

  // smoke loosens as it rises from each brazier
  float big = box(q, vec2(.3,.42), vec2(.425,.77), .02)*(1.-smoothstep(.5,.74,q.y)*.75);
  float small = box(q, vec2(.772,.44), vec2(.822,.59), .01)*(1.-smoothstep(.5,.58,q.y));
  u.x += (big*.007 + small*.004)*sin(q.y*22. + time*1.5);

  float f = fbm(q*vec2(ASPECT,1.)*5.);
  float at = .22*q.x + (1.-q.y)*.72 + (f-.5)*.42;
  float wet = clamp((p*1.5 - at)/.36, 0., 1.);
  float blot = (1.-wet)*(1.-wet);
  float ink = texture2D(t, u, blot*6.).r;
  ink = clamp(ink*(1.+blot*1.2), 0., 1.) * smoothstep(0., .3, wet);
  // the open left side fades into the page in a ragged wash
  ink *= smoothstep(.0, .2, q.x + (f-.5)*.22);
  gl_FragColor = vec4(vec3(.047,.047,.055)*ink, ink);
}`

/** The hero drawing. Call ref.reveal() to ink it in. */
export default function InkScene({ alt, ref }) {
  const canvasRef = useRef(null)
  const api = useRef({})
  const [plain, setPlain] = useState(reducedMotion)
  useImperativeHandle(ref, () => ({ reveal: opts => api.current.reveal?.(opts) }), [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const gl = canvas.getContext('webgl2', { premultipliedAlpha: true })
    if (!gl) return setPlain(true)
    const prog = gl.createProgram()
    for (const [type, code] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
      const s = gl.createShader(type)
      gl.shaderSource(s, code)
      gl.compileShader(s)
      gl.attachShader(prog, s)
    }
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(prog))
      return setPlain(true)
    }
    gl.useProgram(prog)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, 'p')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    const uP = gl.getUniformLocation(prog, 'p'), uTime = gl.getUniformLocation(prog, 'time')
    const state = { p: 0 }
    let ready = false, seen = true, tween

    const draw = time => {
      if (!ready || !seen || !state.p) return
      const dpr = Math.min(2, devicePixelRatio || 1)
      const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr)
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h }
      gl.viewport(0, 0, w, h)
      gl.uniform1f(uP, state.p)
      gl.uniform1f(uTime, time)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    gsap.ticker.add(draw)
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting })
    io.observe(canvas)

    const image = new Image()
    const loaded = new Promise(done => { image.onload = done })
    loaded.then(() => {
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image)
      gl.generateMipmap(gl.TEXTURE_2D)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      ready = true
    })
    image.src = img('scene')
    api.current.reveal = opts => loaded.then(() => {
      tween = gsap.fromTo(state, { p: 0.001 }, { p: 1, duration: 3.2, ease: 'power1.inOut', ...opts })
    })
    return () => {
      tween?.kill()
      gsap.ticker.remove(draw)
      io.disconnect()
    }
  }, [])

  return plain
    ? <img className="scene" src={img('scene-flat')} alt={alt} />
    : <canvas className="scene" ref={canvasRef} role="img" aria-label={alt} />
}
