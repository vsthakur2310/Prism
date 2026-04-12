import { readdir, readFile, writeFile } from 'fs/promises';
import { join } from 'path';

const DIR = join(import.meta.dirname, '..', 'public', 'shaders');

// Add zoom support: _zoom variable + message handler + resolution scaling
const OLD_MSG = `if(e.data.type==='reset'){_speed=1;_paused=false;_virtualTime=0;_lastFrame=0;targetPalette={...PALETTE};}`;
const NEW_MSG = `if(e.data.type==='reset'){_speed=1;_zoom=1;_paused=false;_virtualTime=0;_lastFrame=0;targetPalette={...PALETTE};}
if(e.data.type==='zoom')_zoom=Math.max(0.2,Math.min(5,e.data.value));`;

const OLD_VARS = `let _speed=1,_paused=false,_timeScale=1,_lastFrame=0,_virtualTime=0;`;
const NEW_VARS = `let _speed=1,_paused=false,_timeScale=1,_lastFrame=0,_virtualTime=0,_zoom=1;`;

const files = (await readdir(DIR)).filter(f => f.endsWith('.html'));
let patched = 0;

for (const file of files) {
  const path = join(DIR, file);
  let src = await readFile(path, 'utf-8');
  
  if (!src.includes(OLD_MSG)) { console.log(`SKIP: ${file}`); continue; }
  
  src = src.replace(OLD_VARS, NEW_VARS);
  src = src.replace(OLD_MSG, NEW_MSG);
  
  // For WebGL shaders, multiply resolution by 1/_zoom for zoom effect
  // Pattern: gl.uniform2f(uRes, canvas.width, canvas.height)
  src = src.replace(
    /gl\.uniform2f\(uRes,\s*canvas\.width,\s*canvas\.height\)/g,
    'gl.uniform2f(uRes, canvas.width/_zoom, canvas.height/_zoom)'
  );
  // Pattern: gl.uniform2f(u_res, canvas.width, canvas.height) — different naming
  src = src.replace(
    /gl\.uniform2f\(u_res,\s*canvas\.width,\s*canvas\.height\)/g,
    'gl.uniform2f(u_res, canvas.width/_zoom, canvas.height/_zoom)'
  );
  // Pattern with u_resolution
  src = src.replace(
    /gl\.uniform2f\(uResolution,\s*canvas\.width,\s*canvas\.height\)/g,
    'gl.uniform2f(uResolution, canvas.width/_zoom, canvas.height/_zoom)'
  );
  // Pattern with u_res location variable name variations
  src = src.replace(
    /gl\.uniform2f\(u_resLoc,\s*canvas\.width,\s*canvas\.height\)/g,
    'gl.uniform2f(u_resLoc, canvas.width/_zoom, canvas.height/_zoom)'
  );
  
  await writeFile(path, src, 'utf-8');
  patched++;
}

console.log(`Zoom patched: ${patched}/${files.length}`);
