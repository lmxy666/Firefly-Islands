using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Experimental.Rendering;

/// <summary>A far-plane sky for the overview and walk cameras. The procedural
/// noise texture is generated once and resampled by the weather shader.</summary>
public sealed class IslandSky : MonoBehaviour
{
    Mesh screen;
    Material sky;
    Texture3D volume;
    Camera view;
    CameraClearFlags previousClear;
    GameObject skyObject;
    static readonly int Wind=Shader.PropertyToID("_Wind");
    static readonly int Drift=Shader.PropertyToID("_SkyDrift");
    float elapsed;
    public void Init(Camera cam)
    {
        if(view==cam && skyObject)return;
        Release();
        var shader=Resources.Load<Shader>("IslandSky");
        if(!shader) {Debug.LogError("Missing Resources/IslandSky.shader");return;}
        view=cam;
        previousClear=view.clearFlags;
        view.clearFlags=CameraClearFlags.SolidColor;
        skyObject=new GameObject("Sun, moon and cloud sea");
        skyObject.transform.SetParent(transform,false);
        screen=new Mesh {name="Sky triangle"};
        screen.vertices=new[]{new Vector3(-1,-1,0),new Vector3(3,-1,0),new Vector3(-1,3,0)};
        screen.triangles=new[]{0,1,2};
        screen.bounds=new Bounds(Vector3.zero,Vector3.one*50000);
        screen.UploadMeshData(true);
        skyObject.AddComponent<MeshFilter>().sharedMesh=screen;
        var draw=skyObject.AddComponent<MeshRenderer>();
        draw.shadowCastingMode=ShadowCastingMode.Off;
        draw.receiveShadows=false;
        draw.allowOcclusionWhenDynamic=false;
        draw.lightProbeUsage=LightProbeUsage.Off;
        draw.reflectionProbeUsage=ReflectionProbeUsage.Off;
        volume=NoiseVolume();
        sky=new Material(shader){name="Island atmosphere"};
        sky.SetTexture("_Cumulus",volume);
        draw.sharedMaterial=sky;
    }

    void LateUpdate()
    {
        if(!sky)return;
        // Integrate wind, so changing the weather never teleports the cloud field.
        elapsed+=Time.deltaTime*(.43f+.57f*Shader.GetGlobalFloat(Wind));
        sky.SetFloat(Drift,elapsed);
    }

    // Periodic smooth noise with unrelated frequencies in each channel.
    static Texture3D NoiseVolume()
    {
        const int side=64;
        var colors=new Color32[side*side*side];
        var random=new System.Random(921371);
        void Octave(int n,int channel)
        {
            var source=new float[n*n*n];
            for(int i=0;i<source.Length;i++)source[i]=(float)random.NextDouble();
            var lo=new int[side];var hi=new int[side];var t=new float[side];
            for(int i=0;i<side;i++)
            {
                float x=(float)(i*n)/side;
                lo[i]=(int)x;
                hi[i]=(lo[i]+1)%n;
                t[i]=Mathf.SmoothStep(0,1,x-lo[i]);
            }
            int index=0;
            for(int z=0;z<side;z++)
            for(int y=0;y<side;y++)
            {
                int a=(lo[z]*n+lo[y])*n, b=(lo[z]*n+hi[y])*n;
                int c=(hi[z]*n+lo[y])*n, d=(hi[z]*n+hi[y])*n;
                for(int x=0;x<side;x++,index++)
                {
                    float p=Mathf.LerpUnclamped(source[a+lo[x]],source[a+hi[x]],t[x]);
                    float q=Mathf.LerpUnclamped(source[b+lo[x]],source[b+hi[x]],t[x]);
                    float r=Mathf.LerpUnclamped(source[c+lo[x]],source[c+hi[x]],t[x]);
                    float s=Mathf.LerpUnclamped(source[d+lo[x]],source[d+hi[x]],t[x]);
                    float v=Mathf.LerpUnclamped(Mathf.LerpUnclamped(p,q,t[y]),Mathf.LerpUnclamped(r,s,t[y]),t[z]);
                    colors[index][channel]=(byte)(255*v);
                }
            }
        }
        Octave(4,0);Octave(8,1);Octave(16,2);Octave(25,3);
        var field=new Texture3D(side,side,side,GraphicsFormat.R8G8B8A8_UNorm,TextureCreationFlags.None)
            {name="Cumulus noise",wrapMode=TextureWrapMode.Repeat,filterMode=FilterMode.Bilinear};
        field.SetPixels32(colors);field.Apply(false,true);
        return field;
    }

    void Release()
    {
        if(view)view.clearFlags=previousClear;
        if(skyObject)Destroy(skyObject);
        if(screen)Destroy(screen);
        if(sky)Destroy(sky);
        if(volume)Destroy(volume);
    }
    void OnDestroy() => Release();
}
