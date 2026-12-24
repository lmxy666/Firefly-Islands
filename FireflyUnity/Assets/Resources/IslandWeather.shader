Shader "Firefly/IslandWeather"
{
    Properties { [NoScaleOffset] _Cover ("Roof and surface height", 2D) = "black" {} }
    SubShader
    {
        Tags { "RenderPipeline"="UniversalPipeline" "Queue"="Transparent+20" "RenderType"="Transparent" }
        Pass
        {
            Cull Off
            ZWrite Off
            Blend SrcAlpha OneMinusSrcAlpha
            HLSLPROGRAM
            #pragma vertex Vert
            #pragma fragment Frag
            #pragma target 3.0
            #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
            TEXTURE2D(_Cover);
            SAMPLER(sampler_Cover);
            CBUFFER_START(UnityPerMaterial)
                float4 _Field;
                float4 _Fall;
                float _Amount;
                float _Flakes;
                float _Survey;
            CBUFFER_END
            float _Daylight;
            float _Wind;
            struct Out
            {
                float4 clipPos:SV_POSITION;
                float3 pos:TEXCOORD0;
                float2 uv:TEXCOORD1;
                float fade:TEXCOORD2;
            };
            Out Vert(float3 vertex:POSITION,float2 uv:TEXCOORD0)
            {
                Out o;
                float3 p=TransformObjectToWorld(vertex);
                // Stable crosswind eddies keep neighbouring flakes in the same gust.
                float t=_Time.y, phase=dot(p.xz,float2(.166,.11));
                float2 wobble=float2(sin(t*1.41+phase+p.y*.024),cos(t*1.25+phase*.77));
                p.xz+=wobble*_Flakes*(.68+_Wind*.56);
                o.pos=p;
                o.clipPos=TransformWorldToHClip(p);
                float2 q=uv*2.-1.;
                if(_Flakes<.5)
                {
                    // Streaks lean with the simulated velocity even when orbiting.
                    float2 v=mul((float3x3)UNITY_MATRIX_V,_Fall.xyz).xy;
                    v*=rsqrt(max(dot(v,v),.001));
                    q=float2(dot(q,float2(-v.y,v.x)),dot(q,v));
                }
                o.uv=q;
                float dist=distance(p,_WorldSpaceCameraPos.xyz);
                o.fade=_Survey>.5?1.:smoothstep(1.3,5.1,dist)*(1.-smoothstep(39.,63.,dist));
                return o;
            }
            half4 Frag(Out i):SV_Target
            {
                float2 q=i.uv;
                float disc=1.-smoothstep(.25,.96,dot(q,q));
                float thin=.052+.028*_Survey;
                float blur=max(.05,.54*fwidth(q.x));
                float streak=(1.-smoothstep(thin-blur,thin+blur,abs(q.x)))*(1.-smoothstep(.25,.97,abs(q.y)));
                float alpha=lerp(streak*.58,disc*.89,_Flakes)*_Amount*i.fade;
                clip(alpha-.006);
                float2 uv=(i.pos.xz-_Field.xy)*_Field.zw;
                float cap=SAMPLE_TEXTURE2D(_Cover,sampler_Cover,uv).r;
                alpha*=smoothstep(0.,.65,i.pos.y-cap);
                half3 snow=lerp(half3(.49,.62,.93),half3(.98,.99,1.),_Daylight);
                half3 rain=lerp(half3(.12,.22,.39),half3(.61,.78,.94),_Daylight);
                return half4(lerp(rain,snow,_Flakes),alpha);
            }
            ENDHLSL
        }
    }
}
