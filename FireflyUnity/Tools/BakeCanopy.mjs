// Cache the original lossless RGBA (including the transparent pixels).
// Rerun after modifying canopy-atlas.js or firSpray in pine-boughs.js.
import {existsSync} from 'node:fs';
import {readFile,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {gzipSync,gunzipSync} from 'node:zlib';
const game=new URL('../../FireflyLocal/firefly/',import.meta.url);
const source=existsSync(new URL('index.html',game))?game:new URL('../OriginalSource/firefly/',import.meta.url);
const {paintSprays}=await import(new URL('canopy-atlas.js',source));
const {rgba,width,height}=paintSprays();
assert.equal(rgba.byteLength,width*height*4);
const path=new URL('assets/leaf-brush.rgba.gz',source);
if(!process.argv.includes('--check'))await writeFile(path,gzipSync(rgba,{level:9}));
const packed=await readFile(path);
assert(gunzipSync(packed).equals(rgba),'Please rerun node Tools/BakeCanopy.mjs');
console.log(width,height,rgba.byteLength,'source bytes,',packed.length,'packed bytes. Exact match.');
