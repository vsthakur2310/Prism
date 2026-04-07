'use client';

import { useEffect, useRef } from 'react';

export default function ToroidalHeroCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false,
    });
    if (!gl) return;

    const dpr = Math.min(window.devicePixelRatio, 1.5);

    let resizeTimeout: ReturnType<typeof setTimeout>;
    const resize = () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        canvas.width = Math.floor(window.innerWidth * dpr);
        canvas.height = Math.floor(window.innerHeight * dpr);
        gl.viewport(0, 0, canvas.width, canvas.height);
      }, 100);
    };
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    window.addEventListener('resize', resize, { passive: true });

    const vertSrc = `#version 300 es
    in vec2 a_position;
    void main() { gl_Position = vec4(a_position, 0.0, 1.0); }`;

    const fragSrc = `#version 300 es
    precision mediump float;
    uniform float u_time;
    uniform vec2 u_resolution;
    uniform vec2 u_mouse;
    out vec4 fragColor;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
    }

    float noise(vec2 p) {
      vec2 i = floor(p), f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1,0)), f.x),
                 mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y);
    }

    float fbm(vec2 p) {
      float v = 0.0, a = 0.5;
      for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.0; a *= 0.5; }
      return v;
    }

    void main() {
      vec2 uv = (gl_FragCoord.xy - 0.5 * u_resolution) / min(u_resolution.x, u_resolution.y);
      float t = u_time * 0.25;
      vec2 mouse = (u_mouse - 0.5) * 2.0;
      float mouseInf = 0.25 / (1.0 + length(uv - mouse) * 3.0);
      float r = length(uv);
      float a = atan(uv.y, uv.x);
      float torusR = 0.5 + 0.12 * sin(t * 0.7);

      float n1 = fbm(uv * 3.0 + t * 0.4 + mouse * 0.2);
      float n2 = fbm(uv * 4.0 - t * 0.25);

      float particles = 0.0;
      for (int i = 0; i < 24; i++) {
        float fi = float(i);
        float angle = fi * 0.2618 + t * (0.4 + fi * 0.008);
        float rad = torusR + sin(angle * 3.0 + t) * 0.12;
        vec2 pp = vec2(cos(angle), sin(angle)) * rad;
        pp += vec2(sin(fi * 1.7 + t), cos(fi * 2.3 + t)) * 0.04;
        float d = length(uv - pp);
        particles += 0.002 / (d * d + 0.0008) * (0.5 + 0.5 * sin(fi + t));
      }

      float torusD = abs(r - torusR) - 0.08;
      float field = exp(-torusD * torusD * 18.0) * 0.4 + n1 * 0.12 + mouseInf * 0.15;

      vec3 c1 = vec3(0.486, 0.227, 0.929);
      vec3 c2 = vec3(0.024, 0.714, 0.831);
      vec3 c3 = vec3(0.941, 0.671, 0.988);

      vec3 col = vec3(0.018, 0.018, 0.028);
      col += c1 * particles * 0.12;
      col += c2 * field * 0.7;
      col += c3 * n2 * 0.08 * (1.0 - r);

      float ring = smoothstep(0.008, 0.0, abs(r - torusR) - 0.002);
      col += mix(c1, c2, 0.5 + 0.5 * sin(a * 5.0 + t)) * ring * 0.4;
      col += vec3(0.025, 0.008, 0.04) * (1.0 - r * 0.7);

      fragColor = vec4(col, 1.0);
    }`;

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };

    const vs = compile(gl.VERTEX_SHADER, vertSrc);
    const fs = compile(gl.FRAGMENT_SHADER, fragSrc);
    const program = gl.createProgram()!;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.useProgram(program);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,1,1]), gl.STATIC_DRAW);
    const pos = gl.getAttribLocation(program, 'a_position');
    gl.enableVertexAttribArray(pos);
    gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);

    const uTime = gl.getUniformLocation(program, 'u_time');
    const uRes = gl.getUniformLocation(program, 'u_resolution');
    const uMouse = gl.getUniformLocation(program, 'u_mouse');

    let mx = 0.5, my = 0.5;
    let targetMx = 0.5, targetMy = 0.5;
    const onMove = (e: MouseEvent) => {
      targetMx = e.clientX / window.innerWidth;
      targetMy = 1.0 - e.clientY / window.innerHeight;
    };
    window.addEventListener('mousemove', onMove, { passive: true });

    let animId: number;
    const start = performance.now();
    let lastFrame = 0;
    const targetInterval = 1000 / 60;

    const frame = (now: number) => {
      animId = requestAnimationFrame(frame);
      const delta = now - lastFrame;
      if (delta < targetInterval * 0.9) return;
      lastFrame = now;

      mx += (targetMx - mx) * 0.08;
      my += (targetMy - my) * 0.08;

      const t = (now - start) * 0.001;
      gl.uniform1f(uTime, t);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform2f(uMouse, mx, my);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    animId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(animId);
      clearTimeout(resizeTimeout);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMove);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteBuffer(buf);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 h-full w-full"
      style={{ display: 'block' }}
    />
  );
}
