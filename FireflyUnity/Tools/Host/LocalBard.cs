using System;
using System.Collections;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using System.Web.Script.Serialization;

// Shared by the desktop WebView and the optional Python launcher. Only text
// crosses the bridge. The page cannot select an executable, port or file.
sealed class LocalBard : IDisposable {
    readonly object sync = new object();
    readonly string dir=Path.GetFullPath(Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"..","LocalChat"));
    readonly SemaphoreSlim lane=new SemaphoreSlim(1,1);
    Process server;
    string endpoint,token;
    bool closed;
    CancellationTokenSource pending;
    static JavaScriptSerializer Json(){return new JavaScriptSerializer{MaxJsonLength=65536,RecursionLimit=12};}
    void Start(){
        lock(sync){
            if(closed)throw new OperationCanceledException();
            if(server!=null&&!server.HasExited)return;
            if(server!=null)server.Dispose();
            var file=Path.Combine(dir,"llama-server.exe");
            var model=new FileInfo(Path.Combine(dir,"qwen-chat.gguf"));
            if(!File.Exists(file)||!model.Exists||model.Length!=1117320736L)throw new FileNotFoundException();
            var socket=new TcpListener(IPAddress.Loopback,0);
            socket.Start();
            int port=((IPEndPoint)socket.LocalEndpoint).Port;
            socket.Stop();
            endpoint="http://127.0.0.1:"+port;
            token=Guid.NewGuid().ToString("N")+Guid.NewGuid().ToString("N");
            var info=new ProcessStartInfo(file,"--model qwen-chat.gguf --host 127.0.0.1 --port "+port+
                " --offline --no-webui --no-slots --no-warmup --log-disable -c 6144 -np 1 -ngl 0 -t "+Math.Max(1,Math.Min(6,Environment.ProcessorCount/2))){
                WorkingDirectory=dir,UseShellExecute=false,CreateNoWindow=true,WindowStyle=ProcessWindowStyle.Hidden
            };
            info.EnvironmentVariables["LLAMA_API_KEY"]=token;
            server=Process.Start(info);
            try{server.PriorityClass=ProcessPriorityClass.BelowNormal;}catch{}
        }
    }
    HttpWebRequest Request(string path,int timeout){
        var req=(HttpWebRequest)WebRequest.Create(endpoint+path);
        req.Proxy=null;req.AllowAutoRedirect=false;req.Timeout=timeout;req.ReadWriteTimeout=timeout;
        req.Headers["Authorization"]="Bearer "+token;
        req.ServicePoint.Expect100Continue=false;
        return req;
    }
    string Generate(object data,CancellationToken stop){
        Start();
        for(int i=0;;i++){
            stop.ThrowIfCancellationRequested();
            if(server.HasExited||i>=180)throw new IOException();
            try{using(Request("/health",950).GetResponse()){}break;}
            catch(WebException ex){if(ex.Response!=null)ex.Response.Close();}
            stop.WaitHandle.WaitOne(150);
        }
        var req=Request("/v1/chat/completions",115000);
        var bytes=Encoding.UTF8.GetBytes(Json().Serialize(data));
        req.Method="POST";req.ContentType="application/json";req.ContentLength=bytes.Length;
        using(stop.Register(req.Abort)){
            using(var s=req.GetRequestStream())s.Write(bytes,0,bytes.Length);
            using(var res=req.GetResponse())
            using(var reader=new StreamReader(res.GetResponseStream(),Encoding.UTF8)){
                var parsed=Json().Deserialize<Answer>(reader.ReadToEnd());
                string text=parsed.choices[0].message.content.Trim();
                if(String.IsNullOrWhiteSpace(text))throw new IOException();
                return text;
            }
        }
    }
    public sealed class Line {public string role{get;set;}public string content{get;set;}}
    public sealed class Input {public string id{get;set;}public string kind{get;set;}public Line[] messages{get;set;}}
    public sealed class Choice {public Line message{get;set;}}
    public sealed class Answer {public Choice[] choices{get;set;}}
    string current;
    public async Task<string> Ask(string raw){
        string id=null,result=null,error=null;
        try{
            var q=Json().Deserialize<Input>(raw);
            id=q.id;
            if(String.IsNullOrEmpty(id)||id.Length>80)throw new InvalidDataException();
            if(q.kind=="cancel"){
                lock(sync){if(id==current&&pending!=null)pending.Cancel();}
                return null;
            }
            bool lore=q.kind=="lore";
            if((!lore&&q.kind!="reply")||q.messages==null||q.messages.Length<2||q.messages.Length>16)throw new InvalidDataException();
            int chars=0;
            foreach(var m in q.messages){
                if(m==null||m.content==null||!(m.role=="user"||m.role=="system"||m.role=="assistant"))throw new InvalidDataException();
                chars+=m.content.Length;
            }
            if(chars>5100)throw new InvalidDataException();
            using(var job=new CancellationTokenSource(125000)){
                lock(sync){
                    if(closed)return null;
                    if(pending!=null)pending.Cancel();
                    pending=job;current=id;
                }
                try{
                    await lane.WaitAsync(job.Token).ConfigureAwait(false);
                    try{
                        var data=new {model="local",messages=q.messages,stream=false,max_tokens=lore?Math.Min(1600,Math.Max(125,q.messages[q.messages.Length-1].content.Length*2+48)):132,
                            stop=lore?new[]{"\n\n"}:new[]{"\n\n","旅人："},
                            temperature=lore?.22:.57,top_p=.9,repeat_penalty=1.10};
                        result=await Task.Run(()=>Generate(data,job.Token),job.Token).ConfigureAwait(false);
                    }finally{lane.Release();}
                }finally{lock(sync){if(pending==job){pending=null;current=null;}}}
            }
        }catch(FileNotFoundException){error="缺少本地模型，请完整解压含模型的游戏包。";}
        catch(InvalidDataException){error="对话内容太长，请缩短后再试。";}
        catch(Exception){error="离线模型暂时没有回应，请稍后再试。";}
        return Json().Serialize(new {id=id,text=result,error=error});
    }
    public void Dispose(){
        lock(sync){
            if(closed)return;
            closed=true;
            if(pending!=null)pending.Cancel();
            if(server!=null){
                try{if(!server.HasExited){server.Kill();server.WaitForExit(2000);}}catch{}
                server.Dispose();
            }
        }
    }
    public static int Pipe(){
        using(var chat=new LocalBard())
        using(var input=new StreamReader(Console.OpenStandardInput(),Encoding.UTF8))
        using(var output=new StreamWriter(Console.OpenStandardOutput(),new UTF8Encoding(false))){
            output.AutoFlush=true;
            string line;
            while((line=input.ReadLine())!=null)output.WriteLine(chat.Ask(line).GetAwaiter().GetResult());
        }
        return 0;
    }
}
