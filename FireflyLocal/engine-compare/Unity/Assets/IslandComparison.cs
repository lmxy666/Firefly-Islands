using System;
using System.Collections.Generic;
using System.IO;
using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;

public sealed class IslandComparison : MonoBehaviour
{
    [Serializable] private class Batch { public string color; public float[] positions, normals; }
    [Serializable] private class Fixture { public Batch[] meshes; public float[] eye, target, sun; public float ortho; public int width, height; }
    [Serializable] private class Result {
        public string gpu, api;
        public int width, height, triangles;
        public List<float> still = new List<float>(), orbit = new List<float>();
    }
    public Material surface;
    private Camera view;
    private Vector3 target, offset;
    private float initialAngle, angle, radius, size, previousX;
    private int frame;
    private string output;
    private Result result = new Result();
    private static Vector3 ConvertPoint(float[] a, int i = 0) => new Vector3(a[i], a[i+1], -a[i+2]);
    private static Color ColorOf(string rgb) { ColorUtility.TryParseHtmlString("#" + rgb, out var color); return color; }
    private void Start()
    {
        var fixture = JsonUtility.FromJson<Fixture>(Resources.Load<TextAsset>("Island").text);
        QualitySettings.vSyncCount = 0;
        Application.targetFrameRate = 60;
        Application.runInBackground = true;
        target = ConvertPoint(fixture.target);
        offset = ConvertPoint(fixture.eye) - target;
        radius = new Vector2(offset.x,offset.z).magnitude;
        initialAngle = angle = Mathf.Atan2(offset.x,-offset.z);
        size = fixture.ortho;
        foreach (var batch in fixture.meshes) {
            var obj = new GameObject("Surface " + batch.color);
            int count = batch.positions.Length / 3;
            var vertices = new Vector3[count]; var normals = new Vector3[count]; var indices = new int[count];
            for (int i=0; i<count; i++){
                vertices[i]=ConvertPoint(batch.positions,3*i);
                normals[i]=ConvertPoint(batch.normals,3*i).normalized;
                indices[i] = i%3==0 ? i : i%3==1 ? i+1 : i-1;
            }
            var mesh = new Mesh {indexFormat=IndexFormat.UInt32, vertices=vertices, normals=normals, triangles=indices};
            obj.AddComponent<MeshFilter>().sharedMesh=mesh;
            var mat = new Material(surface); mat.SetColor("_BaseColor",ColorOf(batch.color));
            mat.SetFloat("_Smoothness",0);
            obj.AddComponent<MeshRenderer>().sharedMaterial=mat;
            result.triangles += count/3;
        }
        view=new GameObject("Comparison camera").AddComponent<Camera>();
        view.orthographic=true; view.nearClipPlane=.1f; view.farClipPlane=220;
        view.clearFlags=CameraClearFlags.SolidColor; view.backgroundColor=ColorOf("b8ccce");
        view.GetUniversalAdditionalCameraData().renderShadows=true;
        var sun=new GameObject("Afternoon sun").AddComponent<Light>();
        sun.type=LightType.Directional;sun.intensity=2.05f;sun.color=ColorOf("fff0d8");
        sun.transform.rotation=Quaternion.LookRotation(-ConvertPoint(fixture.sun));
        sun.shadows=LightShadows.Soft;sun.shadowBias=.12f;sun.shadowNormalBias=.042f;
        RenderSettings.sun=sun;RenderSettings.ambientMode=AmbientMode.Trilight;
        RenderSettings.ambientSkyColor=ColorOf("fff6e4");RenderSettings.ambientEquatorColor=ColorOf("d7d3c9");
        RenderSettings.ambientGroundColor=ColorOf("b3b5b4");RenderSettings.ambientIntensity=1.02f;
        var args=Environment.GetCommandLineArgs();int index=Array.IndexOf(args,"-captureIsland");
        if(index>=0 && index+1<args.Length){output=args[index+1];Directory.CreateDirectory(output);}
        result.gpu=SystemInfo.graphicsDeviceName;result.api=SystemInfo.graphicsDeviceType.ToString();
        Screen.SetResolution(fixture.width,fixture.height,false);
        Pose();
    }
    private void Pose(){
        view.orthographicSize=size;
        view.transform.position=target+new Vector3(radius*Mathf.Sin(angle),offset.y,-radius*Mathf.Cos(angle));
        view.transform.LookAt(target);
    }
    private void Update()
    {
        if(output==null){
            if(Input.GetMouseButton(0)&&!Input.GetMouseButtonDown(0))angle-=(Input.mousePosition.x-previousX)*.008f;
            previousX=Input.mousePosition.x; size=Mathf.Clamp(size-Input.mouseScrollDelta.y*1.2f,12,35);
        }else{
            if(frame>60&&frame<240)result.still.Add(Time.unscaledDeltaTime*1000);
            if(frame>=240&&frame<480)angle=initialAngle+(frame-240)*Mathf.PI/360;
            if(frame>300&&frame<480)result.orbit.Add(Time.unscaledDeltaTime*1000);
            if(frame==480){angle=initialAngle;ScreenCapture.CaptureScreenshot(Path.Combine(output,"unity.png"));}
            if(frame==486){size=15;target.y=15;ScreenCapture.CaptureScreenshot(Path.Combine(output,"unity-detail.png"));}
            if(frame==505){
                result.width=Screen.width;result.height=Screen.height;
                File.WriteAllText(Path.Combine(output,"unity.json"),JsonUtility.ToJson(result));Application.Quit();
            }
            frame++;
        }
        Pose();
    }
}
