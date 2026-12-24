using UnityEngine;

/// <summary>Outdoor walk mode. The feet of the controller are in exported
/// world coordinates, and the lens follows the feet with a small step filter.</summary>
public sealed class IslandWalk
{
    const float Eye = 4.4f, Height = 5.02f, Radius = .78f, StepHeight = 1.04f;
    Camera view;
    IslandData map;
    CharacterController body;
    Vector3 oldPosition, safe, velocity;
    Quaternion oldRotation;
    CursorLockMode oldLock;
    bool oldVisible, oldOrtho;
    float oldNear, oldFar, oldFov, oldSize, pitch, yaw, eyeY, vertical, grace, jumpBuffer;
    public bool Active => body != null;

    public void Enter(Camera camera, IslandData data, Vector3 position)
    {
        if(Active) Exit();
        view=camera;map=data;
        Physics.SyncTransforms();
        if(!FindSpawn(position,out safe))
        {
            Debug.LogWarning("Could not find a clear spot to walk.");
            return;
        }
        oldPosition=view.transform.position;oldRotation=view.transform.rotation;
        oldOrtho=view.orthographic;oldSize=view.orthographicSize;
        oldNear=view.nearClipPlane;oldFar=view.farClipPlane;oldFov=view.fieldOfView;
        oldLock=Cursor.lockState;oldVisible=Cursor.visible;
        var player=new GameObject("Outdoor walker");
        player.transform.position=safe;
        body=player.AddComponent<CharacterController>();
        body.height=Height;body.radius=Radius;body.center=Vector3.up*(Height*.5f);
        body.skinWidth=.065f;body.slopeLimit=48;body.stepOffset=StepHeight;body.minMoveDistance=0;
        view.orthographic=false;view.fieldOfView=70;
        view.nearClipPlane=.13f;view.farClipPlane=Mathf.Max(1350f,oldFar);
        yaw=view.transform.eulerAngles.y;pitch=1;
        if(Deck(safe,out _))yaw=180;
        velocity=Vector3.zero;vertical=-2;grace=.09f;jumpBuffer=0;
        eyeY=safe.y+Eye;
        Cursor.lockState=CursorLockMode.Locked;Cursor.visible=false;
        PlaceCamera();
    }

    // Check both the horizontal projection and elevation so the bridge only
    // grants passage to someone on its deck, never to someone below it.
    bool Deck(Vector3 p,out float height)
    {
        height=0;
        if(map.bridges==null)return false;
        foreach(var b in map.bridges)
        {
            float dx=b.bx-b.x,dz=b.bz-b.z;
            float t=Mathf.Clamp01(((p.x-b.x)*dx+(p.z-b.z)*dz)/Mathf.Max(.01f,dx*dx+dz*dz));
            float x=p.x-b.x-t*dx,z=p.z-b.z-t*dz;
            float deck=b.width*.5f-Radius;
            if(x*x+z*z>deck*deck)continue;
            height=Mathf.Lerp(b.y,b.by,t)+4*t*(1-t)*b.height+.3f;
            if(p.y>=height-StepHeight-.3f)return true;
        }
        return false;
    }

    bool Passable(Vector3 p)
    {
        if(Deck(p,out _))return true;
        if(map.trees!=null)foreach(var tree in map.trees)
        {
            float dx=p.x-tree.x,dz=p.z-tree.z;
            float min=Radius+tree.height*(tree.kind=="blossom"?.035f:.026f);
            if(dx*dx+dz*dz<min*min)return false;
        }
        return map.Edge(p.x,p.z)>Radius && map.Water(p.x,p.z)<.04f;
    }

    bool TrySpawn(Vector3 p,out Vector3 point)
    {
        point=Vector3.zero;
        if(map.Edge(p.x,p.z)<=Radius)return false;
        p.y=map.Height(p.x,p.z);
        Vector3 probe=p;probe.y+=48;
        if(Deck(probe,out float deck))p.y=deck;
        else if(map.Water(p.x,p.z)>=.04f)return false;
        if(!Physics.Raycast(p+Vector3.up*2.2f,Vector3.down,out var hit,4.4f,
                            Physics.DefaultRaycastLayers,QueryTriggerInteraction.Ignore) || hit.normal.y<.69f)
            return false;
        point=hit.point+Vector3.up*.16f;
        if(!Passable(point))return false;
        if(Physics.CheckSphere(point+Vector3.up*Eye,1.25f,Physics.DefaultRaycastLayers,QueryTriggerInteraction.Ignore))return false;
        return !Physics.CheckCapsule(point+Vector3.up*(Radius+.29f),point+Vector3.up*(Height-Radius),
                                     Radius,Physics.DefaultRaycastLayers,QueryTriggerInteraction.Ignore);
    }

    bool FindSpawn(Vector3 target,out Vector3 location)
    {
        if(TrySpawn(target,out location))return true;
        for(int i=1;i<420;i++)
        {
            float angle=i*2.399963f;
            var offset=new Vector3(Mathf.Cos(angle),0,Mathf.Sin(angle))*Mathf.Sqrt(i)*1.5f;
            if(TrySpawn(target+offset,out location))return true;
        }
        if(map.residents!=null)foreach(var p in map.residents)
            if(TrySpawn(new Vector3(p.x,0,p.z),out location))return true;
        for(int z=2;z<map.nz-2;z+=4)
            for(int x=2;x<map.nx-2;x+=4)
                if(TrySpawn(new Vector3(map.x0+x*map.step,0,map.z0+z*map.step),out location))return true;
        return false;
    }

    public void Step()
    {
        if(!Active||!Application.isFocused)return;
        float dt=Mathf.Min(Time.deltaTime,.1f);
        if(Cursor.lockState!=CursorLockMode.Locked)
        {
            if(!Input.GetMouseButtonDown(0))return;
            Cursor.lockState=CursorLockMode.Locked;Cursor.visible=false;
        }
        yaw+=Input.GetAxisRaw("Mouse X")*1.93f;
        pitch=Mathf.Clamp(pitch-Input.GetAxisRaw("Mouse Y")*1.93f,-82,82);
        var wish=new Vector3((Input.GetKey(KeyCode.D)?1:0)-(Input.GetKey(KeyCode.A)?1:0),0,
                             (Input.GetKey(KeyCode.W)?1:0)-(Input.GetKey(KeyCode.S)?1:0));
        var aim=Quaternion.Euler(0,yaw,0)*wish.normalized*(Input.GetKey(KeyCode.LeftShift)?16:9);
        if(Input.GetKeyDown(KeyCode.Space))jumpBuffer=.12f;
        int n=Mathf.Max(1,Mathf.CeilToInt(dt*85));
        float step=dt/n;
        for(int i=0;i<n;i++)
        {
            velocity=Vector3.Lerp(velocity,aim,1-Mathf.Exp(-18*step));
            if(grace>0 && jumpBuffer>0)
            {
                vertical=13.6f;
                grace=jumpBuffer=0;
            }
            jumpBuffer-=step;grace-=step;
            var here=body.transform.position;
            var delta=velocity*step;
            if(!Passable(here+delta))
            {
                // Slide along the shore instead of catching on a diagonal.
                if(Passable(here+Vector3.right*delta.x))delta.z=0;
                else if(Passable(here+Vector3.forward*delta.z))delta.x=0;
                else delta=Vector3.zero;
            }
            vertical=Mathf.Max(-47,vertical-34*step);
            delta.y=vertical*step;
            body.stepOffset=vertical>0?0:StepHeight;
            CollisionFlags mask=body.Move(delta);
            var feet=body.transform.position;
            if((mask&CollisionFlags.Above)!=0)vertical=Mathf.Min(vertical,0);
            if(!Passable(feet)||feet.y<map.Height(feet.x,feet.z)-2.5f)
            {
                body.enabled=false;
                body.transform.position=safe;
                body.enabled=true;
                vertical=-2;velocity=Vector3.zero;
            }
            else if((mask&CollisionFlags.Below)!=0&&vertical<0)
            {
                safe=feet;grace=.1f;vertical=-2;
            }
        }
        eyeY=Mathf.Lerp(eyeY,body.transform.position.y+Eye,1-Mathf.Exp(-22*dt));
        PlaceCamera();
    }

    void PlaceCamera()
    {
        Vector3 p=body.transform.position;
        p.y=eyeY;
        view.transform.SetPositionAndRotation(p,Quaternion.Euler(pitch,yaw,0));
    }

    public void Exit()
    {
        if(!Active)return;
        body.enabled=false;
        Object.Destroy(body.gameObject);
        body=null;map=null;
        Cursor.lockState=oldLock;Cursor.visible=oldVisible;
        view.orthographic=oldOrtho;view.orthographicSize=oldSize;
        view.nearClipPlane=oldNear;view.farClipPlane=oldFar;view.fieldOfView=oldFov;
        view.transform.SetPositionAndRotation(oldPosition,oldRotation);
        view=null;
    }
}
