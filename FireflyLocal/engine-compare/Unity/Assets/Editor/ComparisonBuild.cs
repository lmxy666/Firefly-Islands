using System;
using System.IO;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEditor.Build.Reporting;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;

public static class ComparisonBuild
{
    [MenuItem("Island/Build comparison player")]
    public static void Build(){
        var pipeline=AssetDatabase.LoadAssetAtPath<UniversalRenderPipelineAsset>("Assets/IslandPipeline.asset");
        if(!pipeline)throw new InvalidOperationException("URP asset missing");
        GraphicsSettings.defaultRenderPipeline=pipeline;
        for(int i=0;i<QualitySettings.names.Length;i++){
            QualitySettings.SetQualityLevel(i,false); QualitySettings.renderPipeline=pipeline;
        }
        PlayerSettings.colorSpace=ColorSpace.Linear;
        PlayerSettings.fullScreenMode=FullScreenMode.Windowed;
        PlayerSettings.defaultScreenWidth=960;PlayerSettings.defaultScreenHeight=640;
        var scene=EditorSceneManager.NewScene(NewSceneSetup.EmptyScene,NewSceneMode.Single);
        const string materialPath="Assets/IslandSurface.mat";
        var mat=AssetDatabase.LoadAssetAtPath<Material>(materialPath);
        if(!mat){
            mat=new Material(Shader.Find("Universal Render Pipeline/Lit"));
            AssetDatabase.CreateAsset(mat,materialPath);
        }
        new GameObject("Island comparison").AddComponent<IslandComparison>().surface=mat;
        const string scenePath="Assets/IslandComparison.unity";
        EditorSceneManager.SaveScene(scene,scenePath);AssetDatabase.SaveAssets();
        string dest=Path.GetFullPath(Path.Combine(Application.dataPath,"../../Player/IslandComparison.exe"));
        Directory.CreateDirectory(Path.GetDirectoryName(dest));
        var report=BuildPipeline.BuildPlayer(new[]{scenePath},dest,BuildTarget.StandaloneWindows64,BuildOptions.None);
        if(report.summary.result!=BuildResult.Succeeded)throw new Exception(report.summary.result.ToString());
    }
}
