using UnityEngine;
using UnityEngine.Rendering;
using System.Collections.Generic;
using static UnityEngine.Mathf;
using V=UnityEngine.Vector3;
using C=UnityEngine.Color;

public class IslandLandscape {
    class Batch {
        public List<V> v=new List<V>();
        public List<Color32> c=new List<Color32>();
        public List<int> ix=new List<int>();
        public int Add(V a,C col){v.Add(a); c.Add(col); return v.Count-1;}
        public void Face(int a,int b,int d){ix.Add(a);ix.Add(b);ix.Add(d);}
        public void Tri(V a,V b,V d,C col){Face(Add(a,col),Add(b,col),Add(d,col));}
        public void Quad(V a,V b,V d,V e,C col){
            int i=Add(a,col);Add(b,col);Add(d,col);Add(e,col);Face(i,i+1,i+2);Face(i,i+2,i+3);
        }
        public void Beam(V a,V b,float width,float h,C col){
            V x=V.Cross(V.up,b-a).normalized*width*.5f,u=V.up*h*.5f;
            Quad(a-x+u,b-x+u,b+x+u,a+x+u,col);
            Quad(a+x-u,b+x-u,b-x-u,a-x-u,col);
            Quad(a-x-u,b-x-u,b-x+u,a-x+u,col);
            Quad(a+x+u,b+x+u,b+x-u,a+x-u,col);
            Quad(a-x+u,a+x+u,a+x-u,a-x-u,col);
            Quad(b-x-u,b+x-u,b+x+u,b-x+u,col);
        }
        public void Post(V p,float w,float h,C col){
            Beam(p+V.up*h*.5f-V.forward*w*.5f,p+V.up*h*.5f+V.forward*w*.5f,w,h,col);
        }
        public void Draw(Transform parent,string name,Material mat,bool solid=true){
            if(ix.Count==0)return;
            var mesh=new Mesh{name=name,indexFormat=IndexFormat.UInt32};
            mesh.SetVertices(v);mesh.SetColors(c);mesh.SetTriangles(ix,0);
            mesh.RecalculateNormals();
            var go=new GameObject(name);go.transform.SetParent(parent,false);
            go.AddComponent<MeshFilter>().sharedMesh=mesh;
            var renderer=go.AddComponent<MeshRenderer>();renderer.sharedMaterial=mat;
            renderer.shadowCastingMode=solid?ShadowCastingMode.TwoSided:ShadowCastingMode.Off;
            if(solid)go.AddComponent<MeshCollider>().sharedMesh=mesh;
        }
    }
    static C Ink(int rgb,float a=1)=>new C(((rgb>>16)&255)/255f,((rgb>>8)&255)/255f,(rgb&255)/255f,a);
    static C Tone(C col,float t){return new C(col.r*t,col.g*t,col.b*t,col.a);}
    static float Hash(float x,float z)=>Mathf.Repeat(Sin(x*52.11f+z*41.7f)*7421f,1);
    static readonly V up=V.up;
    static void Boulder(Batch m,V p,float r,float h,C tint,float seed){
        const int count=8;
        V prev=V.zero,prevTop=V.zero;
        V apex=p+new V(r*.15f,h,r*.09f);
        for(int i=0;i<=count;i++){
            var a=2*PI*(i%count)/count+seed;
            V dir=new V(Cos(a),0,Sin(a));
            float k=Hash(seed,i%count);
            V shoulder=p+dir*r*(.65f+k*.26f)+up*h*(.52f+.27f*k);
            V foot=p+dir*r*(.81f+.25f*k)-up*h*.25f;
            if(i>0){
                m.Tri(prevTop,apex,shoulder,Tone(tint,.97f+.07f*k));
                m.Quad(prev,prevTop,shoulder,foot,Tone(tint,.76f+.23f*k));
                m.Tri(prev,foot,p-up*h*.62f,Tone(tint,.66f));
            }
            prev=foot;prevTop=shoulder;
        }
    }
    public static void Ground(Transform root,IslandData d,Material surface,Material water){
        var land=new Batch();var lake=new Batch();var coast=new Batch();
        int nx=d.nx,nz=d.nz;
        for(int z=0;z<nz;z++)for(int x=0;x<nx;x++){
            int i=z*nx+x;
            float u=d.x0+x*d.step,v=d.z0+z*d.step;
            var p=new V(u,d.y[i],v);
            float f=.7f*PerlinNoise(u*.066f,v*.066f)+.3f*PerlinNoise(u*.39f,v*.39f);
            C grass=d.dwarf?C.Lerp(Ink(0x413945),Ink(0x868492),f):C.Lerp(Ink(0x5b924a,.8f),Ink(0xb4cf62,.8f),f);
            C soil=Tone(Ink(d.dwarf?0xaa8062:0xe4ad76,.94f),.87f+.27f*f);
            grass=C.Lerp(grass,soil,Max(SmoothStep(0,1,d.road[i]),Clamp01(d.water[i]*5)));
            if(d.edge[i]<0)grass=Ink(d.dwarf?0x575465:0x714337);
            land.Add(p,grass);
            lake.Add(p+up*(d.water[i]+.09f),new C(Clamp01(d.water[i]),0,0));
        }
        void Triangle(int a,int b,int c){
            bool A=d.edge[a]>=0,B=d.edge[b]>=0,D=d.edge[c]>=0;
            if(!A&&!B&&!D)return;
            if(d.water[a]+d.water[b]+d.water[c]>.01f)lake.Face(a,b,c);
            if(A&&B&&D){land.Face(a,b,c);return;}
            // Clip each shoreline triangle analytically to keep the island's smooth outline.
            if(B==D)Border(a,b,c,A);else if(D==A)Border(b,c,a,B);else Border(c,a,b,D);
        }
        int Crossing(int i,int j){
            float t=d.edge[i]/(d.edge[i]-d.edge[j]);
            return land.Add(V.Lerp(land.v[i],land.v[j],t),land.c[d.edge[i]>=0?i:j]);
        }
        void Border(int a,int b,int c,bool inside){
            int ab=Crossing(a,b),ac=Crossing(a,c);
            if(inside)land.Face(a,ab,ac);
            else{land.Face(ab,b,c);land.Face(ab,c,ac);}
            V p=land.v[ab],q=land.v[ac],a0=p,b0=q;
            a0.y=b0.y=d.dwarf?-4:-8;
            coast.Quad(p,q,b0,a0,Ink(d.dwarf?0x534652:0x745048));
            if(!d.dwarf){
                coast.Quad(a0,b0,b0-up*8,a0-up*8,Ink(0x49466a));
                if(Hash(p.x,p.z)<.125f)Boulder(coast,a0-up*3,6+4*Hash(p.z,p.x),9,Ink(0x645e85),p.x);
            }
        }
        for(int j=0;j<nz-1;j++)for(int i=0;i<nx-1;i++){
            int a=j*nx+i;
            Triangle(a,a+nx,a+1);Triangle(a+1,a+nx,a+nx+1);
        }
        land.Draw(root,"Meadow",surface);
        coast.Draw(root,"Island rim",surface);
        lake.Draw(root,d.dwarf?"Magma":"Millpond",water,false);
    }
    public static void Mountains(Transform parent,IslandData d,Material mat){
        var s=d.scenery;if(s==null||s.Length==0)return;
        var mountain=new Batch();
        for(int i=0;i+10<s.Length;i+=11){
            int k=RoundToInt(s[i]*100);
            int rgb=k==1787?0x555769:k==1794?0xdbebff:k==1612?0x302f3e:k==1622?0x62697b:
                k==1725?0xe8a04b:k==1654?0xb36c48:k==1740?0x64e8ff:k==1665||k==1775?0xff6113:
                k==1760?0x962f33:k==1632?0x282334:0x696479;
            C col=Tone(Ink(rgb,k==1665||k==1775||k==1740?.5f:1),1+s[i+1]);
            mountain.Tri(new V(s[i+2],s[i+3],s[i+4]),new V(s[i+5],s[i+6],s[i+7]),new V(s[i+8],s[i+9],s[i+10]),col);
        }
        mountain.Draw(parent,"High pass",mat);
    }
    public static void Features(Transform parent,IslandData d,Material mat){
        var m=new Batch();
        foreach(var r in d.rocks)Boulder(m,new V(r.x,r.y,r.z),r.r,Max(1,r.height),Ink(d.dwarf?0x626071:0x8b869e),r.x);
        foreach(var f in d.fires){
            V p=new V(f.x,f.y,f.z);
            for(int i=0;i<10;i++)Boulder(m,p+new V(Cos(.6283f*i),0,Sin(.6283f*i))*3.2f,1.25f,1.45f,Ink(0x76687b),i);
            for(int i=0;i<5;i++)Boulder(m,p+new V(Cos(i*2),0,Sin(i*2))*1.14f,1.46f,2.25f+Hash(i,f.z)*3,Ink(i%2==0?0xffac39:0xff631a,.5f),i);
        }
        foreach(var f in d.fences){
            bool stone=f.kind=="stone";
            var a=new V(f.x,f.y,f.z);var b=new V(f.bx,f.by,f.bz);
            float w=f.width,h=f.height;
            C dark=Ink(stone?(d.dwarf?0x484656:0x9e8a87):0x905439),light=Ink(stone?(d.dwarf?0xbd8750:0xd2b9a3):0xc48558);
            if(stone){
                m.Beam(a+up*(h*.5f-1),b+up*(h*.5f-1),w,h+2,dark);
                m.Beam(a+up*h,b+up*h,w+.5f,.68f,light);
            } else for(int j=1;j<=2;j++)m.Beam(a+up*h*j*.36f,b+up*h*j*.36f,.58f,.58f,light);
            int n=Max(1,RoundToInt(V.Distance(a,b)/(stone?4:6)));
            for(int i=0;i<n;i++){
                V p=V.Lerp(a,b,(float)i/n);
                m.Post(p+up*(stone?h:-.64f),stone?w+.13f:1.1f,stone?1.53f:h+.64f,dark);
            }
        }
        foreach(var bridge in d.bridges){
            var a=new V(bridge.x,bridge.y,bridge.z);var b=new V(bridge.bx,bridge.by,bridge.bz);
            float width=bridge.width;
            var side=V.Cross(up,b-a).normalized*(width*.48f);
            V Point(float t)=>V.Lerp(a,b,t)+up*(4*t*(1-t)*bridge.height-.24f);
            C timber=Ink(d.dwarf?0x575667:0x8b543d),trim=Ink(d.dwarf?0xd09844:0xb77852);
            int count=Max(4,RoundToInt(V.Distance(a,b)/6)*4);
            for(int i=0;i<count;i++){
                var p=Point((float)i/count);var q=Point((float)(i+1)/count);
                m.Beam(p,q,width,1.08f,Tone(timber,.92f+.18f*Hash(i,a.z)));
                for(int sign=-1;sign<=1;sign+=2){
                    var rail=side*sign;
                    m.Beam(p+rail+up*3.5f,q+rail+up*3.5f,.47f,.51f,trim);
                    if(i%4==0)m.Post(p+rail,.8f,4.1f,trim);
                    if(i%12==4)m.Post(p+rail*.76f-up*10,1.49f,10,Ink(0x847576));
                }
            }
        }
        m.Draw(parent,"Bridges, outcrops and walls",mat);
    }
}
