// The opening landscape: ridges that step down into the sea, drawn by a shader. The sun sets over the sea in the west,
// as it does from Antique's coast, and rises behind the mountains.
{
const c = document.getElementById('sky'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
// sunrise, day, sunset, night: sky top, sky at the horizon, far ridge, near ridge, sea, sun colour, sun x and y, stars
const TOD = [
  ['Sunrise', '#27457a', '#ffc7a0', '#b3c3cc', '#123a33', '#467f8c', '#fff1d0', .80, .47, 0],
  ['Day',     '#2a86cc', '#d4edf5', '#9cc6c4', '#17603f', '#167f9d', '#ffffff', .52, .88, 0],
  ['Sunset',  '#33265b', '#ff9a62', '#bd8f9f', '#211d37', '#5a4a79', '#ffd8a0', .20, .465, .12],
  ['Night',   '#040919', '#16284f', '#1c2b4e', '#040910', '#0a1a35', '#eef1fa', .26, .80, 1],
].map(t => ({ name: t[0], top: hex(t[1]), hor: hex(t[2]), far: hex(t[3]), near: hex(t[4]), sea: hex(t[5]), sun: hex(t[6]), sx: t[7], sy: t[8], star: t[9] }));
let tod = 2, shown = 2;
const box = document.getElementById('tod');
box.innerHTML = TOD.map((t, i) => `<button data-i="${i}" aria-pressed="${i === tod}">${t.name}</button>`).join('');
box.onclick = e => { const b = e.target.closest('[data-i]'); if (!b) return; tod = +b.dataset.i; [...box.children].forEach((x, i) => x.setAttribute('aria-pressed', i === tod)); if (calm) shown = tod; document.body.dataset.tod = TOD[tod].name.toLowerCase(); kick(); };
document.body.dataset.tod = 'sunset';
const gl = c.getContext('webgl', { antialias: false, alpha: false });
let kick = () => {};
if (!gl) c.classList.add('flat');
else {
  const FRAG = `precision highp float;
uniform vec2 res; uniform float time, par, star; uniform vec2 sunP; uniform vec3 top, hor, far, near, sea, sun;
const float HZ = .40;
float hash(float n){ return fract(sin(n)*43758.5453); }
float n1(float x){ float i=floor(x), f=fract(x); f=f*f*(3.-2.*f); return mix(hash(i), hash(i+1.), f); }
float fbm(float x){ float a=.5, s=0.; for(int i=0;i<5;i++){ s+=a*n1(x); x*=2.03; a*=.5; } return s; }
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float n2(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x), mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x), f.y); }
float fbm2(vec2 p){ float a=.5, s=0.; for(int i=0;i<4;i++){ s+=a*n2(p); p*=2.02; a*=.5; } return s; }
// height of ridge t (0 far, 1 near) at x: every ridge starts further east than the one behind it, so the land steps down to the water
float ridge(float x, float t){
  float start = mix(-.05, .46, t), env = smoothstep(start, start+.7, x);
  return HZ - .003 + env * (mix(.36,.19,t) * (.5 + .8*fbm(x*mix(2.6,6.,t) + t*17. + par*t*.5)) + .01*fbm(x*46. + t*9.));
}
vec3 land(float x, float y, vec3 sky){
  vec3 col = sky; 
  for (int i=0;i<6;i++){ float t = float(i)/5.; float h = ridge(x, t);
    if (y < h) { col = mix(far, near, pow(t, 1.15)); col = mix(col, hor, (1.-t)*.32);
      col = mix(col, mix(hor, far, .5), (1.-smoothstep(HZ, HZ+.07+.05*t, y)) * .55 * (1.-t*.6));     // mist pooled at the foot of each ridge
      col *= 1. - .07*t*n2(vec2(x*220., y*130.)); } }
  return col;
}
void main(){
  vec2 uv = gl_FragCoord.xy/res; float asp = res.x/res.y, x = (uv.x-.5)*min(1., asp*.85)+.5;
  float up = clamp((uv.y-HZ)/(1.-HZ), 0., 1.);
  vec3 sky = mix(hor, top, pow(up, .75));
  vec2 d = (uv - sunP) * vec2(asp, 1.); float r = length(d);
  sky += sun * (exp(-r*r*18.)*.55 + exp(-r*r*900.)*1.2 + smoothstep(.034,.03,r));
  sky += star * step(.9975, h2(floor(gl_FragCoord.xy/1.7))) * up * (.6+.4*sin(time*2.+uv.x*90.));
  float cl = smoothstep(.52,.86, fbm2(vec2(uv.x*2.6 + time*.006, uv.y*9.+3.))); sky = mix(sky, mix(hor, vec3(1.), .35), cl*.42*smoothstep(.0,.25,up));
  vec3 col;
  if (uv.y >= HZ) col = land(x, uv.y, sky);
  else {
    float dp = (HZ-uv.y)/HZ;
    float rx = x + .006*sin(uv.y*260. + time*1.3)*(1.-dp);
    vec3 refl = land(rx, HZ + (HZ-uv.y)*.9, mix(hor, top, pow(dp*.6,.75)));
    vec3 water = mix(mix(sea, hor, .5), sea*.5, pow(dp, .65));
    col = mix(water, refl, .5*(1.-dp*.85));
    float g = exp(-pow((uv.x-sunP.x)*mix(22.,3.5,dp)*asp*.6, 2.)) * (.35 + .65*n2(vec2(uv.x*70., uv.y*520. - time*1.6)));
    col += sun * g * .55 * (1.-star*.5);
    col += .03*n2(vec2(uv.x*9., uv.y*170. + time*.35));
  }
  col *= 1. - .25*pow(length(uv-.5)*1.25, 3.);
  gl_FragColor = vec4(col, 1.);
}`;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }')); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(pr, n), mixv = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  let par = 0, parTo = 0, vis = true, last = 0, running = false;
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') parTo = e.clientX / innerWidth - .5; }, { passive: true });
  new IntersectionObserver(es => { vis = es[0].isIntersecting; if (vis) kick(); }).observe(c);
  function frame(now) {
    running = false; if (!vis) return;
    const r = Math.min(devicePixelRatio || 1, 1.5), w = Math.round(c.clientWidth * r), h = Math.round(c.clientHeight * r);
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; gl.viewport(0, 0, w, h); }
    const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
    shown += (tod - shown) * Math.min(1, dt * 2.2); par += (parTo - par) * Math.min(1, dt * 3);
    const i = Math.min(TOD.length - 2, Math.floor(shown)), k = shown - i, a = TOD[i], b = TOD[i + 1];
    for (const n of ['top', 'hor', 'far', 'near', 'sea', 'sun']) gl.uniform3fv(U(n), mixv(a[n], b[n], k));
    gl.uniform2f(U('sunP'), a.sx + (b.sx - a.sx) * k, a.sy + (b.sy - a.sy) * k - Math.sin(k * Math.PI) * .0);
    gl.uniform1f(U('star'), a.star + (b.star - a.star) * k); gl.uniform2f(U('res'), w, h); gl.uniform1f(U('time'), calm ? 0 : now / 1000); gl.uniform1f(U('par'), calm ? 0 : par);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (!calm || Math.abs(tod - shown) > .002) kick();
  }
  kick = () => { if (!running) { running = true; requestAnimationFrame(frame); } };
  addEventListener('resize', kick); kick();
}
window.__hero = { set: i => box.children[i].click(), get tod() { return tod; } };
}
