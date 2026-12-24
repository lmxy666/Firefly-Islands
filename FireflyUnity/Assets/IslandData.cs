using System;
using UnityEngine;
[Serializable] public class Window { public int side; public float u,h; public string surface; }
[Serializable] public class Part { public int side; public float u,h,size; public string kind; }
[Serializable] public class Door { public int side; public float s,width,spring,run,drop,half,landing,x,y,z,nx,nz; public int steps; }
[Serializable] public class IslandItem {
    public float x,y,z,r,bx,by,bz,width,height,yaw,w,d,wall,roof,crown,stilts;
    public int id,support;
    public string kind,finish,paint,tiles,landmark,tone;
    public Window[] windows;
    public Part[] parts;
    public Door[] doors;
}
[Serializable] public class IslandData {
    public string world;
    public bool dwarf;
    public int nx,nz;
    public float x0,z0,step,camX,camY,camZ,targetX,targetY,targetZ,viewWidth,viewHeight;
    public float[] y,edge,water,road,scenery;
    public IslandItem[] houses,trees,bushes,flowers,rocks,bridges,fences,residents,fires;
    float Field(float[] grid,float x,float z) {
        float u=Mathf.Clamp((x-x0)/step,0,nx-1), v=Mathf.Clamp((z-z0)/step,0,nz-1);
        int i=Math.Min((int)u,nx-2),j=Math.Min((int)v,nz-2),a=j*nx+i;
        return Mathf.Lerp(Mathf.Lerp(grid[a],grid[a+1],u-i),Mathf.Lerp(grid[a+nx],grid[a+nx+1],u-i),v-j);
    }
    public float Height(float x,float z)=>Field(y,x,z);
    public float Road(float x,float z)=>Field(road,x,z);
    public float Water(float x,float z)=>Field(water,x,z);
    public float Edge(float x,float z)=>x<x0||z<z0||x>x0+(nx-1)*step||z>z0+(nz-1)*step?-100:Field(edge,x,z);
}

