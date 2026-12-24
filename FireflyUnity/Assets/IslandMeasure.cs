using System;
using System.Collections;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Text;
using UnityEngine;

public sealed partial class IslandGame
{
    IEnumerator Measure()
    {
        // This is an end-to-end frame interval, not GPU time. Keep screenshot
        // readback, encoding, sorting and file writes outside both sample sets.
        Application.runInBackground=true;
        string output=Option("-measure");
        if(string.IsNullOrWhiteSpace(output))
        {
            Debug.LogError("Missing output folder after -measure");
            Application.Quit(2);
            yield break;
        }
        Directory.CreateDirectory(output);
        string stem=Path.Combine(output,"unity-"+data.world);
        var endFrame=new WaitForEndOfFrame();
        var watch=System.Diagnostics.Stopwatch.StartNew();
        var still=new List<double>(4096);
        var orbit=new List<double>(4096);
        yaw=startYaw;
        Pose();
        yield return endFrame;
        watch.Restart();
        while(watch.Elapsed.TotalSeconds<2)yield return endFrame;
        var shot=ScreenCapture.CaptureScreenshotAsTexture();
        File.WriteAllBytes(stem+".png",shot.EncodeToPNG());
        Destroy(shot);
        watch.Restart();
        while(watch.Elapsed.TotalSeconds<2)yield return endFrame;
        int w=eye.pixelWidth,h=eye.pixelHeight;
        float viewHeight=eye.orthographicSize*2;
        var cam=eye.transform.position;
        for(int phase=0;phase<2;phase++)
        {
            var samples=phase==0?still:orbit;
            watch.Restart();
            double prev=0;
            while(prev<10000)
            {
                if(phase==1)
                {
                    yaw=startYaw+18f*(float)(prev*.001);
                    Pose();
                }
                yield return endFrame;
                double now=watch.Elapsed.TotalMilliseconds;
                samples.Add(now-prev);
                prev=now;
            }
        }
        string Num(double x)=>x.ToString("0.######",CultureInfo.InvariantCulture);
        string Quote(string s)=>"\""+s.Replace("\\","\\\\").Replace("\"","\\\"").Replace("\r","\\r").Replace("\n","\\n")+"\"";
        string Pack(List<double> samples,int rate)
        {
            double elapsed=0;
            foreach(double t in samples)elapsed+=t;
            var sorted=samples.ToArray();
            Array.Sort(sorted);
            double p95=sorted[(int)Math.Ceiling(sorted.Length*.95)-1];
            double fps=samples.Count*1000.0/elapsed;
            Debug.Log($"Benchmark {data.world} {rate} deg/s {fps:F2} FPS P95 {p95:F3} ms");
            var b=new StringBuilder();
            b.Append("{\"frames\":").Append(samples.Count)
                .Append(",\"elapsedMs\":").Append(Num(elapsed))
                .Append(",\"fps\":").Append(Num(fps))
                .Append(",\"p95ms\":").Append(Num(p95))
                .Append(",\"viewHeight\":").Append(Num(viewHeight))
                .Append(",\"viewWidth\":").Append(Num(viewHeight*eye.aspect))
                .Append(",\"orbitDegreesPerSecond\":").Append(rate)
                .Append(",\"samples\":[");
            for(int i=0;i<samples.Count;i++)
            {
                if(i>0)b.Append(',');
                b.Append(Num(samples[i]));
            }
            return b.Append("]}").ToString();
        }
        string json="{\n"+
            "\"world\":"+Quote(data.world)+",\"engine\":"+Quote("Unity URP "+Application.unityVersion)+",\n"+
            "\"gpu\":"+Quote(SystemInfo.graphicsDeviceName)+",\"cpu\":"+Quote(SystemInfo.processorType)+",\n"+
            "\"api\":"+Quote(SystemInfo.graphicsDeviceType.ToString())+",\"vramMB\":"+SystemInfo.graphicsMemorySize+",\n"+
            "\"width\":"+w+",\"height\":"+h+",\"vSync\":"+QualitySettings.vSyncCount+",\"frameCap\":"+Application.targetFrameRate+",\n"+
            "\"time\":"+Num(hour*60)+",\"season\":\"spring\",\"warmupSeconds\":4,\n"+
            "\"camera\":{\"camX\":"+Num(cam.x)+",\"camY\":"+Num(cam.y)+",\"camZ\":"+Num(cam.z)+
            ",\"targetX\":"+Num(center.x)+",\"targetY\":"+Num(center.y)+",\"targetZ\":"+Num(center.z)+"},\n"+
            "\"still\":"+Pack(still,0)+",\n\"orbit\":"+Pack(orbit,18)+"\n}";
        File.WriteAllText(stem+".json",json,new UTF8Encoding(false));
        Application.Quit();
    }
}
