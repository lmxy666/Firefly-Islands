// Start I/O when the entry module loads. By the time the garden is ready
// the first texture upload can use these bytes directly on the render thread.
export const ts=8;
const width=256*ts,height=512;
export async function readSprays(){
  try{
    const response=await fetch(new URL('./assets/leaf-brush.rgba.gz?v=1',import.meta.url));
    if(response.ok){
      let bytes=new Uint8Array(await response.arrayBuffer());
      // Local WebView2 supplies the file verbatim. An HTTP host may
      // transparently decompress .gz before delivering the response.
      if(bytes[0]===31&&bytes[1]===139){
        const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
        bytes=new Uint8Array(await new Response(stream).arrayBuffer());
      }
      if(bytes.length===width*height*4)return {rgba:bytes,width,height};
    }
  }catch{ /* Browsers without native gzip still have the original brush. */ }
  const {paintSprays}=await import('./canopy-atlas.js');
  return paintSprays();
}
