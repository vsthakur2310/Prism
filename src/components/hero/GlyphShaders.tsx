'use client';

import { useEffect, useRef } from 'react';

const LETTERS = ['P', 'R', 'I', 'S', 'M'];

const COLORS = [
  [0.486, 0.227, 0.929],
  [0.024, 0.714, 0.831],
  [0.941, 0.671, 0.988],
  [0.518, 0.8, 0.086],
  [0.984, 0.573, 0.235],
];

export default function GlyphShaders() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl', { alpha: true, antialias: false, powerPreference: 'low-power' });
    if (!gl) return;

    const W = 600, H = 140;
    canvas.width = W;
    canvas.height = H;
    gl.viewport(0, 0, W, H);

    const vs = gl.createShader(gl.VERTEX_SHADER)!;
    gl.shaderSource(vs, 'attribute vec2 p;void main(){gl_Position=vec4(p,0,1);}');
    gl.compileShader(vs);

    const fragSrc = `
    precision mediump float;
    uniform float t;
    uniform vec2 res;
    uniform vec3 c0, c1, c2, c3, c4;

    float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float noise(vec2 p) {
      vec2 i = floor(p), f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y);
    }

    void main() {
      vec2 uv = gl_FragCoord.xy / res;
      float section = uv.x * 5.0;
      int idx = int(floor(section));
      float luv = fract(section);
      vec2 local = vec2(luv, uv.y);

      vec3 col = vec3(0.0);
      float v = 0.0;

      if (idx == 0) {
        v = sin(local.x*10.0+t)*cos(local.y*8.0-t*0.7)+sin(local.x*5.0-t*1.3)*0.5;
        col = c0 * v + c1 * (1.0-v);
      } else if (idx == 1) {
        vec2 p = local - 0.5;
        float d = length(p);
        v = sin(d*20.0-t*4.0)*exp(-d*3.0);
        col = mix(c1, c2, v*0.5+0.5);
      } else if (idx == 2) {
        v = sin(local.x*15.0+t*2.0)+sin(local.y*15.0+t*1.5)+sin((local.x+local.y)*10.0-t);
        col = c2 * (v*0.3+0.5);
      } else if (idx == 3) {
        float n = noise(local*4.0+t)+noise(local*8.0-t*0.5)*0.5;
        col = c3 * n;
      } else {
        v = step(0.97, fract(sin(floor(local.x*10.0)*100.0+floor(local.y*20.0-t*5.0))*43758.5));
        col = c4 * v;
      }

      gl_FragColor = vec4(col * 0.85, 1.0);
    }`;

    const fs = gl.createShader(gl.FRAGMENT_SHADER)!;
    gl.shaderSource(fs, fragSrc);
    gl.compileShader(fs);

    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,1,1]), gl.STATIC_DRAW);
    const p = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(p);
    gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);

    const uTime = gl.getUniformLocation(prog, 't');
    const uRes = gl.getUniformLocation(prog, 'res');
    gl.uniform2f(uRes, W, H);

    const colorUniforms = ['c0','c1','c2','c3','c4'].map(n => gl.getUniformLocation(prog, n));
    COLORS.forEach((c, i) => gl.uniform3f(colorUniforms[i], c[0], c[1], c[2]));

    const start = performance.now();
    let id: number;
    let lastFrame = 0;

    const draw = (now: number) => {
      id = requestAnimationFrame(draw);
      if (now - lastFrame < 33) return; // cap ~30fps for glyph — it's decorative
      lastFrame = now;
      gl.uniform1f(uTime, (now - start) * 0.001);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    id = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(id);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteBuffer(buf);
    };
  }, []);

  return (
    <div className="relative flex items-center justify-center">
      <canvas
        ref={canvasRef}
        className="h-[140px] w-[600px] max-w-[90vw]"
        width={600}
        height={140}
        style={{ imageRendering: 'auto' }}
      />
      {/* Letter overlays */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div className="flex h-[140px] w-[600px] max-w-[90vw] items-center justify-around">
          {LETTERS.map((letter, i) => (
            <span
              key={i}
              className="text-[90px] font-black leading-none mix-blend-overlay sm:text-[100px]"
              style={{
                fontFamily: 'var(--font-display)',
                color: 'white',
                WebkitTextStroke: '1.5px rgba(255,255,255,0.25)',
              }}
            >
              {letter}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
