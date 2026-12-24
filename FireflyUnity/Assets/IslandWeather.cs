using UnityEngine;

/// <summary>Native particle fields shared by the survey and walking cameras.
/// A one-texel-per-metre height field masks rain inside walls, and below
/// roofs, decks and water surfaces without simulating colliders per flake.</summary>
public sealed class IslandWeather : MonoBehaviour
{
    Camera eye;
    IslandData map;
    Texture2D cover;
    Vector4 field;
    float ceiling;
    bool survey;
    Layer rain, snow;
    static readonly int Storm=Shader.PropertyToID("_Storm");
    static readonly int Seasons=Shader.PropertyToID("_Seasons");
    static readonly int Wind=Shader.PropertyToID("_Wind");

    sealed class Layer
    {
        public ParticleSystem system;
        public ParticleSystemRenderer renderer;
        public Material material;
        public bool snow, running;
        public float fall, depth, width, length, size;
        public ParticleSystem.Particle[] seed;
    }

    public void Init(Camera cam,IslandData data)
    {
        var shader=Resources.Load<Shader>("IslandWeather");
        if(!shader){ Debug.LogError("Missing Resources/IslandWeather.shader");return; }
        eye=cam;map=data;survey=cam.orthographic;
        BuildCover();
        rain=Create(shader,false);
        snow=Create(shader,true);
        Configure(rain);
        Configure(snow);
    }

    void BuildCover()
    {
        var samples=new float[map.y.Length];
        for(int i=0;i<samples.Length;i++) samples[i]=map.y[i]+map.water[i];
        foreach(var h in map.houses)
        {
            float c=Mathf.Cos(h.yaw),s=Mathf.Sin(h.yaw);
            bool round=h.kind=="round";
            float half=Mathf.Max(h.w,h.d)*1.6f+2;
            int left=Mathf.Max(0,Mathf.FloorToInt((h.x-half-map.x0)/map.step));
            int near=Mathf.Max(0,Mathf.FloorToInt((h.z-half-map.z0)/map.step));
            int right=Mathf.Min(map.nx-1,Mathf.CeilToInt((h.x+half-map.x0)/map.step));
            int far=Mathf.Min(map.nz-1,Mathf.CeilToInt((h.z+half-map.z0)/map.step));
            for(int j=near;j<=far;j++)for(int i=left;i<=right;i++)
            {
                float x=map.x0+map.step*i-h.x,z=map.z0+map.step*j-h.z;
                float u=Mathf.Abs(c*x-s*z),v=Mathf.Abs(s*x+c*z);
                float edge=round?Mathf.Sqrt(x*x+z*z)/(h.w+1):
                    Mathf.Max(u/(h.w+1),v/(h.d+1));
                if(edge>1)continue;
                float ridge=round?edge:Mathf.Max(v/(h.d+1),Mathf.Clamp01((u/(h.w+1)-h.crown)/Mathf.Max(.01f,1-h.crown)));
                int k=i+j*map.nx;
                samples[k]=Mathf.Max(samples[k],h.y+h.wall+h.roof*(1-ridge)+.2f);
            }
        }
        foreach(var bridge in map.bridges)
        {
            float dx=bridge.bx-bridge.x,dz=bridge.bz-bridge.z;
            float len=Mathf.Sqrt(dx*dx+dz*dz);
            if(len<.001f)continue;
            for(float m=0;m<=len;m+=.5f)
            {
                float t=m/len;
                float y=Mathf.Lerp(bridge.y,bridge.by,t)+4*bridge.height*t*(1-t);
                for(float off=-bridge.width*.5f;off<=bridge.width*.5f;off+=.5f)
                {
                    int i=Mathf.RoundToInt((bridge.x+t*dx-off*dz/len-map.x0)/map.step);
                    int j=Mathf.RoundToInt((bridge.z+t*dz+off*dx/len-map.z0)/map.step);
                    if(i<0||j<0||i>=map.nx||j>=map.nz)continue;
                    int k=i+j*map.nx;
                    samples[k]=Mathf.Max(samples[k],y);
                }
            }
        }
        ceiling=map.dwarf?252f:110f;
        foreach(float y in samples)ceiling=Mathf.Max(ceiling,y+18f);
        cover=new Texture2D(map.nx,map.nz,TextureFormat.RFloat,false,true){
            name="Precipitation cover",filterMode=FilterMode.Bilinear,wrapMode=TextureWrapMode.Clamp
        };
        cover.SetPixelData(samples,0);
        cover.Apply(false,true);
        field=new Vector4(map.x0-map.step*.5f,map.z0-map.step*.5f,1/(map.nx*map.step),1/(map.nz*map.step));
    }

    Layer Create(Shader shader,bool flakes)
    {
        var go=new GameObject(flakes?"Windblown snow":"Showers");
        go.transform.SetParent(transform,false);
        var layer=new Layer {snow=flakes,system=go.AddComponent<ParticleSystem>(),
            renderer=go.GetComponent<ParticleSystemRenderer>(),material=new Material(shader)};
        layer.material.SetTexture("_Cover",cover);
        layer.material.SetVector("_Field",field);
        layer.material.SetFloat("_Flakes",flakes?1:0);
        layer.renderer.sharedMaterial=layer.material;
        layer.renderer.renderMode=ParticleSystemRenderMode.Billboard;
        layer.renderer.shadowCastingMode=UnityEngine.Rendering.ShadowCastingMode.Off;
        layer.renderer.receiveShadows=false;
        layer.renderer.maxParticleSize=.06f;
        layer.renderer.enabled=false;
        layer.system.Stop(true,ParticleSystemStopBehavior.StopEmittingAndClear);
        return layer;
    }

    void Configure(Layer l)
    {
        var ps=l.system;
        ps.Stop(true,ParticleSystemStopBehavior.StopEmittingAndClear);
        l.running=false;l.renderer.enabled=false;
        var main=ps.main;
        main.playOnAwake=false;main.loop=true;main.simulationSpace=ParticleSystemSimulationSpace.World;
        main.cullingMode=ParticleSystemCullingMode.AlwaysSimulate;
        int count=survey?(map.dwarf?6600:4600):1850;
        main.maxParticles=count;
        l.width=survey?map.nx*map.step+75:128;
        l.length=survey?map.nz*map.step+62:128;
        l.depth=survey?ceiling+14:83;
        l.fall=l.snow?(survey?12:7):(survey?95:78);
        float lifetime=l.depth/l.fall;
        main.startLifetime=lifetime;
        main.duration=Mathf.Max(1,lifetime);
        main.startSpeed=0;
        l.size=l.snow?(survey?(map.dwarf?1.65f:1.01f):.226f):(survey?(map.dwarf?6.2f:4.22f):2.38f);
        main.startSize=new ParticleSystem.MinMaxCurve(.58f*l.size,1.26f*l.size);
        var shape=ps.shape;
        shape.enabled=true;shape.shapeType=ParticleSystemShapeType.Box;
        shape.scale=new Vector3(l.width,.1f,l.length);
        var emission=ps.emission;
        emission.enabled=true;
        emission.rateOverTime=count/lifetime;
        var speed=ps.velocityOverLifetime;
        speed.enabled=true;speed.space=ParticleSystemSimulationSpace.World;
        speed.x=0;speed.y=-l.fall;speed.z=0;
        l.material.SetFloat("_Survey",survey?1:0);
    }

    void Step(Layer l,float amount,float wind)
    {
        if(amount<.005f)
        {
            if(l.running)l.system.Stop(true,ParticleSystemStopBehavior.StopEmittingAndClear);
            l.renderer.enabled=false;l.running=false;return;
        }
        Vector3 center=survey?
            new Vector3(map.x0+map.nx*map.step*.5f,ceiling,map.z0+map.nz*map.step*.5f):
            eye.transform.position+Vector3.up*59;
        var drift=new Vector3(.78f,0,.43f)*(l.snow?.36f:.19f)*wind;
        center-=drift*(l.depth*.5f);
        bool restart=!l.running||Vector3.SqrMagnitude(l.system.transform.position-center)>1800;
        l.system.transform.position=center;
        var speed=l.system.velocityOverLifetime;
        speed.x=drift.x*l.fall;
        speed.z=drift.z*l.fall;
        l.material.SetVector("_Fall",drift+Vector3.down);
        l.material.SetFloat("_Amount",amount);
        if(restart)
        {
            // Re-seed the entire column at once after a camera cut. Ordinary
            // emission takes over as the initial particles reach the ground.
            l.system.Stop(false,ParticleSystemStopBehavior.StopEmittingAndClear);
            int count=l.system.main.maxParticles;
            if(l.seed==null||l.seed.Length<count)l.seed=new ParticleSystem.Particle[count];
            var random=new System.Random(l.snow?1782:9814);
            float lifetime=l.depth/l.fall;
            for(int i=0;i<count;i++)
            {
                float age=(i+.5f)/count;
                l.seed[i]=new ParticleSystem.Particle{
                    position=center+new Vector3(((float)random.NextDouble()-.5f)*l.width,-age*l.depth,
                        ((float)random.NextDouble()-.5f)*l.length)+drift*(age*l.depth),
                    startSize=l.size*(.58f+.68f*(float)random.NextDouble()),startColor=Color.white,
                    randomSeed=(uint)i+1,startLifetime=lifetime,remainingLifetime=lifetime*(1-age)
                };
            }
            l.system.Play(false);
            l.system.SetParticles(l.seed,count);
            l.renderer.enabled=true;l.running=true;
        }
    }

    void LateUpdate()
    {
        if(!eye||rain==null)return;
        if(survey!=eye.orthographic){survey=eye.orthographic;Configure(rain);Configure(snow);}
        float force=Mathf.Clamp01(Shader.GetGlobalFloat(Storm));
        float cold=Mathf.Clamp01(Shader.GetGlobalVector(Seasons).w);
        float wind=Mathf.Clamp01(Shader.GetGlobalFloat(Wind));
        Step(rain,force*(1-cold),wind);
        Step(snow,force*cold,wind);
    }
    void OnDestroy()
    {
        if(cover)Destroy(cover);
        if(rain!=null)Destroy(rain.material);
        if(snow!=null)Destroy(snow.material);
    }
}
