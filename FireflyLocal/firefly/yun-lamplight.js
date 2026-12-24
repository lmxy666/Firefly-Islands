// Candle haloes are a single depth-tested batch. Each new house, bridge or
// stair geometry is read just once. Removing the mesh removes the light too.
const cache=new WeakMap();
function lights(geometry){
  if(cache.has(geometry))return cache.get(geometry);
  const {aKind,position,aSoilAnchor}=geometry.attributes;
  const result=[];
  let previous=-100,centre;
  for(let i=0;i<aKind.count;i+=4){
    if(Math.abs(aKind.array[i]-17.42)>.002)continue;
    let x=0,y=0,z=0;
    for(let j=i*3;j<i*3+12;j+=3){
      x+=position.array[j]*.25;y+=position.array[j+1]*.25;z+=position.array[j+2]*.25;
    }
    // One lamp can be a pane box, octagonal drum or carved lotus cup.
    if(i-previous>4||Math.abs(centre.x-x)+Math.abs(centre.y-y)+Math.abs(centre.z-z)>2.92){
      const offset=aSoilAnchor.isInstancedBufferAttribute?0:i*2;
      centre={x,y,z,n:1,u:aSoilAnchor.array[offset],v:aSoilAnchor.array[offset+1]};
      result.push(centre);
    }else{
      const n=++centre.n;
      centre.x+=(x-centre.x)/n;centre.y+=(y-centre.y)/n;centre.z+=(z-centre.z)/n;
    }
    previous=i;
  }
  cache.set(geometry,result);
  return result;
}

export function lamplight(game){
  const T=game.THREE;
  const mat=new T.ShaderMaterial({
    uniforms:game.light.uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
    attribute vec3 aWick;
    attribute vec2 aLot;
    uniform sampler2D uSoilRelief,uWater;
    uniform vec4 uSoilExtent,uWaterBox;
    uniform float uDusk,uPass,uTime;
    varying vec2 vP;
    varying float vA;
    void main(){
      vP=position.xy;
      vec3 p=aWick;
      if(uSoilExtent.z>0.){
        vec2 uv=(aLot-uSoilExtent.xy)/uSoilExtent.zw;
        if(all(greaterThanEqual(uv,vec2(0.)))&&all(lessThanEqual(uv,vec2(1.)))){
          float water=texture2D(uWater,(aLot-uWaterBox.xy)/uWaterBox.zw).r;
          p.y+=texture2D(uSoilRelief,uv).r*smoothstep(0.,4.,water);
        }
      }
      vec4 q=viewMatrix*vec4(p,1.);
      float distant=isOrthographic?clamp(1./(96.*projectionMatrix[1][1]),0.,1.):smoothstep(53.,240.,-q.z);
      vA=smoothstep(.06,.79,uDusk)*(.94+.06*sin(1.54*uTime+p.x*2.+p.y));
      vA*=isOrthographic?1.:smoothstep(1.7,7.,-q.z);
      q.z+=.86;
      q.xy+=vP*mix(4.14,8.8,distant);
      gl_Position=uPass>.5||vA<.002?vec4(2.,2.,2.,1.):projectionMatrix*q;
    }`,
    fragmentShader:`
      varying vec2 vP; varying float vA;
      void main(){
        float d=dot(vP,vP);
        if(d>1.)discard;
        float a=.31*exp(-4.82*d)+.43*exp(-25.*d)+.78*exp(-135.*d);
        vec3 hue=mix(vec3(1.,.38,.097),vec3(1.,.768,.336),exp(-33.*d));
        gl_FragColor=vec4(hue,min(1.,a*vA));
      }`
  });
  const g=new T.InstancedBufferGeometry();g.instanceCount=0;
  g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));
  g.setIndex([0,1,2,0,2,3]);
  const mesh=new T.Mesh(g,mat);
  mesh.name='长明灯 · 檐灯与桥灯';mesh.frustumCulled=false;mesh.renderOrder=8;
  mesh.visible=false;game.scene.add(mesh);
  let seen=[],next=0;
  return function update(t){
    if(game.light.uniforms.uDusk.value<.065){mesh.visible=false;return}
    if(t<next)return;
    next=t+.22;
    const current=[];
    game.scene.traverseVisible(o=>{
      const b=o.geometry;
      if(b?.attributes.aKind&&b.attributes.aSoilAnchor&&lights(b).length)current.push(b);
    });
    if(current.length!==seen.length||current.some((b,i)=>b!==seen[i])){
      seen=current;
      const pos=[],lot=[];
      for(const b of current)for(const p of cache.get(b)){
        pos.push(p.x,p.y,p.z);lot.push(p.u,p.v);
      }
      g.dispose();
      g.setAttribute('aWick',new T.InstancedBufferAttribute(new Float32Array(pos),3));
      g.setAttribute('aLot',new T.InstancedBufferAttribute(new Float32Array(lot),2));
      g.instanceCount=pos.length/3;
    }
    mesh.visible=!!g.instanceCount;
  };
}
