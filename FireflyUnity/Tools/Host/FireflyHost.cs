using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Runtime.InteropServices;
using System.Threading;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;

// A real child HWND lets WebView2 composite WebGL directly. No screenshot streaming,
// external browser, local HTTP service, duplicate game state or Unity input emulation.
sealed class FireflyHost : NativeWindow {
    [StructLayout(LayoutKind.Sequential)] struct Rect { public int left,top,right,bottom; }
    [DllImport("user32.dll")] static extern int GetWindowLongW(IntPtr hwnd,int index);
    [DllImport("user32.dll")] static extern int SetWindowLongW(IntPtr hwnd,int index,int value);
    [DllImport("user32.dll")] static extern bool IsZoomed(IntPtr hwnd);
    [DllImport("user32.dll")] static extern bool ShowWindow(IntPtr hwnd,int command);
    [DllImport("user32.dll")] static extern bool SetProcessDpiAwarenessContext(IntPtr ctx);
    [DllImport("user32.dll")] static extern bool GetClientRect(IntPtr hwnd,out Rect rect);
    [DllImport("user32.dll")] static extern bool GetWindowRect(IntPtr hwnd,out Rect rect);
    [DllImport("user32.dll")] static extern bool IsIconic(IntPtr hwnd);
    [DllImport("user32.dll")] static extern IntPtr GetFocus();
    [DllImport("user32.dll")] static extern IntPtr GetForegroundWindow();
    [DllImport("user32.dll")] static extern bool SetWindowPos(IntPtr hwnd,IntPtr after,int x,int y,int w,int h,uint flags);
    [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr hwnd,out uint pid);
    [DllImport("user32.dll")] static extern bool PostMessage(IntPtr hwnd,int msg,IntPtr wp,IntPtr lp);
    [DllImport("user32.dll",CharSet=CharSet.Unicode)]
    static extern IntPtr SendMessageTimeout(IntPtr hwnd,uint msg,IntPtr arg,string text,uint flags,uint timeout,out UIntPtr result);

    const string Domain="islands.firefly.local";
    const string Origin="https://"+Domain;
    const string GameName="萤火群岛";
    readonly System.Windows.Forms.Timer pulse=new System.Windows.Forms.Timer{Interval=40};
    IntPtr parent;
    uint owner;
    string world,profile,root;
    int port, width,height,left,top;
    EventWaitHandle closing;
    CoreWebView2Controller view;
    readonly LocalBard bard=new LocalBard();
    bool started,stopping,hidden;
    bool fullscreen;
    int frameStyle;
    bool wasMaximized;
    Rect windowed;
    static string log;
    static void Trace(string s){
        try{ File.AppendAllText(log,DateTime.Now.ToString("s")+" "+s+Environment.NewLine); }catch{}
    }
    [STAThread] static int Main(string[] a){
        if(a.Length==1&&a[0]=="--chat-pipe")return LocalBard.Pipe();
        if(a.Length!=6)return 2;
        try {
            try{SetProcessDpiAwarenessContext(new IntPtr(-4));}catch(EntryPointNotFoundException){}
            Application.EnableVisualStyles();
            var game=new FireflyHost();
            game.parent=new IntPtr(long.Parse(a[0]));
            game.owner=uint.Parse(a[1]);
            game.world=a[2];game.port=int.Parse(a[3]);game.profile=a[4];
            game.closing=EventWaitHandle.OpenExisting(a[5]);
            if(!game.Alive())return 2;
            log=Path.Combine(game.profile,"FireflyHost.log");
            game.root=Path.GetFullPath(Path.Combine(AppDomain.CurrentDomain.BaseDirectory,"..","Original"));
            if(!File.Exists(Path.Combine(game.root,"firefly","index.html")))throw new FileNotFoundException("游戏文件不完整，请完整解压后重新启动。");
            Application.ThreadException+=(s,e)=>game.Error(e.Exception);
            game.CreateHandle(new CreateParams {
                Parent=game.parent,Caption=GameName,Style=0x40000000|0x10000000|0x04000000|0x02000000,
                Width=1,Height=1
            });
            game.pulse.Tick+=game.Tick;
            game.pulse.Start();
            try{Application.Run();}finally{game.bard.Dispose();}
            game.pulse.Dispose();
            game.closing.Dispose();
            if(game.Handle!=IntPtr.Zero)game.DestroyHandle();
            return Environment.ExitCode;
        } catch(Exception e){ Trace(e.ToString());return 3; }
    }
    bool Alive(){
        uint pid;
        return GetWindowThreadProcessId(parent,out pid)!=0 && pid==owner;
    }
    // Keep Unity's product ID unchanged so existing saves remain in the same
    // directory. WM_SETTEXT follows the current island even after map travel.
    void WindowTitle(string title){
        if(stopping||!Alive())return;
        string name=String.IsNullOrWhiteSpace(title)||title.Length>60 ? GameName : title;
        if(!name.Contains(GameName))name+=" · "+GameName;
        UIntPtr unused;
        SendMessageTimeout(parent,0x000c,IntPtr.Zero,name,0x0002,300,out unused);
    }
    void Error(Exception e){
        Trace(e.ToString());
        if(stopping)return;
        stopping=true;
        pulse.Stop();
        Environment.ExitCode=4;
        string message=e is WebView2RuntimeNotFoundException
            ? "此电脑缺少 Microsoft Edge WebView2 Runtime，请安装微软 WebView2 运行时后重试。"
            : "无法加载本地游戏，请重新启动。\n错误详情已记录在以下文件中。\n"+log;
        MessageBox.Show(message,GameName,MessageBoxButtons.OK,MessageBoxIcon.Warning);
        Application.ExitThread();
    }
    async void Tick(object sender,EventArgs args){
        try{
            if(stopping)return;
            if(!Alive()||closing.WaitOne(0)){ await Stop();return; }
            LayoutGame();
            if(!started){ started=true; await Launch(); }
        }catch(Exception e){Error(e);}
    }
    // WebView2 is a child HWND. Resize the Unity parent on its own monitor,
    // preserving the normal rectangle even if we started maximized.
    bool DisplayMode(bool full){
        if(full==fullscreen)return true;
        if(!Alive()||IsIconic(parent))return false;
        const int style=-16, overlappedWindow=0x00cf0000, popup=unchecked((int)0x80000000);
        const uint frameChanged=0x20, noZOrder=4, noActivate=0x10;
        const uint flags=frameChanged|noZOrder|noActivate;
        if(full){
            Rectangle monitor=Screen.FromHandle(parent).Bounds;
            wasMaximized=IsZoomed(parent);
            if(wasMaximized)ShowWindow(parent,9); // SW_RESTORE
            if(!GetWindowRect(parent,out windowed))return false;
            if(port!=0)Trace("Saving window "+windowed.left+","+windowed.top+" to "+windowed.right+","+windowed.bottom);
            frameStyle=GetWindowLongW(parent,style);
            if(frameStyle!=0 && SetWindowLongW(parent,style,(frameStyle & ~overlappedWindow)|popup)!=0 &&
               SetWindowPos(parent,IntPtr.Zero,monitor.X,monitor.Y,monitor.Width,monitor.Height,flags)){
                fullscreen=true;
                LayoutGame();
                return true;
            }
            // Roll back a partial change before telling the switch it failed.
        }
        if(frameStyle!=0)SetWindowLongW(parent,style,frameStyle);
        bool restored=SetWindowPos(parent,IntPtr.Zero,windowed.left,windowed.top,
            windowed.right-windowed.left,windowed.bottom-windowed.top,flags);
        if(wasMaximized)ShowWindow(parent,3);
        fullscreen=!restored;
        LayoutGame();
        return !full && restored;
    }
    void LayoutGame(){
        Rect r;
        if(!GetClientRect(parent,out r))return;
        bool hide=IsIconic(parent)||r.right<=0||r.bottom<=0;
        if(view!=null && hide!=hidden){
            view.IsVisible=!hide;
            hidden=hide;
        }
        if(hide)return;
        if(width!=r.right||height!=r.bottom){
            width=r.right;height=r.bottom;
            if(port!=0)Trace("Client "+width+"x"+height);
            SetWindowPos(Handle,IntPtr.Zero,0,0,width,height,0x0010);
            if(view!=null)view.Bounds=new Rectangle(0,0,width,height);
        }
        if(view==null)return;
        if(GetWindowRect(parent,out r)&&(r.left!=left||r.top!=top)){
            left=r.left;top=r.top;view.NotifyParentWindowPositionChanged();
        }
        if(GetForegroundWindow()==parent&&(GetFocus()==parent||GetFocus()==Handle))
            view.MoveFocus(CoreWebView2MoveFocusReason.Programmatic);
    }
    async Task Launch(){
        // Apply to the game's GPU process only. Do not change Windows graphics
        // preferences for Edge, the user's desktop, or other WebView2 apps.
        string flags="--autoplay-policy=no-user-gesture-required --force_high_performance_gpu --force-high-performance-gpu";
        if(port!=0)flags+=" --remote-debugging-address=127.0.0.1 --remote-debugging-port="+port;
        var env=await CoreWebView2Environment.CreateAsync(null,profile,new CoreWebView2EnvironmentOptions(flags));
        if(stopping)return;
        view=await env.CreateCoreWebView2ControllerAsync(Handle);
        if(stopping){view.Close();return;}
        view.DefaultBackgroundColor=Color.FromArgb(36,39,72);
        view.Bounds=new Rectangle(0,0,Math.Max(1,width),Math.Max(1,height));
        view.IsVisible=true;
        var web=view.CoreWebView2;
        web.Settings.AreDefaultContextMenusEnabled=false;
        web.Settings.AreDevToolsEnabled=port!=0;
        web.Settings.IsStatusBarEnabled=false;
        web.Settings.AreBrowserAcceleratorKeysEnabled=false;
        web.Settings.IsZoomControlEnabled=false;
        web.Settings.IsBuiltInErrorPageEnabled=false;
        web.Settings.IsWebMessageEnabled=world!="transfer";
        web.WebMessageReceived+=async(s,e)=>{
            try{
                var uri=new Uri(e.Source);
                if(stopping||uri.GetLeftPart(UriPartial.Authority)!=Origin||uri.AbsolutePath!="/firefly/index.html")return;
                var raw=e.TryGetWebMessageAsString();
                if(String.IsNullOrEmpty(raw)||raw.Length>32768)return;
                if(raw=="display:fullscreen"||raw=="display:window"){
                    bool ok=DisplayMode(raw=="display:fullscreen");
                    web.PostWebMessageAsString(!ok?"display:error":raw);
                    return;
                }
                var response=await bard.Ask(raw);
                if(!stopping&&response!=null&&web.Source==e.Source)web.PostWebMessageAsJson(response);
            }catch(Exception err){Trace("Local chat: "+err.GetType().Name);}
        };
        web.Settings.AreHostObjectsAllowed=false;
        web.SetVirtualHostNameToFolderMapping(Domain,root,CoreWebView2HostResourceAccessKind.DenyCors);
        web.NavigationStarting+=(s,e)=>{
            Uri u;
            if(!Uri.TryCreate(e.Uri,UriKind.Absolute,out u)||u.GetLeftPart(UriPartial.Authority)!=Origin||
               !u.AbsolutePath.StartsWith("/firefly/",StringComparison.Ordinal)){e.Cancel=true;return;}
            // The HTML base URL and original island links point at directories.
            // A virtual folder has no server to resolve their default documents.
            if(u.AbsolutePath.EndsWith("/",StringComparison.Ordinal)){
                e.Cancel=true;
                string document=Origin+u.AbsolutePath+"index.html"+u.Query+u.Fragment;
                SynchronizationContext.Current.Post(_=>{if(!stopping)web.Navigate(document);},null);
            }
        };
        web.NewWindowRequested+=(s,e)=>{e.Handled=true;};
        web.DocumentTitleChanged+=(s,e)=>WindowTitle(web.DocumentTitle);
        web.NavigationCompleted+=(s,e)=>{
            if(stopping)return;
            if(!e.IsSuccess && e.WebErrorStatus!=CoreWebView2WebErrorStatus.OperationCanceled){
                Error(new InvalidOperationException("Navigation: "+e.WebErrorStatus));return;
            }
            if(e.IsSuccess)WindowTitle(web.DocumentTitle);
            Trace("Loaded: "+web.Source+" "+width+"x"+height);
            if(GetForegroundWindow()==parent)view.MoveFocus(CoreWebView2MoveFocusReason.Programmatic);
        };
        web.ProcessFailed+=(s,e)=>{
            Trace("WebView2 process: "+e.ProcessFailedKind);
            if(e.ProcessFailedKind==CoreWebView2ProcessFailedKind.BrowserProcessExited ||
               e.ProcessFailedKind==CoreWebView2ProcessFailedKind.RenderProcessExited)
                Error(new InvalidOperationException("WebView2: "+e.ProcessFailedKind));
        };
        web.WindowCloseRequested+=(s,e)=>PostMessage(parent,0x0010,IntPtr.Zero,IntPtr.Zero);
        string page=world=="transfer"?"transfer/index.html":"index.html";
        string query=world=="local"||world=="transfer"?"":"?world="+Uri.EscapeDataString(world);
        if(port!=0)query+=(query==""?"?":"&")+"parity=1";
        web.Navigate(Origin+"/firefly/"+page+query+(world=="transfer"?"#import":""));
    }
    async Task Stop(){
        stopping=true;
        pulse.Stop();
        try{
            if(view!=null){
                var save=view.CoreWebView2.ExecuteScriptAsync("window.dispatchEvent(new Event('pagehide'));");
                await Task.WhenAny(save,Task.Delay(2500));
                view.Close();
                view=null;
                if(fullscreen)DisplayMode(false);
            }
        }catch(Exception e){Trace(e.Message);}
        Trace("Closed");
        Application.ExitThread();
    }
}
