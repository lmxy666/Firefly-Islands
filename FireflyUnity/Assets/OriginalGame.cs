using System;
using System.Collections;
using System.Diagnostics;
using System.IO;
using System.Runtime.InteropServices;
using System.Threading;
using UnityEngine;
using Debug = UnityEngine.Debug;

// Unity owns the window, profiles, build selection and save-aware shutdown.
// The exact same project runs in the embedded WebGL child at native window resolution.
public sealed class OriginalGame : MonoBehaviour {
    [DllImport("user32.dll")] static extern IntPtr GetActiveWindow();
    [DllImport("user32.dll")] static extern uint GetWindowThreadProcessId(IntPtr hwnd, out uint pid);
    [DllImport("user32.dll")] static extern int GetWindowLongW(IntPtr hwnd, int index);
    [DllImport("user32.dll")] static extern int SetWindowLongW(IntPtr hwnd, int index, int value);
    [DllImport("user32.dll", CharSet=CharSet.Unicode)] static extern bool SetWindowText(IntPtr hwnd,string title);
    delegate bool EnumProc(IntPtr handle, IntPtr data);
    [DllImport("user32.dll")] static extern bool EnumWindows(EnumProc callback, IntPtr data);
    [DllImport("user32.dll", CharSet=CharSet.Unicode)] static extern int GetClassNameW(IntPtr window, System.Text.StringBuilder text, int length);
    // A just-started or minimized window can lack both focus and a visible
    // main handle. Only use the actual player window owned by this process.
    static IntPtr FindOwnWindow(int pid) {
        IntPtr result=IntPtr.Zero;
        EnumWindows((handle, data)=>{
            uint owner;
            if(GetWindowThreadProcessId(handle,out owner)==0 || owner!=pid)return true;
            var text=new System.Text.StringBuilder(96);
            if(GetClassNameW(handle,text,text.Capacity)>0 && text.ToString()=="UnityWndClass"){
                result=handle;
                return false;
            }
            return true;
        },IntPtr.Zero);
        return result;
    }
    Process host;
    EventWaitHandle closing;
    string error;
    bool stopping;
    float deadline;

    static string Arg(string key, string fallback) {
        string[] args=Environment.GetCommandLineArgs();
        int i=Array.IndexOf(args,key);
        return i>=0 && i+1<args.Length ? args[i+1] : fallback;
    }

    IEnumerator Start() {
#if UNITY_EDITOR
        string player=Path.GetFullPath(Path.Combine(Application.dataPath,"../Player/Firefly.exe"));
        if(!File.Exists(player)){
            error="请先从编辑器的 Firefly 菜单构建桌面版。";
            yield break;
        }
        Process.Start(player);
        UnityEditor.EditorApplication.isPlaying=false;
        yield break;
#else
        QualitySettings.vSyncCount=0;
        Application.targetFrameRate=24;
        Application.runInBackground=true;
        Application.wantsToQuit+=OnQuitRequested;
        int pid=Process.GetCurrentProcess().Id;
        for(int i=0;i<140;i++){
            IntPtr window=GetActiveWindow();
            uint owner;
            if(window==IntPtr.Zero || GetWindowThreadProcessId(window,out owner)==0 || owner!=pid)
                window=Process.GetCurrentProcess().MainWindowHandle;
            if(window==IntPtr.Zero)window=FindOwnWindow(pid);
            if(window!=IntPtr.Zero){
                try { Launch(window,pid); } catch(Exception e) { Fail(e.Message); }
                yield break;
            }
            yield return null;
        }
        Fail("找不到游戏窗口，请关闭游戏后重试。");
#endif
    }

    void Launch(IntPtr window,int pid){
        SetWindowText(window,"萤火群岛");
        string world=Arg("-island","local");
        if(Array.IndexOf(new[]{"willow","willowbrook","workshop","ember","throne","grove","selene","yun","nocturne","local","transfer"},world)<0)
            world="local";
        int port;
        if(!int.TryParse(Arg("-parity","0"),out port)||port<1024||port>65535)port=0;
        string folder=Path.Combine(Application.streamingAssetsPath,"PlayHost");
        string exe=Path.Combine(folder,"FireflyHost.exe");
        if(!File.Exists(exe))throw new FileNotFoundException("缺少运行组件，请完整解压后再启动。");
        string id=Guid.NewGuid().ToString("N");
        string profile=port==0 ? Path.Combine(Application.persistentDataPath,"WebView2")
                               : Path.Combine(Path.GetTempPath(),"FireflyParity",id);
        Directory.CreateDirectory(profile);
        string signal=@"Local\FireflyClose"+id;
        closing=new EventWaitHandle(false,EventResetMode.ManualReset,signal);
        SetWindowLongW(window,-16,GetWindowLongW(window,-16)|0x02000000);
        var info=new ProcessStartInfo(exe,window.ToInt64()+" "+pid+" "+world+" "+port+" \""+profile+"\" "+signal){
            UseShellExecute=false, CreateNoWindow=true, WorkingDirectory=folder
        };
        host=Process.Start(info);
        Debug.Log("Firefly embedded game started, world="+world+" process="+host.Id);
    }
    void Fail(string reason){
        error=reason;
        Debug.LogError(error);
    }
    void Update(){
        if(host==null || error!=null)return;
        if(host.HasExited){
            if(stopping || host.ExitCode==0) Application.Quit();
            else Fail("游戏窗口意外关闭（"+host.ExitCode+"）。日志位置\n"+Path.Combine(Application.persistentDataPath,"WebView2","FireflyHost.log"));
        }else if(stopping && Time.realtimeSinceStartup>deadline){
            Application.Quit();
        }
    }
    bool OnQuitRequested(){
        if(host==null || host.HasExited || error!=null)return true;
        if(stopping)return Time.realtimeSinceStartup>deadline;
        stopping=true;
        deadline=Time.realtimeSinceStartup+5;
        closing.Set();
        return false;
    }
    void OnDestroy(){
        Application.wantsToQuit-=OnQuitRequested;
        closing?.Set();
        closing?.Dispose();
        host?.Dispose();
    }
    void OnGUI(){
        if(error==null)return;
        var area=new Rect((Screen.width-520)/2,(Screen.height-160)/2,520,160);
        GUILayout.BeginArea(area,GUI.skin.box);
        GUILayout.Label("萤火群岛");
        GUILayout.Space(12);
        GUILayout.Label(error);
        if(GUILayout.Button("关闭"))Application.Quit();
        GUILayout.EndArea();
    }
}
