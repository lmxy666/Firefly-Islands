using System;
using System.Collections.Generic;
using UnityEngine;
using static UnityEngine.Mathf;

// The navigation raster belongs to the currently edited island. Bridges
// replace the water samples under their deck only; paths keep their openings.
public sealed class IslandFolk : MonoBehaviour
{
    const float Cell=2.1f;
    enum Activity { Walk,Look,Wave,Shade,Flowers,Fire,Home }
    class Resident
    {
        public int id,cell,goal,next;
        public Transform root;
        public Transform[] bones;
        public SkinnedMeshRenderer skin;
        public Mesh outfit;
        public float stride,speed,wait,elapsed;
        public bool winter;
        public Activity pose;
        public readonly List<int> route=new List<int>();
        public Vector3 goalFace;
        public System.Random rng;
    }
    struct Tile
    {
        public bool free,road;
        public float y;
        public Activity activity;
        public Vector3 face;
    }
    IslandData data;
    Material surface;
    Tile[] tiles;
    int cols,rows,stamp;
    int[] parent,queue,visited,dist;
    bool winter,night,summer;
    readonly List<Resident> crowd=new List<Resident>();
    Vector3 Point(int index) => new Vector3(data.x0+(index%cols)*Cell,tiles[index].y,data.z0+(index/cols)*Cell);
    int GridX(float x) => Clamp(RoundToInt((x-data.x0)/Cell),0,cols-1);
    int GridZ(float z) => Clamp(RoundToInt((z-data.z0)/Cell),0,rows-1);
    static int Sky=Shader.PropertyToID("_Daylight"), Seasons=Shader.PropertyToID("_Seasons");

    public void Init(IslandData source,Material material)
    {
        data=source;surface=material;
        if(data.residents==null||data.residents.Length==0)return;
        Rasterize();
        winter=Shader.GetGlobalVector(Seasons).w>.5f;
        foreach(var item in data.residents)
        {
            int start=Closest(item.x,item.z);
            if(start<0)continue;
            var p=new Resident{id=item.id,cell=start,goal=start,rng=new System.Random(item.id)};
            p.speed=3.44f+(float)p.rng.NextDouble()*1.58f;
            p.wait=(float)p.rng.NextDouble()*3;
            p.pose=Activity.Look;
            p.root=new GameObject((data.dwarf?"Smith ":"Villager ")+item.id).transform;
            p.root.SetParent(transform,false);
            p.root.localPosition=Point(start);
            p.root.localRotation=Quaternion.Euler(0,(float)p.rng.NextDouble()*360f,0);
            p.skin=p.root.gameObject.AddComponent<SkinnedMeshRenderer>();
            p.skin.sharedMaterial=surface;
            Dress(p);
            crowd.Add(p);
        }
    }

    void OnDestroy()
    {
        foreach(var p in crowd)if(p.outfit)Destroy(p.outfit);
    }

    void Around(IslandItem v,float block,float attract,Activity mode)
    {
        float range=Max(block,attract);
        var center=new Vector3(v.x,v.y,v.z);
        for(int j=GridZ(v.z-range);j<=GridZ(v.z+range);j++)
        for(int i=GridX(v.x-range);i<=GridX(v.x+range);i++)
        {
            int k=i+j*cols;
            if(!tiles[k].free)continue;
            var delta=Point(k)-center;delta.y=0;
            if(delta.sqrMagnitude<block*block){tiles[k].free=false;continue;}
            if(delta.sqrMagnitude<attract*attract)
            {
                tiles[k].activity=mode;
                tiles[k].face=center;
            }
        }
    }
    void Rasterize()
    {
        cols=1+FloorToInt((data.nx-1)*data.step/Cell);
        rows=1+FloorToInt((data.nz-1)*data.step/Cell);
        int n=cols*rows;
        tiles=new Tile[n];parent=new int[n];queue=new int[n];visited=new int[n];dist=new int[n];
        for(int k=0;k<n;k++)
        {
            Vector3 p=Point(k);
            if(data.Edge(p.x,p.z)<3||data.Water(p.x,p.z)>.012f)continue;
            tiles[k].free=true;
            tiles[k].y=data.Height(p.x,p.z);
            tiles[k].road=data.Road(p.x,p.z)>.37f;
            tiles[k].activity=Activity.Look;
        }
        if(data.bridges!=null)foreach(var b in data.bridges)Segment(b,true);
        if(data.fences!=null)foreach(var b in data.fences)Segment(b,false);
        if(data.flowers!=null)foreach(var b in data.flowers)Around(b,0,4,Activity.Flowers);
        if(data.trees!=null)foreach(var b in data.trees)Around(b,Max(2.4f,b.r*.25f),b.r*.93f,Activity.Shade);
        if(data.rocks!=null)foreach(var b in data.rocks)Around(b,b.r*.85f+1.3f,0,Activity.Look);
        if(data.bushes!=null)foreach(var b in data.bushes)Around(b,b.r*.83f+1.04f,0,Activity.Look);
        if(data.fires!=null)foreach(var b in data.fires)Around(b,b.r*.76f+1.45f,b.r+4.7f,Activity.Fire);
        if(data.houses!=null)foreach(var h in data.houses)
        {
            if(h.support!=0)continue;
            float r=Sqrt(h.w*h.w+h.d*h.d)+3f;
            float c=Cos(h.yaw),s=Sin(h.yaw);
            for(int j=GridZ(h.z-r);j<=GridZ(h.z+r);j++)
            for(int i=GridX(h.x-r);i<=GridX(h.x+r);i++)
            {
                int k=i+j*cols;Vector3 p=Point(k);
                float x=p.x-h.x,z=p.z-h.z;
                if(h.kind=="round"?x*x+z*z<(h.w+1.86f)*(h.w+1.86f):
                   Abs(x*c-z*s)<h.w+1.86f&&Abs(z*c+x*s)<h.d+1.86f)
                    tiles[k].free=false;
            }
            if(h.doors!=null)foreach(var door in h.doors)
            {
                int count=CeilToInt(door.run);
                for(int j=0;j<=count;j++)
                    Around(new IslandItem{x=door.x+door.nx*j,z=door.z+door.nz*j},door.half+.94f,0,Activity.Look);
                Around(new IslandItem{x=door.x+door.nx*(count+5),z=door.z+door.nz*(count+5)},0,3.55f,Activity.Home);
            }
        }
    }
    void Segment(IslandItem b,bool bridge)
    {
        float dx=b.bx-b.x,dz=b.bz-b.z,l2=Max(.01f,dx*dx+dz*dz);
        float width=bridge ? b.width*.5f-1.24f : b.width*.5f+1.52f;
        for(int j=GridZ(Min(b.z,b.bz)-width);j<=GridZ(Max(b.z,b.bz)+width);j++)
        for(int i=GridX(Min(b.x,b.bx)-width);i<=GridX(Max(b.x,b.bx)+width);i++)
        {
            int k=j*cols+i;
            Vector3 point=Point(k);
            float x=point.x-b.x,z=point.z-b.z,t=(dx*x+dz*z)/l2;
            if(bridge&&(t<0||t>1))continue;
            t=Clamp01(t);x-=t*dx;z-=t*dz;
            if(x*x+z*z>width*width)continue;
            tiles[k].free=bridge;
            if(bridge){
                tiles[k].y=Lerp(b.y,b.by,t)+4*t*(1-t)*b.height+.3f;
                tiles[k].road=true;tiles[k].activity=Activity.Look;
            }
        }
    }
    int Closest(float x,float z)
    {
        int result=-1;
        float best=float.MaxValue;
        for(int j=GridZ(z-33);j<=GridZ(z+33);j++)
        for(int i=GridX(x-33);i<=GridX(x+33);i++)
        {
            int k=i+j*cols;
            if(!tiles[k].free)continue;
            Vector3 pos=Point(k);
            float score=(pos.x-x)*(pos.x-x)+(pos.z-z)*(pos.z-z)+(tiles[k].road?0:6);
            foreach(var p in crowd) if((p.root.localPosition-pos).sqrMagnitude<21)score+=80;
            if(score<best){best=score;result=k;}
        }
        return result;
    }

    // Only one resident searches per frame. Walking the reachable area
    // first avoids selecting a target across water or through a wall.
    void Outing(Resident p)
    {
        int head=0,tail=1,chosen=p.cell;
        float best=float.MinValue;
        ++stamp;
        queue[0]=p.cell;visited[p.cell]=stamp;dist[p.cell]=0;
        while(head<tail)
        {
            int i=queue[head++],depth=dist[i];
            if(depth>0)
            {
                float value=(float)p.rng.NextDouble()*9+Min(depth,16)*.55f+(tiles[i].road?5.1f:0);
                switch(tiles[i].activity)
                {
                    case Activity.Fire: value+=night||winter?11:2;break;
                    case Activity.Flowers: value+=winter||night?-3:3;break;
                    case Activity.Home: value+=night?10:1;break;
                    case Activity.Shade: value+=summer&&!night?12:1;break;
                }
                if(value>best)
                {
                    foreach(var q in crowd)
                         if(q!=p&&(Point(q.goal)-Point(i)).sqrMagnitude<60)value-=12;
                    if(value>best){best=value;chosen=i;}
                }
            }
            if(depth>=23)continue;
            int x=i%cols,z=i/cols;
            for(int pass=0;pass<2;pass++)
            for(int offset=-1;offset<=1;offset++)
            for(int side=-1;side<=1;side++)
            {
                if(side==0&&offset==0)continue;
                int j=i+offset*cols+side;
                if(x+side<0||x+side>=cols||z+offset<0||z+offset>=rows||visited[j]==stamp||
                   !tiles[j].free||tiles[j].road!=(pass==0)||Abs(tiles[j].y-tiles[i].y)>1.35f)continue;
                if(side!=0&&offset!=0&&(!tiles[i+side].free||!tiles[i+cols*offset].free))continue;
                parent[j]=i;dist[j]=depth+1;visited[j]=stamp;queue[tail++]=j;
            }
        }
        p.route.Clear();
        for(int j=chosen;j!=p.cell;j=parent[j])p.route.Add(j);
        p.next=p.route.Count-1;p.goal=chosen;
        if(p.next>=0)p.pose=Activity.Walk;
        else p.wait=4;
        p.elapsed=0;
    }
    void Arrive(Resident p)
    {
        p.pose=tiles[p.goal].activity;
        if(p.pose==Activity.Shade&&(!summer||night)||p.pose==Activity.Flowers&&winter)p.pose=Activity.Look;
        p.wait=(p.pose==Activity.Fire||p.pose==Activity.Home||p.pose==Activity.Shade?4:1.33f)+(float)p.rng.NextDouble()*3;
        p.elapsed=0;
        p.goalFace=tiles[p.goal].face;
        if(p.pose==Activity.Look)p.goalFace=Vector3.zero;
        if(p.pose!=Activity.Look&&p.pose!=Activity.Home)return;
        foreach(var q in crowd)
        {
            if(q==p||q.pose==Activity.Walk||q.pose==Activity.Wave||
                (q.root.localPosition-p.root.localPosition).sqrMagnitude>93)continue;
            p.pose=q.pose=Activity.Wave;
            p.wait=q.wait=2.76f;
            p.goalFace=q.root.localPosition;q.goalFace=p.root.localPosition;
            q.elapsed=0;
            break;
        }
    }
    void Update()
    {
        if(crowd.Count==0)return;
        Vector4 season=Shader.GetGlobalVector(Seasons);
        winter=season.w>.5f;summer=season.y>.5f;night=Shader.GetGlobalFloat(Sky)<.28f;
        bool searched=false,dressed=false;
        float dt=Min(Time.deltaTime,.13f);
        foreach(var p in crowd)
        {
            if(!dressed&&p.winter!=winter){Dress(p);dressed=true;}
            p.elapsed+=dt;
            bool walk=p.pose==Activity.Walk;
            if(!walk&&p.wait<=0&&!searched){Outing(p);searched=true;walk=p.pose==Activity.Walk;}
            Vector3 target=p.goalFace;
            if(walk)
            {
                target=Point(p.route[p.next]);
                float pace=p.speed*dt;
                p.root.localPosition=Vector3.MoveTowards(p.root.localPosition,target,pace);
                p.stride+=pace*1.91f;
                if((p.root.localPosition-target).sqrMagnitude<.0025f)
                {
                    p.cell=p.route[p.next--];
                    if(p.next<0)Arrive(p);
                }
            }
            else p.wait-=dt;
            if(target!=Vector3.zero)
            {
                Vector3 turn=target-p.root.localPosition;turn.y=0;
                if(turn.sqrMagnitude>.01f)
                    p.root.localRotation=Quaternion.RotateTowards(p.root.localRotation,Quaternion.LookRotation(turn),355*dt);
            }
            Pose(p);
        }
    }

    enum Joint { Chest, Head, LeftHand, RightHand, LeftFoot, RightFoot }
    static readonly Vector3[] Pivots={
        new Vector3(0,2.15f,0), new Vector3(0,5.2f,0),
        new Vector3(-1.13f,3.92f,0),new Vector3(1.13f,3.92f,0),
        new Vector3(-.51f,2.18f,0),new Vector3(.51f,2.18f,0)
    };
    static readonly int[] Coats={0x993c31,0x306c73,0x627341,0x6b4577,0x394f76,0xc27435};
    static readonly int[] Faces={0xf0b68a,0xd98f66,0xd3a06f,0xb77050};
    static readonly int[] Hair={0x543330,0x743c24,0xb96038,0x3b2a2c,0xbd9259};

    void Pose(Resident p)
    {
        Transform[] rig=p.bones;
        bool walk=p.pose==Activity.Walk;
        float ease=walk?0:Clamp01(Min(p.elapsed,p.wait)*3);
        float beat=Sin(p.stride),step=walk?beat:0;
        float bend=p.pose==Activity.Flowers?ease:0;
        float hot=p.pose==Activity.Shade?ease:0;
        float wave=p.pose==Activity.Wave?ease:0;
        float warm=p.pose==Activity.Fire?ease:0;
        float now=Time.time+(p.id%11);
        float bob=walk?.17f*Abs(step):.045f*Sin(now*2.8f);
        rig[0].localPosition=Pivots[0]+Vector3.up*(bob-.52f*bend);
        rig[0].localRotation=Quaternion.Euler(34*bend-7*hot,0,walk?step*3:0);
        rig[1].localRotation=Quaternion.Euler(14*bend-24*hot+wave*14*Sin(now*4),Sin(now*1.75f)*10,0);
        for(int k=0;k<2;k++)
        {
            float sign=k==0?-1:1;
            float hello=k==1?wave:0;
            rig[2+k].localRotation=Quaternion.Euler(-sign*step*29-75*warm-33*bend-135*hot,0,
                sign*(10+hello*(124+21*Sin(now*10))+hot*28));
            rig[4+k].localRotation=Quaternion.Euler(sign*step*28+20*bend,0,0);
        }
    }
    void Dress(Resident p)
    {
        bool dwarf=data.dwarf;
        if(p.bones==null)
        {
            p.root.localScale=dwarf?new Vector3(.95f,.71f,.91f):Vector3.one*.8f;
            p.bones=new Transform[Pivots.Length];
            for(int j=0;j<p.bones.Length;j++)
            {
                bool arm=j>=1&&j<=3;
                var t=new GameObject(((Joint)j).ToString()).transform;
                t.SetParent(arm?p.bones[0]:p.root,false);
                t.localPosition=Pivots[j]-(arm?Pivots[0]:Vector3.zero);
                p.bones[j]=t;
            }
            p.skin.bones=p.bones;
            p.skin.rootBone=p.root;
            p.skin.quality=SkinQuality.Bone1;
        }
        var paint=new Tailor();
        int id=p.id&0xffff;
        int coat=Coats[id%Coats.Length],hair=Hair[(id/2)%Hair.Length],skin=Faces[id%Faces.Length];
        int scarf=(id%2)==1?0xedaf46:0xd5503e;
        const int gold=0xdca84d,leather=0x4c3434,iron=0x454959,wool=0xf7e4c5;
        float thick=winter?1.14f:1;
        paint.joint=0;
        paint.Tube(0,3.13f,0,1.2f*thick,2.19f,.98f*thick,coat);
        paint.Tube(0,2.68f,0,1.24f*thick,.28f,thick,leather);
        paint.Ball(0,2.68f,thick,.28f,.22f,.09f,gold);
        paint.Ball(0,3.07f,-1,1.02f,.98f,.49f,0x985d38);
        paint.Ball(0,3.4f,-1.23f,1,.37f,.39f,leather);
        if(winter)paint.Tube(0,2.05f,0,1.43f,.25f,1.13f,wool);
        for(int j=0;j<2;j++)paint.Ball(0,3.16f+j*.42f,thick,.109f,.11f,.08f,gold);
        paint.Ball(0,4.15f,0,1.29f,.41f,1.12f,dwarf?iron:scarf);
        paint.Ball(.62f,3.74f,.91f,.29f,.65f,.19f,dwarf?gold:scarf);
        paint.joint=1;
        paint.Ball(0,5.52f,-.21f,1.56f,1.48f,1.42f,hair);
        paint.Ball(0,5.33f,.25f,1.47f,1.28f,1.31f,skin);
        paint.Ball(0,5.16f,1.54f,dwarf?.34f:.19f,.19f,.21f,skin);
        if(dwarf)
        {
            paint.Ball(0,4.42f,1.21f,1.15f,.92f,.55f,hair);
            paint.Ball(0,3.86f,1.37f,.68f,.83f,.39f,hair);
            paint.Tube(0,3.36f,1.38f,.48f,.26f,.34f,gold);
            paint.Ball(0,6.24f,-.09f,1.71f,1.23f,1.64f,iron);
            paint.Tube(0,5.93f,-.09f,1.78f,.31f,1.69f,gold);
            paint.Ball(0,6.23f,1.58f,.3f,.44f,.18f,gold);
        }
        else if(winter)
        {
            paint.Ball(0,6.4f,0,1.64f,1.13f,1.61f,coat);
            paint.Tube(0,6.02f,0,1.76f,.42f,1.72f,wool);
            paint.Ball(0,7.5f,0,.47f,.43f,.47f,wool);
        }
        else
        {
            paint.Ball(0,6.15f,-.11f,2.24f,.18f,2.13f,0xefba59);
            paint.Tube(0,6.62f,-.08f,1.48f,1.05f,1.47f,0xeeb04d);
            paint.Tube(0,6.4f,-.08f,1.52f,.38f,1.51f,coat);
            paint.Ball(.93f,6.43f,1.17f,.43f,.46f,.28f,wool);
            paint.Ball(.96f,6.44f,1.39f,.23f,.21f,.18f,gold);
        }
        for(int k=0;k<2;k++)
        {
            float s=k==0?-1:1;
            paint.joint=1;
            paint.Ball(s*1.31f,5.41f,.51f,.34f,.7f,.63f,hair);
            paint.Ball(s*.54f,5.43f,1.46f,.14f,.21f,.11f,0x372433);
            paint.Ball(s*.83f,5.15f,1.28f,.22f,.116f,.078f,0xeb8863);
            if(dwarf)
            {
                paint.Ball(s*.53f,4.86f,1.66f,.66f,.24f,.23f,hair);
                paint.Ball(s*1.69f,6.31f,0,.51f,.41f,.45f,gold);
                paint.Ball(s*1.96f,6.7f,0,.31f,.69f,.3f,wool);
                if(winter)paint.Ball(s*1.45f,5.34f,.17f,.39f,.61f,.47f,wool);
            }
            paint.joint=k+2;
            paint.Ball(s*1.25f,3.32f,0,.48f,.94f,.51f,coat);
            if(dwarf) paint.Ball(s*1.31f,3.92f,0,.59f,.45f,.64f,gold);
            paint.Tube(s*1.26f,2.71f,0,.46f,.29f,.48f,winter?wool:leather);
            paint.Ball(s*1.24f,2.34f,.07f,.41f,.42f,.43f,winter?leather:skin);
            paint.joint=k+4;
            paint.Ball(s*.52f,1.54f,0,.45f,.98f,.45f,iron);
            paint.Ball(s*.52f,.5f,.19f,.49f,.51f,.74f,leather);
            paint.Tube(s*.52f,.88f,0,.48f,.29f,.46f,leather);
        }
        var old=p.outfit;
        p.outfit=paint.Finish();
        p.skin.sharedMesh=p.outfit;
        p.skin.localBounds=new Bounds(Vector3.up*3.9f,new Vector3(9,10,9));
        if(old)Destroy(old);
        p.winter=winter;
    }
    class Tailor
    {
        public int joint;
        readonly List<Vector3> p=new List<Vector3>(),n=new List<Vector3>();
        readonly List<Color32> colors=new List<Color32>();
        readonly List<int> tri=new List<int>();
        readonly List<BoneWeight> weights=new List<BoneWeight>();
        public void Ball(float x,float y,float z,float w,float h,float d,int c) => Add(x,y,z,w,h,d,c,false);
        public void Tube(float x,float y,float z,float w,float h,float d,int c) => Add(x,y,z,w,h*.5f,d,c,true);
        void Add(float x,float y,float z,float w,float h,float d,int c,bool cylinder)
        {
            int cols=w>=1.18f?12:7;
            int rows=cylinder?3:w>=1.18f?7:4;
            // The surface shader reserves alpha 0.3 for snow-free moving props.
            var col=new Color32((byte)(c>>16),(byte)(c>>8),(byte)c,76);
            var weight=new BoneWeight{boneIndex0=joint,weight0=1};
            for(int j=0;j<=rows;j++)
            {
                float phi=(j/(float)rows-.5f)*PI;
                float ring=cylinder?(j==0||j==3?0:1):Cos(phi);
                float height=cylinder?(j<2?-1:1):Sin(phi);
                for(int i=0;i<cols;i++)
                {
                    float u=Sin(2*PI*i/cols),v=Cos(2*PI*i/cols);
                    int a=p.Count;
                    p.Add(new Vector3(x+u*ring*w,y+height*h,z+v*ring*d));
                    n.Add(cylinder?new Vector3(u*ring,height*(1-ring),v*ring):
                       new Vector3(u*ring/w,height/h,v*ring/d).normalized);
                    weights.Add(weight);colors.Add(col);
                    if(j==0)continue;
                    int b=i==cols-1?a-cols+1:a+1;
                    if(j>1){tri.Add(a-cols);tri.Add(b-cols);tri.Add(a);}
                    if(j<rows){tri.Add(a);tri.Add(b-cols);tri.Add(b);}
                }
            }
        }
        public Mesh Finish()
        {
            var mesh=new Mesh{name="Outfit"};
            mesh.SetVertices(p);mesh.SetNormals(n);mesh.SetColors(colors);mesh.SetTriangles(tri,0);
            var bind=new Matrix4x4[Pivots.Length];
            for(int j=0;j<bind.Length;j++) bind[j]=Matrix4x4.Translate(-Pivots[j]);
            mesh.bindposes=bind;mesh.boneWeights=weights.ToArray();
            return mesh;
        }
    }
}
