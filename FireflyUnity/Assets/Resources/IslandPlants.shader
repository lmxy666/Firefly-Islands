Shader "Firefly/IslandPlants"
{
    Properties { [NoScaleOffset] _Sprays ("Botanical atlas", 2D) = "white" {} }
    SubShader
    {
        Tags { "RenderPipeline"="UniversalPipeline" "Queue"="AlphaTest" "RenderType"="TransparentCutout" }
        Cull Off
        HLSLINCLUDE
        #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
        #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
        TEXTURE2D(_Sprays); SAMPLER(sampler_Sprays);
        float4 _Seasons,_FieldRect;
        TEXTURE2D(_LocalShade); SAMPLER(sampler_LocalShade);
        float _Snow, _Shed, _Daylight, _Wind;
        float3 _LightDirection;
        struct In
        {
            float3 p : POSITION;
            float3 n : NORMAL;
            float4 tint : COLOR;
            float4 data : TEXCOORD0; // atlas uv, botanical type, flexible length
        };
        struct Out
        {
            float4 clipPos : SV_POSITION;
            float3 p : TEXCOORD0;
            float3 n : TEXCOORD1;
            float4 data : TEXCOORD2;
            float3 tint : TEXCOORD3;
            float fog : TEXCOORD4;
        };
        Out Vert(In v)
        {
            Out o;
            float3 p = TransformObjectToWorld(v.p);
            float3 n = TransformObjectToWorldNormal(v.n);
            float3 tint = v.tint.rgb;
            float seed = v.tint.a;
            uint type = (uint)(v.data.z + .5);
            float flex = v.data.w;
            float t = _Time.y;
            float gust = sin(.123*p.x + .088*p.z + t*1.44) + .4*sin(.203*p.x - .26*p.z + t*2.61);
            float movement = gust * (.1 + .9*_Wind);
            float visible = 1.;
            if(type == 7 || type == 8)
            {
                // Litter has an independent lifetime so snow buries it gradually.
                if(type == 8)
                {
                    float u = frac(seed + t*(.084 + .063*seed));
                    float angle = seed*65. + t*2.08;
                    float height = (1.-u)*flex;
                    p += float3((sin(angle)*2.4+height*.23*_Wind),height,cos(angle*.71)*2.)*smoothstep(0.,3.,height);
                    visible = min(min(u,1.-u)-.04,min(_Seasons.z-.23,.98-_Shed));
                }
                else visible = min(_Shed-seed,.62-_Snow-seed*.21);
            }
            else if(type >= 1 && type <= 5)
            {
                p.xz += movement*flex*float2(.77,.43);
                p.y += flex*(.12*sin(t*3.6+p.z) - .2*abs(movement));
                if(type == 1)
                {
                    tint *= lerp(float3(1,1,1),float3(.76,.89,1.08),_Seasons.w);
                    p.y -= _Snow*.65*flex;
                }
                if(type == 2) visible = seed-_Shed;
                if(type == 2 || type == 3 || type == 4)
                {
                    float shade = dot(tint,float3(.2,.7,.1));
                    float3 gold = lerp(float3(.94,.32,.09),float3(1,.75,.14),seed);
                    tint = lerp(tint,gold*(.25 + 1.14*shade),_Seasons.z*(type==2?.96:.71));
                    tint *= 1. + _Seasons.x*float3(.07,.08,-.02) + _Seasons.y*float3(-.11,.03,-.05)
                             + _Seasons.w*float3(.06,-.22,.21);
                }
                if(type == 4 || type == 5)
                    p.y += flex*(.6*_Seasons.y-2.02*_Snow);
                if(type == 5) visible = _Seasons.x + .73*_Seasons.y + .3*_Seasons.z - .78*seed;
            }
            o.p = p; o.n = n;
            o.data = float4(v.data.xyz,visible);
            o.clipPos = TransformWorldToHClip(p);
            o.tint = tint;
            o.fog = ComputeFogFactor(o.clipPos.z);
            return o;
        }
        Out ShadowVert(In v)
        {
            Out o = Vert(v);
            o.clipPos = TransformWorldToHClip(ApplyShadowBias(o.p, o.n, _LightDirection));
            #if UNITY_REVERSED_Z
                o.clipPos.z = min(o.clipPos.z, UNITY_NEAR_CLIP_VALUE);
            #else
                o.clipPos.z = max(o.clipPos.z, UNITY_NEAR_CLIP_VALUE);
            #endif
            return o;
        }
        half4 pigment(Out i)
        {
            half4 s = SAMPLE_TEXTURE2D(_Sprays,sampler_Sprays,i.data.xy);
            if(i.data.x<0.) s=half4(.82,0.,0.,1.);
            clip(min(i.data.w-.0001, s.a-.414));
            return s;
        }
        half4 ShadowFrag(Out i) : SV_Target
        {
            pigment(i);
            return 0;
        }
        half4 Frag(Out i) : SV_Target
        {
            half4 s = pigment(i);
            float3 n = normalize(i.n);
            float3 albedo = lerp(i.tint, float3(1.,.69,.15),s.g) * (.49 + .63*s.r);
            float crystal = 1.-step(.5,abs(i.data.z-6.));
            float drift = .06*sin(dot(i.p,float3(.7,.46,.8))) + .09*sin(dot(i.p,float3(.19,.27,.13)));
            float frost = smoothstep(.24,.53,_Snow + drift - .42*(1.-saturate(n.y))) * smoothstep(-.12,.41,n.y);
            albedo = lerp(albedo, float3(.83,.91,.99)*(.82+.21*s.r),frost*(1.-crystal));
            #if !defined(UNITY_COLORSPACE_GAMMA)
                albedo = SRGBToLinear(saturate(albedo));
            #endif
            Light sun = GetMainLight(TransformWorldToShadowCoord(i.p));
            float wrap = saturate(.3 + .70*dot(n,sun.direction));
            float3 sky = lerp(float3(.075,.11,.205),float3(.49,.55,.68),_Daylight);
            float3 lit = albedo*(sky*(.72 + .28*n.y) + sun.color*wrap*lerp(.13,.82,sun.shadowAttenuation));
            float ao=SAMPLE_TEXTURE2D(_LocalShade,sampler_LocalShade,(i.p.xz-_FieldRect.xy)*_FieldRect.zw).r;
            lit*=1.-ao*float3(.59,.48,.25)*step(2.8,i.data.z);
            lit += crystal*albedo*(.65 + .65*(1.-_Daylight));
            return half4(MixFog(lit,i.fog),1.);
        }
        ENDHLSL
        Pass
        {
            Name "Garden"
            Tags { "LightMode"="UniversalForward" }
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #pragma multi_compile _ _MAIN_LIGHT_SHADOWS _MAIN_LIGHT_SHADOWS_CASCADE
            #pragma multi_compile_fragment _ _SHADOWS_SOFT
            #pragma multi_compile_fog
            ENDHLSL
        }
        Pass
        {
            Name "GardenShadow"
            Tags { "LightMode"="ShadowCaster" }
            ColorMask 0
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex ShadowVert
            #pragma fragment ShadowFrag
            ENDHLSL
        }
    }
}
