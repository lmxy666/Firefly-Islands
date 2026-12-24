using UnityEngine;
using UnityEditor;
using UnityEditor.Build.Reporting;
using UnityEditor.SceneManagement;
using UnityEngine.Rendering;
using System.IO;
public static class IslandBuild {
    [MenuItem("Firefly/Prototype/Build experimental URP version")]
    public static void Build(){
        var pipeline=AssetDatabase.LoadAssetAtPath<RenderPipelineAsset>("Assets/IslandPipeline.asset");
        if(!pipeline)throw new System.Exception("Missing URP pipeline");
        GraphicsSettings.defaultRenderPipeline=pipeline;
        for(int i=0;i<QualitySettings.names.Length;i++){
            QualitySettings.SetQualityLevel(i,false);
            QualitySettings.renderPipeline=pipeline;
        }
        PlayerSettings.colorSpace=ColorSpace.Linear;
        PlayerSettings.fullScreenMode=FullScreenMode.Windowed;
        PlayerSettings.defaultScreenWidth=1600;
        PlayerSettings.defaultScreenHeight=900;
        PlayerSettings.resizableWindow=true;
        PlayerSettings.runInBackground=true;
        PlayerSettings.SetScriptingBackend(BuildTargetGroup.Standalone,ScriptingImplementation.Mono2x);
        var scene=EditorSceneManager.NewScene(NewSceneSetup.EmptyScene,NewSceneMode.Single);
        var entry=System.Type.GetType("IslandGame, Assembly-CSharp",true);
        new GameObject("Firefly").AddComponent(entry);
        string path="Assets/Islands.unity";
        EditorSceneManager.SaveScene(scene,path);
        EditorBuildSettings.scenes=new[]{new EditorBuildSettingsScene(path,true)};
        AssetDatabase.SaveAssets();
        string target=Path.GetFullPath(Path.Combine(Application.dataPath,"../Prototype/Player/Firefly.exe"));
        Directory.CreateDirectory(Path.GetDirectoryName(target));
        var report=BuildPipeline.BuildPlayer(new[]{path},target,BuildTarget.StandaloneWindows64,BuildOptions.None);
        if(report.summary.result!=BuildResult.Succeeded||!File.Exists(target))throw new System.Exception("Build "+report.summary.result);
        Debug.Log("Firefly standalone ready: "+target);
    }
}
