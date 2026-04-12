import { readdir, readFile, writeFile } from 'fs/promises';
import { join } from 'path';

const DIR = join(import.meta.dirname, '..', 'public', 'shaders');
const files = (await readdir(DIR)).filter(f => f.endsWith('.html'));
let patched = 0;

for (const file of files) {
  const path = join(DIR, file);
  let src = await readFile(path, 'utf-8');

  // Revert the broken resolution/_zoom approach back to normal
  src = src.replace(/gl\.uniform2f\(uRes,\s*canvas\.width\/_zoom,\s*canvas\.height\/_zoom\)/g,
    'gl.uniform2f(uRes, canvas.width, canvas.height)');
  src = src.replace(/gl\.uniform2f\(u_res,\s*canvas\.width\/_zoom,\s*canvas\.height\/_zoom\)/g,
    'gl.uniform2f(u_res, canvas.width, canvas.height)');
  src = src.replace(/gl\.uniform2f\(uResolution,\s*canvas\.width\/_zoom,\s*canvas\.height\/_zoom\)/g,
    'gl.uniform2f(uResolution, canvas.width, canvas.height)');
  src = src.replace(/gl\.uniform2f\(u_resLoc,\s*canvas\.width\/_zoom,\s*canvas\.height\/_zoom\)/g,
    'gl.uniform2f(u_resLoc, canvas.width, canvas.height)');

  await writeFile(path, src, 'utf-8');
  patched++;
}

console.log(`Reverted resolution zoom in ${patched}/${files.length} files`);
