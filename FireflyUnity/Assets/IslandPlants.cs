using System.Collections.Generic;
using UnityEngine;
using UnityEngine.Rendering;
using static UnityEngine.Mathf;

/// <summary>Recreates the garden from the exported tree and brush samples.
/// The atlas, leaf ranks and branch layout are stable across saves and redraws.
/// All objects share a single material. Only the canopy casts shadows.</summary>
public static class IslandPlants
{
    static Material leaves;
    static readonly Vector3 Up = Vector3.up;
    const int Bark=0, Pine=1, Crown=2, Bush=3, Grass=4, Bloom=5, Crystal=6, Litter=7, Falling=8;
    const int Needles=0, LeafSpray=1, Blades=2, Petals=3, Solid=-1;
    const float Spiral=2.399963f;
    static Vector3 Dir(float a) => new Vector3(Cos(a),0,Sin(a));
    static Vector3 Across(Vector3 v) => new Vector3(-v.z,0,v.x);
    static Color Ink(int rgb) => new Color32((byte)(rgb>>16),(byte)(rgb>>8),(byte)rgb,255);

    public static void Build(Transform parent, IslandData data, Material surface)
    {
        if(!leaves)
        {
            var shader=Resources.Load<Shader>("IslandPlants");
            if(!shader) { Debug.LogError("Missing Resources/IslandPlants.shader"); return; }
            leaves=new Material(shader){name="Garden and orchard"};
            leaves.SetTexture("_Sprays", BotanicalAtlas());
        }
        new Garden(data).Draw(parent);
    }

    // Four different hand-shaped foliage silhouettes. Channels hold brush
    // value, warm pollen mask and opacity, with mips for the overhead view.
    static Texture2D BotanicalAtlas()
    {
        const int tile=192, side=tile*2;
        Color32[] pixels=new Color32[side*side];
        void Stroke(int slot,float x,float y,float ex,float ey,float w,float tone,float pollen=0)
        {
            int x0=(slot%2)*tile, y0=(slot/2)*tile;
            float dx=ex-x,dy=ey-y,len=Max(.01f,dx*dx+dy*dy);
            var color=new Color32((byte)(Clamp01(tone)*255),(byte)(pollen*255),0,255);
            int minX=Max(4,FloorToInt(Min(x,ex)-w)),maxX=Min(tile-5,CeilToInt(Max(x,ex)+w));
            int minY=Max(4,FloorToInt(Min(y,ey)-w)),maxY=Min(tile-5,CeilToInt(Max(y,ey)+w));
            for(int j=minY;j<=maxY;j++)
                for(int i=minX;i<=maxX;i++)
                {
                    float u=Clamp01(((i-x)*dx+(j-y)*dy)/len);
                    float sx=i-x-dx*u, sy=j-y-dy*u;
                    float r=w*(slot==Blades ? 1.04f-.94f*u : .57f+1.72f*u*(1-u));
                    if(sx*sx+sy*sy <= r*r) pixels[x0+i+(y0+j)*side]=color;
                }
        }
        Stroke(Needles,96,4,96,186,5,.72f);
        for(int j=0;j<13;j++)
            for(int sign=-1;sign<=1;sign+=2)
            {
                float u=j/13f, start=8+u*157, dx=sign*(77-48*u+7*Sin(j*17+sign)), dy=34-17*u;
                Stroke(Needles,96,start,96+dx,start+dy,6,.68f+u*.23f);
                for(int q=1;q<7;q++)
                {
                    float a=q/7f,x=96+dx*a,y=start+dy*a;
                    Stroke(Needles,x,y,x+sign*10,y+19,3.8f,.74f+a*.23f);
                    Stroke(Needles,x,y,x+sign*18,y+6,3.2f,.6f+a*.21f);
                }
            }
        for(int j=0;j<16;j++)
        {
            float x=96+Sin(43*j)*53,y=17+(j%5)*18;
            float d=Sin(13*j+3)*30, h=72+Cos(19*j+5)*22;
            Stroke(LeafSpray,x,y,x+d,y+h,18+4*Cos(j),.54f+.45f*j/15);
            Stroke(LeafSpray,x,y,x+d*.86f,y+h*.86f,2,.74f+.25f*j/15);
        }
        for(int j=0;j<16;j++)
        {
            float dx=j*9.3f-70, height=160-.72f*Abs(dx)+Sin(17*j)*21;
            Stroke(Blades,96+.81f*dx,5,96+1.21f*dx+13*Cos(29*j),height,8+3*Sin(j),.78f+.22f*Sin(j+4));
        }
        for(int j=0;j<7;j++)
        {
            Vector3 d=Dir(j*2*PI/7);
            Stroke(Petals,96+14*d.x,96+14*d.z,96+70*d.x,96+70*d.z,24,.94f);
        }
        Stroke(Petals,96,96,97,96,41,.9f,1);
        var tex=new Texture2D(side,side,TextureFormat.RGBA32,true,true)
        {
            name="Pine, orchard, meadow and daisy",
            wrapMode=TextureWrapMode.Clamp,filterMode=FilterMode.Trilinear,anisoLevel=2
        };
        tex.SetPixels32(pixels);
        tex.Apply(true,true);
        return tex;
    }

    sealed class Batch
    {
        readonly List<Vector3> pos=new List<Vector3>(), normal=new List<Vector3>();
        readonly List<Vector4> uv=new List<Vector4>();
        readonly List<Color32> colors=new List<Color32>();
        readonly List<int> faces=new List<int>();
        public int Count=>pos.Count;
        public void Put(Vector3 p,Vector3 n,Color c,int kind,float seed=1,float flex=0,
                        int texture=Solid,float x=0,float y=0)
        {
            c.a=seed;
            pos.Add(p);normal.Add(n.normalized);colors.Add(c);
            uv.Add(new Vector4(texture<0?-1:(texture%2+x)*.5f,(texture/2+y)*.5f,kind,flex));
        }
        public void Triangle(int a,int b,int c) {faces.Add(a);faces.Add(b);faces.Add(c);}
        public void Quad(int a,int b,int c,int d) {Triangle(a,b,c);Triangle(c,b,d);}
        public void Spray(Vector3 start,Vector3 end,Vector3 half,Vector3 n,Color c,
                          int kind,int texture,float seed,float bend)
        {
            int i=Count;
            float dark=kind==Grass?.6f:kind==Bloom?1:.79f;
            Vector3 lean=half.normalized*.22f;
            Put(start-half,n-lean,c*dark,kind,seed,0,texture,0,0);
            Put(start+half,n+lean,c*dark,kind,seed,0,texture,1,0);
            Put(end-half,n-lean,c,kind,seed,bend,texture,0,1);
            Put(end+half,n+lean,c,kind,seed,bend,texture,1,1);
            Quad(i,i+2,i+1,i+3);
        }
        public void Emit(Transform root,string label,bool cast)
        {
            if(Count==0)return;
            var obj=new GameObject(label);
            obj.transform.SetParent(root,false);
            var mesh=new Mesh{name=label,indexFormat=Count>65535?IndexFormat.UInt32:IndexFormat.UInt16};
            mesh.SetVertices(pos);mesh.SetNormals(normal);mesh.SetUVs(0,uv);
            mesh.SetColors(colors);mesh.SetTriangles(faces,0);
            var bounds=mesh.bounds;
            bounds.Expand(cast?4f:12f);mesh.bounds=bounds;
            mesh.UploadMeshData(true);
            obj.AddComponent<MeshFilter>().sharedMesh=mesh;
            var renderer=obj.AddComponent<MeshRenderer>();
            renderer.sharedMaterial=leaves;
            renderer.shadowCastingMode=cast?ShadowCastingMode.On:ShadowCastingMode.Off;
        }
    }

    sealed class Garden
    {
        readonly IslandData map;
        readonly Batch trees=new Batch(), ground=new Batch();
        readonly System.Random rng = new System.Random(4381);
        readonly bool[] occupied;
        float R(float lo=0,float hi=1) => lo+(float)rng.NextDouble()*(hi-lo);

        public Garden(IslandData data)
        {
            map=data;
            occupied=new bool[map.nx*map.nz];
            if(map.houses==null)return;
            foreach(var h in map.houses)
            {
                float size=Sqrt(h.w*h.w+h.d*h.d)+2, c=Cos(h.yaw),s=Sin(h.yaw);
                for(float z=h.z-size;z<=h.z+size;z+=map.step)
                for(float x=h.x-size;x<=h.x+size;x+=map.step)
                {
                    float dx=x-h.x,dz=z-h.z;
                    bool inside=h.kind=="round"?dx*dx+dz*dz < (h.w+1)*(h.w+1):
                        Abs(dx*c-dz*s)<h.w+1&&Abs(dx*s+dz*c)<h.d+1;
                    int i=Index(x,z);
                    if(inside&&i>=0)occupied[i]=true;
                }
            }
        }
        int Index(float x,float z)
        {
            int ix=RoundToInt((x-map.x0)/map.step),iz=RoundToInt((z-map.z0)/map.step);
            return ix>=0&&ix<map.nx&&iz>=0&&iz<map.nz?ix+iz*map.nx:-1;
        }
        bool Clear(float x,float z)
        {
            int i=Index(x,z);
            return i>=0&&!occupied[i]&&map.edge[i]>0&&map.water[i]<.045f&&map.road[i]<.42f;
        }
        public void Draw(Transform root)
        {
            if(map.trees!=null) foreach(var t in map.trees)
            {
                Vector3 p=new Vector3(t.x,t.y,t.z);
                float height=Max(6,t.height);
                if(t.kind=="blossom")Orchard(p,height,t.tone);
                else Conifer(p,height,t.kind=="pine");
            }
            if(map.bushes!=null) foreach(var b in map.bushes)
            {
                if(!Clear(b.x,b.z))continue;
                Vector3 p=new Vector3(b.x,b.y,b.z);
                float size=Clamp(b.r,1.25f,9f);
                if(map.dwarf)GemBed(p,size,b.tone);
                else Hedge(p,size,b.tone);
            }
            if(map.flowers!=null)foreach(var f in map.flowers)
            {
                float r=Clamp(f.r,.9f,6f);
                if(map.dwarf)
                {
                    if(Clear(f.x,f.z))GemBed(new Vector3(f.x,f.y,f.z),r,f.tone);
                    continue;
                }
                for(int j=0;j<4+r*3;j++)
                {
                    var d=Dir(R(0,6.28f))*r*Sqrt(R());
                    float x=f.x+d.x,z=f.z+d.z;
                    if(Clear(x,z))Daisy(new Vector3(x,map.Height(x,z),z),f.tone,R(1.8f,3.5f));
                }
            }
            Meadow();
            trees.Emit(root,"Forest canopy and crystal gardens",true);
            ground.Emit(root,"Meadow, flowers and fallen leaves",false);
        }

        // Tapered tubes follow each trunk, fork and bough.
        void Limb(Vector3 from, Vector3 to,float baseR,float tipR,Color color,int sides=5)
        {
            Vector3 axis=(to-from).normalized;
            Vector3 a=Vector3.Cross(axis,Abs(axis.y)>.8f?Vector3.forward:Up).normalized;
            Vector3 b=Vector3.Cross(axis,a);
            int first=trees.Count;
            for(int j=0;j<sides;j++)
            {
                float angle=2*PI*j/sides;
                Vector3 n=a*Cos(angle)+b*Sin(angle);
                Color tone=color*(.94f+.06f*Cos(3*angle));
                trees.Put(from+n*baseR,n,tone*.9f,Bark);
                trees.Put(to+n*tipR,n,tone,Bark);
                int i=first+j*2,k=first+(j+1)%sides*2;
                trees.Quad(i,k,i+1,k+1);
            }
        }

        void Conifer(Vector3 p,float h,bool pine)
        {
            Color bark=Ink(0x806055);
            Vector3 shift=Dir(R(0,6.28f))*R(.016f,.05f);
            Vector3 top=p+(Up+shift)*h;
            Limb(p-Up,top,h*.027f,h*.002f,bark,9);
            for(int i=0;i<5;i++)
            {
                Vector3 d=Dir(i*Spiral);
                Limb(p+Up*h*.077f,p+d*h*.062f-Up*.51f,h*.022f,h*.008f,bark,5);
            }
            int levels=pine?10:12;
            float turn=R(0,PI*2);
            Color baseColor=map.dwarf?Ink(0x387271):pine?Ink(0x27694a):Ink(0x275f43);
            Color light=map.dwarf?Ink(0x9fdcb8):pine?Ink(0x8ec054):Ink(0x96b853);
            for(int layer=0;layer<levels;layer++)
            {
                float u=layer/(float)levels;
                float ht=Lerp(pine?.33f:.24f,.98f,u);
                int count=RoundToInt(10-4*u);
                float radius=h*(.033f+(pine?.213f:.202f)*Pow(1-u,.81f));
                float droop=(pine?-.17f:-.33f)+u*.47f;
                for(int limb=0;limb<count;limb++)
                {
                    float a=turn+layer*Spiral+2*PI*(limb+R(-.16f,.16f))/count;
                    float length=radius*R(.83f,1.1f);
                    Vector3 d=Dir(a), side=Across(d), root=Vector3.Lerp(p,top,ht+R(-.022f,.022f));
                    var end=root+(d+Up*(droop+R(-.08f,.07f)))*length;
                    int ix=Index(end.x,end.z);
                    if(ix>=0&&occupied[ix])end=Vector3.Lerp(root,end,.45f);
                    Limb(root,end,h*.0065f*(1-.58f*u),.036f,bark,4);
                    Color tint=Color.Lerp(baseColor,light,.03f+u*.66f);
                    for(int j=0;j<7;j++)
                    {
                        float fork=(j/2)*.21f+.05f;
                        float sign=j%2==0?-1:1;
                        float size=length*(.62f-.37f*fork);
                        var anchor=Vector3.Lerp(root,end,fork);
                        Vector3 outwards=j==6?d:(d*.74f+side*sign*(.68f-fork*.37f)).normalized;
                        var tip=anchor+(outwards+Up*(droop-.08f+R(-.07f,.08f)))*size;
                        var n=(outwards*.55f+Up).normalized;
                        float rank=R();
                        var col=Color.Lerp(tint,light,.21f*fork+.14f*rank);
                        trees.Spray(anchor,tip,Across(outwards)*size*.43f,n,col,Pine,Needles,rank,size*.062f);
                        // Raised inner spray fans give each limb a ridged silhouette.
                        if(j%2==0)trees.Spray(anchor,tip+Up*size*.18f,(Across(outwards)-Up*.63f*sign)*size*.36f,
                            n,col*1.08f,Pine,Needles,rank,size*.065f);
                    }
                }
            }
            for(int i=0;i<4;i++)
                trees.Spray(top-Up*h*.11f,top+Up*h*.023f,Dir(i*PI/4)*h*.039f,Up,light,Pine,Needles,R(),.41f);
        }

        // Paired leaf fans bend around a lobe. Several offset lobes follow
        // independent forks of the trunk, leaving a woody skeleton in winter.
        void Lobe(Vector3 center,float radius,Color tint,bool deciduous,float group)
        {
            int rows=deciduous?4:3;
            int kind=deciduous?Crown:Bush;
            float phase=R(0,2*PI);
            for(int l=0;l<rows;l++)
            {
                int count=11-l*2;
                float pitch=Lerp(-.88f,1.22f,l/(float)(rows-1));
                for(int j=0;j<count;j++)
                {
                    Vector3 radial=Dir(j*PI*2/count+phase+Spiral*l);
                    Vector3 side=Across(radial);
                    Vector3 n=radial*Cos(pitch)+Up*Sin(pitch);
                    Vector3 mid=center+n*radius*R(.56f,.8f);
                    Vector3 axis=(Up*Cos(pitch)-radial*Sin(pitch))*radius*.625f;
                    var color=tint*R(.86f,1.11f)*(.84f+.22f*n.y);
                    var seed=deciduous?.46f*group+.54f*R():group;
                    trees.Spray(mid-axis,mid+axis,side*radius*.59f,n+Up*.38f,color,
                                kind,LeafSpray,seed,radius*.076f);
                }
            }
        }

        void Orchard(Vector3 p,float h,string tone)
        {
            var bark=Ink(0x8a5843);
            var col=Ink(tone=="violet"?0xa090c7:tone=="golden"?0xd2c562:tone=="fresh"?0x80ba54:0x66a74b);
            var fork=p+(Up+Dir(R(0,6.28f))*.08f)*h*.37f;
            var crown=fork+Up*h*.44f;
            Limb(p-Up,fork,h*.035f,h*.025f,bark,8);
            Limb(fork-Up*.45f,crown,h*.025f,h*.004f,bark,7);
            for(int i=0;i<8;i++)
            {
                float u=i/8f,a=i*Spiral;
                Vector3 radial=Dir(a);
                var start=Vector3.Lerp(fork,crown,u);
                var mid=start+(radial*.11f+Up*.079f)*h*(1-.6f*u);
                var end=mid+(radial*.085f+Up*.13f)*h*(1-.32f*u);
                int ix=Index(end.x,end.z);
                if(ix>=0&&occupied[ix])continue;
                Limb(start,mid,h*.017f,h*.011f,bark);
                Limb(mid,end,h*.011f,h*.004f,bark);
                float tint=R();
                var leaf=col*(.89f+.27f*u);
                Lobe(end,h*R(.132f,.177f),leaf,true,tint);
                for(int j=-1;j<=1;j+=2)
                {
                    var tip=end+(Across(radial)*j*.087f+Up*R(-.07f,.086f))*h;
                    var basePos=Vector3.Lerp(mid,end,.62f);
                    var elbow=Vector3.Lerp(basePos,tip,.55f)+Up*h*.026f;
                    Limb(basePos,elbow,h*.006f,h*.003f,bark,4);
                    Limb(elbow,tip,h*.003f,h*.0011f,bark,4);
                    Lobe(tip,h*R(.086f,.118f),leaf*R(.92f,1.1f),true,tint);
                }
                for(int k=0;k<16;k++)
                {
                    var pt=end+Dir(R(0,PI*2))*R(0,h*.18f);
                    if(!Clear(pt.x,pt.z))continue;
                    float rise=pt.y-map.Height(pt.x,pt.z);
                    pt.y+=.18f-rise;
                    Vector3 d=Dir(R(0,PI*2));
                    var leafColor=Color.Lerp(Ink(0xbd4d23),Ink(0xffc742),R());
                    if(k<4)
                        ground.Spray(pt,pt+d*.65f+Up*.61f,Across(d)*.41f,Up,leafColor,Falling,LeafSpray,R(),rise);
                    else
                        ground.Spray(pt,pt+d*.81f,Across(d)*.44f,Up,leafColor,Litter,LeafSpray,R(),0);
                }
            }
        }

        void Hedge(Vector3 p,float r,string tone)
        {
            Color color=Color.Lerp(Ink(0x5a9d52),Ink(0xb4c849),R());
            float seed=R();
            Lobe(p+Up*r*.5f,r,color,false,seed);
            for(int i=0;i<3;i++)
            {
                var d=Dir(i*Spiral+seed*6.28f);
                var loc=p+d*r*.64f+Up*r*.34f;
                Lobe(loc,r*.65f,color*R(.79f,1.02f),false,seed);
                if(!string.IsNullOrEmpty(tone))
                {
                    Vector3 v=loc+Up*r*.58f;
                    trees.Spray(v-d*.61f,v+d*.61f,Across(d)*.61f,Up,FlowerColor(tone),Bloom,Petals,R(),.12f);
                }
            }
        }

        void GemBed(Vector3 p,float r,string tone)
        {
            bool purple=tone=="pink" || R() < .26f;
            Color side=Ink(purple?0xa265dc:0x22bdca);
            Color top=Ink(purple?0xffb6ec:0xafffea);
            float phase=R(0,PI*2);
            for(int i=0;i<8;i++)
            {
                var d=Dir(i*Spiral+phase);
                var start=p+d*r*(i==0?0:R(.21f,.64f))-Up;
                float len=r*(i==0?2.44f:R(.83f,1.94f));
                var end=start+(Up+d*(i==0?.04f:R(.13f,.48f)))*len;
                float width=r*R(.107f,.232f);
                var tip=end+Up*width*1.47f;
                for(int j=0;j<6;j++)
                {
                    Vector3 a=Dir(j*PI/3+phase),b=Dir((j+1)*PI/3+phase);
                    var n=(a+b).normalized;
                    var band=side*R(.66f,1.12f);
                    int k=trees.Count;
                    trees.Put(start+a*width,n,band*.33f,Crystal);trees.Put(start+b*width,n,band*.36f,Crystal);
                    trees.Put(end+a*width,n,band,Crystal);trees.Put(end+b*width,n,band,Crystal);
                    trees.Put(tip,n+Up,top,Crystal);
                    trees.Quad(k,k+1,k+2,k+3);
                    trees.Triangle(k+2,k+3,k+4);
                }
            }
        }

        Color FlowerColor(string tone)=>Ink(tone=="violet"?0xaa8bf5:tone=="yellow"?0xffdc60:tone=="pink"?0xffabbd:0xfff8eb);
        void Daisy(Vector3 p,string tone,float h)
        {
            var d=Dir(R(0,PI*2));
            var stem=p+(Up+d*.28f)*h;
            var bud=FlowerColor(tone);
            ground.Spray(p,stem,Across(d)*.058f,Up,Ink(0x67954a),Grass,Solid,R(),.4f);
            Vector3 right=Across(d)*.59f,along=(d*.79f+Up*.55f)*.59f;
            ground.Spray(stem-along,stem+along,right,Up-d*.4f,bud,Bloom,Petals,R(),.39f);
        }

        void Meadow()
        {
            float spacing=map.dwarf?4.5f:1.36f;
            float endX=map.x0+(map.nx-1)*map.step, endZ=map.z0+(map.nz-1)*map.step;
            for(float z=map.z0;z<endZ;z+=spacing)
            for(float x=map.x0;x<endX;x+=spacing)
            {
                float a=x+spacing*R(), b=z+spacing*R();
                if(!Clear(a,b))continue;
                float thicket=PerlinNoise(a*.052f,b*.052f);
                float height=R(.72f,1.33f)*(.82f+thicket*1.75f);
                float soil=map.Height(a,b);
                if(Abs(soil-map.Height(a+1,b))>.82f || Abs(soil-map.Height(a,b+1))>.82f)continue;
                Vector3 p=new Vector3(a,soil-.21f,b);
                Color grass=map.dwarf?Ink(0x487775):Color.Lerp(Ink(0x659b44),Ink(0xcdd659),thicket);
                var dir=Dir(R(0,PI*2));
                for(int i=0;i<2;i++)
                {
                    ground.Spray(p,p+(Up+dir*.25f)*height,Across(dir)*1.51f,Up+dir*.55f,grass*R(.9f,1.09f),
                                 Grass,Blades,thicket,height*.27f);
                    dir=Across(dir);
                }
                if(!map.dwarf && R()<.012f)Daisy(p,"white",height+.22f);
            }
        }
    }
}
