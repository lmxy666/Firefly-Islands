using UnityEngine;
using System;
using System.IO;
using System.Collections.Generic;
using static UnityEngine.Mathf;
using V=UnityEngine.Vector3;
public sealed partial class IslandGame : MonoBehaviour {
    public IslandData data;
    public int tool,season=-1,speed=1;
    public float radius=6,hour=10.23334f,Fps;
    public bool rain;
    public string status="";
    public bool walking=>walk.Active;
    public bool flying=>flight&&flight.Active;
    Camera eye;
    Light sun;
    Transform world,buildings,ground,plots,props,folk;
    Material surface,water;
    Texture2D localShade;
    // Shared contact lighting for the ground and foliage. Rebuild only after an edit.
    void ContactField(){
        int w=data.nx,h=data.nz;
        byte[] field=new byte[w*h];
        void Stamp(float x,float z,float rx,float rz,float weight){
            float dx=(x-data.x0)/data.step,dz=(z-data.z0)/data.step;
            rx/=data.step;rz/=data.step;
            for(int j=Max(0,(int)(dz-rz));j<=Min(h-1,dz+rz);j++)
            for(int i=Max(0,(int)(dx-rx));i<=Min(w-1,dx+rx);i++){
                float q=(i-dx)/rx,p=(j-dz)/rz;
                int k=j*w+i;
                float t=Clamp01(1-q*q-p*p);
                field[k]=(byte)Max((int)field[k],RoundToInt(255*t*t*weight));
            }
        }
        foreach(var t in data.trees){
            Stamp(t.x,t.z,t.r+4,t.r+4,.88f);
            Stamp(t.x+.21f*t.height,t.z-.28f*t.height,t.r*1.46f,t.r*1.26f,.67f);
        }
        foreach(var b in data.bushes)Stamp(b.x,b.z,1.6f*b.r,1.6f*b.r,.71f);
        foreach(var b in data.rocks)Stamp(b.x,b.z,2*b.r,2*b.r,.88f);
        foreach(var b in data.houses){
            if(b.support!=0||b.stilts>0)continue;
            Stamp(b.x,b.z,b.w*1.55f+5,b.d*1.55f+5,1);
            Stamp(b.x+b.w*.54f,b.z-b.d*.55f,b.w*1.48f+5,b.d*1.48f+6,.89f);
        }
        if(localShade)Destroy(localShade);
        localShade=new Texture2D(w,h,TextureFormat.R8,false,true){wrapMode=TextureWrapMode.Clamp};
        localShade.LoadRawTextureData(field);localShade.Apply(false,true);
        Shader.SetGlobalTexture("_LocalShade",localShade);
        Shader.SetGlobalVector("_FieldRect",new Vector4(data.x0-.5f*data.step,data.z0-.5f*data.step,1/(data.step*w),1/(data.step*h)));
    }
    IslandWalk walk=new IslandWalk();
    IslandFlight flight;
    IslandUI ui=new IslandUI();
    V center;
    float yaw,pitch,distance,zoom,snow,ice,shed,storm,dayCount,fpsTimer,timer;
    int frames;
    Vector4 seasons;
    bool hide,bench;
    float startYaw;
    static Transform Group(string name,Transform parent){
        var t=new GameObject(name).transform;t.SetParent(parent,false);return t;
    }
    static void Release(Transform t){
        if(!t)return;
        t.gameObject.SetActive(false);
        foreach(var mf in t.GetComponentsInChildren<MeshFilter>(true)){
            if(mf.sharedMesh&&!mf.GetComponentInParent<IslandBuildings>(true)&&!mf.GetComponentInParent<IslandFlight>(true))
                Destroy(mf.sharedMesh);
        }
        Destroy(t.gameObject);
    }
    static string Option(string key){
        var args=Environment.GetCommandLineArgs();
        int i=Array.IndexOf(args,key);
        return i<0?null:i+1<args.Length?args[i+1]:"";
    }
    void Start(){
        Application.targetFrameRate=-1;
        QualitySettings.vSyncCount=0;
        eye=Group("Survey camera",transform).gameObject.AddComponent<Camera>();
        eye.farClipPlane=2400;eye.nearClipPlane=.4f;eye.orthographic=true;
        eye.allowMSAA=true;eye.backgroundColor=new Color(.43f,.71f,.89f);
        eye.tag="MainCamera";
        sun=Group("Daylight",transform).gameObject.AddComponent<Light>();
        sun.type=LightType.Directional;sun.shadows=LightShadows.Soft;
        sun.shadowStrength=.87f;sun.shadowBias=.27f;sun.shadowNormalBias=.35f;
        RenderSettings.sun=sun;
        RenderSettings.fog=true;RenderSettings.fogMode=FogMode.Linear;
        surface=new Material(Resources.Load<Shader>("IslandSurface"));
        water=new Material(Resources.Load<Shader>("IslandWater"));
        gameObject.AddComponent<IslandSky>().Init(eye);
        bench=Option("-measure")!=null;
        Load(Option("-island")=="throne"?"throne":"willow");
        if(bench){hide=true;speed=0;StartCoroutine(Measure());}
        else if(Option("-verify")!=null)StartCoroutine(Verify());
    }
    void Load(string key){
        ExitMode();Release(world);
        world=Group(key,transform);
        data=JsonUtility.FromJson<IslandData>(File.ReadAllText(Path.Combine(Application.streamingAssetsPath,key+".json")));
        history.Clear();tool=0;pending=null;season=-1;speed=1;dayCount=snow=shed=ice=storm=0;rain=false;hour=10.23334f;
        if(!bench&&Option("-verify")==null)Restore();
        seasons=Goal(); Climate(0);
        ResetView();
        IslandLandscape.Mountains(world,data,surface);
        Rebuild(0);
        flight=Group("Aviation",world).gameObject.AddComponent<IslandFlight>();
        flight.Init(data,surface,eye);
        Shader.SetGlobalFloat("_Lava",data.dwarf?1:0);
        Physics.SyncTransforms();
        Debug.Log($"Loaded {data.world} | {data.houses.Length} houses | {data.trees.Length} trees | {SystemInfo.graphicsDeviceName}");
    }
    void Rebuild(int type){
        ContactField();
        if(type==0||type==5||type==6){
            Release(ground);ground=Group("Ground",world);
            IslandLandscape.Ground(ground,data,surface,water);
        }
        if(type==0||type==9||type==10){
            Release(buildings);buildings=Group("Village",world);
            IslandBuildings.Build(buildings,data,surface);
            buildings.gameObject.AddComponent<IslandWeather>().Init(eye,data);
        }
        if(type==0||type==4||type==7||type>=11){
            Release(props);props=Group("Paths and spans",world);
            IslandLandscape.Features(props,data,surface);
        }
        if(type!=8){
            Release(plots);plots=Group("Orchard",world);
            IslandPlants.Build(plots,data,surface);
        }
        if(type==0||type==1||type>=5){
            Release(folk);folk=Group("Residents",world);
            folk.gameObject.AddComponent<IslandFolk>().Init(data,surface);
        }
    }
    public void SwitchWorld(){
        Save();Load(data.dwarf?"willow":"throne");Notify(data.dwarf?"烬铁王座":"人类岛 · 柳湾");
    }
    public void ResetView(){
        center=new V(data.targetX,data.targetY,data.targetZ);
        var v=new V(data.camX,data.camY,data.camZ)-center;
        distance=v.magnitude;startYaw=yaw=Atan2(v.x,v.z)*Rad2Deg;
        pitch=Asin(v.y/distance)*Rad2Deg;zoom=data.viewHeight*.5f;
        Pose();
    }
    void Pose(){
        var r=Quaternion.Euler(pitch,yaw+180,0);
        eye.transform.SetPositionAndRotation(center-r*V.forward*distance,r);
        eye.orthographicSize=zoom;
    }
    public void Walk(){
        if(flying||walking)return;
        // Use the centre of the main bridge rather than a busy NPC spawn at the dock.
        V p=center;
        if(data.bridges.Length!=0){
            var b=data.bridges[0];
            p=new V(Lerp(b.x,b.bx,.58f),0,Lerp(b.z,b.bz,.58f));
        }
        if((center-new V(data.targetX,data.targetY,data.targetZ)).sqrMagnitude>25)p=center;
        walk.Enter(eye,data,p);
        if(!walking)Notify("请将视野移至空旷地面");
        pending=null;tool=0;
    }
    public void Fly(){if(!walking&&!flying){flight.Board();pending=null;tool=0;}}
    public void ExitMode(){
        if(flying)flight.Exit();if(walking)walk.Exit();
    }
    int Season=>season>=0?season:FloorToInt(dayCount/3)%4;
    Vector4 Goal(){var w=Vector4.zero;w[Season]=1;return w;}
    void Climate(float dt){
        hour+=dt*speed/30;
        while(hour>=24){hour-=24;dayCount++;}
        seasons=Vector4.Lerp(seasons,Goal(),1-Exp(-dt*1.32f));
        float pace=dt*(1+speed/30f);
        storm=MoveTowards(storm,rain?1:0,dt*.7f);
        bool cold=Season==3;
        snow=MoveTowards(snow,cold?Max(snow,.68f,storm):0,pace*(cold?.069f+.068f*storm:.089f));
        ice=data.dwarf?0:MoveTowards(ice,cold?1:0,pace*.082f);
        float target=cold?1:Season==2?(season<0?Clamp01(.26f+.78f*((dayCount%3+hour/24)/3)):.72f):0;
        shed=MoveTowards(shed,target,pace*(Season==2?.042f:.145f));
        float angle=(hour-6)*PI/12;
        V dir=new V(-Cos(angle)*.91f-.27f,Sin(angle),.32f+.51f*Cos(angle)).normalized;
        float day=SmoothStep(0,1,InverseLerp(-.18f,.33f,dir.y));
        float amber=1-InverseLerp(.05f,.66f,Abs(dir.y));
        var l=dir.y<0?-dir:dir;l.y=Max(.14f,l.y);
        sun.transform.rotation=Quaternion.LookRotation(-l);
        sun.intensity=Lerp(.28f,1.29f,day)*(1-.54f*storm)*(1+.11f*seasons.y);
        sun.color=Color.Lerp(new Color(.51f,.64f,1),Color.Lerp(new Color(1,.965f,.87f),new Color(1,.49f,.21f),amber),day);
        Shader.SetGlobalFloat("_Daylight",day);
        Shader.SetGlobalVector("_SunDir",dir); Shader.SetGlobalVector("_Seasons",seasons);
        Shader.SetGlobalFloat("_Snow",snow);Shader.SetGlobalFloat("_Ice",ice);
        Shader.SetGlobalFloat("_Shed",shed);Shader.SetGlobalFloat("_Storm",storm);
        Shader.SetGlobalFloat("_Wind",.37f+.52f*storm);
        RenderSettings.fogColor=Color.Lerp(new Color(.12f,.15f,.31f),new Color(.65f,.82f,.91f),day);
        RenderSettings.fogStartDistance=eye.orthographic?distance+25:70;
        RenderSettings.fogEndDistance=eye.orthographic?distance+1400:760;
    }
    void Notify(string msg){status=msg;timer=2.7f;}
    void Update(){
        if(data==null)return;
        float dt=Time.unscaledDeltaTime;
        frames++;fpsTimer+=dt;
        if(fpsTimer>.55f){Fps=frames/fpsTimer;fpsTimer=0;frames=0;}
        if((timer-=dt)<0)status="";
        Climate(Min(dt,1));
        IslandBuildings.Animate(buildings,hour);
        if(bench)return;
        if(Input.GetKeyDown(KeyCode.H))hide=!hide;
        if(Input.GetKeyDown(KeyCode.Escape)){ExitMode();tool=0;pending=null;return;}
        if(Input.GetKeyDown(KeyCode.F)){if(flying)ExitMode();else Fly();}
        if(Input.GetKeyDown(KeyCode.V)){if(walking)ExitMode();else Walk();}
        if(walking){walk.Step();return;}
        if(flying)return;
        if(Input.GetKeyDown(KeyCode.Home))ResetView();
        if(Input.GetKey(KeyCode.LeftControl)&&Input.GetKeyDown(KeyCode.Z))Undo();
        if(Input.GetKey(KeyCode.LeftControl)&&Input.GetKeyDown(KeyCode.S))Save();
        if(!hide&&ui.Over)return;
        if(Input.GetMouseButton(1)||(tool==0&&Input.GetMouseButton(0))){
            yaw+=Input.GetAxisRaw("Mouse X")*3.1f;
            pitch=Clamp(pitch-Input.GetAxisRaw("Mouse Y")*2.4f,7,86);
        }
        if(Input.GetMouseButton(2)){
            var pan=Quaternion.Euler(0,yaw+180,0);
            center-=pan*new V(Input.GetAxisRaw("Mouse X"),0,Input.GetAxisRaw("Mouse Y"))*zoom*.024f;
        }
        zoom=Clamp(zoom*Pow(.86f,Input.mouseScrollDelta.y),13,data.viewHeight*1.1f);
        Pose();
        Brush();
    }
    void OnGUI(){if(data!=null&&!hide)ui.Draw(this);}
    void OnApplicationQuit(){if(data!=null&&!bench&&Option("-verify")==null)Save();}
}

