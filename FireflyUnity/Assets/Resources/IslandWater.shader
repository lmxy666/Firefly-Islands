Shader "Firefly/IslandWater"{
SubShader{
 Tags{"RenderPipeline"="UniversalPipeline" "Queue"="Geometry+20"}
 Cull Off
 Pass{
 HLSLPROGRAM
 #pragma vertex vert
 #pragma fragment frag
 #pragma multi_compile _ _MAIN_LIGHT_SHADOWS _MAIN_LIGHT_SHADOWS_CASCADE
 #pragma multi_compile_fragment _ _SHADOWS_SOFT
 #pragma multi_compile_fog
 #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
 #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
 float _Daylight,_Ice,_Lava,_Wind;
 struct V{float4 pos:SV_Position;float3 p:TEXCOORD0;float d:TEXCOORD1;float fog:TEXCOORD2;};
 V vert(float3 position:POSITION,float4 color:COLOR){
 V o;o.p=TransformObjectToWorld(position);o.d=color.r;o.pos=TransformWorldToHClip(o.p);o.fog=ComputeFogFactor(o.pos.z);return o;}
 float hash(float2 i){float3 q=frac(float3(i.xyx)*.1031);q+=dot(q,q.yzx+33.33);return frac((q.x+q.y)*q.z);}
 float noise(float2 p){float2 u=frac(p),k=floor(p);u=u*u*(3.-2.*u);return lerp(lerp(hash(k),hash(k+float2(1,0)),u.x),lerp(hash(k+float2(0,1)),hash(k+1.),u.x),u.y);}
 half4 frag(V i):SV_Target{
 clip(i.d-.01);
 float t=_Time.y;
 float2 p=i.p.xz;
 float depth=smoothstep(.01,.95,i.d);
 float waves=noise(p*float2(.18,.57)+t*.31)+noise(p*float2(.27,.81)-t*.43)*.54;
 float n=noise(p*.14+waves*.17+float2(0,t*.17));
 float3 a;
 if(_Lava>.5){
 float fissure=smoothstep(.22,.55,abs(n-.49)*1.9);
 a=lerp(float3(1.65,.47,.02),float3(.11,.018,.019),fissure);
 a+=float3(.54,.095,.003)*waves;
 a=lerp(float3(.29,.044,.015),a,smoothstep(.01,.20,i.d));
 }else{
 Light sun=GetMainLight(TransformWorldToShadowCoord(i.p));
 float3 normal=normalize(float3((waves-.75)*.36,1.,(n-.5)*.39));
 float3 view=GetWorldSpaceNormalizeViewDir(i.p);
 float spec=pow(saturate(dot(normal,normalize(view+sun.direction))),84.);
 float rim=pow(1.-saturate(dot(normal,view)),3.);
 float foam=1.-smoothstep(.0,.20,i.d+waves*.04);
 a=lerp(float3(.128,.54,.434),float3(.022,.245,.315),depth);
 a+=.047*waves+foam*.3+smoothstep(1.12,1.36,waves)*.12;
 a=lerp(a,float3(.51,.78,.94),rim*.67);
 a=a*(.72+.46*sun.shadowAttenuation)+spec*sun.color;
 float frost=noise(p*.18);
 float ice=smoothstep(.16,.84,_Ice+.18-.35*i.d);
 float vein=1.-smoothstep(.0,.017+fwidth(frost),abs(frost-.53));
 a=lerp(a,float3(.34,.64,.839)+.13*frost+.23*vein,ice);
 a*=lerp(float3(.08,.13,.24),float3(1,1,1),_Daylight);
 }
 return half4(MixFog(a,i.fog),1);}
 ENDHLSL
 }
}
}
