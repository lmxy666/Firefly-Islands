Shader "Firefly/IslandSurface" {
SubShader{
 Tags{"RenderPipeline"="UniversalPipeline" "RenderType"="Opaque"}
 Cull Off
 Pass{
 Tags{"LightMode"="UniversalForward"}
 HLSLPROGRAM
 #pragma vertex vert
 #pragma fragment frag
 #pragma multi_compile _ _MAIN_LIGHT_SHADOWS _MAIN_LIGHT_SHADOWS_CASCADE
 #pragma multi_compile_fragment _ _SHADOWS_SOFT
 #pragma multi_compile_fog
 #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
 #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
 struct V{float4 pos:SV_Position;float3 p:TEXCOORD0; half3 n:TEXCOORD1;half4 color:COLOR;float fog:TEXCOORD2;};
 float _Daylight,_Snow,_Storm;
 float4 _Seasons,_FieldRect;
 TEXTURE2D(_LocalShade);SAMPLER(sampler_LocalShade);
 V vert(float3 pos:POSITION,float3 n:NORMAL,half4 color:COLOR){
    V o;o.p=TransformObjectToWorld(pos);o.n=TransformObjectToWorldNormal(n);o.color=color;
    o.pos=TransformWorldToHClip(o.p);o.fog=ComputeFogFactor(o.pos.z);return o;
 }
 half4 frag(V i):SV_Target{
    float3 n=normalize(i.n);
    float3 c=i.color.rgb;
    float turf=step(.71,i.color.a)*(1.-step(.9,i.color.a));
    c=lerp(c,float3(.8,.51,.21),turf*.67*_Seasons.z);
    c+=turf*_Seasons.x*float3(.045,.056,.028);
    float d=.08*sin(.67*i.p.x+.39*i.p.z)+.06*cos(.85*i.p.y+.63*i.p.z);
    float snow=smoothstep(.09,.67,_Snow+d+.001*i.p.y-(1.-saturate(n.y))*.57)*smoothstep(.02,.47,n.y)*step(.63,i.color.a);
    c=lerp(c,float3(.87,.941,.992)+c*.08,snow);
    float3 baseColor=SRGBToLinear(saturate(c));
    Light sun=GetMainLight(TransformWorldToShadowCoord(i.p));
    half direct=saturate(.17+.83*dot(n,sun.direction));
    half cloud=sin(i.p.x*.025+_Time.y*.2)+sin(i.p.z*.041+_Time.y*.32);
    half3 sky=lerp(half3(.085,.102,.215),half3(.54,.57,.68),_Daylight);
    half3 result=baseColor*(sky*(.74+.24*n.y)+sun.color*direct*lerp(.11,.97,sun.shadowAttenuation)*(.94+.08*cloud));
    float occlusion=SAMPLE_TEXTURE2D(_LocalShade,sampler_LocalShade,(i.p.xz-_FieldRect.xy)*_FieldRect.zw).r;
    result*=1.-occlusion*float3(.57,.49,.27)*step(.7,i.color.a)*step(i.color.a,.96);
    half lamp=1.-smoothstep(.06,.16,i.color.a);
    half glow=1.-smoothstep(.1,.15,abs(i.color.a-.5));
    result=lerp(result,baseColor*1.78+.06,glow);
    result=lerp(result,half3(1.6,.68,.14),lamp*(1.-_Daylight)*.98);
    return half4(MixFog(result,i.fog),1);
 }
 ENDHLSL
 }
 Pass{
 Name "ShadowCaster"
 Tags{"LightMode"="ShadowCaster"}
 ZWrite On ColorMask 0
 HLSLPROGRAM
 #pragma vertex vert
 #pragma fragment frag
 #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
 #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
 float3 _LightDirection;
 float4 vert(float3 p:POSITION,float3 n:NORMAL):SV_Position{
 return TransformWorldToHClip(ApplyShadowBias(TransformObjectToWorld(p),TransformObjectToWorldNormal(n),_LightDirection));
 }
 half4 frag():SV_Target{return 0;}
 ENDHLSL
 }
}
}

