import { readdir, readFile, writeFile } from 'fs/promises';
import { join } from 'path';

const DIR = join(import.meta.dirname, '..', 'public', 'shaders');

const OLD_LISTENER = `window.addEventListener('message',e=>{if(e.data&&e.data.type==='palette')applyPalette(e.data.colors);});`;

const NEW_BLOCK = `let _speed=1,_paused=false,_timeScale=1,_lastFrame=0,_virtualTime=0;
window.addEventListener('message',e=>{
if(!e.data)return;
if(e.data.type==='palette')applyPalette(e.data.colors);
if(e.data.type==='speed')_speed=Math.max(0,Math.min(5,e.data.value));
if(e.data.type==='pause'){_paused=true;}
if(e.data.type==='play'){_paused=false;_lastFrame=0;}
if(e.data.type==='toggle'){_paused=!_paused;if(!_paused)_lastFrame=0;}
if(e.data.type==='reset'){_speed=1;_paused=false;_virtualTime=0;_lastFrame=0;targetPalette={...PALETTE};}
});`;

const files = (await readdir(DIR)).filter(f => f.endsWith('.html'));
let patched = 0, skipped = 0;

for (const file of files) {
  const path = join(DIR, file);
  let src = await readFile(path, 'utf-8');

  if (!src.includes(OLD_LISTENER)) {
    console.log(`SKIP (no match): ${file}`);
    skipped++;
    continue;
  }

  src = src.replace(OLD_LISTENER, NEW_BLOCK);

  // Wrap the render(t) function to use virtual time with speed control
  // Pattern: function render(t) { ... requestAnimationFrame(render); }
  // We inject time control at the START of render
  const renderMatch = src.match(/function render\((\w+)\)\s*\{/);
  if (renderMatch) {
    const timeParam = renderMatch[1];
    const injectAfter = renderMatch[0];
    const timeControl = `
if(_paused){requestAnimationFrame(render);return;}
if(_lastFrame===0)_lastFrame=${timeParam};
_virtualTime+=(${timeParam}-_lastFrame)*_speed;
_lastFrame=${timeParam};
${timeParam}=_virtualTime;`;
    src = src.replace(injectAfter, injectAfter + timeControl);
  }

  await writeFile(path, src, 'utf-8');
  patched++;
}

console.log(`Done: ${patched} patched, ${skipped} skipped, ${files.length} total`);
