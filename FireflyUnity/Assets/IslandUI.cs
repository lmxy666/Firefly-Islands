using UnityEngine;
using static UnityEngine.Mathf;

/// <summary>Immediate-mode overlay in logical pixels. The toolbar atlas is
/// generated once, with the same hand-inked silhouettes in either world.</summary>
public sealed class IslandUI
{
    static Color C(int hex,float a=1) => new Color32((byte)(hex>>16),(byte)(hex>>8),(byte)hex,(byte)(a*255));
    static readonly Color Ink=C(0x252235), Cream=C(0xffefce), Muted=C(0xc4c5d3),
                          Gold=C(0xffcf84), Panel=C(0x302e43,.97f), Shadow=C(0x16182f,.26f);
    static readonly int[] Tones={0x7eaea1,0xe0ac59,0x80a575,0xb3a4df,0x8b96c5,0x80a870,0x8895c1,
                                 0x9f717d,0x80abb5,0xa0bd97,0xc5a476,0x8b9fc4,0x7ea5aa};
    static readonly string[] Names={"浏览","树木","灌木","花丛","石块","小路","水面","篝火","居民","方楼","圆楼","围栏","木桥"};
    static readonly string[] Seasons={"自动","春","夏","秋","冬"};
    static readonly int[] Speeds={0,1,5,20,60};
    static readonly string[] Rates={"暂停","1×","5×","20×","60×"};
    static readonly int[] Tints={0xbde992,0x81d7be,0xffb575,0xabe1fc};
    static readonly string[] ClockLabels={"午夜","清晨","正午","傍晚"};
    static readonly float[] Hours={0,7,12,18};
    GUIStyle text;
    Font font;
    bool skyPanel,menu,stats;
    float unit=1,w,h;
    Rect[] blocks=new Rect[14];
    int blockCount;
    Texture2D[] icons;
    string hint;
    float hintX;
    public bool Over
    {
        get
        {
            if(GUIUtility.hotControl!=0)return true;
            Vector3 m=Input.mousePosition;
            var pos=new Vector2(m.x/unit,(Screen.height-m.y)/unit);
            for(int i=0;i<blockCount;i++)if(blocks[i].Contains(pos))return true;
            return false;
        }
    }
    void Protect(Rect r){if(blockCount<blocks.Length)blocks[blockCount++]=r;}
    void Round(Rect r,float radius,Color color)
    {
        GUI.DrawTexture(r,Texture2D.whiteTexture,ScaleMode.StretchToFill,true,0,color,0,radius);
    }
    void Plate(Rect r,Color col,float radius=15)
    {
        var s=r;s.y+=3;
        Round(s,radius,Shadow);Round(r,radius,Ink);
        Round(new Rect(r.x+1.55f,r.y+1.55f,r.width-3.1f,r.height-3.1f),radius-1,col);
    }
    void Label(Rect r,string s,int size,Color col,TextAnchor a=TextAnchor.MiddleCenter)
    {
        text.normal.textColor=col;text.alignment=a;text.fontSize=size;
        GUI.Label(r,s,text);
    }
    bool Hover(Rect r)=>r.Contains(Event.current.mousePosition);
    bool Button(Rect r,string s,bool on=false,int size=15)
    {
        bool hot=Hover(r);
        Round(r,9,on?Gold:hot?C(0x615b70):C(0x454355));
        Label(r,s,size,on?Ink:Cream);
        return GUI.Button(r,GUIContent.none,GUIStyle.none);
    }
    void Sprite(Rect r,int key)=>GUI.DrawTexture(r,icons[key],ScaleMode.ScaleToFit,true);
    string Title(int k,bool dwarf)
    {
        if(!dwarf)return Names[k];
        switch(k)
        {
            case 1:return "霜松";
            case 2:return "矿簇";
            case 3:return "晶簇";
            case 4:return "山岩";
            case 6:return "熔岩";
            case 8:return "矮人";
            case 9:return "要塞";
            case 10:return "守望塔";
            case 11:return "城墙";
            case 12:return "栈桥";
            default:return Names[k];
        }
    }

    public void Draw(IslandGame g)
    {
        if(g.data==null)return;
        if(text==null)
        {
            font=Font.CreateDynamicFontFromOSFont(new[]{"Microsoft YaHei UI","Microsoft YaHei","DengXian","SimHei","Arial"},22);
            text=new GUIStyle{font=font,clipping=TextClipping.Clip,richText=false};
            icons=new Texture2D[20];
            for(int j=0;j<icons.Length;j++)icons[j]=Icon.Make(j);
        }
        var before=GUI.matrix;
        unit=Min(1.65f,Screen.width/1140f,Screen.height/680f);
        w=Screen.width/unit;h=Screen.height/unit;
        GUI.matrix=Matrix4x4.Scale(new Vector3(unit,unit,1));
        blockCount=0;hint=null;
        if(g.walking||g.flying)
        {
            menu=skyPanel=false;
            Plate(new Rect(19,18,146,42),Panel,21);
            Label(new Rect(19,18,146,42),g.walking?"第一人称漫步":"驾驶飞艇",16,Cream);
            var exit=new Rect(w-167,18,148,42);
            Protect(exit);Plate(exit,Hover(exit)?C(0x554963):Panel,21);
            Label(exit,"返回小岛   Esc",15,Cream);
            if(GUI.Button(exit,GUIContent.none,GUIStyle.none))g.ExitMode();
            Round(new Rect(w*.5f-2,h*.5f-2,5,5),2.5f,Cream);
            float bw=g.walking?420:618;
            Rect bottom=new Rect((w-bw)*.5f,h-61,bw,38);
            Plate(bottom,Panel,19);
            Label(bottom,g.walking?"WASD  移动      鼠标环视      Shift  跑步      空格  跳跃":
                "W/S  前进后退      A/D  转向      空格  上升      Ctrl  下降      Shift  加速      鼠标环视",15,Cream);
        }
        else
        {
            World(g);
            Toolbar(g);
            Clock(g);
            if(!string.IsNullOrEmpty(g.status))
            {
                var r=new Rect(w*.5f-207,20,414,36);
                float width=Clamp(g.status.Length*16+48,142,r.width);
                r.x=w*.5f-width*.5f;r.width=width;
                Plate(r,Panel,18);Label(r,g.status,14,Cream);
            }
        }
        if(stats)
        {
            var r=new Rect(20,g.walking||g.flying?73:102,105,32);
            Round(r,16,Panel);Label(r,RoundToInt(g.Fps)+" FPS",14,Cream);
        }
        GUI.matrix=before;
    }

    void World(IslandGame g)
    {
        bool dwarf=g.data.dwarf;
        var badge=new Rect(20,19,187,66);
        Protect(badge);Plate(badge,Hover(badge)?C(0x494258):Panel,21);
        Round(new Rect(28,26,52,52),16,dwarf?C(0x9e7864):C(0x85afa1));
        Sprite(new Rect(33,31,42,42),dwarf?10:9);
        Label(new Rect(90,23,113,30),dwarf?"烬铁王座":"柳湾",18,Cream,TextAnchor.MiddleLeft);
        Label(new Rect(90,51,115,25),dwarf?"前往柳湾  ›":"前往烬铁王座  ›",13,Gold,TextAnchor.MiddleLeft);
        if(GUI.Button(badge,GUIContent.none,GUIStyle.none)){skyPanel=menu=false;g.SwitchWorld();}
        var modes=new Rect(20,h-72,205,49);
        Protect(modes);Plate(modes,Panel,18);
        if(Button(new Rect(28,h-65,91,35),"漫步   V"))g.Walk();
        if(Button(new Rect(125,h-65,92,35),"飞行   F"))g.Fly();
        var actions=new Rect(w-213,h-72,193,49);
        Protect(actions);Plate(actions,Panel,18);
        if(Button(new Rect(w-205,h-65,84,35),"撤销"))g.Undo();
        if(Button(new Rect(w-114,h-65,86,35),"保存",true))g.Save();
    }
    void Toolbar(IslandGame g)
    {
        bool dwarf=g.data.dwarf;
        float pitch=Min(68,(w-480)/13f);
        float size=pitch-7,top=h-49-size*.5f;
        float start=w*.5f-6.5f*pitch;
        Protect(new Rect(start,top-9,pitch*13,size+20));
        for(int k=0;k<13;k++)
        {
            bool chosen=g.tool==k;
            Rect box=new Rect(start+k*pitch+3.5f,top,size,size);
            bool hot=Hover(box);
            if(chosen||hot)box.y-=6;
            if(chosen)
            {
                float ext=3.5f;
                Round(new Rect(box.x-ext,box.y-ext,size+2*ext,size+2*ext),size*.4f,Cream);
            }
            Color tone=C(Tones[k]);
            if(dwarf)tone=Color.Lerp(tone,C(0x90706a),.26f);
            if(dwarf&&k==6)tone=C(0xad7065);
            if(hot)tone=Color.Lerp(tone,Cream,.23f);
            Plate(box,tone,size*.355f);
            Round(new Rect(box.x+5,box.y+4,size-10,size*.53f),size*.235f,C(0xffffff,.14f));
            int key=dwarf&&k==6?14:dwarf&&(k==3||k==2)?13:k;
            Sprite(new Rect(box.x+size*.105f,box.y+size*.087f,size*.79f,size*.79f),key);
            if(hot){hint=Title(k,dwarf);hintX=box.center.x;}
            if(GUI.Button(box,GUIContent.none,GUIStyle.none)){g.tool=chosen?0:k;skyPanel=menu=false;}
        }
        if(g.tool!=0)
        {
            string tip=g.tool>=11?"依次点选两端":g.tool==5||g.tool==6?"左键拖动":"左键放置";
            Rect panel=new Rect(w*.5f-172,top-67,344,43);
            Protect(panel);Plate(panel,Panel,17);
            Label(new Rect(panel.x+7,panel.y+1,75,41),Title(g.tool,dwarf),16,Gold);
            Label(new Rect(panel.x+76,panel.y+1,108,41),tip,14,Muted);
            if(Button(new Rect(panel.x+206,panel.y+6,40,31),"−",false,18))g.radius=Max(2,g.radius-1);
            Label(new Rect(panel.x+248,panel.y,44,43),RoundToInt(g.radius).ToString(),16,Cream);
            if(Button(new Rect(panel.x+294,panel.y+6,40,31),"+",false,18))g.radius=Min(12,g.radius+1);
        }
        if(hint!=null)
        {
            var tip=new Rect(hintX-38,top-(g.tool==0?53:108),76,33);
            Plate(tip,Panel,14);Label(tip,hint,15,Cream);
        }
    }

    void Clock(IslandGame g)
    {
        int season=g.season;
        if(season<0)
        {
            Vector4 weights=Shader.GetGlobalVector("_Seasons");
            season=0;
            for(int i=1;i<4;i++)if(weights[i]>weights[season])season=i;
        }
        Color accent=C(Tints[season]);
        int minute=FloorToInt(g.hour*60)%1440;
        var clock=new Rect(w-224,20,146,45);
        var gear=new Rect(w-66,20,46,45);
        Protect(clock);Protect(gear);
        Plate(clock,Hover(clock)?C(0x484457):Panel,22);
        var badge=new Rect(clock.x+9,28,29,29);
        Round(badge,14.5f,accent);Label(badge,Seasons[season+1],15,Ink);
        bool night=g.hour<6||g.hour>=18;
        Sprite(new Rect(clock.x+44,29,27,27),g.rain?(season==3?18:17):(night?16:15));
        Label(new Rect(clock.x+73,20,64,44),(minute/60).ToString("D2")+":"+(minute%60).ToString("D2"),18,Cream);
        Plate(gear,Hover(gear)?C(0x9894b5):C(0x77779c),17);
        Sprite(new Rect(gear.x+7,27,32,32),19);
        if(GUI.Button(clock,GUIContent.none,GUIStyle.none)){skyPanel=!skyPanel;menu=false;}
        if(GUI.Button(gear,GUIContent.none,GUIStyle.none)){menu=!menu;skyPanel=false;}
        if(!skyPanel&&!menu)return;
        Rect p=new Rect(w-334,78,314,skyPanel?305:235);
        Protect(p);Plate(p,Panel,19);
        float x=p.x+16,y=p.y+13;
        if(skyPanel)
        {
            Label(new Rect(x,y,282,27),"时间与天气",17,Cream,TextAnchor.MiddleLeft);
            Label(new Rect(x,y,282,27),g.speed==0?"已暂停":g.speed+" 倍速",14,accent,TextAnchor.MiddleRight);
            g.hour=GUI.HorizontalSlider(new Rect(x,y+38,282,22),g.hour,0,23.999f);
            for(int i=0;i<4;i++)if(Button(new Rect(x+72*i,y+60,66,30),ClockLabels[i],false,14))g.hour=Hours[i];
            for(int i=0;i<5;i++)if(Button(new Rect(x+57.6f*i,y+98,52,30),Rates[i],g.speed==Speeds[i],14))g.speed=Speeds[i];
            Round(new Rect(x,y+144,282,1),0,C(0xffffff,.15f));
            Label(new Rect(x,y+152,282,33),"四季",16,Cream,TextAnchor.MiddleLeft);
            Label(new Rect(x,y+152,282,33),g.season<0?"自动轮换":"固定季节",14,accent,TextAnchor.MiddleRight);
            for(int i=0;i<5;i++)if(Button(new Rect(x+57.6f*i,y+189,52,33),Seasons[i],g.season==i-1))g.season=i-1;
            if(Button(new Rect(x,y+238,137,36),"晴天",!g.rain))g.rain=false;
            if(Button(new Rect(x+145,y+238,137,36),season==3?"下雪":"下雨",g.rain))g.rain=true;
        }
        else
        {
            Label(new Rect(x,y,282,30),"视角与操作",17,Cream,TextAnchor.MiddleLeft);
            if(Button(new Rect(x,y+42,137,33),"恢复视角")){g.ResetView();menu=false;}
            if(Button(new Rect(x+145,y+42,137,33),"显示帧率",stats))stats=!stats;
            Label(new Rect(x,y+86,282,31),"右键旋转      中键平移      滚轮缩放",15,Muted,TextAnchor.MiddleLeft);
            Label(new Rect(x,y+119,282,31),"V  漫步       F  飞行       H  隐藏界面",15,Muted,TextAnchor.MiddleLeft);
            Round(new Rect(x,y+166,282,1),0,C(0xffffff,.15f));
            Label(new Rect(x,y+174,282,31),"Esc  返回小岛",15,Cream,TextAnchor.MiddleLeft);
        }
        var e=Event.current;
        if(e.type==EventType.MouseDown&&!Hover(p)&&!Hover(clock)&&!Hover(gear))menu=skyPanel=false;
    }

    sealed class Icon
    {
        const int N=96,Edge=0x2c233a,White=0xffefd4,Sun=0xffc45a,Wood=0xab684e,Green=0x568954;
        readonly Color32[] px=new Color32[N*N];
        void Fill(int x,int y,int color)
        {
            if(x>=0&&y>=0&&x<N&&y<N)px[x+(N-y-1)*N]=C(color);
        }
        void Dot(float x,float y,float r,int color)
        {
            for(int j=FloorToInt((y-r)*2);j<=(y+r)*2;j++)
            for(int i=FloorToInt((x-r)*2);i<=(x+r)*2;i++)
            {
                float dx=i*.5f-x,dy=j*.5f-y;
                if(dx*dx+dy*dy<r*r)Fill(i,j,color);
            }
        }
        void Disc(float x,float y,float r,int color)
        {
            Dot(x,y,r+1.6f,Edge);Dot(x,y,r,color);
        }
        void Stroke(float x,float y,float a,float b,float r,int color)
        {
            int n=CeilToInt(Max(Abs(x-a),Abs(y-b))*2)+1;
            for(int i=0;i<=n;i++)Dot(Lerp(x,a,(float)i/n),Lerp(y,b,(float)i/n),r,color);
        }
        void Rod(float x,float y,float a,float b,float r,int color)
        {
            Stroke(x,y,a,b,r+1.7f,Edge);Stroke(x,y,a,b,r,color);
        }
        void Shape(int color,params int[] v)
        {
            for(int y=0;y<N;y++)
            for(int x=0;x<N;x++)
            {
                bool fill=false;
                for(int i=0,j=v.Length-2;i<v.Length;j=i,i+=2)
                {
                    float a=v[i],b=v[i+1],c=v[j],d=v[j+1];
                    if((b>y*.5f)!=(d>y*.5f)&&x*.5f<(c-a)*(y*.5f-b)/(d-b)+a)fill=!fill;
                }
                if(fill)Fill(x,y,color);
            }
            for(int i=0,j=v.Length-2;i<v.Length;j=i,i+=2)Stroke(v[i],v[i+1],v[j],v[j+1],1.02f,Edge);
        }
        void Draw(int k)
        {
            switch(k)
            {
                case 0:
                    Disc(24,24,17,White);Dot(24,24,14,0x689798);
                    Shape(0xe68469,12,35,20,20,36,11,28,28);Shape(White,12,35,20,20,28,28);
                    Dot(24,24,2.1f,Edge);break;
                case 1:
                    Rod(24,27,24,41,3,Wood);
                    Shape(0x427363,4,35,24,12,44,35,35,37,24,35,13,37);
                    Shape(Green,8,26,24,6,40,26,30,26,24,28,15,25);
                    Shape(0x98bd5d,12,17,24,3,36,17,24,19);break;
                case 2:
                    Disc(16,28,11,Green);Disc(25,19,12,Green);Disc(33,28,10,Green);
                    Dot(17,28,9,Green);Dot(25,22,10,Green);Dot(27,29,7,Green);
                    for(int i=0;i<3;i++) {Disc(14+i*10,i==1?15:26,2.4f,White);Dot(14+i*10,i==1?15:26,1,Sun);}
                    break;
                case 3:
                    Rod(23,42,23,16,1.6f,Green);Shape(Green,22,39,10,36,7,28,19,31);
                    Shape(0x8aba4a,24,41,30,31,39,29,35,38);
                    for(int i=0;i<7;i++)Disc(23+Cos(i*PI*2/7)*10,18+Sin(i*PI*2/7)*10,5.3f,White);
                    Disc(23,18,6.2f,Sun);break;
                case 4:
                    Shape(0x9899c3,4,31,12,13,25,7,36,16,39,32,21,36);
                    Shape(0xd5c7df,4,31,12,13,25,7,30,15,18,19,13,29);
                    Shape(0x79759e,26,36,31,25,39,25,45,36,39,39,29,39);break;
                case 5:
                    Shape(0xefba81,4,42,15,32,30,24,30,21,17,16,16,11,28,4,34,5,24,12,36,17,39,23,35,29,24,35,20,42);
                    Dot(16,36,1,Wood);Dot(30,27,1.2f,Wood);break;
                case 6:case 14:
                    Disc(24,29,13,k==6?0x56c2c2:0xf18b3a);
                    Shape(k==6?0x56c2c2:0xf18b3a,11,27,24,4,37,27);
                    Dot(24,28,12.4f,k==6?0x56c2c2:0xf18b3a);
                    Stroke(17,25,20,19,1.6f,White);Dot(17,31,1.6f,White);
                    if(k==14)Shape(Sun,21,38,18,33,24,22,29,32,26,38);break;
                case 7:
                    Rod(8,39,38,31,2.7f,Wood);Rod(38,39,9,31,2.7f,Wood);
                    Shape(0xf17747,13,32,10,24,14,14,18,19,23,4,30,15,32,22,37,16,38,28,34,33,24,35);
                    Shape(Sun,19,32,18,25,23,18,30,28,27,33);break;
                case 8:
                    Shape(0xdf6b57,11,41,14,32,31,30,37,41);
                    Disc(24,23,12,0xffc989);Dot(20,25,1.6f,Edge);Dot(28,25,1.6f,Edge);
                    Shape(Sun,10,17,15,8,30,7,37,17);
                    Rod(7,18,40,18,2.5f,Sun);Disc(33,11,3,White);break;
                case 9:case 10:
                    if(k==10)Disc(24,34,11,0xddb692);
                    Shape(k==9?0xe7b68c:0xf7d7a4,11,19,37,19,37,39,11,39);
                    Shape(k==9?0xb582a5:0xbd7359,4,21,24,4,44,21,36,23,24,21,12,23);
                    Stroke(10,19,24,7,1.4f,White);
                    Rod(23,39,23,29,3.9f,Wood);Dot(25,34,1,Sun);
                    if(k==10){Stroke(12,23,12,38,2,0xb99486);Stroke(35,23,35,38,2,0xb99486);}
                    break;
                case 11:
                    Rod(13,8,13,41,3,Wood);Rod(34,8,34,41,3,Wood);
                    Rod(6,17,42,17,2.8f,0xe2a36c);Rod(6,30,42,30,2.8f,0xe2a36c);
                    for(int i=0;i<2;i++)for(int j=0;j<2;j++)Dot(13+i*21,17+j*13,1.25f,Edge);break;
                case 12:
                    Rod(8,13,8,34,2,Wood);Rod(40,13,40,34,2,Wood);
                    Shape(0xe3a574,3,25,12,20,24,18,36,20,45,25,45,32,33,26,24,25,15,26,3,32);
                    Stroke(4,38,41,38,2,0x8ad3df);break;
                case 13:
                    Shape(0x55d8e5,14,34,14,12,23,3,30,13,29,34,20,40);
                    Shape(0xabe9f1,14,12,23,3,25,12,21,18);
                    Shape(0x8b8bec,22,38,32,21,42,17,43,28,35,40);
                    Shape(0xb187df,7,35,5,22,16,26,21,39);break;
                case 15:
                    for(int j=0;j<8;j++) {float a=PI*j/4;Stroke(24+Cos(a)*15,24+Sin(a)*15,24+Cos(a)*20,24+Sin(a)*20,2.2f,Sun);}
                    Dot(24,24,11,Sun);break;
                case 16:
                    Dot(24,24,17,White);Dot(31,17,15,0x302e43);Dot(32,17,2.8f,Sun);break;
                case 17:
                    Dot(16,22,9,White);Dot(24,15,11,White);Dot(35,22,8,White);
                    for(int j=0;j<3;j++)Stroke(13+10*j,35,11+10*j,40,1.9f,0x89cce5);break;
                case 18:
                    for(int i=0;i<6;i++){float a=PI*i/3;Stroke(24,24,24+Cos(a)*18,24+Sin(a)*18,2f,0xa9d7ff);}
                    Dot(24,24,6,White);break;
                case 19:
                    for(int i=0;i<8;i++){float a=PI*i/4;Disc(24+Cos(a)*15,24+Sin(a)*15,4.3f,White);}
                    Dot(24,24,15.6f,White);Disc(24,24,6.6f,0x77779c);break;
            }
        }
        public static Texture2D Make(int k)
        {
            var p=new Icon();p.Draw(k);
            var tex=new Texture2D(N,N,TextureFormat.RGBA32,true){name="Tool "+k,filterMode=FilterMode.Trilinear};
            tex.SetPixels32(p.px);tex.Apply(true,true);
            return tex;
        }
    }
}
