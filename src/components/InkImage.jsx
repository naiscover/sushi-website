import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { reducedMotion } from '../lib/util'

const VERT = `attribute vec2 p; varying vec2 v; void main(){ v = p*.5+.5; gl_Position = vec4(p,0.,1.); }`
// Ink floods outward from `origin`; the photo develops behind the wet front.
// The outer edge stays rough, like a brushed block of ink.
const FRAG = `precision highp float;
varying vec2 v; uniform sampler2D t; uniform float p, box, pic; uniform vec2 origin;
float h(vec2 q){ return fract(sin(dot(q, vec2(127.1,311.7)))*43758.5453); }
float n(vec2 q){ vec2 i=floor(q), f=fract(q); f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 q){ float a=.5, s=0.; for(int i=0;i<5;i++){ s+=a*n(q); q=q*2.03+7.1; a*=.5; } return s; }
void main(){
  vec2 a = vec2(v.x*box, v.y);
  float d = distance(a, vec2(origin.x*box, origin.y)) + (fbm(a*4.)-.5)*.75 + (fbm(a*22.)-.5)*.08;
  float r = p*(length(vec2(box,1.))+.95) - .3;
  float wet = smoothstep(r, r-.015, d);
  float dev = smoothstep(r-.12, r-.5, d);
  vec2 e = min(a, vec2(box,1.)-a);
  float ex = e.x - .055*pow(n(vec2(a.y*7., v.x>.5 ? 2. : 9.)), 2.) - .03*n(vec2(a.y*150., a.x*3.))*n(vec2(a.y*19., 4.));
  float ey = e.y - .018*fbm(vec2(a.x*9., v.y>.5 ? 5. : 11.));
  float edge = smoothstep(0., .004, min(ex, ey));
  vec2 uv = v - .5;
  if (box > pic) uv.y *= pic/box; else uv.x *= box/pic;
  uv = uv*(1.12-.08*p) + .5;
  vec3 c = mix(vec3(.047,.047,.055), texture2D(t, uv).rgb, dev);
  float alpha = wet*edge;
  gl_FragColor = vec4(c*alpha, alpha);
}`

export default function InkImage({ src, alt, className = '', origin = [0.2, 0.7] }) {
  const canvasRef = useRef(null)
  const [plain, setPlain] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    const gl = !reducedMotion() && canvas.getContext('webgl', { premultipliedAlpha: true })
    if (!gl) return setPlain(true)
    const prog = gl.createProgram()
    for (const [type, code] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
      const s = gl.createShader(type)
      gl.shaderSource(s, code)
      gl.compileShader(s)
      gl.attachShader(prog, s)
    }
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return setPlain(true)
    gl.useProgram(prog)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.bindAttribLocation(prog, 0, 'p')
    gl.vertexAttribPointer(gl.getAttribLocation(prog, 'p'), 2, gl.FLOAT, false, 0, 0)
    const u = name => gl.getUniformLocation(prog, name)
    const state = { p: 0 }
    let pic = 1, ready = false, tween

    const draw = () => {
      if (!ready) return
      const dpr = Math.min(2, devicePixelRatio || 1)
      const w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr)
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h }
      gl.viewport(0, 0, w, h)
      gl.uniform1f(u('p'), state.p)
      gl.uniform1f(u('box'), w / h)
      gl.uniform1f(u('pic'), pic)
      gl.uniform2f(u('origin'), ...origin)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      tween = gsap.to(state, { p: 1, duration: 2.4, ease: 'power2.inOut', onUpdate: draw })
    }, { threshold: 0.25 })
    const ro = new ResizeObserver(draw)
    const image = new Image()
    image.onload = () => {
      pic = image.width / image.height
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image)
      for (const [k, val] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]])
        gl.texParameteri(gl.TEXTURE_2D, k, val)
      ready = true
      io.observe(canvas)
      ro.observe(canvas)
    }
    image.src = src
    return () => {
      tween?.kill()
      io.disconnect()
      ro.disconnect()
    }
  }, [])

  return plain
    ? <img src={src} alt={alt} className={`ink-image ${className}`} />
    : <canvas ref={canvasRef} role="img" aria-label={alt} className={`ink-image ${className}`} />
}
