using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Reflection;
using System.Text;
using System.Threading;
using System.Windows.Forms;

// Only serve files embedded at build time. Never resolve requests as file paths.
internal static class Firefly {
    const int Port = 18752;
    const string Url = "http://127.0.0.1:18752/firefly/";
    static readonly Assembly Game = Assembly.GetExecutingAssembly();
    static readonly HashSet<string> Files = new HashSet<string>(Game.GetManifestResourceNames(), StringComparer.Ordinal);
    static readonly Dictionary<string,string> Mime = new Dictionary<string,string> {
        {".js","text/javascript; charset=utf-8"}, {".css","text/css; charset=utf-8"},
        {".html","text/html; charset=utf-8"}, {".json","application/json"},
        {".woff2","font/woff2"}, {".mp3","audio/mpeg"}, {".svg","image/svg+xml"},
        {".jpg","image/jpeg"}, {".webp","image/webp"}, {".txt","text/plain; charset=utf-8"}
    };
    static void Reply(Stream io, string status, string mime, Stream data, bool head) {
        long length = data == null ? 0 : data.Length;
        byte[] h = Encoding.ASCII.GetBytes("HTTP/1.1 "+status+"\r\nContent-Length: "+length+
            "\r\nContent-Type: "+mime+"\r\nCache-Control: no-store\r\nX-Content-Type-Options: nosniff"+
            "\r\nCross-Origin-Resource-Policy: same-origin\r\nX-Frame-Options: DENY\r\nConnection: close\r\n\r\n");
        io.Write(h,0,h.Length);
        if(!head && data!=null) data.CopyTo(io);
    }
    static void Serve(object state) {
        using(var client=(TcpClient)state) try {
            client.ReceiveTimeout=5000; client.SendTimeout=15000;
            using(var io=client.GetStream()) {
                var buf=new byte[16384];
                int end=0;
                while(end<buf.Length) {
                    int n=io.Read(buf,end,buf.Length-end);
                    if(n==0)return;
                    end+=n;
                    if(end>=4 && buf[end-4]==13 && buf[end-3]==10 && buf[end-2]==13 && buf[end-1]==10)break;
                }
                var lines=Encoding.ASCII.GetString(buf,0,end).Split('\n');
                var req=lines[0].Split(' ');
                string host="";
                foreach(var line in lines)if(line.StartsWith("Host:",StringComparison.OrdinalIgnoreCase))host=line.Substring(5).Trim();
                if(host!="127.0.0.1:"+Port || req.Length!=3 || (req[0]!="GET" && req[0]!="HEAD")){
                    Reply(io,"403 Forbidden","text/plain",null,true);return;
                }
                string path=req[1].Split('?')[0];
                if(path=="/" || path=="/firefly" || path=="/firefly/")path="/firefly/index.html";
                if(!Files.Contains(path)){
                    Reply(io,"404 Not Found","text/plain",null,true);return;
                }
                string type;
                if(!Mime.TryGetValue(Path.GetExtension(path),out type))type="application/octet-stream";
                using(Stream data=Game.GetManifestResourceStream(path))Reply(io,"200 OK",type,data,req[0]=="HEAD");
            }
        } catch(IOException){} catch(SocketException){} catch(ObjectDisposedException){}
    }
    static void Listen(TcpListener listener) {
        try {
            while(true) ThreadPool.QueueUserWorkItem(Serve,listener.AcceptTcpClient());
        } catch(SocketException){} catch(ObjectDisposedException){}
    }
    static void Open(string world) {
        string address=Url+(world.Length==0?"":"?world="+world);
        try {Process.Start(new ProcessStartInfo(address){UseShellExecute=true});}
        catch(System.ComponentModel.Win32Exception){MessageBox.Show("请在浏览器里打开 "+address,"Firefly");}
    }
    [STAThread]
    static int Main(string[] args) {
        bool test=Array.IndexOf(args,"--test-server")>=0;
        var listener=new TcpListener(IPAddress.Loopback,Port);
        listener.ExclusiveAddressUse=true;
        try {listener.Start(128);}
        catch(SocketException){
            if(!test)MessageBox.Show("本机端口 18752 正在使用。请先查看是否已经打开 Firefly，或关闭占用该端口的程序后重试。","Firefly");
            return 2;
        }
        try {
            var worker=new Thread(()=>Listen(listener)){IsBackground=true};
            worker.Start();
            if(test){Console.ReadLine();return 0;}
            Application.EnableVisualStyles();
            using(var form=new Form()){
                form.Text="Firefly  ·  小岛";
                form.Font=new Font("Microsoft YaHei UI",10);
                form.StartPosition=FormStartPosition.CenterScreen;
                form.FormBorderStyle=FormBorderStyle.FixedSingle;
                form.MaximizeBox=false;
                form.ClientSize=new Size(480,278);
                form.BackColor=Color.FromArgb(25,43,51);
                form.ForeColor=Color.FromArgb(244,232,206);
                var title=new Label{Text="小岛已启动",Left=22,Top=16,Width=420,Height=38,Font=new Font(form.Font.FontFamily,16,FontStyle.Bold)};
                form.Controls.Add(title);
                form.Controls.Add(new Label{Text="游玩时请保留此窗口。关闭它即可停止本地服务。",Left=24,Top=60,AutoSize=true});
                var link=new LinkLabel{Text=Url,Left=24,Top=90,AutoSize=true,LinkColor=Color.FromArgb(133,224,213)};
                link.LinkClicked+=(s,e)=>Open("");
                form.Controls.Add(link);
                string[] names={"我的小岛","烬铁王座","烬炉堡","柳湾","暮溪镇","建筑体验岛","退出游戏服务"};
                string[] worlds={"","throne","ember","willow","willowbrook","workshop",null};
                for(int i=0;i<names.Length;i++){
                    string world=worlds[i];
                    var b=new Button{Text=names[i],Left=24+i%3*146,Top=129+i/3*47,Width=137,Height=38,FlatStyle=FlatStyle.Flat};
                    if(world==null)b.Width=429;
                    b.FlatAppearance.BorderSize=0;
                    b.BackColor=i==0?Color.FromArgb(252,205,131):Color.FromArgb(49,77,86);
                    b.ForeColor=i==0?form.BackColor:form.ForeColor;
                    b.Click+=(s,e)=>{if(world==null)form.Close();else Open(world);};
                    form.Controls.Add(b);
                }
                form.Shown+=(s,e)=>Open("");
                Application.Run(form);
            }
        } finally {listener.Stop();}
        return 0;
    }
}
