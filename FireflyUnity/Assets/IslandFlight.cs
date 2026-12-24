using System.Collections.Generic;
using UnityEngine;
using static UnityEngine.Mathf;
using Batch=IslandBuildings.Builder;
using V=UnityEngine.Vector3;

public sealed class IslandFlight : MonoBehaviour
{
    enum Stage { Docked, Climb, Orbit, Manual, Return, Align, Land }
    Stage stage;
    public bool Active { get; private set; }
    const float Tau=2*PI;
    static readonly V X=V.right,Y=V.up,Z=V.forward;
    readonly List<Mesh> batches=new List<Mesh>();
    Camera cam;
    IslandData map;
    Material surface;
    Transform ship,fan,compass,pilot;
    V dock,center;
    float cruise,track,phase,heading,turn,thrust,climb,bank,look,pitch;
    float oldZoom,oldNear,oldFar,oldFov;
    V oldPosition;
    Quaternion oldRotation;
    bool oldProjection,oldVisible;
    CursorLockMode oldLock;
    Color iron,wood,cream,cloth,jewel;
    static Color Shade(int n,float alpha=.3f)=>new Color32((byte)(n>>16),(byte)(n>>8),(byte)n,(byte)(alpha*255));
    static readonly Color Brass=Shade(0xda9044),Light=Shade(0xffce70),Dark=Shade(0x332536);

    public void Init(IslandData data, Material mat,Camera view)
    {
        map=data;surface=mat;cam=view;
        bool dwarf=data.dwarf;
        iron=Shade(dwarf?0x293f52:0x624034);
        wood=Shade(dwarf?0x476073:0x995533);
        cream=Shade(dwarf?0x4c8497:0xffdda0);
        cloth=Shade(dwarf?0x126977:0xb72c3c);
        jewel=Shade(dwarf?0x44eeff:0xffa839,.5f);
        center=new V(map.x0+map.nx*map.step*.5f,0,map.z0+map.nz*map.step*.5f);
        // Elevated quays leave the lane below the deck unobstructed.
        dock=dwarf?new V(281,0,204):new V(154,0,178);
        dock.y=data.Height(dock.x,dock.z)+10.2f;
        cruise=dwarf?129:84;
        foreach(var h in data.houses)cruise=Max(cruise,h.y+h.wall+h.roof+18);
        foreach(var t in data.trees)cruise=Max(cruise,t.y+t.height+9);
        if(data.scenery!=null)for(int i=0;i+10<data.scenery.Length;i+=11)
            for(int k=3;k<=9;k+=3)cruise=Max(cruise,data.scenery[i+k]+8);
        track=dwarf?164:108;
        BuildDock();
        BuildShip();
        ship.localPosition=dock;
        pilot.gameObject.SetActive(false);
    }
    void OnDestroy()
    {
        Exit();
        foreach(var mesh in batches)if(mesh)Destroy(mesh);
    }
    Transform Node(string title,Transform parent,V position,Batch batch)
    {
        var node=new GameObject(title).transform;
        node.SetParent(parent,false);
        node.localPosition=position;
        batch.Bake(node,batches,surface);
        return node;
    }
    static void Beam(Batch batch,V a,V b,float radius,Color color)
    {
        batch.Bar(a,b,radius,radius,Abs(V.Dot((b-a).normalized,Y))>.94f?Z:Y,color);
    }
    void BuildDock()
    {
        var m=new Batch();
        m.Box(-Y*.95f,24,1.46f,16,Dark);
        for(int i=-7;i<=7;i++)m.Box(Z*i*1.06f-Y*.19f,23.94f,.38f,1.023f,(i+2)%4==0?iron:wood);
        for(int a=-1;a<=1;a+=2)
        {
            m.Box(X*a*11.69f,.51f,.41f,16,Brass);
            m.Box(Z*a*7.94f-Y*.89f,24,.31f,.35f,Brass);
            Beam(m,new V(10.6f*a,2,-6.7f),new V(10.6f*a,2,6.7f),.22f,Brass);
            for(int b=-1;b<=1;b+=2)
            {
                var p=new V(a*10.6f,0,b*6.71f);
                float height=Max(4,dock.y-map.Height(dock.x+p.x,dock.z+p.z)+.5f);
                m.Disk(p-Y*height,Y,1.08f,1,height,iron,8);
                m.Disk(p-Y*2.6f,Y,1.2f,1.2f,.64f,Brass,8);
                Beam(m,p-Y*5.6f,p-X*(a*4.78f)-Y*.8f,.6f,iron);
                m.Disk(p,Y,.63f,.48f,2.68f,iron,8);
                m.Disk(p+Y*2.68f,Y,.49f,.45f,1.12f,jewel,6);
                m.Disk(p+Y*3.8f,Y,.61f,.08f,.67f,Brass,6);
            }
        }
        V mast=new V(-10f,0,6.92f);
        m.Disk(mast,Y,1.85f,1.34f,6.42f,iron,8);
        m.Disk(mast+Y*6.42f,Y,1.51f,1.94f,.67f,Brass,8);
        m.Disk(mast+Y*7.09f,Y,1.63f,1.63f,2.61f,jewel,8);
        m.Disk(mast+Y*9.7f,Y,2.07f,.11f,2.14f,cloth,8);
        m.Disk(mast+Y*11.7f,Y,.16f,.12f,3.04f,Light,6);
        m.Face(mast+Y*12.44f,mast+Y*14.55f,mast+Y*13.43f-X*4,mast+Y*13.43f-X*4,cloth);
        for(int j=0;j<24;j++)
        {
            float a=j*Tau/24,b=(j+1)*Tau/24;
            V dir=X*Cos(a)+Z*Sin(a);
            Beam(m,dir*5+Y*.08f,(X*Cos(b)+Z*Sin(b))*5+Y*.08f,.15f,Brass);
            if(j%3==0)Beam(m,Y*.09f,dir*(j%6==0?4.74f:2.91f)+Y*.09f,.18f,Light);
        }
        // Gangway along the unobstructed lateral side of each quay.
        float x=1;
        float drop=Max(.1f,dock.y-map.Height(dock.x+x*24,dock.z));
        int count=CeilToInt(drop/.7f);
        for(int j=0;j<count;j++)
            m.Box(X*x*(12+12*(j+.5f)/count)-Y*(drop*(j+.5f)/count+.34f),12f/count+.04f,.74f,5.3f,wood);
        var quay=Node("Signal quay",transform,dock,m);
        var collider=quay.gameObject.AddComponent<BoxCollider>();
        collider.size=new V(24,1.55f,16);collider.center=-Y*.77f;
        var slope=new GameObject("Gangway").transform;
        slope.SetParent(quay,false);
        slope.localPosition=X*(18*x)-Y*(drop*.5f+.17f);
        slope.localRotation=Quaternion.LookRotation(X*(12*x)-Y*drop,Y);
        var ramp=slope.gameObject.AddComponent<BoxCollider>();
        ramp.size=new V(5.3f,.64f,Sqrt(144+drop*drop));
    }

    V Skin(int i,int j,float thickness=0)
    {
        int N=map.dwarf?16:24;
        float a=PI*i/N,b=Tau*j/N;
        float radius=Sin(a)*(1-.1f*Cos(a))*(8.34f+thickness);
        return new V(-18.7f*Cos(a),17.8f+radius*Sin(b),radius*Cos(b));
    }
    void BuildShip()
    {
        var m=new Batch();
        int count=map.dwarf?16:24;
        for(int i=0;i<count;i++)for(int j=0;j<count;j++)
        {
            float f=(i+.5f)/count;
            Color pigment=f<.091f||f>.909f?Brass:
                Abs(f-.25f)<.044f||Abs(f-.75f)<.044f?cloth:
                map.dwarf?(j%4==0?cream:iron):j%6==3?cloth:cream;
            var a=Skin(i,j);var b=Skin(i+1,j);
            var c=Skin(i+1,j+1);var d=Skin(i,j+1);
            if(i==0)m.Face(b,c,a,a,pigment);
            else m.Face(a,b,c,d,pigment);
            if(j%2==0)Beam(m,Skin(i,j,.06f),Skin(i+1,j,.06f),map.dwarf?.18f:.112f,Brass);
            if(i>0&&i%(count/4)==0)Beam(m,Skin(i,j,.1f),Skin(i,j+1,.1f),map.dwarf?.46f:.26f,Brass);
        }
        for(int s=-1;s<=1;s+=2)
        {
            for(int k=0;k<3;k++)
            {
                float radius=k==0?3.66f:k==1?3.03f:1.68f;
                var at=Y*17.8f+Z*(s*(8.49f+k*.12f));
                m.Face(at-X*radius,at-Y*(radius*s),at+X*radius,at+Y*(radius*s),k==0?Brass:k==1?cloth:jewel);
            }
            for(int t=-1;t<=1;t+=2)
            {
                var a=new V(5.61f*t,1.61f,s*2.04f);
                Beam(m,a,new V(t*9.2f,13.43f,s*5.3f),.154f,Dark);
                Beam(m,a,new V(t*2.8f,11.6f,s*5.89f),.13f,Brass);
            }
            m.Face(new V(-9,17,s*4),new V(-17,17,s*3),new V(-21,17,s*10.81f),new V(-17,17,s*10.81f),cloth);
            Beam(m,new V(-9,17,s*4),new V(-17,17,s*10.8f),.27f,Brass);
            m.Face(new V(-9,17.8f+s*4,0),new V(-17,17.8f+s*2,0),new V(-21,17.8f+s*9,0),new V(-17,17.8f+s*9,0),cloth);
            Beam(m,new V(-9,17.8f+s*4,0),new V(-17,17.8f+s*9,0),.27f,Light);
            for(int i=-6;i<=6;i+=2)
            {
                V p=new V(i,1.3f,s*(2.42f-.026f*i*i));
                m.Disk(p,Y,.12f,.13f,.99f,Brass,5);
                if(i<6)Beam(m,p+Y,new V(i+2,2.3f,s*(2.42f-.026f*(i+2)*(i+2))),.19f,Light);
                if(i%4==0)m.Disk(p,Y,.27f,.26f,.62f,jewel,6);
            }
        }
        for(int i=-7;i<=7;i++)
        {
            float width=5.05f-.049f*i*i;
            m.Box(X*i+Y*.65f,1.04f,1.22f,width,wood);
            m.Box(X*i+Y*1.31f,1.04f,.14f,width+.11f,Brass);
            m.Box(X*i+Y*.14f,1.04f,.24f,width-.32f,Dark);
        }
        // Brass binnacle, working compass needle and twin steering grips.
        var console=new V(5.2f,3.69f,0);
        m.Box(console-Y*1.27f,1,2.35f,2.62f,iron);
        m.Box(console,1.29f,.29f,3.21f,Brass);
        m.Box(console+Y*.175f,1.14f,.08f,3.02f,wood);
        V dial=console+Y*.215f;
        m.Disk(dial,Y,.54f,.52f,.11f,Light,24);
        m.Disk(dial+Y*.112f,Y,.46f,.46f,.03f,Dark,24);
        for(int j=0;j<24;j++)
        {
            float a=j*Tau/24;
            var dir=X*Cos(a)+Z*Sin(a);
            Beam(m,dial+Y*.154f+dir*(j%6==0?.28f:.38f),dial+Y*.154f+dir*.43f,.023f,Light);
        }
        for(int s=-1;s<=1;s+=2)
        {
            for(int i=-1;i<=1;i++)m.Disk(dial+X*(i*.23f)+Z*(s*.77f),Y,.08f,.07f,.07f,i==0?jewel:Brass,8);
            var grip=new V(4.57f,4.66f,s*1.09f);
            Beam(m,console+Z*(s*.84f),grip,.18f,Brass);
            m.Disk(grip-Z*.24f,Z,.14f,.14f,.48f,Dark,12);
            for(int cap=-1;cap<=1;cap+=2)m.Disk(grip+Z*(cap*.24f),Z*cap,.16f,.16f,.065f,Light,12);
            m.Disk(new V(-4.8f+s*1.5f,1.2f,0),Y,1.22f,1.16f,3,iron,9);
        }
        m.Box(new V(-4.8f,4.37f,0),4.82f,.48f,2.91f,Brass);
        Beam(m,new V(-6,3.8f,0),new V(-9,3.8f,0),.76f,Brass);
        ship=Node(map.dwarf?"Copper dirigible":"Rosefinch",transform,dock,m);
        var needle=new Batch();
        for(int s=-1;s<=1;s+=2)
            needle.Face(X*.079f,Z*(s*.39f),-X*.079f,-X*.079f,s>0?Shade(0xed4231):cream);
        compass=Node("Compass",ship,dial+Y*.179f,needle);
        var prop=new Batch();
        for(int s=-1;s<=1;s+=2)
        {
            prop.Box(Y*s*1.63f,.29f,3.36f,.69f,wood);
            prop.Box(Y*s*3.2f,.31f,.34f,.73f,Light);
        }
        fan=Node("Propeller",ship,new V(-8.16f,3.8f,0),prop);
        var skipper=new Batch();
        skipper.Disk(V.zero,Y,.77f,.91f,2.81f,iron,9);
        skipper.Disk(Y*2.22f,Y,1.04f,.79f,1.77f,Shade(0xdb9564),9);
        skipper.Disk(Y*3.68f,Y,1.28f,1.22f,.27f,Light,11);
        skipper.Disk(Y*3.91f,Y,1.03f,.64f,.87f,cloth,11);
        for(int s=-1;s<=1;s+=2)Beam(skipper,new V(.23f,2.43f,s*.84f),new V(1.55f,3.3f,s*1.07f),.55f,iron);
        pilot=Node("Airship captain",ship,new V(3,1.36f,0),skipper);
    }

    public void Board()
    {
        if(Active||!cam||!ship)return;
        oldPosition=cam.transform.position;oldRotation=cam.transform.rotation;
        oldFov=cam.fieldOfView;oldNear=cam.nearClipPlane;oldFar=cam.farClipPlane;
        oldProjection=cam.orthographic;oldZoom=cam.orthographicSize;
        oldLock=Cursor.lockState;oldVisible=Cursor.visible;
        cam.orthographic=false;cam.fieldOfView=76;cam.nearClipPlane=.09f;
        cam.farClipPlane=Max(oldFar,1600);
        Cursor.lockState=CursorLockMode.Locked;Cursor.visible=false;
        Active=true;
        stage=Stage.Manual;
        thrust=turn=climb=bank=look=0;pitch=13;
        pilot.gameObject.SetActive(false);
        CameraPose();
    }
    public void Exit()
    {
        if(!Active)return;
        Active=false;stage=Stage.Return;
        Cursor.lockState=oldLock;Cursor.visible=oldVisible;
        if(!cam)return;
        cam.orthographic=oldProjection;cam.orthographicSize=oldZoom;cam.fieldOfView=oldFov;
        cam.nearClipPlane=oldNear;cam.farClipPlane=oldFar;
        cam.transform.SetPositionAndRotation(oldPosition,oldRotation);
    }
    void CameraPose()
    {
        V eye=ship.TransformPoint(new V(2.14f,6.28f,0));
        cam.transform.SetPositionAndRotation(eye,ship.rotation*Quaternion.Euler(pitch,90+look,0));
    }
    float Clearance(V p)
    {
        float DistanceTo(IslandItem item)=>Sqrt((item.x-p.x)*(item.x-p.x)+(item.z-p.z)*(item.z-p.z));
        float safe=Max(32,map.Height(p.x,p.z)+21);
        foreach(var h in map.houses)safe=Max(safe,h.y+h.wall+h.roof+11-1.6f*Max(0,DistanceTo(h)-Max(h.w,h.d)-17));
        foreach(var t in map.trees)safe=Max(safe,t.y+t.height+4-1.72f*Max(0,DistanceTo(t)-t.r-17));
        if(map.dwarf)
        {
            // The citadel's cliff faces rise well above the sampled ground.
            float approach=Max(0,p.z-180);
            safe=Max(safe,cruise-approach*1.57f);
        }
        return Min(cruise,safe);
    }
    static float Keys(KeyCode positive,KeyCode negative) =>
        (Input.GetKey(positive)?1:0)-(Input.GetKey(negative)?1:0);
    V Manual(V at,float dt)
    {
        if(!Application.isFocused)return at;
        look=Clamp(look+Input.GetAxisRaw("Mouse X")*2.1f,-150,150);
        pitch=Clamp(pitch-Input.GetAxisRaw("Mouse Y")*2.1f,-56,80);
        float boost=Input.GetKey(KeyCode.LeftShift)?1.91f:1;
        turn=Lerp(turn,Keys(KeyCode.D,KeyCode.A)*66,1-Exp(-7*dt));
        thrust=Lerp(thrust,Keys(KeyCode.W,KeyCode.S)*30*boost,1-Exp(-3.7f*dt));
        climb=Lerp(climb,Keys(KeyCode.Space,KeyCode.LeftControl)*23*boost,1-Exp(-4*dt));
        heading+=turn*dt;
        bank=Lerp(bank,turn*.074f,1-Exp(-3*dt));
        float lower=Clearance(at);
        if(at.y<lower-1f)at.y=MoveTowards(at.y,lower,dt*26);
        else
        {
            var point=at+Quaternion.Euler(0,heading,0)*X*thrust*dt;
            V offset=point-center;offset.y=0;
            offset=V.ClampMagnitude(offset,map.nx*map.step*.89f);
            at=center+offset+Y*Clamp(at.y+climb*dt,Clearance(point),cruise+182);
        }
        return at;
    }
    void Update()
    {
        if(!ship)return;
        float dt=Min(.12f,Time.deltaTime);
        bool day=Shader.GetGlobalFloat("_Daylight")>.29f;
        var at=ship.localPosition;
        if(!Active) bank=MoveTowards(bank,0,dt*6);
        if(!day&&stage==Stage.Orbit)stage=Stage.Return;
        if(!day&&stage==Stage.Climb)stage=Stage.Land;
        switch(stage)
        {
            case Stage.Docked:
                if(day)stage=Stage.Climb;
                break;
            case Stage.Climb:
                at.y=MoveTowards(at.y,cruise,dt*18);
                if(at.y>=cruise){stage=Stage.Orbit;phase=0;}
                break;
            case Stage.Orbit:
                phase+=dt*.168f;
                at=dock+X*(track*Sin(phase))+Z*(track*.61f*(Cos(phase)-1));
                at.y=cruise+2.47f*Sin(2*phase);
                heading=Rad2Deg*Atan2(.61f*Sin(phase),Cos(phase));
                break;
            case Stage.Manual:
                at=Manual(at,dt);
                break;
            case Stage.Return:
                V goal=dock;goal.y=cruise;
                if((at-dock).sqrMagnitude<.05f){stage=Stage.Docked;break;}
                if(at.y<cruise)at.y=MoveTowards(at.y,cruise,dt*38);
                else
                {
                    var direction=goal-at;
                    if(direction.sqrMagnitude>1)
                        heading=MoveTowardsAngle(heading,Rad2Deg*Atan2(-direction.z,direction.x),dt*92);
                    at=V.MoveTowards(at,goal,dt*44);
                    if((at-goal).sqrMagnitude<.01f)stage=Stage.Align;
                }
                break;
            case Stage.Align:
                heading=MoveTowardsAngle(heading,0,dt*93);
                if(Abs(DeltaAngle(heading,0))<.1f)
                {
                    heading=0;
                    stage=day?Stage.Climb:Stage.Land;
                }
                break;
            case Stage.Land:
                heading=MoveTowardsAngle(heading,0,dt*91);
                at=V.MoveTowards(at,dock,dt*19);
                if((at-dock).sqrMagnitude<.01f){stage=Stage.Docked;heading=0;}
                break;
        }
        ship.localPosition=at;
        ship.localRotation=Quaternion.Euler(bank,heading,0);
        bool flying=stage!=Stage.Docked;
        if(flying)fan.Rotate(X,dt*(510+Abs(thrust)*7));
        compass.rotation=Quaternion.identity;
        if(pilot.gameObject.activeSelf!=(flying&&!Active))pilot.gameObject.SetActive(flying&&!Active);
    }
    void LateUpdate()
    {
        if(Active&&cam)CameraPose();
    }
}
