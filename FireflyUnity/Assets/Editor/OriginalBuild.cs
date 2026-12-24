using System;
using System.IO;
using UnityEngine;
using UnityEditor;
using UnityEditor.Build.Reporting;
using UnityEditor.SceneManagement;

public static class OriginalBuild {
    [MenuItem("Firefly/Run original game")]
    public static void Run(){
        var path=Path.GetFullPath(Path.Combine(Application.dataPath,"../Player/Firefly.exe"));
        if(!File.Exists(path)){ EditorUtility.DisplayDialog("Firefly","Build the original game first.","OK"); return; }
        System.Diagnostics.Process.Start(path);
    }

    [MenuItem("Firefly/Build original game")]
    public static void Build(){
        PlayerSettings.companyName="IslandStudio";
        PlayerSettings.productName="Firefly";
        PlayerSettings.fullScreenMode=FullScreenMode.Windowed;
        PlayerSettings.defaultScreenWidth=1600;
        PlayerSettings.defaultScreenHeight=900;
        PlayerSettings.resizableWindow=true;
        PlayerSettings.runInBackground=true;
        PlayerSettings.useFlipModelSwapchain=false;
        PlayerSettings.SetScriptingBackend(BuildTargetGroup.Standalone,ScriptingImplementation.Mono2x);
        var scene=EditorSceneManager.NewScene(NewSceneSetup.EmptyScene,NewSceneMode.Single);
        var game=new GameObject("Firefly");
        game.AddComponent(Type.GetType("OriginalGame, Assembly-CSharp",true));
        var cam=game.AddComponent<Camera>();
        cam.clearFlags=CameraClearFlags.SolidColor;
        cam.backgroundColor=new Color32(36,39,72,255);
        cam.cullingMask=0;
        game.AddComponent<AudioListener>();
        const string path="Assets/Firefly.unity";
        EditorSceneManager.SaveScene(scene,path);
        EditorBuildSettings.scenes=new[]{new EditorBuildSettingsScene(path,true)};
        AssetDatabase.SaveAssets();
        var target=Path.GetFullPath(Path.Combine(Application.dataPath,"../Player/Firefly.exe"));
        Directory.CreateDirectory(Path.GetDirectoryName(target));
        var report=BuildPipeline.BuildPlayer(new[]{path},target,BuildTarget.StandaloneWindows64,BuildOptions.None);
        if(report.summary.result!=BuildResult.Succeeded||!File.Exists(target))throw new Exception("Build "+report.summary.result);
        var script=Path.GetFullPath(Path.Combine(Application.dataPath,"../Tools/InstallHost.ps1"));
        if(!File.Exists(script))throw new FileNotFoundException("Missing local game packaging step",script);
        {
            var info=new System.Diagnostics.ProcessStartInfo("powershell.exe","-NoProfile -ExecutionPolicy Bypass -File \""+script+"\""){
                UseShellExecute=false,CreateNoWindow=true
            };
            using(var p=System.Diagnostics.Process.Start(info)){
                p.WaitForExit();
                if(p.ExitCode!=0)throw new Exception("InstallHost failed");
            }
        }
        Debug.Log("Firefly player ready: "+target);
    }
}
