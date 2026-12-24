using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;

// Local coordinates follow the village records: +z is the first facade,
// (w,d) are half extents; the front of a tower is station zero.
public sealed class IslandBuildings : MonoBehaviour
{
    readonly List<Mesh> meshes = new List<Mesh>();
    readonly List<Drive> drives = new List<Drive>();
    class Drive
    {
        public Transform pivot;
        public Quaternion basis;
        public int mode; // 0 vanes, 1 hour hand, 2 minute hand, 3 waterwheel
    }

    void Clear()
    {
        foreach (Mesh mesh in meshes) if (mesh) Destroy(mesh);
        meshes.Clear();
        drives.Clear();
    }

    void OnDestroy() { Clear(); }

    public static void Build(Transform parent, IslandData data, Material surface)
    {
        var owner = parent.GetComponent<IslandBuildings>();
        if (!owner) owner = parent.gameObject.AddComponent<IslandBuildings>();
        owner.Clear();
        if (data.houses == null) return;
        foreach (var item in data.houses)
        {
            if (item == null || item.w < .1f || item.d < .1f) continue;
            new House(owner, item, data, surface).Build();
        }
    }

    public static void Animate(Transform parent, float hours)
    {
        if (!parent) return;
        var owner = parent.GetComponent<IslandBuildings>();
        if (!owner) return;
        foreach (var drive in owner.drives)
        {
            if (!drive.pivot) continue;
            float phase = drive.mode == 1 ? hours * 30 : drive.mode == 2 ? hours * 360 :
                drive.mode == 3 ? Time.time * -22 : Time.time * 17 + 27;
            drive.pivot.localRotation = drive.basis * Quaternion.AngleAxis(phase, Vector3.forward);
        }
    }

    static readonly Vector3 R = Vector3.right, U = Vector3.up, F = Vector3.forward;
    const float Tau = Mathf.PI * 2;
    static Color C(int rgb, float mode = 1f)
    {
        return new Color((rgb >> 16 & 255) / 255f, (rgb >> 8 & 255) / 255f, (rgb & 255) / 255f, mode);
    }
    static Color Shade(Color a, float gain)
    {
        return new Color(a.r * gain, a.g * gain, a.b * gain, a.a);
    }
    static Vector3 Dir(float angle) { return new Vector3(Mathf.Sin(angle), 0, Mathf.Cos(angle)); }
    static Vector3 Across(Vector3 n) { return Vector3.Cross(U,n); }

    // Each storey uses a single indexed mesh; rotating assemblies have their own pivots.
    internal class Builder
    {
        readonly List<Vector3> p = new List<Vector3>(), n = new List<Vector3>();
        readonly List<Color32> col = new List<Color32>();
        readonly List<int> t = new List<int>();
        public void Face(Vector3 a, Vector3 b, Vector3 c, Vector3 d, Color color)
        {
            var normal = Vector3.Cross(b-a, d-a).normalized;
            int i = p.Count;
            p.Add(a); p.Add(b); p.Add(c); p.Add(d);
            for(int k=0;k<4;k++){ n.Add(normal); col.Add(color); }
            t.Add(i);t.Add(i+1);t.Add(i+2);
            if(c!=d){ t.Add(i);t.Add(i+2);t.Add(i+3); }
        }

        public void Block(Vector3 at,Vector3 width,Vector3 height,Vector3 depth,Color color)
        {
            Vector3 a = at-(width+height+depth)*.5f;
            Vector3 b = a+width,c = b+height,d = a+height;
            Vector3 e = a+depth,f = b+depth,g = c+depth,h = d+depth;
            Face(e,f,g,h,color);
            Face(b,a,d,c,color);
            Face(a,e,h,d,color);
            Face(f,b,c,g,color);
            Face(h,g,c,d,Shade(color,1.03f));
            Face(a,b,f,e,Shade(color,.85f));
        }

        public void Box(Vector3 at,float w,float h,float d,Color c)
        { Block(at,R*w,U*h,F*d,c); }

        public void Bar(Vector3 a,Vector3 b,float w,float d,Vector3 normal,Color color)
        {
            Vector3 axis=(b-a).normalized;
            Vector3 width=Vector3.Cross(axis,normal).normalized;
            Block((a+b)*.5f,width*w,b-a,Vector3.Cross(width,axis)*d,color);
        }

        public void Disk(Vector3 at, Vector3 axis,float radius,float endRadius,float height,Color color,int count=12)
        {
            Vector3 side=Vector3.Cross(Mathf.Abs(axis.y)>.8f ? F:U,axis).normalized;
            Vector3 rise=Vector3.Cross(axis,side),top=at+axis*height;
            for(int i=0;i<count;i++)
            {
                float a=Tau*i/count,b=Tau*(i+1)/count;
                var u=side*Mathf.Cos(a)+rise*Mathf.Sin(a);
                var v=side*Mathf.Cos(b)+rise*Mathf.Sin(b);
                Face(at+u*radius,at+v*radius,top+v*endRadius,top+u*endRadius,color);
                Face(top+u*endRadius,top+v*endRadius,top,top,color);
            }
        }
        public void Bake(Transform tr,IslandBuildings owner,Material material)
        {
            Bake(tr,owner.meshes,material);
        }
        public void Bake(Transform tr,List<Mesh> ownedMeshes,Material material)
        {
            if(p.Count==0) return;
            var mesh=new Mesh { name=tr.name, indexFormat=p.Count>65535 ? IndexFormat.UInt32:IndexFormat.UInt16 };
            mesh.SetVertices(p);mesh.SetNormals(n);mesh.SetColors(col);mesh.SetTriangles(t,0);
            tr.gameObject.AddComponent<MeshFilter>().sharedMesh=mesh;
            tr.gameObject.AddComponent<MeshRenderer>().sharedMaterial=material;
            ownedMeshes.Add(mesh);
        }
    }

    class House
    {
        readonly IslandBuildings owner;
        readonly IslandData island;
        readonly IslandItem h;
        readonly Transform root;
        readonly Material surface;
        readonly bool dwarf,round;
        readonly int sides;
        readonly float w,d,wall;
        readonly Builder m=new Builder();
        readonly System.Random rng;
        readonly Color stucco,roof,stone,oak,trim,accent,pane;
        static readonly Color Iron=C(0x39313b), Gold=C(0xe2a651), Lantern=C(0xffb553,.5f);

        public House(IslandBuildings parent,IslandItem item,IslandData data,Material material)
        {
            owner=parent;island=data;h=item;surface=material;
            dwarf=island.dwarf;round=h.kind=="round";
            w=h.w;d=round?w:h.d;wall=Mathf.Max(3,h.wall);
            sides=round ? (dwarf?12:28):4;
            rng=new System.Random(h.id);
            root=new GameObject((round?"Tower ":"Hall ")+h.id).transform;
            root.SetParent(parent.transform,false);
            root.localPosition=new Vector3(h.x,h.y,h.z);
            root.localRotation=Quaternion.Euler(0,h.yaw*Mathf.Rad2Deg,0);
            stone=C(dwarf?0x484c60:0x9f9093);
            oak=C(dwarf?0x2e3242:0x694036);
            trim=C(dwarf?0xa66834:0xd2b9a3);
            accent=C(dwarf?0xedaf52:0x95552e);
            pane=C(dwarf?0xcf7034:0x547780,0f);
            stucco=WallColor();
            roof=RoofColor();
        }

        Color WallColor()
        {
            if(dwarf) return C(h.finish=="board"?0x563a35:h.finish=="brick"?0x783e34:
                h.finish=="lap"?0x3d5662:h.finish=="plaster"?0x77707a:h.finish=="timber"?0x4d3540:0x424554);
            if(h.finish=="stone") return C(0xb6a69f);
            if(h.finish=="brick") return C(0xbb7460);
            if(h.paint=="mist") return C(0x869fa9);
            if(h.paint=="sage") return C(0x829a81);
            if(h.paint=="walnut") return C(0x955c3d);
            if(h.paint=="rose") return C(0xe8b39f);
            if(h.paint=="honey") return C(0xe8b179);
            return C(h.finish=="board"?0xb87949:0xe9cfab);
        }
        Color RoofColor()
        {
            if(dwarf) return C(h.tiles=="copper"?0xb6602f:h.tiles=="clay"?0x9b3930:
                h.tiles=="cedar"?0x457d77:h.tiles=="plum"?0x5e4059:0x324d5b);
            return C(h.tiles=="slate"?0x525976:h.tiles=="copper"?0x409889:
                h.tiles=="plum"?0x70516a:h.tiles=="cedar"?0x975337:0xc45f3d);
        }

        Color Mottle(Color baseColor,float k=.075f)
        { return Shade(baseColor,1+(float)(rng.NextDouble()*2-1)*k); }
        float Ground(Vector3 p)
        {
            Vector3 q=root.localPosition+root.localRotation*p;
            return island.Height(q.x,q.z)-h.y;
        }
        float Length(int side) { return round?Tau*w:2*((side&1)==0?w:d); }
        Vector3 Normal(int side,float s) { return Dir(round?s/w:side*Mathf.PI*.5f); }
        Vector3 WallAt(int side,float s)
        {
            var n=Normal(side,s);
            return round?n*w:n*((side&1)==0?d:w)+Across(n)*(s-Length(side)*.5f);
        }
        Vector3 Ring(int i,float x,float z,float y)
        {
            if(round) return Dir(Tau*(i%sides)/sides)*x + U*y;
            return new Vector3(((i+1)&2)==0?-x:x,y,(i&2)==0?z:-z);
        }
        void Band(float y,float ht,float over,Color c)
        {
            for(int i=0;i<sides;i++)
            {
                var a=Ring(i,w+over,d+over,y);var b=Ring(i+1,w+over,d+over,y);
                var n=Across((b-a).normalized)*-1;
                m.Block((a+b+ht*U)*.5f-n*.245f,b-a,U*ht,n*.49f,c);
            }
        }
        void FaceBox(Vector3 at,Vector3 n,float width,float height,float depth,Color c)
        { m.Block(at,Across(n)*width,U*height,n*depth,c); }

        public void Build()
        {
            float bottom=h.support!=0?-.12f:h.stilts>0?-.46f:Mathf.Min(-.6f,Ground(Vector3.zero)-.75f);
            if(h.support==0 && h.stilts<=0)
                for(int i=0;i<sides;i++) bottom=Mathf.Min(bottom,Ground(Ring(i,w,d,0))-.55f);
            if(h.stilts>0) Piers();
            for(int i=0;i<sides;i++)
            {
                var a=Ring(i,w,d,0);var b=Ring(i+1,w,d,0);
                Wall(a,b,bottom,i);
                m.Face(a+U*wall,b+U*wall,U*wall,U*wall,stone);
                if(h.stilts>0) m.Face(b+U*bottom,a+U*bottom,U*bottom,U*bottom,oak);
                if(h.roof<.1f) Parapet(a,b,i);
            }
            Band(.08f,.49f,.24f,trim);
            Band(wall-1,.66f,.32f,oak);
            Band(wall-.48f,.53f,.53f,dwarf?Gold:trim);
            if(h.roof>=.1f) Roof();
            if(h.doors!=null && h.stilts<=0 && h.support==0)
                foreach(var door in h.doors) Doorway(door);
            if(h.windows!=null) Windows();
            if(!string.IsNullOrEmpty(h.landmark)) PartAt(h.landmark,0,round?0:.5f,h.landmark=="mill"?.67f:.72f,1,true);
            if(h.parts!=null)
                foreach(var part in h.parts) PartAt(part.kind,part.side,part.u,part.h,part.size,false);
            m.Bake(root,owner,surface);
            float y0=h.stilts>0?bottom:Mathf.Max(-4,bottom);
            if(round){
                var hull=new Mesh { name="Tower hull" };
                Vector3[] outline=new Vector3[sides*2];
                int[] faces=new int[sides*6];
                for(int j=0;j<sides;j++)
                {
                    int k=(j+1)%sides;
                    outline[j]=Ring(j,w,d,y0);
                    outline[j+sides]=Ring(j,w,d,wall);
                    faces[j*6]=j;faces[j*6+1]=k;faces[j*6+2]=k+sides;
                    faces[j*6+3]=j;faces[j*6+4]=k+sides;faces[j*6+5]=j+sides;
                }
                hull.vertices=outline;hull.triangles=faces;
                var c=root.gameObject.AddComponent<MeshCollider>();
                c.convex=true;c.sharedMesh=hull;
                owner.meshes.Add(hull);
            } else {
                var c=root.gameObject.AddComponent<BoxCollider>();
                c.size=new Vector3(2*w,wall-y0,2*d);c.center=U*((y0+wall)*.5f);
            }
        }

        void Piers()
        {
            for(int i=0;i<(round?8:4);i++)
            {
                Vector3 start=round?Dir(i*Tau/8)*(.86f*w):Ring(i,w*.86f,d*.86f,0);
                Vector3 end=round?start:Ring(i+1,w*.86f,d*.86f,0);
                int count=round?1:Mathf.CeilToInt((end-start).magnitude/13);
                for(int j=0;j<count;j++)
                {
                    Vector3 foot=Vector3.Lerp(start,end,j/(float)count);
                    float footY=Mathf.Min(-1,Ground(foot)-.45f);
                    m.Disk(foot+U*footY,U,.86f,.74f,-footY,stucco,8);
                    m.Disk(foot+U*footY,U,1.22f,1.13f,.81f,stone,8);
                    m.Disk(foot-U*1.45f,U,.84f,1.43f,1.03f,trim,8);
                    var c=root.gameObject.AddComponent<BoxCollider>();
                    c.center=foot+U*(footY*.5f);c.size=new Vector3(1.64f,-footY,1.64f);
                }
            }
        }
        void Wall(Vector3 a,Vector3 b,float bottom,int i)
        {
            var span=b-a;float len=span.magnitude;
            Vector3 n=Across(span.normalized)*-1;
            m.Face(a+bottom*U,b+bottom*U,b+wall*U,a+wall*U,Shade(stucco,.87f));
            bool masonry=h.finish=="brick"||h.finish=="stone"||dwarf;
            float y=bottom;
            int row=0;
            while(y<wall-.03f)
            {
                bool foundation=y<.6f;
                float next=foundation?Mathf.Min(.6f,y+1.18f):
                    masonry?y+(dwarf?2.04f:h.finish=="brick"?1.04f:1.63f):
                    h.finish=="lap"?y+1.05f:wall;
                next=Mathf.Min(next,wall);
                float stride=foundation?2.04f:masonry?(dwarf?3.86f:h.finish=="brick"?1.98f:2.87f):h.finish=="board"?1.59f:len;
                float gap=masonry||foundation?.046f:.018f;
                int cols=Mathf.Max(1,Mathf.RoundToInt(len/stride));
                float first=((row++&1)!=0&&cols>1&&h.finish!="board")?-.5f:0;
                for(float j=first;j<cols;j+=1)
                {
                    var c=Mottle(foundation?stone:stucco,foundation?.11f:masonry?.073f:.04f);
                    float left=Mathf.Max(0,j/cols),right=Mathf.Min(1,(j+1)/cols);
                    float offset=h.finish=="lap"?.155f:.07f;
                    Vector3 p=a+left*span+n*offset, q=a+right*span+n*offset;
                    if(round){p+=n*(offset*.1f);q+=n*(offset*.1f);}
                    float y0=y+gap*.45f,y1=next-gap*.45f;
                    if(y1>y0)
                    {
                        p+=gap*.5f*span.normalized;q-=gap*.5f*span.normalized;
                        Vector3 step=n*(h.finish=="lap"?.075f:0);
                        m.Face(p+y0*U+step,q+y0*U+step,q+y1*U,p+y1*U,c);
                    }
                }
                y=next;
            }
            if(dwarf)
            {
                if(!round||i%2==0)
                {
                    float size=round?.68f:1f;
                    Vector3 corner=a+a.normalized*.08f;
                    FaceBox(corner+U*wall*.5f,a.normalized,size*1.94f,wall,size*1.38f,oak);
                    FaceBox(corner+U*wall*.5f+a.normalized*(size*.76f),a.normalized,size*.68f,wall,.22f,trim);
                    FaceBox(corner+U*1.34f,a.normalized,size*2.8f,2.68f,size*2.54f,stone);
                    FaceBox(corner+U*2.67f,a.normalized,size*2.88f,.48f,size*2.58f,Gold);
                    FaceBox(corner+U*(wall-1.9f),a.normalized,size*2.76f,1.88f,size*2.33f,trim);
                    var sigil=corner+a.normalized*(size*1.22f)+U*(wall-1.83f);
                    Vector3 dx=Across(a.normalized);
                    m.Block(sigil,(dx+U)*.61f,(U-dx)*.61f,a.normalized*.26f,Gold);
                }
            }
            else if(!round && h.finish=="timber")
            {
                FaceBox((a+b)*.5f+n*.23f+U*2.95f,n,len,.52f,.44f,oak);
                int bays=Mathf.Max(2,Mathf.FloorToInt(len/7.94f));
                for(int j=0;j<=bays;j++)
                {
                    var post=Vector3.Lerp(a,b,j/(float)bays)+n*.16f;
                    FaceBox(post+U*wall*.5f,n,.53f,wall,.6f,oak);
                    if(j==bays)continue;
                    bool right=j*2>=bays;
                    Vector3 p1=post+span*(right?1f:0f)/bays+U*(wall-.67f);
                    Vector3 p2=post+span*(right?.46f:.54f)/bays+U*(wall-4.2f);
                    m.Bar(p1,p2,.41f,.43f,n,oak);
                }
            }
            else if(!round)
            {
                int count=Mathf.CeilToInt(wall/1.8f);
                for(int j=0;j<count;j++)
                {
                    float size=j%2==0?1.37f:1.02f;
                    m.Box(a*.98f+U*(j+.5f)*wall/count,size,wall/count-.035f,2.36f-size*.6f,
                        h.finish=="board"?oak:Mottle(trim));
                }
            }
        }

        void Parapet(Vector3 a,Vector3 b,int i)
        {
            var n=-Across((b-a).normalized);
            int merlons=round?1:Mathf.RoundToInt(Vector3.Distance(a,b)/(dwarf?4.15f:3.35f));
            if(round&&!dwarf&&i%2==1)return;
            float width=round?(dwarf?2.25f:1.61f):Vector3.Distance(a,b)*.52f/merlons;
            for(int j=0;j<merlons;j++)
            {
                var p=Vector3.Lerp(a,b,(j+.5f)/merlons)-n*.34f+U*wall;
                float height=dwarf?2.13f:1.4f;
                FaceBox(p+U*(height*.5f),n,width,height,1.03f,dwarf?stone:Mottle(stucco));
                FaceBox(p+U*height,n,width+.16f,.24f,1.21f,dwarf?trim:stone);
                if(dwarf) FaceBox(p+U*(height*.52f)+n*.59f,n,.39f,height*.65f,.14f,Gold);
            }
        }
        void Roof()
        {
            float h0=wall+.07f,hy=h0+h.roof;
            float x=w+(dwarf?1.74f:1.21f),z=d+(dwarf?1.74f:1.21f);
            float crown=Mathf.Clamp(h.crown,.02f,.98f);
            float topW=round?Mathf.Max(.24f,x*crown*.49f):.14f,topD=round?topW:z*crown;
            var fascia=dwarf?trim:oak;
            for(int i=0;i<sides;i++)
            {
                var a=Ring(i,x,z,h0);var b=Ring(i+1,x,z,h0);
                var topL=Ring(i,topW,topD,hy);var topR=Ring(i+1,topW,topD,hy);
                var normal=Vector3.Cross(b-a,topL-a).normalized;
                m.Face(a,b,topR,topL,Shade(roof,.7f));
                m.Face(topL,topR,hy*U,hy*U,roof);
                var edgeN=-Across((b-a).normalized);
                m.Block((a+b)*.5f-U*.31f,b-a,U*.7f,edgeN*.36f,fascia);
                if(dwarf) m.Block((a+b)*.5f+edgeN*.21f,b-a,U*.22f,edgeN*.15f,Gold);
                int rows=Mathf.Clamp(Mathf.RoundToInt((h.roof+x*.22f)/(dwarf?2.65f:1.56f)),3,18);
                for(int r=0;r<rows;r++)
                {
                    float lo=r/(float)rows,hi=(r+1f)/rows;
                    var p=Vector3.Lerp(a,topL,lo);var q=Vector3.Lerp(b,topR,lo);
                    var u=Vector3.Lerp(a,topL,hi);var v=Vector3.Lerp(b,topR,hi);
                    int cols=Mathf.Max(1,Mathf.RoundToInt((q-p).magnitude/(dwarf?3.46f:1.66f)));
                    float step=dwarf?.25f:.14f;
                    var baseOffset=normal*(.08f+step);
                    var highOffset=normal*.08f;
                    for(float j=cols==1||r%2==0?0:-.5f;j<cols;j++)
                    {
                        float l=Mathf.Max(0,j/cols),k=Mathf.Min(1,(j+1)/cols);
                        Vector3 p1=Vector3.Lerp(p,q,l),p2=Vector3.Lerp(p,q,k);
                        var c=Mottle(roof,.094f);
                        m.Face(p1+baseOffset,p2+baseOffset,Vector3.Lerp(u,v,k)+highOffset,Vector3.Lerp(u,v,l)+highOffset,c);
                        m.Face(p1+highOffset,p2+highOffset,p2+baseOffset,p1+baseOffset,Shade(c,.65f));
                    }
                }
                if(!round||dwarf&&i%2==0)
                {
                    Vector3 toward=new Vector3(a.x,0,a.z).normalized;
                    m.Bar(a,topL,dwarf?.72f:.53f,dwarf?.86f:.66f,toward,dwarf?trim:Shade(roof,1.22f));
                    if(dwarf)
                    {
                        m.Bar(a+toward*.4f,topL+toward*.4f,.24f,.35f,toward,Gold);
                        m.Bar(a,a+toward*1.81f+U*1.34f,.77f,.77f,toward,trim);
                    }
                }
            }
            if(!round)
            {
                m.Box(U*hy,dwarf?1.45f:.93f,dwarf?1.2f:.82f,2*topD+.65f,dwarf?trim:Shade(roof,1.12f));
                if(h.roof>6 && h.landmark!="clock"&& w>=8) Chimney();
            }else{
                m.Disk(U*hy,U,1.03f,.15f,1.84f,dwarf?Gold:trim,8);
                if(wall>=24&&h.roof>=10)
                {
                    m.Disk(U*hy,U,.17f,.13f,6.31f,Iron,8);
                    Vector3 p=U*(hy+5.92f);
                    for(int j=0;j<8;j++)
                    {
                        var a=p+R*(j*.81f)+F*(Mathf.Sin(j*.74f)*.57f)-U*(j*.17f);
                        var b=p+R*((j+1)*.81f)+F*(Mathf.Sin((j+1)*.74f)*.57f)-U*((j+1)*.17f);
                        var c=j==2?Gold:C(dwarf?0x943936:0xb33b50);
                        var lowA=a-U*(3-j*.32f);var lowB=b-U*(3-(j+1)*.32f);
                        m.Face(lowA,lowB,b,a,c);m.Face(lowB,lowA,a,b,c);
                    }
                }
            }
        }

        void Chimney()
        {
            Vector3 p=-R*(w*.33f)-F*(d*.24f)+U*(wall+h.roof+1.13f);
            m.Box(p-U*h.roof*.33f,2.39f,h.roof*.66f,2.39f,dwarf?oak:stone);
            m.Box(p,2.82f,.45f,2.82f,trim);
            m.Box(p+U*.64f,1.85f,1.26f,1.85f,dwarf?trim:C(0xaf6346));
            m.Box(p+U*1.38f,2.24f,.46f,2.24f,dwarf?Gold:stone);
            m.Box(p+U*1.62f,1.56f,.08f,1.56f,Iron);
        }

        void Doorway(Door door)
        {
            int side=door.side;
            float coordinate=door.s,width=door.width,spring=door.spring;
            var n=Normal(side,coordinate);var t=Across(n);
            Vector3 center=WallAt(side,coordinate)+n*.26f;
            float r=width>.5f?width:2.74f;
            spring=spring>0?spring:5.68f;
            Color arch=dwarf?trim:stone;
            FaceBox(center+U*spring*.5f,n,2*r+.39f,spring,.42f,Iron);
            for(int j=0;j<9;j++)
            {
                float u=(j-4)*r/4.5f;
                float top=spring+Mathf.Sqrt(Mathf.Max(.01f,r*r-u*u));
                FaceBox(center+t*u+U*top*.5f+n*.22f,n,r/4.5f-.03f,top,.21f,dwarf?oak:Mottle(C(0x965739)));
            }
            for(int sign=-1;sign<=1;sign+=2)
            {
                var edge=center+t*(sign*(r+.37f));
                int count=Mathf.Max(2,Mathf.RoundToInt(spring/1.42f));
                for(int j=0;j<count;j++)
                    FaceBox(edge+U*(spring*(j+.5f)/count),n,.84f,spring/count-.04f,1.23f,Mottle(arch));
            }
            for(int i=0;i<11;i++)
            {
                float a=(i+.5f)*Mathf.PI/11;
                Vector3 radial=t*Mathf.Cos(a)+U*Mathf.Sin(a);
                var pos=center+U*spring+radial*(r+.35f);
                m.Block(pos,Vector3.Cross(radial,n)*(Mathf.PI*(r+.28f)/11),radial*(i==5?1.25f:.85f),n*1.28f,
                    i==5?(dwarf?Gold:trim):Mottle(arch));
            }
            FaceBox(center+U*1.7f-t*(r*.53f)+n*.4f,n,r,.29f,.23f,Iron);
            FaceBox(center+U*(spring*.85f)-t*(r*.53f)+n*.4f,n,r,.29f,.23f,Iron);
            m.Disk(center+U*3.04f+t*.63f*r+n*.38f,n,.24f,.17f,.35f,Gold,7);
            if(wall>spring+r+3.25f)
            {
                Vector3 lamp=center+U*(spring+r+2.09f)+n*.65f;
                FaceBox(lamp,n,.78f,1.08f,.78f,Lantern);
                FaceBox(lamp-U*.55f,n,1,.19f,1,Iron);
                FaceBox(lamp+U*.59f,n,1.18f,.31f,1.18f,Iron);
                FaceBox(lamp+U*.82f-n*.34f,n,.19f,.18f,1.26f,Iron);
            }
            float landing=Mathf.Max(.85f,door.landing);
            float stepWidth=door.half>0?door.half:r;
            int steps=Mathf.Clamp(door.steps,0,24);
            float run=Mathf.Max(landing,door.run);
            Vector3 origin=center-n*.26f;
            for(int j=0;j<=steps;j++)
            {
                float left=j==0?-.31f:Mathf.Lerp(landing,run,(j-1f)/steps);
                float right=j==0?landing:Mathf.Lerp(landing,run,j/(float)steps);
                Vector3 p=origin+n*((left+right)*.5f);
                float y=.08f-j*door.drop/(steps+1);
                float ground=Mathf.Min(y-.08f,Ground(p),Ground(p+t*stepWidth),Ground(p-t*stepWidth))-.41f;
                FaceBox(p+U*((y+ground)*.5f),n,stepWidth*2+.32f,y-ground,right-left+.05f,j%2==0?stone:Shade(stone,.94f));
            }
            if(door.drop>.28f)
            {
                var ramp=new GameObject("Porch").transform;
                ramp.SetParent(root,false);
                Vector3 slope=n*run-U*door.drop;
                ramp.localRotation=Quaternion.LookRotation(slope,U);
                ramp.localPosition=origin+slope*.5f-ramp.localRotation*U*.18f;
                var c=ramp.gameObject.AddComponent<BoxCollider>();
                c.size=new Vector3(stepWidth*2,.59f,slope.magnitude);
            }
        }

        void Windows()
        {
            for(int i=0;i<h.windows.Length;i++)
            {
                var win=h.windows[i];
                if(win.surface=="roof")
                {
                    if(round||h.roof<7||dwarf)continue;
                    var normal=Normal(win.side,0);
                    float inset=(win.side%2==0?d*(1-h.crown):w)*win.h;
                    Vector3 dormer=WallAt(win.side,Length(win.side)*win.u)+
                        U*(wall+win.h*h.roof+1.55f)-normal*inset;
                    FaceBox(dormer-normal*1.77f,normal,4.22f,3.86f,4.18f,oak);
                    FaceBox(dormer+U*2-normal*1.81f,normal,4.86f,.51f,5.16f,Shade(roof,.82f));
                    Pane(dormer+normal*.21f,normal,3.27f,2.81f,1,false);
                    continue;
                }
                float s=Length(win.side)*win.u,y=wall*win.h;
                float left=s,right=s;
                int count=1;
                if(!round)
                {
                    for(int j=0;j<h.windows.Length;j++)
                    {
                        var other=h.windows[j];
                        if(other.side!=win.side || other.surface=="roof"||Mathf.Abs(win.h-other.h)>.01f)continue;
                        float pos=Length(win.side)*other.u;
                        if(pos<left && s-pos<5.24f){left=pos;break;}
                        if(pos>right && pos-right<5.24f){right=pos;count++;}
                    }
                    if(left<s)continue;
                }
                s=(left+right)*.5f;
                bool blocked=false;
                float full=right-left+(round?2.86f:3.44f);
                if(h.doors!=null) foreach(var door in h.doors)
                {
                    float dist=Mathf.Abs(door.s-s);
                    if(round) dist=Mathf.Min(dist,Length(win.side)-dist);
                    if(door.side==win.side && dist<door.width+full*.5f+1.21f && y<door.spring+door.width+3) blocked=true;
                }
                if(h.landmark=="mill"&&round&&Mathf.Min(s,Length(win.side)-s)<3.2f)blocked=true;
                if(blocked)continue;
                float tall=dwarf?4.82f:3.92f;
                var n=Normal(win.side,s);
                Pane(WallAt(win.side,s)+U*Mathf.Clamp(y,3.41f,wall-tall*.5f-1.36f),n,full,tall,count,true);
            }
        }

        void Pane(Vector3 p,Vector3 n,float width,float height,int count,bool planter)
        {
            var t=Across(n);
            FaceBox(p+n*.23f,n,width+.58f,height+.51f,.61f,oak);
            FaceBox(p+n*.57f,n,width,height,.21f,pane);
            for(int i=0;i<count*2+1;i++)
            {
                float u=i/(count*2f)-.5f;
                FaceBox(p+n*.72f+t*(u*width),n,i%2==0?.19f:.12f,height+.19f,.22f,dwarf?trim:oak);
            }
            FaceBox(p+n*.73f+U*(height*.11f),n,width,.14f,.18f,dwarf?Gold:oak);
            FaceBox(p+n*.5f+U*(height*.5f+.36f),n,width+.95f,.4f,1.49f,dwarf?trim:oak);
            var sill=p+n*.47f-U*(height*.5f+.36f);
            FaceBox(sill,n,width+.97f,.56f,1.6f,trim);
            if(dwarf)
            {
                var brow=p+n*.85f+U*(height*.5f+.34f);
                m.Block(brow,(t+U)*.66f,(U-t)*.66f,n*.94f,Gold);
            }
            else if(planter)
            {
                FaceBox(sill+n*.91f,n,width+.35f,.62f,.78f,C(0x894432));
                for(int i=0;i<width/1.05f;i++)
                {
                    Vector3 bud=sill+n*.86f+t*(i*1.05f-width*.5f+.41f)+U*.46f;
                    FaceBox(bud,n,.76f,.59f,.84f,Mottle(C(0x548042),.16f));
                    if((i+1)%3!=0) FaceBox(bud+U*.42f+n*.12f,n,.41f,.34f,.4f,i%3==0?C(0xffe4b7):C(0xe06965));
                }
            }
        }

        void Moving(Builder assembly,Vector3 p,Vector3 n,int mode)
        {
            var child=new GameObject(mode==0?"Sails":mode==1?"Hour":mode==2?"Minute":"Waterwheel").transform;
            child.SetParent(root,false);
            child.localPosition=p;
            child.localRotation=Quaternion.LookRotation(n,U);
            assembly.Bake(child,owner,surface);
            owner.drives.Add(new Drive { pivot=child, mode=mode, basis=child.localRotation });
        }

        void Clock(Vector3 p,Vector3 n,float radius,bool gear)
        {
            Vector3 t=Across(n);
            m.Disk(p,n,radius*1.12f,radius*1.08f,.84f,oak,24);
            m.Disk(p+n*.81f,n,radius*1.04f,radius,.32f,Gold,24);
            m.Disk(p+n*1.12f,n,radius*.91f,radius*.91f,.13f,gear?Iron:C(0xffdf99,0),24);
            for(int j=0;j<12;j++)
            {
                var radial=U*Mathf.Cos(j*Tau/12)+t*Mathf.Sin(j*Tau/12);
                var cross=Vector3.Cross(radial,n);
                if(gear)m.Block(p+n*.52f+radial*radius*1.13f,cross*radius*.29f,radial*radius*.28f,n*.91f,trim);
                m.Block(p+n*1.39f+radial*radius*.75f,cross*radius*.067f,radial*(j%3==0?.24f:.13f)*radius,n*.23f,gear?Gold:Iron);
            }
            for(int j=0;j<2;j++)
            {
                var hand=new Builder();
                float len=(j==0?.45f:.69f)*radius;
                hand.Box(U*len*.4f,radius*.091f,len+.16f,.18f,gear?Gold:Iron);
                Moving(hand,p+n*(1.48f+j*.15f),n,j+1);
            }
            m.Disk(p+n*1.69f,n,radius*.15f,radius*.08f,.27f,trim,8);
        }
        void Wheel(Vector3 p,Vector3 n,float radius,bool water)
        {
            m.Disk(p,n,radius*.18f,radius*.095f,3.24f,trim,10);
            var wheel=new Builder();
            int blades=water?12:4;
            for(int j=0;j<blades;j++)
            {
                Vector3 axis=U*Mathf.Cos(Tau*j/blades)+R*Mathf.Sin(Tau*j/blades);
                Vector3 span=Vector3.Cross(axis,F);
                wheel.Block(axis*radius*.5f,span*.56f,axis*radius,F*.48f,oak);
                if(water)
                {
                    wheel.Block(axis*radius*.96f,span*radius*.39f,axis*.51f,F*3.18f,trim);
                    continue;
                }
                float breadth=.205f*radius;
                Vector3 mid=axis*radius*.62f+span*(breadth*.47f);
                wheel.Block(mid,span*breadth,axis*(radius*.72f),F*.14f,dwarf?trim:C(0xffdea0));
                for(int k=0;k<=6;k++)
                    wheel.Block(mid+axis*radius*((k-3)*.12f)+F*.11f,span*(breadth+.31f),axis*.19f,F*.18f,k==5?C(0xbe503d):oak);
                wheel.Block(mid+span*(breadth*.5f),span*.18f,axis*(radius*.75f),F*.3f,oak);
            }
            wheel.Disk(F*.12f,F,1.33f,.85f,1.44f,trim,12);
            Moving(wheel,p+n*3.26f,n,water?3:0);
        }

        void PartAt(string kind,int side,float u,float height,float size,bool original)
        {
            float s=Length(side)*u;
            var n=Normal(side,s);var t=Across(n);
            Vector3 pos=WallAt(side,s)+U*(height*wall)+n*.29f;
            float r=1.82f+size*1.29f;
            if(kind=="clock"||kind=="cog")
            {
                Clock(pos,n,original?Mathf.Min(w*.76f,wall*.196f):r,kind=="cog");
                return;
            }
            if(kind=="mill"||kind=="wheel")
            {
                Wheel(pos,n,original?Mathf.Min(w*1.96f,wall*.86f):r*2.48f,kind=="wheel");
                return;
            }
            if(kind=="spire"||kind=="belfry"||kind=="watch")
            {
                var peak=U*(wall+h.roof);
                m.Disk(peak-U*.55f,U,2.51f,2.35f,2.62f,stone,8);
                m.Disk(peak+U*2.02f,U,2.58f,2.58f,.61f,trim,8);
                for(int k=0;k<6;k++)
                    m.Disk(peak+U*2.46f+Dir(k*Tau/6)*2,U,.23f,.23f,2.79f,oak,6);
                m.Disk(peak+U*5.12f,U,3.14f,.15f,kind=="spire"?7.44f:3.53f,roof,8);
                return;
            }
            if(kind=="chimney"||kind=="fireplace")
            {
                float top=wall+h.roof*.62f+1.5f;
                var p=WallAt(side,s)+n*.9f;
                FaceBox(p+U*top*.5f,n,3.62f,top,2.66f,stone);
                FaceBox(p+U*top,n,4.17f,.56f,3.02f,trim);
                return;
            }
            if(kind=="balcony"||kind=="terrace"||kind=="dock")
            {
                float span=2.88f*r;
                FaceBox(pos+n*1.7f,n,span,.52f,4.6f,oak);
                FaceBox(pos+n*3.95f+U*1.91f,n,span,.39f,.34f,trim);
                int posts=Mathf.Max(2,Mathf.RoundToInt(span/1.48f));
                for(int i=0;i<=posts;i++)
                    FaceBox(pos+n*3.95f+U+t*(span*(i/(float)posts-.5f)),n,.24f,2.31f,.24f,oak);
                return;
            }
            if(kind=="awning"||kind=="pergola"||kind=="gazebo")
            {
                var deck=pos+U*(wall*(1-height)*.18f);
                m.Block(deck+n*2.04f-U*.71f,t*r*3,U*.36f+n*.12f,n*4.55f-U*1.51f,roof);
                for(int sign=-1;sign<=1;sign+=2)
                {
                    var p=deck+t*(sign*r*1.35f)+n*3.93f;
                    float ground=Ground(p);
                    FaceBox(p+U*((ground-p.y-1.29f)*.5f),n,.43f,p.y-ground-1.29f,.43f,trim);
                }
                return;
            }
            if(kind=="brazier")
            {
                m.Bar(pos-U*r*.49f,pos+n*r*.72f,r*.53f,r*.53f,t,Iron);
                pos+=n*r*.73f;
                m.Disk(pos,U,r*.46f,r*.88f,r*.57f,trim,8);
                m.Disk(pos+U*r*.55f,U,r*.63f,.01f,r*1.23f,Lantern,7);
                return;
            }
            if(kind=="standard")
            {
                FaceBox(pos,n,r*1.53f,r*3.08f,.33f,C(0x8b2631));
                FaceBox(pos+U*r*1.54f,n,r*1.92f,.42f,.73f,Gold);
                for(int sign=-1;sign<=1;sign+=2)
                    FaceBox(pos+t*(sign*r*.71f)+n*.21f,n,.18f,r*3,.12f,Gold);
                m.Block(pos+n*.25f,(t+U)*r*.48f,(U-t)*r*.48f,n*.18f,Gold);
                m.Block(pos+n*.37f,(t+U)*r*.31f,(U-t)*r*.31f,n*.16f,Iron);
                return;
            }
            if(kind=="anvil"||kind=="mask")
            {
                m.Block(pos+n*.41f,(t+U)*r,(U-t)*r,n*.86f,trim);
                pos+=n*.97f;
                m.Block(pos,(t+U)*r*.82f,(U-t)*r*.82f,n*.31f,oak);
                if(kind=="anvil")
                {
                    FaceBox(pos+n*.31f+U*r*.24f,n,1.41f*r,.39f*r,.45f,Gold);
                    FaceBox(pos+n*.31f-U*r*.18f,n,.51f*r,.67f*r,.51f,Gold);
                    FaceBox(pos+n*.31f-U*r*.53f,n,.97f*r,.24f*r,.48f,Gold);
                    return;
                }
                for(int sign=-1;sign<=1;sign+=2)
                {
                    Vector3 p=pos+t*r*.37f*sign+n*.39f;
                    FaceBox(p+U*r*.23f,n,.41f*r,.11f*r,.42f,Lantern);
                    m.Bar(p+U*.41f*r,p+U*.62f*r+t*.65f*r*sign,.26f*r,.26f*r,n,Gold);
                    m.Bar(p-U*.2f*r,p-U*.87f*r-t*.27f*r*sign,.26f*r,.26f*r,n,trim);
                }
                FaceBox(pos+n*.64f,n,.31f*r,.83f*r,.51f,Gold);
            }
        }
    }
}
