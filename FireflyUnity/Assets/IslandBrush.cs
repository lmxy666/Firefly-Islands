using UnityEngine;
using System;
using System.IO;
using System.Collections.Generic;
using static UnityEngine.Mathf;
using V=UnityEngine.Vector3;
public sealed partial class IslandGame {
    [Serializable] public class Edit {public int type; public float x,z,bx,bz,size; public int seed; }
    [Serializable] class Snapshot {
        public string world;
        public Edit[] edits;
        public float hour,days,snow,ice,shed;
        public int season,speed;
        public bool rain;
    }
    List<Edit> history=new List<Edit>();
    string SaveName=>Path.Combine(Application.persistentDataPath,data.world+"-v1.json");
    V? pending;
    int lastTool;
    bool blocked;
    void Restore(){
        blocked=false;
        if(!File.Exists(SaveName))return;
        try{
            var save=JsonUtility.FromJson<Snapshot>(File.ReadAllText(SaveName));
            if(save.world!=data.world||save.edits==null)throw new InvalidDataException();
            history.AddRange(save.edits);
            foreach(var edit in history)Apply(edit);
            hour=save.hour;dayCount=save.days;season=save.season;speed=save.speed;
            rain=save.rain;snow=save.snow;shed=save.shed;ice=save.ice;
        }catch(Exception ex){
            Debug.LogWarning("Cannot load edits "+ex.Message);
            blocked=true;Notify("存档读取失败，已保护原文件");
        }
    }
    public void Save(){
        if(bench||Option("-verify")!=null)return;
        if(blocked){Notify("存档读取失败，已暂停写入");return;}
        try{
            Directory.CreateDirectory(Application.persistentDataPath);
            string dest=SaveName;
            string json=JsonUtility.ToJson(new Snapshot{world=data.world,edits=history.ToArray(),hour=hour,days=dayCount,
                rain=rain,snow=snow,ice=ice,shed=shed,season=season,speed=speed});
            File.WriteAllText(dest+".tmp",json);
            if(File.Exists(dest))File.Replace(dest+".tmp",dest,dest+".bak");else File.Move(dest+".tmp",dest);
            Notify("已保存到本机");
        } catch(Exception ex){Debug.LogWarning(ex);Notify("保存失败，请检查可用空间");}
    }
    public void Undo(){
        pending=null;
        if(history.Count==0){Notify("没有可撤销的操作");return;}
        history.RemoveAt(history.Count-1);
        data=JsonUtility.FromJson<IslandData>(File.ReadAllText(Path.Combine(Application.streamingAssetsPath,data.world+".json")));
        foreach(var edit in history)Apply(edit);
        Rebuild(0);Save();Notify("已撤销");
    }
    static void Add(ref IslandItem[] array,IslandItem item){
        int length=array.Length;Array.Resize(ref array,length+1);array[length]=item;
    }
    void Apply(Edit e){
        var d=data;
        float r=e.size,x=e.x,z=e.z;
        var item=new IslandItem{x=x,z=z,y=d.Height(x,z),r=r,id=100000+e.seed,height=r};
        switch(e.type){
            case 1:
                item.kind=d.dwarf||e.seed%2==0?"fir":"blossom";item.height=r*5.4f;item.tone="fresh";Add(ref d.trees,item);break;
            case 2: case 3:
                item.kind=e.type==2?"bush":"flower";item.tone=e.type==2?"green":"white";
                if(e.type==2||d.dwarf)Add(ref d.bushes,item);else Add(ref d.flowers,item);break;
            case 4:
                item.kind=d.dwarf?"basalt":"ore";item.height=r*(d.dwarf?2:1);Add(ref d.rocks,item);break;
            case 5: case 6:
                float endY=d.Height(e.bx,e.bz);
                var delta=new Vector2(e.bx-x,e.bz-z);
                for(int j=0;j<d.nz;j++)for(int i=0;i<d.nx;i++){
                    int k=j*d.nx+i;
                    if(d.edge[k]<1)continue;
                    Vector2 offset=new Vector2(d.x0+i*d.step-x,d.z0+j*d.step-z);
                    float t=Clamp01(Vector2.Dot(offset,delta)/Max(.001f,delta.sqrMagnitude));
                    float f=SmoothStep(0,1,InverseLerp(r,.55f*r,(offset-t*delta).magnitude));
                    if(f<=0)continue;
                    if(e.type==5)d.road[k]=Max(d.road[k],f);
                    else{
                        float depth=f*1.12f;
                        d.y[k]=Lerp(d.y[k],Lerp(item.y,endY,t)-depth,f);
                        d.water[k]=Max(d.water[k],depth);d.road[k]=0;
                    }
                }
                break;
            case 7:item.kind="fire";Add(ref d.fires,item);break;
            case 8:item.kind=d.dwarf?"dwarf":"human";Add(ref d.residents,item);break;
            case 9: case 10:
                item.kind=e.type==10?"round":"square";
                item.w=Max(7,r*1.8f);item.d=e.type==10?item.w:Max(6,r*1.43f);
                item.wall=e.type==10?24:16;item.roof=item.w*1.06f;item.crown=.52f;
                item.finish=d.dwarf?"stone":"timber";item.paint="natural";item.tiles=d.dwarf?"copper":"clay";
                item.doors=new[]{new Door{side=0,s=e.type==10?0:item.w,width=2.8f,spring=6,half=2.8f,landing=1.5f,x=x,y=item.y,z=z+item.d,nz=1}};
                item.windows=new[]{new Window{side=1,u=.5f,h=.51f,surface="wall"},new Window{side=3,u=.5f,h=.51f,surface="wall"},new Window{side=2,u=.5f,h=.52f,surface="wall"}};
                Add(ref d.houses,item);break;
            case 11: case 12:
                item.bx=e.bx;item.bz=e.bz;item.by=d.Height(item.bx,item.bz);
                item.kind=d.dwarf?"stone":"wood";
                item.width=e.type==12?Max(6,r*1.6f):d.dwarf?2:1;
                item.height=e.type==12?3.5f:d.dwarf?10:3.8f;
                if(e.type==11)Add(ref d.fences,item);else Add(ref d.bridges,item);
                break;
        }
    }
    void Brush(){
        if(tool!=lastTool){pending=null;lastTool=tool;}
        if(tool==0)return;
        bool stroke=tool==5||tool==6,span=tool>=11;
        bool down=Input.GetMouseButtonDown(0);
        if(!down&&!(stroke&&Input.GetMouseButtonUp(0)&&pending.HasValue))return;
        RaycastHit hit;
        if(!Physics.Raycast(eye.ScreenPointToRay(Input.mousePosition),out hit,2400)){
            pending=null;Notify("请选择岛上的地面");return;
        }
        var p=hit.point;
        if(data.Edge(p.x,p.z)<.5f){pending=null;Notify("请在岛内落笔");return;}
        if((span&&!pending.HasValue)||(stroke&&down)){
            pending=p;
            if(span)Notify("再点一下另一端");
            return;
        }
        var a=pending??p;pending=null;
        if(span&&V.Distance(a,p)<3){Notify("两端太近了");return;}
        if(data.Water(p.x,p.z)>.14f&&tool!=6){Notify("请在干燥的地面放置");return;}
        if(tool==1||tool==8||tool==9||tool==10){
            float extent=tool>=9?Max(7,1.8f*radius):tool==1?radius*.5f:1;
            foreach(var h in data.houses)
                if(Abs(h.x-p.x)<h.w+extent&&Abs(h.z-p.z)<h.d+extent){
                    Notify("这里已有建筑");return;
                }
        }
        var edit=new Edit{type=tool,x=a.x,z=a.z,bx=p.x,bz=p.z,size=radius,seed=history.Count+1};
        Apply(edit);history.Add(edit);Rebuild(tool);Save();
        Notify("已放置   Ctrl + Z 撤销");
    }
    System.Collections.IEnumerator Verify(){
        speed=0;
        string dir=Option("-verify");
        Directory.CreateDirectory(dir);
        yield return new WaitForSecondsRealtime(2);
        ScreenCapture.CaptureScreenshot(Path.Combine(dir,"unity-ui.png"));
        yield return new WaitForSecondsRealtime(.5f);
        tool=1;var r=data.residents[0];
        var e=new Edit{type=1,x=r.x+4,z=r.z+3,size=5,seed=1};history.Add(e);Apply(e);Rebuild(1);
        yield return null;Undo();tool=0;
        season=2;
        yield return new WaitForSecondsRealtime(2.7f);
        ScreenCapture.CaptureScreenshot(Path.Combine(dir,"unity-autumn.png"));
        yield return new WaitForSecondsRealtime(.5f);
        Walk();Debug.Log("Walk: "+walking);
        yield return new WaitForSecondsRealtime(.8f);
        ScreenCapture.CaptureScreenshot(Path.Combine(dir,"unity-walk.png"));
        yield return new WaitForSecondsRealtime(.5f);
        ExitMode();Fly();Debug.Log("Flight: "+flying);
        yield return new WaitForSecondsRealtime(.8f);
        ScreenCapture.CaptureScreenshot(Path.Combine(dir,"unity-flight.png"));
        yield return new WaitForSecondsRealtime(.5f);
        ExitMode();SwitchWorld();season=3;speed=60;hour=4.4f;rain=true;
        yield return new WaitForSecondsRealtime(3.5f);
        ScreenCapture.CaptureScreenshot(Path.Combine(dir,"unity-winter.png"));
        yield return new WaitForSecondsRealtime(1);
        Debug.Log("Smoke test finished");Application.Quit();
    }
}
