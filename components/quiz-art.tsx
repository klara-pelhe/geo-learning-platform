"use client";
import {
  useEffect,
  useRef,
  useEffectEvent,
  useState,
  useSyncExternalStore,
} from "react";

// Each scene owns its canvas, so the fallback remains visible until its first frame.
function scene(
  host: HTMLDivElement,
  setup: (
    gl: WebGL2RenderingContext,
    canvas: HTMLCanvasElement,
  ) => (seconds: number) => void,
  control: React.RefObject<((paused: boolean) => void) | null>,
  isPaused: () => boolean,
) {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", {
    alpha: false,
    failIfMajorPerformanceCaveat: true,
    powerPreference: "low-power",
  });
  if (!gl) return;
  let frame = 0;
  const stop = () => {
    cancelAnimationFrame(frame);
    canvas.remove();
  };
  canvas.addEventListener("webglcontextlost", stop);
  try {
    const paint = setup(gl, canvas);
    host.append(canvas);
    let paused = isPaused(),
      visible = false;
    let last = 0,
      time = 0;
    function tick(timestamp: number) {
      // Keep rendering on the document's visual clock, independent of the quiz timer.
      const timeline = document.timeline.currentTime;
      const now = typeof timeline === "number" ? timeline : timestamp;
      frame = requestAnimationFrame(tick);
      if (last && now - last < 31) return;
      if (last) time += Math.min(0.08, (now - last) / 1000);
      last = now;
      paint(time);
    }
    function sync() {
      cancelAnimationFrame(frame);
      last = 0;
      if (visible && !paused && canvas.isConnected)
        frame = requestAnimationFrame(tick);
    }
    control.current = (value) => {
      paused = value;
      sync();
    };
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    visibility.observe(host);
    const resize = new ResizeObserver(() => paint(time));
    resize.observe(host);
    return () => {
      control.current = null;
      visibility.disconnect();
      resize.disconnect();
      stop();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  } catch (error) {
    stop();
    console.warn("Using static quiz artwork", error);
  }
}
function compile(gl: WebGL2RenderingContext, vertex: string, fragment: string) {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
      throw Error(gl.getShaderInfoLog(shader) ?? "Shader error");
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    throw Error(gl.getProgramInfoLog(program) ?? "Program error");
  gl.useProgram(program);
  return program;
}

function scales(gl: WebGL2RenderingContext, canvas: HTMLCanvasElement) {
  const vertex = `#version 300 es
 precision highp float;
 layout(location=0)in vec3 shape;
 layout(location=1)in vec3 normal;
 layout(location=2)in vec4 cell;
 uniform vec2 size;
 uniform float pitch,time;
 out vec3 N;
 out vec3 pigment;
 out float occlusion;
 out vec2 uv;
 out float lift;
 void main(){
 float a=cell.z,b=cell.w;
 vec2 center=cell.xy*pitch;
 vec2 st=center/size;
 float x=st.x,y=st.y;
 float phase=time*6.2831853/6.7;
 float edge=smoothstep(0.,.32,x)*smoothstep(0.,.075,1.-x)*smoothstep(0.,.18,y)*smoothstep(0.,.18,1.-y);
 float p=10.8*x-phase+1.22*y+.44*sin(4.1*y-.64*phase+3.2*x)+.12*(a-.5);
 float q=18.3*x-1.83*phase-2.15*y+.37*sin(5.*y-.52*phase);
 float swell=.75*sin(p)+.25*sin(q);
 float slope=.70*cos(p)+.30*cos(q);
 lift=edge*swell*(.93+.07*b);
 float angle=.15*(b-.5)+edge*(.28*slope+.08*sin(q+.9));
 float roll=.22*(a-.5)+edge*(.29*slope+.09*sin(p+2.*y));
 mat3 rot=mat3(1,0,0,0,cos(angle),sin(angle),0,-sin(angle),cos(angle))*mat3(cos(roll),0,-sin(roll),0,1,0,sin(roll),0,cos(roll));
 vec3 local=rot*(shape*vec3(.98+.095*a,.99+.08*b,.79+.42*b));
 float z=local.z+.40*lift+.035*b;
 vec2 pos=center+pitch*(local.xy+vec2(.14,-.56)*z);
 gl_Position=vec4(2.*pos.x/size.x-1.,1.-2.*pos.y/size.y,-z,1.);
 N=rot*normal;
 uv=pos/size;
 float band=x-.29*y+.055*sin(7.*x+2.*y)+.068*(a-.5);
 vec3 base=mix(vec3(.003,.08,.10),vec3(.012,.68,.63),smoothstep(.03,.56,band));
 base=mix(base,vec3(.15,.71,.23),smoothstep(.48,.84,band));
 base=mix(base,vec3(.86,.95,.18),smoothstep(.69,1.,band));
 pigment=base*(.79+.27*b+.12*a);
 occlusion=.23+.77*smoothstep(-.105,.155,shape.z);
 }`;
  const fragment = `#version 300 es
 precision highp float;
 in vec3 N,pigment;in float occlusion,lift;in vec2 uv;
 out vec4 color;
 void main(){
 vec3 n=normalize(N),l=normalize(vec3(.48,-.67,.69)),v=normalize(vec3(-.14,.56,1.));
 float d=max(dot(n,l),0.);
 float spec=pow(max(dot(n,normalize(l+v)),0.),18.);
 float fleck=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
 float shade=(.31+.86*d+.17*lift)*occlusion;
 vec3 rgb=pigment*shade+vec3(.76,1.,.88)*spec*.17*occlusion;
 rgb*=.93+.11*fleck;
 rgb*=.78+.22*smoothstep(.2,.91,uv.x);
 color=vec4(rgb,1.);
 }`;

  const program = compile(gl, vertex, fragment);
  // A shared rounded mesh is drawn once per scale with a seeded color and tilt.
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0.008, 0.078, 0.085, 1);
  const points: number[] = [],
    indices: number[] = [],
    rings = [
      [0, 0.2, 0],
      [0.32, 0.19, 0.14],
      [0.62, 0.158, 0.29],
      [0.81, 0.113, 0.53],
      [0.93, 0.067, 0.8],
      [0.986, 0.011, 1.18],
      [1, -0.05, 1.53],
      [1, -0.27, 1.61],
    ];
  const count = 12;
  rings.forEach(([r, z, tilt], j) => {
    for (let i = 0; i < count; i++) {
      const theta = (i * 2 * Math.PI) / count,
        cos = Math.cos(theta),
        sin = Math.sin(theta);
      const radius =
        0.518 *
        r *
        (1 +
          0.54 *
            (1 /
              Math.cos(
                Math.atan2(Math.sin(theta * 6), Math.cos(theta * 6)) / 6,
              ) -
              1));
      points.push(
        radius * cos,
        radius * sin,
        z,
        Math.sin(tilt) * cos,
        Math.sin(tilt) * sin,
        Math.cos(tilt),
      );
      if (j) {
        const k = j * count + i,
          h = j * count + ((i + 1) % count);
        indices.push(k - count, k, h, h, h - count, k - count);
      }
    }
  });
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.STATIC_DRAW);
  for (let i = 0; i < 2; i++) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 24, i * 12);
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(
    gl.ELEMENT_ARRAY_BUFFER,
    new Uint16Array(indices),
    gl.STATIC_DRAW,
  );
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.enableVertexAttribArray(2);
  gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 0, 0);
  gl.vertexAttribDivisor(2, 1);
  let num = 0;
  function resize() {
    const ratio = Math.min(2, devicePixelRatio),
      w = (canvas.width = Math.round(canvas.clientWidth * ratio)),
      h = (canvas.height = Math.round(canvas.clientHeight * ratio));
    if (!w || !h) return;
    const pitch = 0.7 * Math.max(12 * ratio, Math.min(21 * ratio, w / 44)),
      cells = [];
    let seed = 754;
    function rand() {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    }
    for (let j = -6; j < h / pitch / 0.866 + 6; j++)
      for (let i = -3; i < w / pitch + 3; i++) {
        const x = i + (j % 2) * 0.5,
          y = j * 0.866;
        cells.push(
          x + 0.19 * Math.sin(y * 0.43 + x * 0.19) + 0.07 * (rand() - 0.5),
          y + 0.82 * Math.sin(x * 0.21 + y * 0.075) + 0.06 * (rand() - 0.5),
          rand(),
          rand(),
        );
      }
    num = cells.length / 4;
    gl.viewport(0, 0, w, h);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(cells), gl.STATIC_DRAW);
    gl.uniform2f(gl.getUniformLocation(program, "size"), w, h);
    gl.uniform1f(gl.getUniformLocation(program, "pitch"), pitch);
  }
  const loc = gl.getUniformLocation(program, "time");
  function paint(time: number) {
    gl.uniform1f(loc, time);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.drawElementsInstanced(
      gl.TRIANGLES,
      indices.length,
      gl.UNSIGNED_SHORT,
      0,
      num,
    );
  }

  let width = 0,
    height = 0;
  return (seconds: number) => {
    if (width !== canvas.clientWidth || height !== canvas.clientHeight) {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      resize();
    }
    paint(seconds * 1.5);
  };
}
// Keep the same frame and GL resources when the learner pauses or resumes.
function useMotionControl(paused: boolean) {
  const control = useRef<((paused: boolean) => void) | null>(null);
  useEffect(() => control.current?.(paused), [paused]);
  return control;
}

export function ScaleBanner({ paused }: { paused: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const control = useMotionControl(paused);
  const isPaused = useEffectEvent(() => paused);
  useEffect(() => scene(ref.current!, scales, control, isPaused), [control]);
  return <div className="scale-banner" aria-hidden="true" ref={ref} />;
}

function mascot(
  gl: WebGL2RenderingContext,
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  question: () => boolean,
) {
  canvas.width = 510;
  canvas.height = 1137;
  const vertex = `#version 300 es
 precision highp float;
 uniform float seconds;
 out vec2 uv;
 out float light;
 float wind(float phase){
   return .73*sin(seconds*.93-phase)+.27*sin(seconds*1.63-phase*1.4);
 }
 // Feather each motion around a leaf tip in the original canopy coordinates.
 float sway(vec2 point,vec2 tip,vec2 reach,float phase){
   return (1.-smoothstep(.08,1.,length((point-tip)/reach)))*wind(phase);
 }
 void main(){
 int id=gl_VertexID;
 int row=id/35;
 vec2 p=vec2(42.+10.*float(id%35),300.+758.*float(row)/76.);
 uv=p;
 vec2 r=p-vec2(239.,564.);
 float radius=length(r/vec2(106.,95.));
 float skull=(1.-smoothstep(.88,1.33,radius))*(1.-smoothstep(628.,675.,p.y));
 // Scale the mascot and its perch together, keeping the canopy edges fixed.
 vec2 offset=p-vec2(212.,630.);
 vec2 scaleMask=1.-smoothstep(vec2(135.,180.),vec2(170.,320.),abs(offset));
 vec2 pos=p-.05*offset*scaleMask;
 // Taper the head adjustment into the neck and keep the eyes on the same mesh.
 vec2 head=p-vec2(245.,590.);
 float headMask=(1.-smoothstep(105.,135.,abs(head.x)))
   *smoothstep(410.,460.,p.y)*(1.-smoothstep(630.,675.,p.y));
 pos-=.95*(1.-.95*.95)*head*headMask;
 // The palm bends progressively from the stem to the tip.
 float breeze=wind(0.);
 vec2 leaf=p-vec2(27.,364.);
 float blade=(1.-smoothstep(145.,178.,p.x))*(1.-smoothstep(511.,549.,p.y))*smoothstep(325.,369.,p.y)*(1.-skull);
 float flex=.019*smoothstep(42.,72.,p.x)*breeze*blade*smoothstep(0.,165.,length(leaf));
 pos+=vec2(-leaf.y,leaf.x)*flex;
 // Keep the branch, face and tail outside the moving areas.
 vec2 drift=vec2(.8,1.2)*sway(p,vec2(183,390),vec2(46,55),.45)
           +vec2(-.7,1.6)*sway(p,vec2(350,404),vec2(73,91),1.3)
           +vec2(-1.1,2.)*sway(p,vec2(99,614),vec2(68,66),.72)
           +vec2(.6,1.)*sway(p,vec2(58,704),vec2(25,54),1.2)
           +vec2(-.8,1.4)*sway(p,vec2(64,782),vec2(18,22),1.6)
           +vec2(1.3,1.9)*sway(p,vec2(359,660),vec2(47,62),1.95);
 // Lower palms flex farther at the tips than at the stem.
 drift+=vec2(-1.5,2.3)*sway(p,vec2(169,929),vec2(121,95),1.15)
       +vec2(-1.7,1.)*sway(p,vec2(184,1018),vec2(120,88),1.55)
       +vec2(.5,1.)*sway(p,vec2(349,842),vec2(78,40),2.4)
       +vec2(1.2,2.1)*sway(p,vec2(292,941),vec2(108,92),2.75)
       +vec2(1.1,1.)*sway(p,vec2(316,1018),vec2(97,62),3.);
 drift.x*=smoothstep(0.,26.,min(p.x-42.,382.-p.x));
 pos+=drift*smoothstep(0.,30.,1058.-p.y);
 light=1.+.018*breeze*blade;
 gl_Position=vec4((pos.x-42.)/170.-1.,1.-(pos.y-300.)/379.,0.,1.);
 }`;
  const fragment = `#version 300 es
 precision highp float;
 in vec2 uv;
 in float light;
 uniform sampler2D forestTex;
 uniform float closed;
 uniform vec2 gaze;
 out vec4 color;
 void main(){
 bool left=uv.x<247.;
 vec2 center=left?vec2(182.1,565.1):vec2(312.8,559.6);
 float angle=left?-.242:.255;
 vec2 radii=left?vec2(30.1,31.3):vec2(23.2,29.9);
 mat2 axis=mat2(cos(angle),sin(angle),-sin(angle),cos(angle));
 vec2 v=axis*(uv-center)/radii;
 float r=length(v);
 vec3 rgb=texture(forestTex,uv/vec2(textureSize(forestTex,0))).rgb;
 if(r<1.03){
   // Both irises share a translation in face coordinates. The lids alone clip them.
   vec2 origin=center+vec2(left?4.25:-2.85,.9);
   vec2 iris=(uv-origin-gaze)/(left?vec2(20.1,21.1):vec2(17.7,20.1));
   float rad=length(iris);
   float edge=smoothstep(.37,1.06,r);
   vec3 white=mix(vec3(1.,.965,.778),vec3(1.,.766,.316),edge*.81);
   white*=1.-.24*smoothstep(.54,1.,-v.y)-.20*smoothstep(.82,1.,r);
   white+=vec3(.05,.08,.13)*smoothstep(.6,.89,abs(v.x))*(1.-smoothstep(.89,1.,r));
   float lower=smoothstep(-.72,1.,iris.y);
   vec3 ring=mix(vec3(.12,.076,.006),vec3(.815,.798,.038),lower);
   ring*=.97+.043*sin(35.*atan(iris.y,iris.x)+5.*rad);
   ring=mix(ring,vec3(.09,.079,.006),smoothstep(.855,.986,rad));
   vec3 pupil=mix(vec3(.012,.018,.016),vec3(.065,.14,.155),smoothstep(.04,.79,-iris.y));
   pupil+=vec3(.0,.165,.083)*smoothstep(.06,.70,iris.y);
   vec3 eye=mix(pupil,ring,smoothstep(.626,.69,rad));
   eye=mix(eye,vec3(1.,1.,.987),1.-smoothstep(.218,.298,length(iris-vec2(-.218,-.616))));
   eye=mix(eye,vec3(1.),1.-smoothstep(.048,.11,length(iris-vec2(.336,-.326))));
   eye=mix(eye,vec3(1.,1.,.88),.8*(1.-smoothstep(.042,.092,length(iris-vec2(.38,.597)))));
   rgb=mix(rgb,mix(eye,white,smoothstep(.956,1.02,rad)),1.-smoothstep(.943,1.025,r));
 }
 if(closed>0. && r<1.08){
   float mask=1.-smoothstep(.995,1.055,r);
   float seam=.29-.27*v.x*v.x;
   float top=mix(-1.15,seam+.032,closed);
   float bottom=mix(1.15,seam-.032,closed);
   float line=max(top-v.y,v.y-bottom);
   vec3 lid=mix(vec3(.75,.92,.28),vec3(.26,.48,.07),smoothstep(0.,1.18,length(v+vec2(.1,.27))));
   lid*=.55+.45*smoothstep(.015,.115,line);
   rgb=mix(rgb,lid,mask*smoothstep(-.025,.025,line));
 }
 color=vec4(rgb*light,1.);
 }`;

  const prog = compile(gl, vertex, fragment);
  gl.viewport(0, 0, canvas.width, canvas.height);
  const indices = [];
  for (let y = 0; y < 76; y++)
    for (let x = 0; x < 34; x++) {
      const k = y * 35 + x;
      indices.push(k, k + 35, k + 1, k + 1, k + 35, k + 36);
    }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(
    gl.ELEMENT_ARRAY_BUFFER,
    new Uint16Array(indices),
    gl.STATIC_DRAW,
  );
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const [gaze, seconds, closed] = ["gaze", "seconds", "closed"].map((k) =>
    gl.getUniformLocation(prog, k),
  );

  const narrow = matchMedia("(max-width:699px)");
  const ease = (u: number) => {
    u = Math.min(1, Math.max(0, u));
    return u * u * (3 - 2 * u);
  };
  let looking = question(),
    previous = looking,
    start = looking ? 0.44 : 1.15;
  canvas.onclick = () => {
    looking = false;
    start = -1;
  };
  return (time: number) => {
    const active = question();
    if (active !== previous) {
      previous = active;
      looking = active;
      start = time + (active ? 0.44 : 1.15);
    }
    if (start === -1) start = time;
    const t = time - start,
      hold = active ? 2.05 : 1.47;
    const amount = looking
      ? ease(t / 0.395) * (1 - ease((t - hold) / 0.475))
      : 0;
    const blink = looking
      ? 0
      : ease(t / 0.144) * (1 - ease((t - 0.198) / 0.192));
    gl.uniform2f(
      gaze,
      amount * (narrow.matches ? -3.6 : 6.25),
      amount * (narrow.matches ? 5.6 : active ? -3.8 : -2.1),
    );
    gl.uniform1f(seconds, time);
    gl.uniform1f(closed, blink);
    gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
    if (t > (looking ? hold + 0.475 : 0.39)) {
      looking = !looking && Math.random() < 0.8;
      start = time + 2.2 + Math.random() * 1.75;
    }
  };
}
export function Canopy({
  paused,
  question,
}: {
  paused: boolean;
  question: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const control = useMotionControl(paused);
  const isPaused = useEffectEvent(() => paused);
  const active = useEffectEvent(() => question);
  useEffect(() => {
    const host = ref.current!;
    const img = new Image();
    let release: (() => void) | undefined;
    img.onload = () => {
      release = scene(
        host,
        (gl, canvas) => mascot(gl, canvas, img, active),
        control,
        isPaused,
      );
    };
    img.src = "/canopy.png";
    return () => {
      img.onload = null;
      release?.();
    };
  }, [control]);
  return (
    <div className="canopy" aria-hidden="true">
      <div className="scenery" ref={ref} />
      <div className="sun" />
      <div className="beams" />
      {[
        [20, 41],
        [60, 29],
        [70, 21],
        [85, 35],
        [49, 37],
        [92, 62],
        [14, 69],
      ].map(([x, y], i) => (
        <i
          key={x}
          style={{
            left: x + "%",
            top: y + "%",
            animationDelay: -1.8 * i + "s",
          }}
        />
      ))}
    </div>
  );
}

const motionQuery = "(prefers-reduced-motion: reduce)";

function subscribeMotion(update: () => void) {
  const preference = matchMedia(motionQuery);
  preference.addEventListener("change", update);
  return () => preference.removeEventListener("change", update);
}

export function useQuizMotion() {
  const reduced = useSyncExternalStore(
    subscribeMotion,
    () => matchMedia(motionQuery).matches,
    () => true,
  );
  const [override, setOverride] = useState<boolean | null>(null);
  const paused = override ?? reduced;
  return { paused, toggleMotion: () => setOverride(!paused) };
}
