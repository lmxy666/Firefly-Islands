Shader "Firefly/IslandSky"
{
    Properties { [NoScaleOffset] _Cumulus("Cumulus field",3D)="white"{} }
    SubShader
    {
        Tags {"RenderType"="Opaque" "RenderPipeline"="UniversalPipeline" "Queue"="Geometry+490" "DisableBatching"="True"}
        Pass
        {
            Tags {"LightMode"="UniversalForward"}
            Cull Off ZWrite Off ZTest LEqual
            HLSLPROGRAM
            #pragma target 3.5
            #pragma vertex Vert
            #pragma fragment Frag
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            #include "Packages/com.unity.render-pipelines.core/ShaderLibrary/Color.hlsl"

            float3 _SunDir;
            float _Daylight,_Storm;
            float4 _Seasons;
            CBUFFER_START(UnityPerMaterial)
                float _SkyDrift;
            CBUFFER_END
            TEXTURE3D(_Cumulus);
            SAMPLER(sampler_Cumulus);
            struct Sky
            {
                float4 clipPos : SV_POSITION;
                float2 screen : TEXCOORD0;
                float3 ray : TEXCOORD1;
            };

            Sky Vert(float3 p:POSITION)
            {
                Sky o;
                o.clipPos=float4(p.x,p.y*_ProjectionParams.x,UNITY_RAW_FAR_CLIP_VALUE,1.);
                o.screen=float2(p.x*_ScreenParams.x/_ScreenParams.y,p.y);
                float3 forward=-UNITY_MATRIX_V[2].xyz;
                float3 right=UNITY_MATRIX_V[0].xyz;
                float3 up=UNITY_MATRIX_V[1].xyz;
                // Orthographic map rays are parallel; use the camera heading
                // and a separate lens for the horizon above the floating island.
                float3 flat=normalize(float3(forward.x,.001,forward.z));
                float3 overview=flat+float3(0.,.06+.61*o.screen.y,0.)+.61*o.screen.x*right;
                float3 walk=forward+p.x*right/abs(UNITY_MATRIX_P._m00)+p.y*up/abs(UNITY_MATRIX_P._m11);
                o.ray=lerp(walk,overview,unity_OrthoParams.w);
                return o;
            }

            float randomCell(float3 v)
            {
                float3 k=frac(v*float3(.1031,.11369,.13787));
                k+=dot(k,k.yzx+19.19);
                return frac((k.x+k.y)*k.z);
            }
            float stars(float3 d)
            {
                float3 p=d*87.;
                float id=randomCell(floor(p));
                float size=lerp(.083,.214,smoothstep(.968,1.,id));
                float blink=.71+.29*sin(id*534.+_Time.y*(1.6+id));
                return step(.932,id)*blink*(1.-smoothstep(.028,size,length(frac(p)-.5)));
            }
            // A cloud is an evolving three-dimensional density field. Integrate
            // short rays through a spherical shell so the zenith is continuous.
            float field(float3 p,float t)
            {
                float4 a=SAMPLE_TEXTURE3D_LOD(_Cumulus,sampler_Cumulus,p,0.);
                float4 b=SAMPLE_TEXTURE3D_LOD(_Cumulus,sampler_Cumulus,p*2.77+float3(t*.006,.12,t*.004),0.);
                return dot(a,float4(.481,.23,.139,.055))+dot(b,float4(.0,.012,.045,.038));
            }
            half4 banks(float3 d,float3 lightDir,float3 bright,float3 shade,float t)
            {
                float3 drift=float3(.47+t*.0078,.316+.034*sin(t*.045),.76-t*.002);
                float humidity=.162*_Storm+.024*_Seasons.w-.011*_Seasons.y;
                float3 p=d*float3(.96,1.46,.96);
                float threshold=.593+.08*smoothstep(.18,.8,d.y)-humidity;
                float3 offset=lightDir*float3(.044,.056,.044);
                float transmittance=1.;
                float3 scattering=0.;
                [loop] for(int k=0;k<13;k++)
                {
                    float u=(k+.5)/13.;
                    float3 q=p*(.64+.33*u)+drift;
                    float band=.108*(2.*u-1.)*(2.*u-1.);
                    float f=field(q,t);
                    float density=smoothstep(.0,.183,f-threshold-band);
                    if(density<.003)continue;
                    float light=saturate(.48+3.72*(f-field(q+offset,t))+.38*(1.-u));
                    float opacity=.67*density;
                    scattering+=transmittance*opacity*lerp(shade,bright,light);
                    transmittance*=1.-opacity;
                    if(transmittance<.022)break;
                }
                return half4(scattering,1.-transmittance);
            }

            float flock(float3 d,float t,float seed)
            {
                float heading=t*.049+seed;
                float3 axis=float3(sin(heading),0.,cos(heading));
                float altitude=.31+.10*sin(heading*2.+seed);
                float2 uv=float2(dot(d,float3(axis.z,0.,-axis.x)),d.y-altitude);
                if(dot(d,axis)<.51||abs(uv.x)>.165||abs(uv.y)>.142)return 0.;
                float birds=0.;
                [unroll] for(int j=0;j<7;j++)
                {
                    float2 r=uv+float2(j*.03-.095,(j%2==0?1.:-1.)*j*.012);
                    float flap=.0037*sin(t*6.+j*5.);
                    r.y+=.009*sin(heading*7.+j);
                    float u=saturate(abs(r.x)*84.);
                    float curve=flap*u+.011*u*(1.-u);
                    birds=max(birds,(1.-u*u)*(1.-smoothstep(.0008,.0025,abs(r.y-curve))));
                }
                return birds;
            }

            half4 Frag(Sky i):SV_Target
            {
                float3 d=normalize(i.ray);
                float day=saturate(_Daylight);
                float evening=saturate(1.-abs(_SunDir.y)*3.4);
                float3 solar=normalize(_SunDir+float3(0,.00001,0));
                float3 source=solar.y>0?solar:-solar;
                float distanceToDisk=length(d-source);
                if(unity_OrthoParams.w>.5)
                {
                    float2 track=float2(source.x*1.21,.145+.72*source.y);
                    distanceToDisk=length(i.screen-track)*.58;
                }
                float3 high=lerp(float3(.031,.066,.163),float3(.235,.55,.775),day);
                float3 low=lerp(float3(.183,.20,.386),float3(.966,.894,.739),day);
                low=lerp(low,float3(1.,.589,.373),evening*.68);
                high=lerp(high,float3(.372,.27,.535),evening*.54);
                float3 sky=lerp(low,high,smoothstep(-.57,.69,d.y));
                sky=lerp(sky,float3(.37,.46,.57)*(.4+.6*day),.68*_Storm);
                sky+=stars(d)*(1.-day)*(1.-_Storm)*float3(.72,.84,1.);
                float3 disk=lerp(float3(.86,.92,1.),float3(1.,.96,.719),day);
                float halo=exp(-distanceToDisk*8.5);
                sky+=halo*disk*(.23+.23*day);
                sky=lerp(sky,disk,1.-smoothstep(.036,.039,distanceToDisk));
                float3 bright=lerp(float3(.286,.317,.52),float3(1.,.992,.93),day);
                float3 shade=lerp(float3(.087,.116,.233),float3(.644,.755,.853),day);
                bright=lerp(bright,float3(1.,.72,.55),evening*.78);
                bright+=halo*disk*.26;
                bright*=1.-.237*_Storm;
                shade*=1.-.316*_Storm;
                half4 clouds=banks(d,source,bright,shade,_SkyDrift);
                float attenuation=smoothstep(-.452,-.106,d.y);
                sky=sky*(1.-clouds.a*attenuation)+clouds.rgb*attenuation;
                float birds=flock(d,_Time.y,.37)+flock(d,_Time.y*.79,3.21);
                sky=lerp(sky,float3(.16,.216,.279),saturate(birds)*day*(1.-_Storm));
                #if !defined(UNITY_COLORSPACE_GAMMA)
                    sky=SRGBToLinear(saturate(sky));
                #endif
                return half4(sky,1.);
            }
            ENDHLSL
        }
    }
}
