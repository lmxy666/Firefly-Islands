import {skyWorkshop} from "../sky-workshop.js";
import {skyBrush} from "../sky-brush.js";
import {pad as skyPad} from "../sky-parcels.js";
import {seasonUniforms,leafRank} from "../seasons.js";
import {seasonData,seasonalSurface,frozenPond} from "../season-materials.js";
import {warmRoomFinishes} from "../room-finishes.js";import {installGraphicsRecovery} from "../graphics-recovery.js";import {openIsland,islandSave as liveIsland} from "../island-save.js";import {demoSettings} from "../island-layout.js";
import {installInteriors} from "../interiors.js";
import {shoreDistance} from "../shore-distance.js";
import {transitionFan} from "../terrain-seams.js";
import {createAirports} from "../airports.js";
import {createVillagers,villagerLimit} from "../villagers.js";import {nightIcon,nightLabel} from "../night-ui.js";
import {installResidents} from "../resident-orders.js";
import {partsToolbar} from "../parts-toolbar.js";
import {mechanismShader} from "../willow-landmarks.js";
import {elf,capital} from "../elf.js";
import {yun,yunOld,yunBoundary,yunGrade} from "../yun-map.js";
import {yunSapling} from "../yun-orchard.js";import {installYun} from "../yun-scene.js";
import {yunSurface,cloudpath,cloudwater} from "../yun-surfaces.js";
import {installNocturne} from '../night-scene.js';
import {nightSapling,thornLeaves,thornTint} from '../night-garden.js';
import {nightSurface,glassShader,nightPath,nightWater,shadeField,shadeStem,shadeBud} from '../night-surfaces.js';
import {nocturne,nightGrade,nightBoundary} from '../night-map.js';
const largeLand=capital||yun||nocturne;
import {capitalGrade} from "../selene-map.js";import {capitalGround} from "../selene-ground.js";
import {groveGrade} from "../grove.js";
import {installGrove,groveMaterial} from "../grove-scene.js";
import {moonstone} from "../elf-materials.js";
import {yunIcon,yunLabel} from "../yun-ui.js";import {elfIcon,elfLabel} from "../elven-ui.js";
import {moonPath,capitalPath,moonWater,gladeCanopy,moonFlower,starlitRock} from "../elven-surfaces.js";
import {installBowers,heartwoodPicks,treeHome,elfFlame,crownFor,waterside} from "../elven-bowers.js";
import {installBrook,brookMaterial} from "../brook-scenery.js";
import {rockPanel,outcrop,cliffShader} from "../mountain-rock.js";
import {ranges,ridgeBlocks} from "../throne.js";
import {throne,throneGrade} from "../throne.js";
import {installThrone,mountainMaterial} from "../throne-scene.js";
import {brook,brookGrade,lots,paved} from "../willowbrook.js";
import {workshop,workshopPlan} from "../workshop.js";
import {demo as willow,classic,willowKey,shoreline,hills,village,worldSwitch} from "../willow.js";
import {facadeShader} from "../house-finishes.js";
import {installGraphics} from "../picture-panel.js";
import {waterCloseup,bridgeWater} from "../water-closeup.js";
import {plantClearance,fieldShader,branchShader} from "../plant-clearance.js";
import {createBridges,bridgeBrush} from "../bridges.js";
import{buildPathBarrier}from"../path-barriers.js";import{setRenderQuality,frameBudget,frameGate,sceneRatio}from"../render-quality.js";import{plantPages,leafPages}from"../plant-pages.js";import{houseJobs}from"../house-jobs.js";import{houseSurfaces}from"../house-cache.js";import{limitShrink,houseKey,storeySite,editedStorey,supported,resolveStoreys,withUpperStoreys}from"../house-storeys.js";import{createReliefPreview,houseGeometry,snapHouse,initialHouseForm,houseShape,shapedRecord,buildHouse,createHousePicker,bindHouseEditing}from"../house-builder.js";import{createRunoff,runoffSampling}from"../runoff.js";import{createSoilElevation}from"../soil-elevation.js";import{createSoilBlocks}from"../soil-blocks.js";import{addPineBoughs}from"../pine-boughs.js";import{ts,readSprays}from"../canopy-load.js";const cachedCanopy=readSprays();import{createFrameResolve}from"../frame-resolve.js";import{createClimate}from"../climate.js";import{a as Go}from"./chunk-UOT6DXWM.js";import{$ as t0,A as Wo,Aa as ta,Ba as ii,C as mt,Ca as ja,D as Ht,Da as m0,E as At,Ea as d0,F as kt,Fa as ci,G as Ia,Ga as g0,H as us,Ha as li,I as Ba,Ia as v0,Ja as hn,Ka as w0,L as qo,La as Wa,Ma as qa,N as no,Na as Ne,O as Kc,Oa as yt,P as Yc,Pa as y0,Q as Vc,Qa as Ka,R as Qc,Ra as ao,S as So,T as Xc,U as Ao,V as ri,W as Zc,X as Jc,Y as _t,Z as so,a as Uo,aa as e0,b as To,ba as Fa,c as we,ca as o0,d as si,da as Ca,e as cs,ea as Te,f as Ha,fa as Ro,g as Hc,ga as Lo,h as Ic,ha as c,i as Le,ia as Ke,j as ls,ja as n0,k as Bc,ka as Jt,l as Fc,la as Ga,m as jo,ma as z,n as Zs,na as _n,o as Cc,oa as s0,p as Gc,pa as a0,q as Pe,qa as r0,r as ai,ra as i0,s as Nt,sa as Ko,t as Uc,ta as c0,u as jc,ua as l0,v as Js,va as Ua,w as Wc,wa as u0,x as qc,xa as h0,ya as f0,za as p0}from"./chunk-42KUTVXZ.js";import{a as Ft,b as b0,c as x0,d as Ya,e as M0,f as ui,g as E0,h as ro,i as Qa,j as hi,k as $0,m as fi,n as T0}from"./chunk-LTGDNFQO.js";import{a as zn,b as pi}from"./chunk-37LJCBBD.js";import{a as Rt,b as hs,c as ea,d as Va,e as oa,f as na}from"./chunk-B5HM6XVK.js";import{a as Q,b as S0,c as fs,d as Xa,e as io,f as Za,g as ps,h as A0,i as R0,j as L0}from"./chunk-EPSTYU32.js";import"./chunk-AAZABAPM.js";var ip=["feralui.dev","www.feralui.dev"],sa={to:"/api/track",wait:4e3,most:25},ms={off:"feralui-track",cow:"cottage-island-cow",garden:"cottage-island-garden",settings:"cottage-island-settings"},cp=[1,3,5,10,20,30,60],lp=[10,50,200],mi=5;function di(t){try{return JSON.parse(localStorage.getItem(t))||{}}catch{return{}}}function up(){try{let t=new URLSearchParams(location.search).get("notrack");return t==="1"?localStorage.setItem(ms.off,"off"):t==="0"&&localStorage.removeItem(ms.off),localStorage.getItem(ms.off)==="off"}catch{return!1}}function hp(){try{return document.referrer?new URL(document.referrer).hostname.replace(/^www\./,""):"direct"}catch{return"direct"}}function fp(){let t=crypto.randomUUID?.().replaceAll("-","").slice(0,24)??`${Math.random().toString(36).slice(2,14)}${Date.now().toString(36)}`,e=[],o=new Set,n=new URLSearchParams(location.search),s=di(ms.cow),i=()=>di(ms.garden).entries?.length??0,r=0,a=0,l=0,h=!1,m=!1;function f(w){let y=JSON.stringify({s:t,e:w});try{if(navigator.sendBeacon(sa.to,new Blob([y],{type:"application/json"})))return}catch{}fetch(sa.to,{method:"POST",headers:{"Content-Type":"application/json"},body:y,keepalive:!0,credentials:"omit"}).catch(()=>{})}function p(){for(clearTimeout(r),r=0;e.length;)f(e.splice(0,sa.most))}function u(w,y){e.push({n:w,t:Date.now(),x:location.pathname,...y&&{p:y}}),e.length>=sa.most?p():r||=setTimeout(p,sa.wait)}function g(w,y={}){let b=[w,...Object.values(y)].join(" ");o.has(b)||(o.add(b),u(w,y))}function v(w){m||(m=!0,u("ff_error",{what:String(w).slice(0,80)}))}function d(){if(!(!h||document.visibilityState!=="visible")){l+=mi;for(let w of cp)l-mi<w*60&&l>=w*60&&u("ff_stayed",{mins:w})}}u("ff_open",{back:i()>0||!!s.free,cow:s.free?s.mates?.length?"two":"one":"none",from:hp(),tag:n.get("ref")??n.get("utm_source")??void 0,touch:matchMedia("(pointer: coarse)").matches}),addEventListener("cottage-ready",()=>{h=!0,u("ff_ready",{load:Math.round(performance.now()/100)/10,quality:di(ms.settings).quality??"auto",strokes:i()})}),addEventListener("cottage-stroke",({detail:w})=>{g("ff_tool",{tool:w}),lp.includes(++a)&&u("ff_built",{strokes:a})}),addEventListener("cottage-mark",({detail:{what:w,...y}})=>g(`ff_${w}`,y)),addEventListener("cottage-refuse",({detail:w})=>g("ff_refused",{why:w?.why??"room"})),addEventListener("cottage-reset",()=>u("ff_reset")),addEventListener("error",w=>v(w.message)),addEventListener("unhandledrejection",w=>v(w.reason?.message??w.reason)),setInterval(d,mi*1e3),document.addEventListener("visibilitychange",()=>{document.visibilityState==="hidden"&&p()}),addEventListener("pagehide",p)}ip.includes(location.hostname)&&!navigator.webdriver&&!up()&&fp();var P0={type:"change"},vi={type:"start"},z0={type:"end"},Ja=new qc,_0=new Kc,pp=Math.cos(70*Gc.DEG2RAD),pe=new Nt,Ye=2*Math.PI,It={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},gi=1e-6,tr=class extends Zc{constructor(e,o=null){super(e,o),this.state=It.NONE,this.target=new Nt,this.cursor=new Nt,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.keyRotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:Uo.ROTATE,MIDDLE:Uo.DOLLY,RIGHT:Uo.PAN},this.touches={ONE:To.ROTATE,TWO:To.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._domElementKeyEvents=null,this._lastPosition=new Nt,this._lastQuaternion=new ai,this._lastTargetPosition=new Nt,this._quat=new ai().setFromUnitVectors(e.up,new Nt(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new ri,this._sphericalDelta=new ri,this._scale=1,this._panOffset=new Nt,this._rotateStart=new Pe,this._rotateEnd=new Pe,this._rotateDelta=new Pe,this._panStart=new Pe,this._panEnd=new Pe,this._panDelta=new Pe,this._dollyStart=new Pe,this._dollyEnd=new Pe,this._dollyDelta=new Pe,this._dollyDirection=new Nt,this._mouse=new Pe,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=dp.bind(this),this._onPointerDown=mp.bind(this),this._onPointerUp=gp.bind(this),this._onContextMenu=Ep.bind(this),this._onMouseWheel=yp.bind(this),this._onKeyDown=bp.bind(this),this._onTouchStart=xp.bind(this),this._onTouchMove=Mp.bind(this),this._onMouseDown=vp.bind(this),this._onMouseMove=wp.bind(this),this._interceptControlDown=kp.bind(this),this._interceptControlUp=$p.bind(this),this.domElement!==null&&this.connect(this.domElement),this.update()}connect(e){super.connect(e),this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.getRootNode().addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.removeEventListener("pointermove",this._onPointerMove),this.domElement.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.getRootNode().removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.style.touchAction="auto"}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(e){e.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=e}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(P0),this.update(),this.state=It.NONE}update(e=null){let o=this.object.position;pe.copy(o).sub(this.target),pe.applyQuaternion(this._quat),this._spherical.setFromVector3(pe),this.autoRotate&&this.state===It.NONE&&this._rotateLeft(this._getAutoRotationAngle(e)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let n=this.minAzimuthAngle,s=this.maxAzimuthAngle;isFinite(n)&&isFinite(s)&&(n<-Math.PI?n+=Ye:n>Math.PI&&(n-=Ye),s<-Math.PI?s+=Ye:s>Math.PI&&(s-=Ye),n<=s?this._spherical.theta=Math.max(n,Math.min(s,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(n+s)/2?Math.max(n,this._spherical.theta):Math.min(s,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let i=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{let r=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),i=r!=this._spherical.radius}if(pe.setFromSpherical(this._spherical),pe.applyQuaternion(this._quatInverse),o.copy(this.target).add(pe),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let r=null;if(this.object.isPerspectiveCamera){let a=pe.length();r=this._clampDistance(a*this._scale);let l=a-r;this.object.position.addScaledVector(this._dollyDirection,l),this.object.updateMatrixWorld(),i=!!l}else if(this.object.isOrthographicCamera){let a=new Nt(this._mouse.x,this._mouse.y,0);a.unproject(this.object);let l=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),i=l!==this.object.zoom;let h=new Nt(this._mouse.x,this._mouse.y,0);h.unproject(this.object),this.object.position.sub(h).add(a),this.object.updateMatrixWorld(),r=pe.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;r!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(r).add(this.object.position):(Ja.origin.copy(this.object.position),Ja.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(Ja.direction))<pp?this.object.lookAt(this.target):(_0.setFromNormalAndCoplanarPoint(this.object.up,this.target),Ja.intersectPlane(_0,this.target))))}else if(this.object.isOrthographicCamera){let r=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),r!==this.object.zoom&&(this.object.updateProjectionMatrix(),i=!0)}return this._scale=1,this._performCursorZoom=!1,i||this._lastPosition.distanceToSquared(this.object.position)>gi||8*(1-this._lastQuaternion.dot(this.object.quaternion))>gi||this._lastTargetPosition.distanceToSquared(this.target)>gi?(this.dispatchEvent(P0),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(e){return e!==null?Ye/60*this.autoRotateSpeed*e:Ye/60/60*this.autoRotateSpeed}_getZoomScale(e){let o=Math.abs(e*.01);return Math.pow(.95,this.zoomSpeed*o)}_rotateLeft(e){this._sphericalDelta.theta-=e}_rotateUp(e){this._sphericalDelta.phi-=e}_panLeft(e,o){pe.setFromMatrixColumn(o,0),pe.multiplyScalar(-e),this._panOffset.add(pe)}_panUp(e,o){this.screenSpacePanning===!0?pe.setFromMatrixColumn(o,1):(pe.setFromMatrixColumn(o,0),pe.crossVectors(this.object.up,pe)),pe.multiplyScalar(e),this._panOffset.add(pe)}_pan(e,o){let n=this.domElement;if(this.object.isPerspectiveCamera){let s=this.object.position;pe.copy(s).sub(this.target);let i=pe.length();i*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*e*i/n.clientHeight,this.object.matrix),this._panUp(2*o*i/n.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(e*(this.object.right-this.object.left)/this.object.zoom/n.clientWidth,this.object.matrix),this._panUp(o*(this.object.top-this.object.bottom)/this.object.zoom/n.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(e,o){if(!this.zoomToCursor)return;this._performCursorZoom=!0;let n=this.domElement.getBoundingClientRect(),s=e-n.left,i=o-n.top,r=n.width,a=n.height;this._mouse.x=s/r*2-1,this._mouse.y=-(i/a)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(e){return Math.max(this.minDistance,Math.min(this.maxDistance,e))}_handleMouseDownRotate(e){this._rotateStart.set(e.clientX,e.clientY)}_handleMouseDownDolly(e){this._updateZoomParameters(e.clientX,e.clientX),this._dollyStart.set(e.clientX,e.clientY)}_handleMouseDownPan(e){this._panStart.set(e.clientX,e.clientY)}_handleMouseMoveRotate(e){this._rotateEnd.set(e.clientX,e.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let o=this.domElement;this._rotateLeft(Ye*this._rotateDelta.x/o.clientHeight),this._rotateUp(Ye*this._rotateDelta.y/o.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(e){this._dollyEnd.set(e.clientX,e.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.update()}_handleMouseMovePan(e){this._panEnd.set(e.clientX,e.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(e){this._updateZoomParameters(e.clientX,e.clientY),e.deltaY<0?this._dollyIn(this._getZoomScale(e.deltaY)):e.deltaY>0&&this._dollyOut(this._getZoomScale(e.deltaY)),this.update()}_handleKeyDown(e){let o=!1;switch(e.code){case this.keys.UP:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(Ye*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,this.keyPanSpeed),o=!0;break;case this.keys.BOTTOM:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(-Ye*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,-this.keyPanSpeed),o=!0;break;case this.keys.LEFT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(Ye*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(this.keyPanSpeed,0),o=!0;break;case this.keys.RIGHT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(-Ye*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(-this.keyPanSpeed,0),o=!0;break}o&&(e.preventDefault(),this.update())}_handleTouchStartRotate(e){if(this._pointers.length===1)this._rotateStart.set(e.pageX,e.pageY);else{let o=this._getSecondPointerPosition(e),n=.5*(e.pageX+o.x),s=.5*(e.pageY+o.y);this._rotateStart.set(n,s)}}_handleTouchStartPan(e){if(this._pointers.length===1)this._panStart.set(e.pageX,e.pageY);else{let o=this._getSecondPointerPosition(e),n=.5*(e.pageX+o.x),s=.5*(e.pageY+o.y);this._panStart.set(n,s)}}_handleTouchStartDolly(e){let o=this._getSecondPointerPosition(e),n=e.pageX-o.x,s=e.pageY-o.y,i=Math.sqrt(n*n+s*s);this._dollyStart.set(0,i)}_handleTouchStartDollyPan(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enablePan&&this._handleTouchStartPan(e)}_handleTouchStartDollyRotate(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enableRotate&&this._handleTouchStartRotate(e)}_handleTouchMoveRotate(e){if(this._pointers.length==1)this._rotateEnd.set(e.pageX,e.pageY);else{let n=this._getSecondPointerPosition(e),s=.5*(e.pageX+n.x),i=.5*(e.pageY+n.y);this._rotateEnd.set(s,i)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let o=this.domElement;this._rotateLeft(Ye*this._rotateDelta.x/o.clientHeight),this._rotateUp(Ye*this._rotateDelta.y/o.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(e){if(this._pointers.length===1)this._panEnd.set(e.pageX,e.pageY);else{let o=this._getSecondPointerPosition(e),n=.5*(e.pageX+o.x),s=.5*(e.pageY+o.y);this._panEnd.set(n,s)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(e){let o=this._getSecondPointerPosition(e),n=e.pageX-o.x,s=e.pageY-o.y,i=Math.sqrt(n*n+s*s);this._dollyEnd.set(0,i),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);let r=(e.pageX+o.x)*.5,a=(e.pageY+o.y)*.5;this._updateZoomParameters(r,a)}_handleTouchMoveDollyPan(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enablePan&&this._handleTouchMovePan(e)}_handleTouchMoveDollyRotate(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enableRotate&&this._handleTouchMoveRotate(e)}_addPointer(e){this._pointers.push(e.pointerId)}_removePointer(e){delete this._pointerPositions[e.pointerId];for(let o=0;o<this._pointers.length;o++)if(this._pointers[o]==e.pointerId){this._pointers.splice(o,1);return}}_isTrackingPointer(e){for(let o=0;o<this._pointers.length;o++)if(this._pointers[o]==e.pointerId)return!0;return!1}_trackPointer(e){let o=this._pointerPositions[e.pointerId];o===void 0&&(o=new Pe,this._pointerPositions[e.pointerId]=o),o.set(e.pageX,e.pageY)}_getSecondPointerPosition(e){let o=e.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[o]}_customWheelEvent(e){let o=e.deltaMode,n={clientX:e.clientX,clientY:e.clientY,deltaY:e.deltaY};switch(o){case 1:n.deltaY*=16;break;case 2:n.deltaY*=100;break}return e.ctrlKey&&!this._controlActive&&(n.deltaY*=10),n}};function mp(t){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(t.pointerId),this.domElement.addEventListener("pointermove",this._onPointerMove),this.domElement.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(t)&&(this._addPointer(t),t.pointerType==="touch"?this._onTouchStart(t):this._onMouseDown(t)))}function dp(t){this.enabled!==!1&&(t.pointerType==="touch"?this._onTouchMove(t):this._onMouseMove(t))}function gp(t){switch(this._removePointer(t),this._pointers.length){case 0:this.domElement.releasePointerCapture(t.pointerId),this.domElement.removeEventListener("pointermove",this._onPointerMove),this.domElement.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(z0),this.state=It.NONE;break;case 1:let e=this._pointers[0],o=this._pointerPositions[e];this._onTouchStart({pointerId:e,pageX:o.x,pageY:o.y});break}}function vp(t){let e;switch(t.button){case 0:e=this.mouseButtons.LEFT;break;case 1:e=this.mouseButtons.MIDDLE;break;case 2:e=this.mouseButtons.RIGHT;break;default:e=-1}switch(e){case Uo.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(t),this.state=It.DOLLY;break;case Uo.ROTATE:if(t.ctrlKey||t.metaKey||t.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(t),this.state=It.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(t),this.state=It.ROTATE}break;case Uo.PAN:if(t.ctrlKey||t.metaKey||t.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(t),this.state=It.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(t),this.state=It.PAN}break;default:this.state=It.NONE}this.state!==It.NONE&&this.dispatchEvent(vi)}function wp(t){switch(this.state){case It.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(t);break;case It.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(t);break;case It.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(t);break}}function yp(t){this.enabled===!1||this.enableZoom===!1||this.state!==It.NONE||(t.preventDefault(),this.dispatchEvent(vi),this._handleMouseWheel(this._customWheelEvent(t)),this.dispatchEvent(z0))}function bp(t){this.enabled!==!1&&this._handleKeyDown(t)}function xp(t){switch(this._trackPointer(t),this._pointers.length){case 1:switch(this.touches.ONE){case To.ROTATE:if(this.enableRotate===!1)return;this._handleTouchStartRotate(t),this.state=It.TOUCH_ROTATE;break;case To.PAN:if(this.enablePan===!1)return;this._handleTouchStartPan(t),this.state=It.TOUCH_PAN;break;default:this.state=It.NONE}break;case 2:switch(this.touches.TWO){case To.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(t),this.state=It.TOUCH_DOLLY_PAN;break;case To.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(t),this.state=It.TOUCH_DOLLY_ROTATE;break;default:this.state=It.NONE}break;default:this.state=It.NONE}this.state!==It.NONE&&this.dispatchEvent(vi)}function Mp(t){switch(this._trackPointer(t),this.state){case It.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(t),this.update();break;case It.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(t),this.update();break;case It.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(t),this.update();break;case It.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(t),this.update();break;default:this.state=It.NONE}}function Ep(t){this.enabled!==!1&&t.preventDefault()}function kp(t){t.key==="Control"&&(this._controlActive=!0,this.domElement.getRootNode().addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function $p(t){t.key==="Control"&&(this._controlActive=!1,this.domElement.getRootNode().removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}var Tp=4,er=4,Sp=`
varying vec2 vUv;
void main() {
  vUv = position.xy * 0.5 + 0.5;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`,wi=`
vec3 box(sampler2D tex, vec2 uv, vec2 texel, float reach) {
  vec3 sum = texture2D(tex, uv + texel * vec2(-reach, -reach)).rgb + texture2D(tex, uv + texel * vec2(reach, -reach)).rgb;
  return (sum + texture2D(tex, uv + texel * vec2(-reach, reach)).rgb + texture2D(tex, uv + texel * vec2(reach, reach)).rgb) * 0.25;
}`,Ap=`
uniform sampler2D uTex;
uniform vec2 uTexel;
uniform float uThreshold;
varying vec2 vUv;
${wi}
void main() {
  vec3 c = box(uTex, vUv, uTexel, 0.5);
  float luma = dot(c, vec3(0.35, 0.5, 0.15));
  gl_FragColor = vec4(c * smoothstep(uThreshold, uThreshold + 0.28, luma), 1.0);
}`,O0=`
uniform sampler2D uTex;
uniform vec2 uTexel;
uniform float uReach;
uniform float uGain;
varying vec2 vUv;
${wi}
void main() {
  gl_FragColor = vec4(box(uTex, vUv, uTexel, uReach) * uGain, 1.0);
}`,Rp=`
uniform sampler2D uTex;
uniform sampler2D uBloom;
uniform vec2 uTexel;

uniform float uBloomGain, uDetail;
uniform vec3 uSkyTint;
varying vec2 vUv;
${wi}
void main() {
  // Apply detail once after temporal filtering. Never feed sharpened edges
  // into history, and leave the sky (depth stored in alpha) untouched.
  vec4 sampleNow=texture2D(uTex,vUv);
  vec3 scene=sampleNow.rgb;
  if(sampleNow.a<.99999 && sampleNow.a>0.){
    vec3 a=texture2D(uTex,vUv+vec2(uTexel.x,0.)).rgb;
    vec3 b=texture2D(uTex,vUv-vec2(uTexel.x,0.)).rgb;
    vec3 c=texture2D(uTex,vUv+vec2(0.,uTexel.y)).rgb;
    vec3 d=texture2D(uTex,vUv-vec2(0.,uTexel.y)).rgb;
    vec3 lo=min(scene,min(min(a,b),min(c,d)));
    vec3 hi=max(scene,max(max(a,b),max(c,d)));
    const vec3 luma=vec3(.24,.66,.10);
    float span=dot(hi-lo,luma);
    float gain=uDetail*(1.-.84*smoothstep(.14,.52,span));
    float diff=dot(scene-.25*(a+b+c+d),luma);
    float limit=min(.041,span*.16);
    scene+=clamp(gain*diff,-limit,limit);
    float y=dot(scene,luma);
    float mid=smoothstep(.12,.58,y)*(1.-smoothstep(.62,.96,y));
    scene+=(scene-y)*.065*mid;
    // Cool reflected skylight in shade, soften glaring yellow-green foliage.
    float green=smoothstep(.0,.18,scene.g-scene.b)*smoothstep(-.03,.06,scene.g-scene.r);
    scene+=vec3(-.015,.002,.026)*green*mid;
  }
  vec3 bloom=texture2D(uBloom,vUv).rgb*uBloomGain;
  vec3 lit=(scene+bloom*(1.-scene*.68))*uSkyTint;
  float peak=max(lit.r,max(lit.g,lit.b));
  float shoulder=max(peak-.885,0.);
  lit*=(peak-shoulder+.14*shoulder/(.14+shoulder))/max(peak,.0001);
  gl_FragColor = vec4(lit, 1.0);
}`;function or(t,e,o=si){return new kt({uniforms:e,vertexShader:Sp,fragmentShader:t,depthTest:!1,depthWrite:!1,blending:o,transparent:o!==si})}function N0(t,e){const frameResolve=createFrameResolve(_t,t,e);Object.assign(e.uniforms,frameResolve.pond);for(const edit of ["cottage-stroke","cottage-history-change","cottage-reset","cottage-dusk"])addEventListener(edit,()=>{frameResolve.reset();e.state.drawn=-Infinity});let o={skyTint:new Nt(1,1,1),exact:!1,bloom:.5,threshold:.76,glow:!0,samples:Tp},n=()=>({value:new Pe}),s=or(Ap,{uTex:{value:null},uTexel:n(),uThreshold:{value:.6}}),i=or(O0,{uTex:{value:null},uTexel:n(),uReach:{value:1},uGain:{value:1}}),r=or(O0,{uTex:{value:null},uTexel:n(),uReach:{value:.75},uGain:{value:1}},cs),a=or(Rp,{uSkyTint:{value:o.skyTint},uTex:{value:null},uBloom:{value:null},uTexel:n(),uBloomGain:{value:.5},uDetail:{value:.38}}),l=new At(new So(2,2),a),h=new Ba;h.add(l);let m=new Ia,f=null,p=[],islandLight=null;function u(d,w){const samples=Math.min(o.samples,t.capabilities.maxSamples,d*w>1600000?2:4);if(f&&f.width===d&&f.height===w&&f.samples===samples)return;frameResolve.reset();f&&f.dispose(),p.forEach(y=>y.dispose()),f=new Js(d,w,{depthTexture:new _t.DepthTexture(d,w,_t.UnsignedIntType),samples,minFilter:Le,magFilter:Le}),p=Array.from({length:er},(y,b)=>new Js(Math.max(2,d>>b+1),Math.max(2,w>>b+1),{depthBuffer:!1,minFilter:Le,magFilter:Le}))}function g(d,w,y){d.uniforms.uTex.value=w.texture,d.uniforms.uTexel.value.set(1/w.width,1/w.height),l.material=d,t.setRenderTarget(y),t.render(h,m)}function v(d,w){
  const levels=o.bloomLevels??er,fx=o.picture;
  let source=f;
  e.aim(w);e.renderWind();e.renderShadow(t,d);
  try{
    frameResolve.begin(w,f,fx,!!islandLight);
    t.setRenderTarget(f);t.setClearColor(e.state.back,1);t.clear();t.render(d,w);
    if(islandLight)source=islandLight.render(f,w);
    source=frameResolve.render(source,f.depthTexture,w,fx,!!islandLight);
  }finally{frameResolve.restore(w)}
  o.outputWidth=source.width;o.outputHeight=source.height;
  s.uniforms.uThreshold.value=o.threshold;
  if(o.glow){g(s,source,p[0]);for(let y=1;y<levels;y++)g(i,p[y-1],p[y]);for(let y=levels-1;y>0;y--)g(r,p[y],p[y-1])}a.uniforms.uDetail.value=fx.detail*.009,a.uniforms.uBloom.value=p[0].texture,a.uniforms.uBloomGain.value=o.glow?o.bloom*e.uniforms.uGlow.value/levels:0,g(a,source,null)}return{resize:u,render:v,state:o,resetView(){frameResolve.reset();e.state.drawn=-Infinity},setIslandLight(pass){if(islandLight!==pass)frameResolve.reset();islandLight=pass;if(pass&&f&&!f.depthTexture)u(f.width,f.height)}}}var fn=.5,nr=18,H0=6,yi=16,Lp=[[.055,1.4],[.16,1.1],[.5,.7]],Dn={pitch:.2,from:.66,to:.8,lift:1.6,zone:[-1.8,-.3]},I0=.7,Pp=5.5,pn=Lo(_n.points,_n.steps),Yo={drop:.75,out:.5,into:1.1},bi=7,aa=(([t,e],[o,n])=>[(o-t)/Math.hypot(o-t,n-e),(n-e)/Math.hypot(o-t,n-e)])(pn[0],pn[pn.length-1]),B0=`
uniform sampler2D uTrail;
uniform vec4 uTrailBox;
float trailAt(vec2 p) {
  return texture2D(uTrail, (p - uTrailBox.xy) / uTrailBox.zw).r;
}
`;function _p(t,e){let o=1/0;for(let n=0;n<pn.length-1;n++){let s=pn[n],i=pn[n+1],r=i[0]-s[0],a=i[1]-s[1],l=Math.max(0,Math.min(1,((t-s[0])*r+(e-s[1])*a)/(r*r+a*a)));o=Math.min(o,Math.hypot(t-s[0]-r*l,e-s[1]-a*l)-_n.width*.5*(s[2]+(i[2]-s[2])*l))}return o}var F0=gradeCache((t,e)=>{let value=0;for(let i=0;i<Lp.length;i++){const p=Lp[i];value+=(Te(t*p[0]+i*13,e*p[0]+i*29)-.5)*p[1]}return value});function zp(t,e){let o=_n.spots.reduce((s,[i,r,a])=>Math.min(s,Math.hypot(t-i,e-r)-a),_p(t,e))+F0(t,e),n=Jt(Dn.from,Dn.to,Te(t*Dn.pitch+51,e*Dn.pitch+17));return Math.min(yi,o+n*Dn.lift*Jt(Dn.zone[0],Dn.zone[1],o))}function C0(t){let e=Fa(pn),o=[e.x0-nr,e.z0-nr],n=[o[0]+Math.ceil((e.x1-e.x0+2*nr)/fn)*fn,o[1]+Math.ceil((e.z1-e.z0+2*nr)/fn)*fn],s=o.map((v,d)=>v-Math.ceil((v-(d?t.z0:t.x0)+H0)/fn)*fn),i=fn/4,r=(v,d)=>v>o[0]-i&&v<n[0]+i&&d>o[1]-i&&d<n[1]+i,a=g0({box:t,cell:fn,pad:H0,far:yi,start:s,value:(v,d)=>r(v,d)?zp(v,d):yi,wobble:F0,full:Pp}),{at:l,pave:h,regrow:m,restore:f,flush:p,reset:u}=a;function g(v,d){let w=l(v+.5,d)-l(v-.5,d),y=l(v,d+.5)-l(v,d-.5),b=Math.hypot(w,y)||1;return[w/b,y/b]}return{at:l,out:g,track:pn,pave:h,regrow:m,restore:f,flush:p,reset:u,uniforms:{uTrail:{value:a.texture},uTrailBox:{value:a.frame}},bare:(v,d)=>1-Jt(-I0,I0,l(v,d)),wear:(v,d)=>1-Jt(0,bi,l(v,d)),drop:(v,d)=>Yo.drop*Jt(Yo.out,-Yo.into,l(v,d))}}var Dp=3,Op=8,xi=1.5,Np=8,Hp=9,G0=3.4,ds=[[.06,1.4],[.17,0]],Ip=willow?hills:[[92,96,56,4.4],[150,186,42,2.6],[214,70,38,3.4],[236,138,44,-2.4],[56,172,40,1.8],[172,122,28,-1.4]];function Bp(t,e){let o=t.length;return t.map((n,s)=>{let i=0,r=0;for(let a=-e;a<=e;a++){let l=t[(s+a+o)%o];i+=l[0],r+=l[1]}return[i/(2*e+1),r/(2*e+1)]})}function U0(t){let e=Bp(o0(t.island,Dp),Op),o=Fa(e),n=yun?yunBoundary():nocturne?nightBoundary():shoreDistance(e),s=n0(o,xi,Np,n),plots={...o,x0:o.x0-skyPad,z0:o.z0-skyPad,x1:o.x1+skyPad,z1:o.z1+skyPad},i=C0(plots),r=w0(plots,(v,d)=>We?.sky?.island(v,d,.8)?We.height(v,d):f(v,d)),a=s.at;function l(v,d){let w=a(v+1,d)-a(v-1,d),y=a(v,d+1)-a(v,d-1),b=Math.hypot(w,y)||1;return[w/b,y/b]}function h(v,d){let w=throne?throneGrade(v,d):brook?brookGrade(v,d):0;for(let j=0;j<Ip.length;j++){let hill=Ip[j],x=hill[2],u=v-hill[0],b=d-hill[1];w+=hill[3]*Math.exp(-(u*u+b*b)/(x*x))}return w}function m(v,d){return(Te(v*ds[0][0],d*ds[0][0])-.5)*ds[0][1]+(ds[1][1]?(Te(v*ds[1][0]+9,d*ds[1][0]+3)-.5)*ds[1][1]:0)}const sampleBase=gradeCache((v,d)=>{if(yun)return yunGrade(v,d,m(v,d),a(v,d));if(nocturne)return nightGrade(v,d,m(v,d),a(v,d));let w=Math.max(0,Math.min(1,a(v,d)/Hp));return(capital?capitalGrade(v,d,m(v,d)):elf?groveGrade(v,d,m(v,d)):throne?h(v,d)+m(v,d)*.16:brook?lots(v,d,h(v,d)+m(v,d)*.37):h(v,d)+m(v,d))*w*w*(3-2*w)-G0*(1-w)*(1-w)});function f(v,d){return sampleBase(v,d)-i.drop(v,d)}function p(v,d){let w=f(v+1,d)-f(v-1,d),y=f(v,d+1)-f(v,d-1),b=Math.hypot(w,2,y);return[-w/b,2/b,-y/b]}function u(v,d,w){let y=v,b=d;for(let x=0;x<80;x++){let k=w-a(y,b);if(k<=.05)break;let[S,$]=l(y,b),E=Math.min(1.5,k);y+=S*E,b+=$*E}return[y,b]}let g=[e[0][0],e[0][1],0];for(let v=0;v<s.nz;v++)for(let d=0;d<s.nx;d++)s.data[v*s.nx+d]>g[2]&&(g=[s.ox+d*xi,s.oz+v*xi,s.data[v*s.nx+d]]);return{outline:e,box:o,edge:a,trail:i,water:r,soil:i.bare,inward:l,height:f,normal:p,mounds:m,sink:u,deep:g,rim:-G0}}var Fp=2.6,Vo=[[2.3,.9],[4.5,1.2],[7,1.7],[10,2.5],[13,3.6],[16,5.6],[19,9],[23,15.5],[27,25],[31,37],[34,50]],Cp=37,j0=[3.4,4.4],He={topsoil:[2.6,4.6,.14],clay:[5.6,6.3,7.4,8.2,.08],seams:[[9.5,10.6],[13,14.2]],step:.045,rock:[14,19]};function Mi(t){let e=Vo.length-1;if(t<=Vo[0][0])return Vo[0][1];for(let o=0;o<e;o++){let[n,s]=Vo[o],[i,r]=Vo[o+1];if(t<=i)return s+(r-s)*(t-n)/(i-n)}return Vo[e][1]}function ra(t,e,o,n){let s=((Te(e*.075+n*.11,o*.075-n*.13)-.5)*j0[0]+(Te(e*.021+7,o*.021)-.5)*j0[1])*Jt(2.3,6,n),[i,r]=t.sink(e,o,Math.max(.5,Mi(n)+s));return[i,t.rim-n,r]}function sr(t,e,o,n){let s=Mi(n+.5)-Mi(n-.5),[i,r]=t.inward(e,o),a=Math.hypot(1,s);return[-i/a,-s/a,-r/a]}function Gp(t,e,[o,n]){let s=t.attributes.normal,[i,r]=e.inward(o,n);if(!(s.getX(0)*i+s.getZ(0)*r<0))for(let a=0;a<s.count;a++)s.setXYZ(a,-s.getX(a),-s.getY(a),-s.getZ(a))}function W0(t,e){let a=new Ht;if(!yun&&!nocturne){let o=Ro(e.outline,Fp),n=o.length,s=[],i=[];for(let[h]of Vo)for(let[m,f]of o)s.push(...ra(e,m,f,h));for(let h=0;h<Vo.length-1;h++)for(let m=0;m<n;m++){let f=h*n+m,p=h*n+(m+1)%n;i.push(f,p,p+n,f,p+n,f+n)}s.push(e.deep[0],e.rim-Cp,e.deep[1]);let r=(Vo.length-1)*n;for(let h=0;h<n;h++)i.push(r+h,r+(h+1)%n,Vo.length*n);a.setAttribute("position",new mt(s,3)),a.setIndex(i),a.computeVertexNormals(),Gp(a,e,o[0]);const lift=new Float32Array(s.length/3);lift.fill(1,0,n);a.setAttribute("aSoilLift",new mt(lift,1));}let l=new kt({side:we,uniforms:{...t.uniforms,uRow:{value:z.soil},uRock:{value:z.rock},uRim:{value:e.rim}},vertexShader:`
${hn}
attribute float aSoilLift;
varying vec3 vP;
varying vec3 vN;
void main() {
  vP = position + vec3(0.,aSoilLift*soilHeightAt(position.xz),0.);
  vN = normal;
  gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0);
}`,fragmentShader:`
uniform float uRow;
uniform float uRock;
uniform float uRim;
varying vec3 vP;
varying vec3 vN;
${yt}
void main() {
  float depth = uRim - vP.y + (vnoise(vP.xz * 0.06) - 0.5) * 3.0 + (vnoise(vP.xz * 0.23 + 4.0) - 0.5) * 0.9;
  float topsoil = 1.0 - smoothstep(${c(He.topsoil[0])}, ${c(He.topsoil[1])}, depth);
  float seams = smoothstep(${c(He.seams[0][0])}, ${c(He.seams[0][1])}, depth) + smoothstep(${c(He.seams[1][0])}, ${c(He.seams[1][1])}, depth);
  float grain = (vnoise(vP.xz * 0.5 + vP.y * 0.7) - 0.5) * 0.05;
  float clay = smoothstep(${c(He.clay[0])}, ${c(He.clay[1])}, depth) * (1.0 - smoothstep(${c(He.clay[2])}, ${c(He.clay[3])}, depth));
  float L = lightScalar(vP, normalize(vN), 1.0, 0.35) + 0.04 - ${c(He.topsoil[2])} * topsoil + ${c(He.clay[4])} * clay - ${He.step} * seams + grain;
  gl_FragColor = vec4(mix(rampAt(uRow, L), rampAt(uRock, L + 0.1), smoothstep(${c(He.rock[0])}, ${c(He.rock[1])}, depth)), 1.0);
}`});return new At(a,l)}var ar=[[1.7,.8],[4.6,.3]],q0=[[.14,.3,.46,.09],[.34,.62,.52,.06]],On={pitch:[.42,1.1],share:.22,relief:.5,step:.35},Up=[[2.3,.045],[5.1,.035],[11,.026]],mn={pitch:1.5,share:.5,size:[.1,.24],lit:[.08,.1],shadow:.11},Ei={from:.3,to:3.6,depth:.55},K0=.55,go={sky:.85,gain:1.05,lift:.1,open:.35,damp:.09,dust:.05,wash:.05,moss:.55},dt={edge:[.42,.62],rag:[[.9,.5],[2.7,.2]],rim:.3,dim:.07,damp:.1,hedge:.5,creep:[1.1,.45,.7],turf:.7,wash:[.11,.09],warp:[[.6,1.8],[2.1,.5]],scree:[.07,.5,.72],mood:[.045,.22],gain:[.06,.5,1],slab:[.07,.07],lay:[.04,.42,.58],turn:[.4226,.9063],blot:[.085,.68,.74,.06],soak:.3,cobble:[.36,.2,.7,1.6],loam:[.028,.45,.7,.42,.07,.04]},Y0=([t,e,o,n],s,i)=>`(smoothstep(${c(o-.025)} + bias, ${c(o+.025)} + bias, vnoise(${i} * vec2(${c(t)}, ${c(e)}) + ${c(s)})) - 0.5) * ${c(n)} * gain`,V0=t=>`${Y0(q0[0],5,t)} + ${Y0(q0[1],31,t)}`,jp=([t,e],o)=>`(vnoise(p * ${c(t)} + ${c(3+o*13)}) - 0.5) * ${c(e*2)} * clamp(1.0 - px * ${c(t)}, 0.0, 1.0)`,rr=(t,e)=>`shadowAt(at + vec3(${c(t*K0)}, 0.0, ${c(e*K0)}))`,Q0=`
float lumpsAt(vec2 p) {
  return mix(vnoise(p * ${c(On.pitch[0])} + 13.0), vnoise(p * ${c(On.pitch[1])} + 47.0), ${c(On.share)});
}
float shadeWide(vec3 P) {
  vec3 at = P + vec3(0.0, 0.8, 0.0) + uSunDir * 0.6;
  return (${rr(1,1)} + ${rr(-1,1)} + ${rr(1,-1)} + ${rr(-1,-1)}) * 0.25;
}
float gravelAt(vec2 p, float px, vec2 sunward) {
  vec2 q = p * ${c(mn.pitch)}, cell = floor(q);
  if (hash21(cell + 7.0) > ${c(mn.share)}) return 0.0;
  float size = mix(${c(mn.size[0])}, ${c(mn.size[1])}, hash21(cell + 23.0));
  vec2 o = fract(q) - (vec2(hash21(cell + 31.0), hash21(cell + 43.0)) * (1.0 - 2.5 * size) + 1.25 * size);
  float stone = 1.0 - smoothstep(0.75, 1.0, length(o) / size);
  float shadow = (1.0 - smoothstep(0.7, 1.25, length(o + sunward * size * 0.55) / size)) * (1.0 - stone);
  float lit = ${c(mn.lit[0])} + ${c(mn.lit[1])} * dot(o, sunward) / size;
  return (stone * lit - shadow * ${c(mn.shadow)}) * clamp((size / (px * ${c(mn.pitch)}) - 1.0) / 1.5, 0.0, 1.0);
}
vec3 soilFace(vec3 N, vec2 p, float here, vec2 tilt) {
  vec2 lump = vec2(lumpsAt(p + vec2(${c(On.step)}, 0.0)) - here, lumpsAt(p + vec2(0.0, ${c(On.step)})) - here) * ${c(On.relief/On.step)};
  return normalize(N - vec3(tilt.x, 0.0, tilt.y) - vec3(lump.x, 0.0, lump.y));
}
float soilPaint(vec2 p, float here, vec2 sunward, float wild) {
  vec2 w = p + wild * (${dt.warp.map(([t,e],o)=>`(vec2(vnoise(p * ${c(t)} + ${c(11+o*8)}), vnoise(p * ${c(t)} + ${c(37+o*8)})) - 0.5) * ${c(e)}`).join(" + ")});
  vec2 q = vec2(dot(w, vec2(${c(aa[0])}, ${c(aa[1])})), dot(w, vec2(${c(-aa[1])}, ${c(aa[0])})));
  vec2 turned = vec2(q.x * ${c(dt.turn[0])} - q.y * ${c(dt.turn[1])}, q.x * ${c(dt.turn[1])} + q.y * ${c(dt.turn[0])});
  float lay = wild * smoothstep(${c(dt.lay[1])}, ${c(dt.lay[2])}, vnoise(p * ${c(dt.lay[0])} + 83.0));
  float bias = wild * (vnoise(p * ${c(dt.mood[0])} + 61.0) - 0.5) * ${c(dt.mood[1])};
  float gain = mix(1.0, ${c(dt.gain[1])} + ${c(dt.gain[2])} * vnoise(p * ${c(dt.gain[0])} + 5.0), wild);
  float px = max(fwidth(p.x), fwidth(p.y)) * 0.7;
  float scree = mix(1.0, smoothstep(${c(dt.scree[1])}, ${c(dt.scree[2])}, vnoise(p * ${c(dt.scree[0])} + 3.0)), wild);
  float slab = wild * ((smoothstep(0.44, 0.56, vnoise(w * ${c(dt.slab[0])} + 91.0)) - 0.5) * ${c(dt.slab[1])} - smoothstep(${c(dt.blot[1])}, ${c(dt.blot[2])}, vnoise(w * ${c(dt.blot[0])} + 57.0)) * ${c(dt.blot[3])});
  return mix(${V0("q")}, ${V0("turned")}, lay) + slab + (here - 0.5) * ${c(go.wash)} + ${Up.map(jp).join(" + ")} + gravelAt(p, px, sunward) * scree;
}
float earthEdge(vec2 p) {
  return bareAt(p) + ${dt.rag.map(([t,e],o)=>`(vnoise(p * ${c(t)} + ${c(5+o*12)}) - 0.5) * ${c(e)}`).join(" + ")};
}
vec4 earthAt(vec3 P, vec3 N, float pool, float shade, float soak) {
  vec2 p = P.xz, sunward = normalize(uSunDir.xz);
  float edge = earthEdge(p), open = smoothstep(${c(dt.edge[0])}, ${c(dt.edge[1])}, edge);
  if (open <= 0.0) return vec4(0.0);
  vec2 turf = -normalize(vec2(earthEdge(p + vec2(1.0, 0.0)) - edge, earthEdge(p + vec2(0.0, 1.0)) - edge) + 1e-5);
  float rim = 1.0 - smoothstep(${c(dt.edge[1])}, ${c(dt.edge[1]+dt.rim)}, edge), here = lumpsAt(p);
  float sun = uSun * clamp(dot(soilFace(N, p, here, vec2(0.0)), uSunDir) / uSunDir.y, 0.4, 1.5) * pool * mix(shade, 1.0, ${c(go.open)}) * (1.0 - ${c(dt.hedge)} * rim * max(dot(turf, sunward), 0.0));
  float level = uAmb * ${c(go.sky)} + sun * ${c(go.gain)} + ${c(go.lift-dt.dim)} + soilPaint(p, here, sunward, 1.0) - rim * ${c(dt.damp)} - soak * ${c(dt.soak)} + gravelAt(p * ${c(dt.cobble[0])}, max(fwidth(p.x), fwidth(p.y)) * ${c(dt.cobble[0]*.7)}, sunward) * smoothstep(${c(dt.cobble[1])}, ${c(dt.cobble[2])}, soak) * ${c(dt.cobble[3])} + (vnoise(p * ${c(dt.wash[0])} + 7.0) - 0.5) * ${c(dt.wash[1])};
  float creep = smoothstep(${c(dt.creep[1])}, ${c(dt.creep[2])}, vnoise(p * ${c(dt.creep[0])} + 21.0)) * rim * rim * ${c(dt.turf)};
  float loam = smoothstep(${c(dt.loam[1])}, ${c(dt.loam[2])}, vnoise(p * ${c(dt.loam[0])} + 71.0) + (here - 0.5) * 0.2);
  vec3 bare = mix(rampAt(${c(z.path)}, level + ${c(dt.loam[5])} * (1.0 - loam)), rampAt(${c(z.soil)}, level + ${c(dt.loam[4])}), loam * ${c(dt.loam[3])});
  ${dwarf?"bare*=vec3(.54,.59,.69);":""}
  return vec4(mix(bare, rampAt(${c(z.lawn)}, level - 0.1), creep), open);
}
vec4 soilAt(vec3 P, vec3 N, float d, float pool) {
  vec2 p = P.xz;
  vec2 away = normalize(vec2(trailAt(p + vec2(0.5, 0.0)) - d, trailAt(p + vec2(0.0, 0.5)) - d) + 1e-5);
  vec2 sunward = normalize(uSunDir.xz);
  float e = d + (vnoise(p * ${c(ar[0][0])} + 3.0) - 0.5) * ${c(ar[0][1])} + (vnoise(p * ${c(ar[1][0])} + 9.0) - 0.5) * ${c(ar[1][1])};
  float t = clamp((${c(Yo.out)} - d) / ${c(Yo.out+Yo.into)}, 0.0, 1.0);
  float slope = ${c(Yo.drop*6/(Yo.out+Yo.into))} * t * (1.0 - t);
  float here = lumpsAt(p);
  vec3 face = soilFace(N, p, here, away * slope);
  float hedge = max(dot(away, sunward), 0.0) * (1.0 - smoothstep(${c(Ei.from)}, ${c(Ei.to)}, -e));
  float sun = uSun * clamp(dot(face, uSunDir) / uSunDir.y, 0.4, 1.5) * pool * mix(shadeWide(P), 1.0, ${c(go.open)}) * (1.0 - ${c(Ei.depth)} * hedge);
  float damp = smoothstep(-2.4, -0.2, e), dust = 1.0 - smoothstep(-4.0, -1.5, e);
  float level = uAmb * ${c(go.sky)} + sun * ${c(go.gain)} + ${c(go.lift)} + soilPaint(p, here, sunward, 0.0) - damp * ${c(go.damp)} + dust * ${c(go.dust)};
  float moss = smoothstep(-1.0, -0.1, e) * smoothstep(0.35, 0.7, vnoise(p * 0.9 + 21.0)) * ${c(go.moss)};
  ${nocturne?nightPath:yun?cloudpath:capital?capitalPath:elf?moonPath:dwarf?`vec2 paving=p/vec2(2.85,1.85);paving.x+=.5*mod(floor(paving.y),2.);vec2 joints=abs(fract(paving)-.5);float grout=smoothstep(.42,.49,max(joints.x,joints.y));return vec4(rampAt(${c(z.path)},level)*vec3(.59,.66,.81)*(.95+.12*vnoise(floor(paving))-.22*grout),1.-smoothstep(-.2,.2,e));`:""}
  return vec4(mix(rampAt(${c(z.path)}, level), rampAt(${c(z.lawn)}, level - 0.1), moss), 1.0 - smoothstep(-0.2, 0.2, e));
}
`;var Se=2,ir=4,ki=2,X0=[.2,.7],cr=3,gs={soil:[.3,.9],regrow:1/1800,every:1,least:.004},vs=`
uniform sampler2D uCover;
uniform vec4 uCoverBox;
float bareAt(vec2 p) {
  return texture2D(uCover, (p - uCoverBox.xy) / uCoverBox.zw).r;
}
float eatenAt(vec2 p) {
  return texture2D(uCover, (p - uCoverBox.xy) / uCoverBox.zw).g;
}
`;function Z0(t){let e=t.x0-ir,o=t.z0-ir,n=Math.ceil((t.x1-t.x0+2*ir)/Se),s=Math.ceil((t.z1-t.z0+2*ir)/Se),i=new Uint16Array(n*s),r=new Uint16Array(n*s),a=new Uint8Array(n*s),l=new Set,h=new Float32Array(n*s),m=new Uint8Array(n*s*2),f=new qo(m,n,s,Zs);f.magFilter=f.minFilter=Le,f.needsUpdate=!0;let p=!1,u=0;function g(){for(let M=0;M<a.length;M++)m[2*M]=Math.max(a[M],Math.round(255*Jt(gs.soil[0],gs.soil[1],h[M]))),m[2*M+1]=Math.round(255*h[M]);f.needsUpdate=!0}let v=(M,A)=>Math.max(0,Math.min(s-1,Math.floor((A-o)/Se)))*n+Math.max(0,Math.min(n-1,Math.floor((M-e)/Se)));function d(M,A,P,C){for(let G=Math.max(0,Math.floor((A-P-o)/Se));G<=Math.min(s-1,Math.floor((A+P-o)/Se));G++)for(let q=Math.max(0,Math.floor((M-P-e)/Se));q<=Math.min(n-1,Math.floor((M+P-e)/Se));q++){let it=1-Math.hypot(e+(q+.5)*Se-M,o+(G+.5)*Se-A)/(P+Se*.5);it>0&&(h[G*n+q]=Math.min(1,Math.max(0,C(h[G*n+q],Math.min(1,it*2)))))}p=!0,g()}let w=(M,A,P,C)=>d(M,A,P,(G,q)=>G+C*q),y=(M,A,P)=>{p&&d(M,A,P,()=>0)};function b(M,A,P=0){let C=h[v(M,A)];for(let G=-P;G<=P;G+=Se)for(let q=-P;q<=P;q+=Se)q*q+G*G<=P*P&&(C=Math.min(C,h[v(M+q,A+G)]));return C}function x(M){if(!p||(u+=M)<gs.every)return;let A=!1;for(let P=0;P<h.length;P++)h[P]<=0||(h[P]=h[P]<gs.least?0:h[P]-gs.regrow*u,A=A||h[P]>0);u=0,p=A,g()}let k=()=>p?Array.from(h,M=>String.fromCharCode(48+Math.round(Math.max(0,M)*9))).join(""):"";function S(M,A=0){if(!(typeof M!="string"||M.length!==h.length)){for(let P=0;P<h.length;P++)h[P]=Math.max(0,(M.charCodeAt(P)-48)/9-gs.regrow*A);p=!0,g()}}function $(M,A){const col=Math.floor((M.root[0]-e)/Se),row=Math.floor((M.root[2]-o)/Se);if(col<0||col>=n||row<0||row>=s)return;const P=row*n+col;i[P]+=A?1:-1,l.add(P)}function E(){r.set(i),l.clear()}function T(M,A){let P=M%n,C=Math.floor(M/n);for(let G=Math.max(0,C-cr);G<=Math.min(s-1,C+cr);G++)for(let q=Math.max(0,P-cr);q<=Math.min(n-1,P+cr);q++)A(G*n+q)}function R(){if(!l.size)return;let M=new Set;for(let A of l)r[A]>=ki&&(a[A]=Math.round(255*(1-Jt(X0[0],X0[1],i[A]/r[A])))),T(A,P=>r[P]<ki&&M.add(P));for(let A of M){let P=0,C=0;T(A,G=>{r[G]<ki||(P+=a[G],C++)}),a[A]=C?Math.round(P/C):0}l.clear(),g()}return{uniforms:{uCover:{value:f},uCoverBox:{value:new jc(e,o,n*Se,s*Se)}},count:$,settle:E,flush:R,graze:w,mend:y,grazed:b,grow:x,dump:k,load:S}}var Ie=2,en={split:4,within:4},ws=8,Wp={paved:en.within+2*Ie,wet:en.within+2*Ie};function J0(t,e){return capitalGround(_t,t,e,Ie,en.split,en.within,ws,Wp,ao)}var tl=2,Nn=1/60,qp=3,Kp=.25,el=3.2,Yp=3.1,ia={open:.3,shore:2.4,shoal:1.6,beach:.75,leak:.4},$i={turns:2,force:45,wide:.6},sl=`
uniform sampler2D uWave;
vec4 waveAt(vec2 p) {
  return texture2D(uWave, (p - uWaterBox.xy) / uWaterBox.zw);
}
`,Vp=`
varying vec2 vUv;
void main() {
  vUv = position.xy * 0.5 + 0.5;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`,ol=`
uniform sampler2D uState;
uniform vec2 uTexel;
varying vec2 vUv;
`,nl=`
  vec2 here = texture2D(uState, vUv).rg;
  float left = texture2D(uState, vUv - vec2(uTexel.x, 0.0)).r, right = texture2D(uState, vUv + vec2(uTexel.x, 0.0)).r;
  float down = texture2D(uState, vUv - vec2(0.0, uTexel.y)).r, up = texture2D(uState, vUv + vec2(0.0, uTexel.y)).r;
  float bend = left + right + down + up - 4.0 * here.r;
`;function al(t,e){let{image:o}=e.uniforms.uWater.value,n=e.uniforms.uWaterBox.value,s=o.width*tl,i=o.height*tl,r=n.z/s,a=t.extensions.has("EXT_color_buffer_float")||t.extensions.has("EXT_color_buffer_half_float"),l=b=>new Js(s,i,{format:b,type:Fc,depthBuffer:!1,minFilter:Le,magFilter:Le}),h=l(Zs),m=l(Zs),f=0,p=l(jo),u=new Ia,g={...e.uniforms,uState:{value:null},uTexel:{value:new Pe(1/s,1/i)},uNow:{value:0}},v=b=>new At(new So(2,2),new kt({depthTest:!1,depthWrite:!1,uniforms:g,vertexShader:Vp,fragmentShader:b})),d=v(`
${ol}
uniform float uNow;
uniform vec4 uDrops[${li}];
uniform int uLive;
${hn}
void main() {
  vec2 p = uWaterBox.xy + vUv * uWaterBox.zw;
  float depth = -waterAt(p);
  if (depth < -${c(ia.beach)}) {
    gl_FragColor = vec4(0.0);
    return;
  }
${nl}
  float push = 0.0;
  for (int i = 0; i < ${li}; i++) {
    if (i >= uLive) break;
    float age = (uNow - uDrops[i].z) / ${c(v0)};
    if (age < 0.0 || age > 1.0) continue;
    vec2 away = (p - uDrops[i].xy) / (${c($i.wide)} * uDrops[i].w);
    float swell = sin(age * ${c(Math.PI)});
    push -= uDrops[i].w * ${c($i.force)} * exp(-dot(away, away)) * cos(age * ${c(2*Math.PI*$i.turns)}) * swell * swell;
  }
  float drag = ${c(ia.open)} + ${c(ia.shore)} * (1.0 - smoothstep(0.0, ${c(ia.shoal)}, depth));
  float speed = (here.g + (bend * ${c(el*el/(r*r))} + push) * ${c(Nn)}) * max(1.0 - drag * ${c(Nn)}, 0.0);
  gl_FragColor = vec4((here.r + speed * ${c(Nn)}) * ${c(1-ia.leak*Nn)}, speed, 0.0, 1.0);
}`),w=v(`
${ol}
void main() {
${nl}
  gl_FragColor = vec4(here.r, bend * ${c(1/(r*r*Yp))}, (right - left) * ${c(.5/r)}, (up - down) * ${c(.5/r)});
}`);function y(b){let x=e.reach();if(!a||!x)return;(b<f||b-f>Kp)&&(f=b-Nn);let k=Math.max(0,Math.floor((x[0]-n.x)/n.z*s)),S=Math.max(0,Math.floor((x[1]-n.y)/n.w*i)),$=Math.min(s,Math.ceil((x[2]-n.x)/n.z*s)),E=Math.min(i,Math.ceil((x[3]-n.y)/n.w*i)),T=(M,A)=>{g.uState.value=h.texture,A.scissorTest=!0,A.scissor.set(k,S,$-k,E-S),t.setRenderTarget(A),t.render(M,u)},R=!1;for(let M=0;M<qp&&f+Nn<=b;M++,R=!0)f+=Nn,g.uNow.value=f,T(d,m),[h,m]=[m,h];R&&T(w,p),t.setRenderTarget(null)}return{uniforms:{uWave:{value:p.texture}},step:y}}var vo=2,Qp=2,lr=[.7071,-.7071],Be={tone:.636,shoal:[2.6,.26],deep:[1.5,5,.1],lamp:.08,drift:[.03,.1],day:.25,low:.35,edge:.07,clear:.9,view:.8,warm:.25},Hn={waves:[[17,.5,2.1,.05],[12,3.6,1.7,.04],[8.5,2.3,1.4,.03]],calm:.6,gust:.8,lap:1,soft:.5,most:.05},te={waves:[[7.6,-.4,.9,.3,.5],[9.2,.18,1,.3,1.6],[6.2,2.9,.85,.22,-.9],[4.1,.5,.75,.2,1.1],[3.3,-.25,.7,.17,-1.5],[2.7,3.6,.66,.13,.8]],warp:[.16,1.5,.06],breeze:[.05,.3,.95],gust:.5,carry:1,swell:3,edge:.02,shoal:.12,light:[.25,.075],fleck:[.31,.06],dark:[.45,.05],signs:[[1,1,1,1,1,1],[1,-1,1,-1,1,-1],[1,1,-1,-1,1,1]]},_e={thin:.84,span:[.1,.8],show:[.02,.12],edge:.03,light:.14,dark:.05,soft:.1,lean:[.5,.12],lap:.9,glint:.6,most:.35},ye={cell:3.6,share:.26,band:[.9,5],size:[.6,1],notch:.82,level:[.4,.3],rim:.07,ride:4,spin:[.2,.35],lift:.2},Fe={blade:4.4,steps:[.8,1.8,3,4.4,6,7.8],soft:.8,lanes:[2.4,6.5],dark:.6,tone:.2,bend:3},rl=`
varying vec3 vP;
varying vec4 vLook;
varying vec3 vBank;
varying vec3 vBeyond;
`,Xp=([t,e,o,n])=>{let s=2*Math.PI/t;return`rollOf(p, vec2(${c(Math.cos(e)*s)}, ${c(Math.sin(e)*s)}), ${c(o*s)}, ${c(n)})`},Zp=([t,e,o,n,s],i)=>{let r=2*Math.PI/t;return`${c(n)} * cos(dot(q + bend * ${c(s)}, vec2(${c(Math.sin(e)*r)}, ${c(-Math.cos(e)*r)})) - uTime * ${c(o*r)} + ${c(i*2.4)})`},Ti=([t],e)=>`smoothstep(${c(t)} - soft, ${c(t)} + soft, ${e})`,Si=t=>t.map((e,o)=>`${e<0?"-":"+"} tip${o}`).join(" ");function il(t,e,o,n){let{water:s}=e,i=m=>`1.0 - bareAt(position.xz - toView * ${c(m)})`,r=(m,f,p)=>`smoothstep(0.0, ${c(Fe.soft)}, ${m}.${f} * blade - ${c(p)} * steep)`,a=new kt({transparent:!0,depthWrite:!1,uniforms:{...t.uniforms,...o.uniforms,...n.uniforms,...e.pondBridges.uniforms},vertexShader:`
${rl}
${yt}
${vs}
void main() {
  vec2 toView = normalize(uView.xz + 1e-5);
  vP = position;
  vLook = vec4(vnoise(position.xz * ${c(Be.drift[0])} + 9.0), poolAt(position), ${c(te.breeze[1])} + ${c(te.breeze[2])} * vnoise(position.xz * ${c(te.breeze[0])} + 3.0), max(gustOf(windAt(position.xz)), 0.0));
  vBank = vec3(${Fe.steps.slice(0,3).map(i).join(", ")});
  vBeyond = vec3(${Fe.steps.slice(3).map(i).join(", ")});
  gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.0);
}`,fragmentShader:`
${rl}
${yt}
${sl}
vec2 slopeAt(vec2 x) {
  vec2 i = floor(x), t = fract(x), ease = t * t * (3.0 - 2.0 * t);
  float a = hash21(i), b = hash21(i + vec2(1.0, 0.0)), c = hash21(i + vec2(0.0, 1.0)), d = hash21(i + vec2(1.0, 1.0));
  return 6.0 * t * (1.0 - t) * (vec2(b - a, c - a) + (a - b - c + d) * ease.yx);
}
vec3 rollOf(vec2 p, vec2 k, float rate, float height) {
  float phase = dot(p, k) - uTime * rate;
  return vec3(k * cos(phase), sin(phase)) * height;
}
float arcOf(float flank, float aim, float fine) {
  return smoothstep(-fine, fine, flank - mix(1.0 + fine, ${c(_e.thin)}, smoothstep(${c(_e.span[0])}, ${c(_e.span[1])}, aim)));
}
vec2 padAt(vec2 p, vec2 home, vec2 tilt) {
  float seed = hash21(home + 5.0);
  vec2 centre = (home + 0.25 + 0.5 * vec2(hash21(home + 13.0), hash21(home + 19.0))) * ${c(ye.cell)};
  float bed = -waterAt(centre);
  if (seed > ${c(ye.share)} || bed < ${c(ye.band[0])} || bed > ${c(ye.band[1])}) return vec2(0.0);
  vec2 away = (p - centre + tilt * ${c(ye.ride)}) / mix(${c(ye.size[0])}, ${c(ye.size[1])}, hash21(home + 31.0));
  float turn = seed * 40.0 + sin(uTime * ${c(ye.spin[1])} + seed * 9.0) * ${c(ye.spin[0])}, r = length(away);
  float notch = smoothstep(${c(ye.notch)}, ${c(ye.notch+.06)}, dot(away / max(r, 1e-4), vec2(cos(turn), sin(turn)))) * step(0.12, r);
  float rim=smoothstep(.55,.95,r);
  if(!isOrthographic){
    float polar=atan(away.y,away.x+.00001)-turn;
    float vein=1.-smoothstep(.0,.16,abs(sin(polar*5.+.16*sin(r*6.)))*r);
    rim+=vein*.68+dot(away,normalize(uSunDir.xz+vec2(.0001)))*.55-.32;
    r+=.018*cos(11.*polar+seed*8.)*r;
    return vec2((1.-smoothstep(.96,1.,r))*(1.-notch),rim);
  }
  return vec2((1.0 - smoothstep(0.86, 1.0, r)) * (1.0 - notch),rim);
}
${seasonalSurface}
${waterCloseup}
void main() {
  vec2 p = vP.xz;
  vec4 wave = waveAt(p);
  vec3 swell = (${Hn.waves.map(Xp).join(" + ")}) * (${c(Hn.calm)} + vLook.w * ${c(Hn.gust)});
  vec2 tilt = clamp(wave.ba, -${c(_e.most)}, ${c(_e.most)}) + swell.xy;
  float reach = waterAt(p) - wave.r * ${c(_e.lap)} - swell.z * ${c(Hn.lap)};
  reach=mix(reach,waterAt(p),uFreeze);
  if (reach > 0.0) discard;
  ${dwarf?magma:""}
  float depth = -reach, lamp = vLook.y, day = (uAmb - 0.25) * ${c(Be.day)}, shore = 1.0 - smoothstep(0.0, ${c(Be.shoal[0])}, depth);
  vec2 toView = normalize(uView.xz + 1e-5), across = vec2(-toView.y, toView.x);
  vec2 lit = normalize(normalize(uSunDir.xz) - toView * ${c(Be.view)});
  float steep = max(uView.y / max(length(uView.xz), 1e-4), ${c(Be.low)}), mirror = 0.0;
  if (vBank.x + vBank.y + vBank.z + vBeyond.x + vBeyond.y + vBeyond.z > 0.0) {
    float lane = dot(p, across) - dot(tilt, across) * ${c(Fe.bend)};
    float blade = ${c(Fe.blade)} * (0.35 + 0.65 * smoothstep(0.2, 0.8, vnoise(vec2(lane * ${c(Fe.lanes[0])}, 3.0)))) * (0.65 + 0.35 * vnoise(vec2(lane * ${c(Fe.lanes[1])}, 11.0)));
    mirror = max(max(${r("vBank","x",Fe.steps[0])}, ${r("vBank","y",Fe.steps[1])}), max(${r("vBank","z",Fe.steps[2])}, max(${r("vBeyond","x",Fe.steps[3])}, max(${r("vBeyond","y",Fe.steps[4])}, ${r("vBeyond","z",Fe.steps[5])}))));
  }
  vec2 bend = slopeAt((p - uWindDir * (uTime * ${c(te.warp[2])})) * ${c(te.warp[0])} + 17.0) * ${c(te.warp[1])}, w = p + tilt * ${c(te.carry)};
  vec2 q = vec2(dot(w, vec2(${c(lr[0])}, ${c(lr[1])})), dot(w, vec2(${c(-lr[1])}, ${c(lr[0])})));
  float heave = -dot(wave.ba, lit), sway = -dot(swell.xy, lit), lively = clamp(vLook.z + vLook.w * ${c(te.gust)}, 0.0, 1.0), lean = sway * ${c(te.swell)} + clamp(heave * ${c(_e.lean[0])}, -${c(_e.lean[1])}, ${c(_e.lean[1])});
  float ${te.waves.map((m,f)=>`tip${f} = ${Zp(m,f)}`).join(", ")};
  float face = (${Si(te.signs[0])}) * lively + lean + shore * ${c(te.shoal)}, twin = (${Si(te.signs[1])}) * lively + lean + shore * ${c(te.shoal)}, under = (${Si(te.signs[2])}) * lively + lean;
  float soft = max(fwidth(face) * 0.7, ${c(te.edge)});
  float facet = ${Ti(te.light,"face")}, fleck = ${Ti(te.fleck,"twin")}, dip = ${Ti(te.dark,"-under")};
  float slope = length(wave.ba), swing = sqrt(slope * slope + wave.g * wave.g), flank = slope / (swing + 0.004);
  float fine = max(fwidth(flank) * 0.7, ${c(_e.edge)}), force = smoothstep(${c(_e.show[0])}, ${c(_e.show[1])}, swing), aim = heave / max(slope, 1e-4);
  float arc = arcOf(flank, aim, fine) * force, shade = arcOf(flank, -aim, fine) * force;
  float tone = ${c(Be.tone)} + shore * ${c(Be.shoal[1])} - smoothstep(${c(Be.deep[0])}, ${c(Be.deep[1])}, depth) * ${c(Be.deep[2])}
    + (lamp - 0.5) * ${c(Be.lamp)} + (vLook.x - 0.5) * ${c(Be.drift[1])} + day + clamp(sway * ${c(Hn.soft)} + heave * ${c(_e.soft)}, -${c(Hn.most)}, ${c(Hn.most)})
    + facet * ${c(te.light[1])} + fleck * ${c(te.fleck[1])} - dip * ${c(te.dark[1])} + arc * ${c(_e.light)} - shade * ${c(_e.dark)};
  vec3 colour = mix(rampAt(${c(z.water)}, tone), rampAt(${c(z.water)}, ${c(Fe.tone)}), mirror * ${c(Fe.dark)});
  colour = mix(colour, rampAt(${c(z.straw)}, 0.8), max(facet * fleck, arc * ${c(_e.glint)}) * lamp * uSun * ${c(Be.warm)} * (1.0 - mirror));
  ${nocturne?nightWater:yun?cloudwater:elf?moonWater:""}
  float clearWater=1.;
  if(!isOrthographic){
    colour=pondAtEye(colour,tilt,depth,lamp,mirror);
    clearWater=mix(.55,1.,smoothstep(.0,2.8,depth));
  }
  if (depth < ${c(ye.band[1]+ye.size[1])}) {
    vec2 spot = floor(p / ${c(ye.cell)} - 0.5), pad = vec2(0.0);
    for (int i = 0; i < 4; i++) {
      vec2 each = padAt(p, spot + vec2(float(i % 2), float(i / 2)), tilt);
      if (each.x > pad.x) pad = each;
    }
    clearWater=mix(clearWater,1.,pad.x);
    colour = mix(colour, rampAt(${c(z.clover)}, ${c(ye.level[0])} + lamp * uSun * ${c(ye.level[1])} + day + pad.y * ${c(ye.rim)} - dot(tilt, lit) * ${c(ye.lift)}), pad.x);
  }
  ${dwarf?"":frozenPond}
  gl_FragColor = vec4(colour, clearWater * mix(${c(Be.clear)}, 1.0, smoothstep(0.0, 0.6, depth)) * smoothstep(0.0, -${c(Be.edge)}, reach));
}`}),l=new At(new Ht,a);l.frustumCulled=!1,l.renderOrder=2,l.visible=!1;function h(){let m=[],f=s.reach()??[0,0,0,0];for(let p=Math.floor(f[1]/vo)*vo;p<f[3];p+=vo)for(let u=Math.floor(f[0]/vo)*vo;u<f[2];u+=vo){if(s.at(u+vo/2,p+vo/2)>Qp)continue;let[g,v,d,w]=[[u,p],[u,p+vo],[u+vo,p+vo],[u+vo,p]].map(([y,b])=>[y,s.levelAt(y,b),b]);m.push(...g,...v,...d,...g,...d,...w)}l.geometry.dispose(),l.geometry=new Ht,l.geometry.setAttribute("position",new mt(m,3)),l.visible=m.length>0}return{mesh:l,refresh:h}}var Jp=2.6,Ai={sky:.7,sun:.7,lift:-.03},ur={along:.45,across:1.4,depth:.1},cl={pitch:.5,depth:.06},ll={bare:.45,dim:.06},ul={full:.45,lift:.15},hr={reach:[.55,1.6],share:.4,dim:.07},tm=-.8,Ri=.5,hl=[[-.7,0],[.7,-.7],[.85,-1.5],[.3,-2.2],[-.9,-2.35]];function em(t,e,o){return new kt({side:we,uniforms:{...t.uniforms,...e.trail.uniforms,...o.uniforms},vertexShader:`
varying vec3 vP;
varying vec3 vN;
${runoffSampling}
${hn}
void main() {
  float sunk = sunkAt(position.xz)-runoffAt(position.xz).g;
  vec2 east=position.xz+vec2(${c(Ri)},0.), north=position.xz+vec2(0.,${c(Ri)});
  vec2 tilt=(vec2(sunkAt(east)-runoffAt(east).g,sunkAt(north)-runoffAt(north).g)-sunk)/${c(Ri)};
  vP = position + vec3(0.0, sunk, 0.0);
  vN = tilt == vec2(0.0) ? normal : normalize(normal - normal.y * vec3(tilt.x,0.,tilt.y));
  gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0);
}`,fragmentShader:`
varying vec3 vP;
varying vec3 vN;
${yt}
${B0}
${vs}
${Q0}
uniform sampler2D uPlantField;
uniform vec4 uPlantBounds;
${seasonalSurface}
void main() {
  if(!isOrthographic){
    vec2 footprint=(vP.xz-uPlantBounds.xy)*uPlantBounds.zw;
    if(texture2D(uPlantField,footprint).r < -1536.)discard;
  }
  float wet = waterAt(vP.xz);
  if (wet < ${c(tm)}) {
    gl_FragColor = vec4(${dwarf?"vec3(.24,.067,.048)":`rampAt(${c(z.water)}, 0.1)`}, 1.0);
    return;
  }
  float reach = trailAt(vP.xz);
  float shade = shadowSmooth(vP + vec3(0.0, 0.8, 0.0) + uSunDir * 0.6, 0.0);
  float pool = poolAt(vP);
  float soak = mix(1.0 - smoothstep(0.0, ${c(hr.reach[1])}, wet), 1.0 - smoothstep(0.0, ${c(hr.reach[0])}, wet), ${c(hr.share)});
  vec2 q = vec2(dot(vP.xz, uWindDir), dot(vP.xz, vec2(-uWindDir.y, uWindDir.x)));
  float strands = (vnoise(q * vec2(${c(ur.along)}, ${c(ur.across)})) - 0.5) * ${c(ur.depth)} * clamp(1.0 - fwidth(q.y) * ${c(ur.across)}, 0.0, 1.0);
  float clumps = (vnoise(vP.xz * ${c(cl.pitch)} + 11.0) - 0.5) * ${c(cl.depth)};
  float level = uAmb * ${c(Ai.sky)} + uSun * reliefOf(vN) * pool * shade * ${c(Ai.sun)} + ${c(Ai.lift)} + (vnoise(vP.xz * 0.08) - 0.5) * 0.08 + strands + clumps - soak * ${c(hr.dim)};
  float fire = fireAt(vP, vN, 1.0);
  level += fire * ${c(Ne.ground)} + smoothstep(0.0, ${c(ul.full)}, eatenAt(vP.xz)) * ${c(ul.lift)};
  float worn = 1.0 - smoothstep(0.0, ${c(bi)}, reach);
  vec3 ground = fireTint(mix(rampAt(${c(z.lawn)}, level), rampAt(${c(z.path)}, level - ${c(ll.dim)}), worn * ${c(ll.bare)}), level, fire);
  ${dwarf?"ground=ground*vec3(.49,.56,.72)+vec3(.02,.04,.08);":elf?"ground=ground*vec3(.72,1.,1.22)+vec3(.007,.021,.043);":""}
  vec4 earth = earthAt(vP, vN, pool, shade, soak);
  ground = mix(ground, earth.rgb, earth.a);
  ${throne?`
  vec2 xy=vP.xz;
  float grit=vnoise(xy*.55)*.14+vnoise(xy*.14)*.23;
  float climb=1.-smoothstep(.61,.96,vN.y);
  vec3 rock=mix(vec3(.14,.185,.234),vec3(.396,.421,.46),grit+level*.57);
  vec3 slate=mix(vec3(.27,.285,.317),vec3(.594,.575,.54),grit+level*.52);
  float iceField=smoothstep(.57,.98,grit+smoothstep(151.,242.,abs(xy.x-240.))*.6+
    (1.-smoothstep(39.,99.,xy.y))*.79+smoothstep(287.,366.,xy.y)*.61);
  ground=mix(slate,rock,climb);
  ground=mix(ground,vec3(.71,.839,.938)*(.68+.44*level),iceField*(1.-climb));
  ground*=mix(vec3(.79,.83,1.),vec3(1.05,1.,.92),smoothstep(.07,1.,level))*(.52+.58*level);
  ground+=vec3(.82,.184,.035)*exp(-max(0.,vP.y+5.)*.157)*(1.-smoothstep(14.,31.,abs(vP.z-230.)));
  ground=fireTint(ground,level,fire);
  `:""}
  if (reach < 1.0) {
    vec4 soil = soilAt(vP, vN, reach, pool);
    ground = mix(ground, soil.rgb, soil.a);
  }
  ${dwarf?"":"ground=mix(ground,seasonalGreen(ground,vP,level,.0),.65*(1.-worn));"}
  ${nocturne?shadeField:""}
  ground=mix(ground,snowOn(ground,vP,vN.y,level,fire+soak*${dwarf?"1.85":".26"}+.92*worn),1.-.47*worn);
  gl_FragColor = vec4(ground, 1.0);
}`})}function om(t,e){let o=Ro(e.outline,Jp),n=o.length,s=[],i=[];for(let[l,h]of hl)for(let[m,f]of o){let[p,u]=e.inward(m,f),[g,v]=l<0?e.sink(m,f,-l):[m-p*l,f-u*l];s.push(g,h===0?e.height(g,v)+.04:e.rim+h,v)}for(let l=0;l<hl.length-1;l++)for(let h=0;h<n;h++){let m=l*n+h,f=l*n+(h+1)%n;i.push(m,f,f+n,m,f+n,m+n)}let r=new Ht;r.setAttribute("position",new mt(s,3)),r.setIndex(i),r.computeVertexNormals();let a=r.attributes.normal;if(a.getY(0)<0)for(let l=0;l<a.count;l++)a.setXYZ(l,-a.getX(l),-a.getY(l),-a.getZ(l));return new At(r,t)}function fl({scene:t,light:e,terrain:o,cover:n,renderer:s}){let i=em(e,o,n),r=J0(i,o),a=yun||nocturne?[r.mesh]:[r.mesh,om(i,o)];for(let m of a)m.renderOrder=1;let l=al(s,o.water),h=il(e,o,n,l);let cliff=ao(W0(e,o));if(yun||nocturne)cliff.visible=false;return t.add(...a.map(ao),cliff,h.mesh),{grassMaterial:i,cliffMaterial:cliff.material,ensure:r.ensure,refresh:m=>(r.refresh(m),m.wet&&h.refresh()),step:l.step}}var Qo=2.39996,nm=Math.atan2(ci[1],ci[0]),sm=[[.011,1.4],[.037,.5]],am={droop:.15,curl:0,width:.6,belly:.35,base:.45,from:0,to:1,tone:0,rootDark:.08,tipLift:.06,edge:.03,flex:.8,ao:1,through:.8,sheen:.1,canopy:1,tint:1,ground:0,slope:[0,0],facing:[0,0]};function pl({terrain:t,plot:e,rnd:o}){function n(r,a,l,h,m,f){let p=Math.sin(h)*m,u={...am,root:a,tip:[Math.cos(l)*p,Math.cos(h)*m,Math.sin(l)*p],seed:o(),...f};return r.push(u),u}function s(r,a,l,h,m,f,p,groundSlope){let u=groundSlope||t.normal(a,l);return n(r,[a,t.height(a,l),l],h,m,f,{ground:.6,slope:[u[0],u[2]],...p})}return{rnd:o,terrain:t,plot:e,blade:s,shoot:n,flow:(r,a)=>sm.reduce((l,[h,m],f)=>l+(Te(r*h+f*19,a*h+f*7)-.5)*m,nm),facing:(r,a)=>[Math.cos(r)*a,Math.sin(r)*a]}}import{plotIndex as ml,gradeCache}from"../plot-index.js";var vl=5.2,wl=18,rm=2.6,im=.5,ys={root:.4,thin:.3,short:.5,straw:.08,brink:1.3,lean:.4},In={meadow:.9,hug:.35,rim:1.1,heads:.05,stray:.008},ca={accent:.14,deep:.1,strap:.07,cover:.3,straw:.025},yl={pitch:largeLand?2.14:1.5,blades:[2,4],spread:.6,lift:[.82,1.12],mood:0},bl={pitch:largeLand?8.8:7,blades:[7,11],spread:.95,lift:[1.2,1.45],mood:-.05},dl=Math.SQRT1_2,fr={ease:.55,core:.5,width:.25,least:.01};function xl(t,e,[o,n,s,i]){return Math.hypot((t-o-(e-n))*dl/s,(t-o+(e-n))*dl/i)}var cm=(t,e)=>Ua.some(o=>xl(t,e,o)<.85);function Ml(t,e){let o=(Te(t*.07+13,e*.07+5)-.5)*.5;return u0.reduce((n,s)=>Math.max(n,1-Jt(.55,1.1,xl(t,e,s)+o)),0)}function El(t,e,o){let n=1-Math.min(1,t.edge(e,o)/wl);return vl*(1+n*n*In.rim+Ml(e,o)*In.meadow)}function lm(t,e,o){let n=Te(e*.028+31,o*.028+7)+t.gauss(.05);return n>.62?z.spring:n<.34?z.jade:z.lawn}function um({rnd:t,blade:e},o,n,s,i,r){let a=e(o,n,s,i+t.gauss(.3),t.range(.25,.6),r*t.range(1.35,1.75),{row:z.rim,width:.13,belly:.5,base:1,droop:t.range(.2,.4),tone:.12,rootDark:.05,tipLift:.08,edge:0,flex:1.15,canopy:.5});o.push({...a,from:.66,to:1,width:t.range(.24,.36),belly:.4,base:.15,row:z.plume,tone:t.range(-.03,.05),rootDark:.1,tipLift:.08,edge:.05,canopy:1,tint:0,through:.7})}function kl(t,e,o,n,s,i=!1){let{rnd:r,terrain:a,plot:l,blade:h,flow:m}=t,f=a.edge(o,n),p=a.trail.at(o,n);if(f<.6||p<-ys.root*r()||!i&&cm(o,n)||l.solid(o,n,im))return;let u=a.trail.wear(o,n);if(u>0&&r()<u*ys.thin)return;let g=1-Math.min(1,f/wl),v=Ml(o,n),d=Te(o*.045,n*.045),w=vl*(.74+.5*d)*(1+g*g*In.rim+v*In.meadow+(l.solid(o,n,rm)?In.hug:0))*(1-u*ys.short)*r.range(...s.lift),y=g>.45+r()*.35,b=y?z.rim:lm(r,o,n),x=r.range(-.045,.045)+(d-.5)*.05+(y?.06:0)+s.mood,k=p<ys.brink&&r()<ys.lean?a.trail.out(o,n):null,S=k?Math.atan2(-k[1],-k[0]):m(o,n);const clusterSlope=largeLand||throne||brook?a.normal(o,n):null;for(let $=r.int(...s.blades);$>0;$--){let E=r.gauss(s.spread),T=Math.min(1.2,Math.abs(E)),R=S+E,M=.15+T*.25,A=r()<ca.cover,P=!A&&r()<ca.accent,C=!P&&r()<ca.deep,G=!A&&r()<ca.strap,q=A?r.range(.85,1.25):.22+T*.3+r()*.38*(.6+v*.4),it=!A&&!y&&r()<ca.straw+u*ys.straw;h(e,o+Math.cos(R)*M,n+Math.sin(R)*M,R,q,w*(A?r.range(.4,.6):r.range(.55,1.25)*(P||G?1.15:1)),{row:it?z.straw:b,tint:it?0:1,width:r.range(.26,.42)*(largeLand?1.24:1)*(1+v*.5+(y?.5:0))*(G?1.7:1),belly:.3,base:.5,droop:r.range(.15,.5),curl:r.gauss(.1),flex:r.range(.75,1.05),tone:x+r.range(-.03,.03)+(P?.1:C?-.07:0)-(A?.04:0),rootDark:.07,tipLift:P?.14:.08,edge:.03,canopy:A?.66:.52,through:1,sheen:.14},clusterSlope)}r()<In.heads*v+In.stray&&um(t,e,o,n,S,w)}function gl(t,e,o){let{rnd:n,terrain:s}=t,{box:i}=s,r=0;for(let a=i.z0;a<i.z1;a+=o.pitch*.866,r++)for(let l=i.x0+r%2*o.pitch*.5;l<i.x1;l+=o.pitch){if(throne&&(a<298||a>350||l>175&&l<300))continue;kl(t,e,l+n.range(-.5,.5)*o.pitch,a+n.range(-.5,.5)*o.pitch,o)}}function $l(t,e){gl(t,e,yl),gl(t,e,bl),e.sort((o,n)=>n.root[0]+n.root[2]-o.root[0]-o.root[2])}function Tl(t,e,o,n){let s=Math.min(1,Math.max(0,(n-o)/(n*(1-fr.core)))),i=t.grown??1,r=i+(e-i)*fr.ease*s*s*(3-2*s);if(Math.abs(r-i)<fr.least)return null;let a=r/i;return{...t,tip:t.tip.map(l=>l*a),width:t.width*a**fr.width,grown:r}}function Li(t,e,o,n,s,i){let r=i?bl:yl;kl(t,e,o,n,{...r,lift:r.lift.map(a=>a*s)},!0)}var hm=.7,fm=6,pr={wrap:.3,gain:1.4,turn:5},pm=.2,la=.6,Pi={share:.8,halo:1.1,thick:.45},_i={front:.75,through:2.2,lift:.03},mm=14,on={size:44,reach:30},Sl={sun:1,sky:2},Al=[["aRoot",3],["aTip",3],["aStem",4],["aShape",4],["aTone",4],["aLook",4],["aLeaf",4],["aSunward",4]],Bn=`
attribute vec3 aRoot;
attribute vec3 aTip;
attribute vec4 aStem;
struct Stem { vec3 foot; vec3 head; float gust; };
vec3 stemSag() {
  float len = length(aTip);
  vec3 lean = vec3(aTip.x, 0.0, aTip.z) / max(len, 0.001);
  return ((vec3(0.0, -1.0, 0.0) + lean * 0.4) * aStem.x + vec3(-lean.z, 0.0, lean.x) * aStem.z) * len;
}
Stem stemBend() {
  float len = length(aTip);
  vec3 sag = stemSag();
  vec4 field = windAt(aRoot.xz);
  vec2 foot = pushOf(field, aRoot.xz, aStem.w);
  vec2 head = pushOf(windAt(aRoot.xz + uWindDir * ${c(fm)}), aRoot.xz, aStem.w);
  float give = aStem.y * len;
  return Stem(sag + vec3(foot.x, -0.3 * length(foot), foot.y) * give, sag + vec3(head.x, -0.3 * length(head), head.y) * give, gustOf(field));
}
vec3 stemAt(Stem bend, float t) {
  vec3 p = aRoot + vec3(0.0, sunkAt(aRoot.xz), 0.0) + aTip * t + mix(bend.foot, bend.head, t) * (t * t);
#ifdef LOW
  p = pressed(p, aRoot);
  // Ease tall blades down around the walker. Share this transform with
  // flower heads so they stay attached, without modifying the garden.
  if(!isOrthographic){
    float range=distance(aRoot.xz,cameraPosition.xz);
    float base=aRoot.y+sunkAt(aRoot.xz);
    float limit=1.45+.105*range+.85*fract(aStem.w*23.7);
    float scale=min(.46+.012*range,limit/max(1.,aTip.y));
    float growth=mix(scale,1.,smoothstep(13.,36.,range));
    p.y=base+(p.y-base)*growth;
    p.xz=mix(aRoot.xz,p.xz,mix(.42,1.,growth));
  }
#endif
  return p;
}
vec3 stemDir(Stem bend, float t) {
  return aTip + mix(bend.foot, bend.head, t) * (2.0 * t) + (bend.head - bend.foot) * (t * t);
}
`;function dm(t){let e=[],o=[];for(let n=0;n<=t;n++)e.push(-1,n/t,0,1,n/t,0);for(let n=0;n<t;n++)o.push(n*2,n*2+1,n*2+2,n*2+1,n*2+3,n*2+2);return{pos:new mt(e,3),index:o}}function zi(t,e){let o=t.length,n=Object.fromEntries(Al.map(([r,a])=>[r,new Float32Array(o*a)]));t.forEach((r,a)=>{n.aRoot.set(r.root,a*3),n.aTip.set(r.tip,a*3),Ke(n.aStem,a*4,r.droop,r.flex,r.curl,r.seed),Ke(n.aShape,a*4,r.width,r.belly,r.from,r.to),Ke(n.aTone,a*4,r.row,r.tone,r.rootDark,r.tipLift),Ke(n.aLook,a*4,r.edge,r.ground,r.ao,r.base),Ke(n.aLeaf,a*4,r.through,r.sheen,r.canopy,r.tint),Ke(n.aSunward,a*4,r.slope[0],r.slope[1],r.facing[0],r.facing[1])});let s=dm(e),i=new Ao;i.setIndex(s.index),i.setAttribute("position",s.pos);for(let[r,a]of Al)i.setAttribute(r,new no(n[r],a));return i.instanceCount=o,i}var bs={short:[.45,.3],thin:[.4,.4],edge:.1,pale:.07};function Di(t,e=null){return new kt({uniforms:{...t.uniforms,...e?e.uniforms:{}},defines:e?{LOW:1,GRAZED:1}:{LOW:1},side:we,alphaToCoverage:!0,vertexShader:`
${seasonData}
attribute vec4 aShape;
attribute vec4 aTone;
attribute vec4 aLook;
attribute vec4 aLeaf;
attribute vec4 aSunward;
varying vec4 vUv;
varying vec4 vLight;
varying vec4 vTone;
varying vec3 vLook;
varying float vFire;
${runoffSampling}
${yt}
varying vec3 vPlantPos;
${Bn}
#ifdef GRAZED
${vs}
#endif
float profile(float s, float belly, float base) {
  float rise = 1.0 - pow(1.0 - clamp(s / belly, 0.0, 1.0), 2.0);
  float fall = belly > 0.995 ? 1.0 : pow(clamp((1.0 - s) / (1.0 - belly), 0.0, 1.0), 0.8);
  return mix(base, 1.0, rise) * fall;
}
void main() {
  float s = position.y;
  float t = mix(aShape.z, aShape.w, s);
  Stem bend = stemBend();
  vec3 P = indoors(aRoot.xz) ? aRoot : housed(stemAt(bend, t), aRoot, aShape.x);
#ifdef GRAZED
  float eaten = eatenAt(aRoot.xz), thin = (eaten - ${c(bs.thin[0])}) / ${c(bs.thin[1])}, cropped = smoothstep(0.0, ${c(bs.short[0])}, eaten);
  float kept = (thin > 0.0 ? smoothstep(thin - ${c(bs.edge)}, thin, aStem.w) : 1.0) * mix(1.0, ${c(bs.short[1])}, cropped);
  P = mix(aRoot + vec3(0.0, sunkAt(aRoot.xz), 0.0), P, kept);
#endif
  vec4 stream=runoffAt(aRoot.xz);
  P.y=mix(P.y,aRoot.y+sunkAt(aRoot.xz)-stream.g, smoothstep(.02,.22,stream.r));
  P.y=mix(aRoot.y+sunkAt(aRoot.xz),P.y,1.+.12*uSeasons.y-.62*uSnow);
  vec3 dP = stemDir(bend, t);
  vec3 Pv = (viewMatrix * vec4(P, 1.0)).xyz;
  vec2 dir = (mat3(viewMatrix) * dP).xy;
  dir /= max(length(dir), 1e-4);
  vec2 perp = vec2(-dir.y, dir.x);
  // Resolve blade width in screen pixels at the actual eye distance.
  bool walking=projectionMatrix[2][3]<-.5;
  float pxScale=walking?uPxPerUnit/max(.25,-Pv.z):uPxPerUnit;
  float clearEye=walking?smoothstep(.6,4.,length(cameraPosition.xz-P.xz)):1.;
  float px = aShape.x * profile(s, aShape.y, aLook.w) * pxScale * clearEye * (walking?mix(.67,1.,smoothstep(4.,25.,length(cameraPosition.xz-aRoot.xz))):1.);
  float wide = max(px, ${c(hm)});
  Pv.xy += perp * position.x * (wide / pxScale);
  vPlantPos=P+vec3(perp*position.x*(wide/pxScale),0.)*mat3(viewMatrix);
  gl_Position = projectionMatrix * vec4(Pv, 1.0);
  vec3 T = normalize(dP);
  float lie = length(T.xz);
  vec2 lean = normalize(T.xz + normalize(aTip.xz + vec2(1e-4, 0.0)) * 0.04);
  vec3 face = vec3(-lean.x * T.y, lie, -lean.y * T.y);
  float toSun = dot(face, uSunDir);
  float same = clamp(0.5 + toSun * dot(face, uView) * ${c(pr.turn)}, 0.0, 1.0);
  vec3 ground = vec3(aSunward.x, sqrt(max(1.0 - dot(aSunward.xy, aSunward.xy), 0.0)), aSunward.y);
  float relief = 1.0 + (clamp(dot(ground, uSunDir) / uSunDir.y, 0.7, 1.25) - 1.0) * aLook.y;
  float beam = uSun * relief * poolAt(P) * shadowLite(P + uSunDir * 1.2 + vec3(0.0, 0.3, 0.0), aStem.w);
  float lit = beam * ${c(pr.gain)} * clamp((abs(toSun) + ${c(pr.wrap)}) / ${c(1+pr.wrap)}, 0.0, 1.0);
  float along = dot(T, uHalf);
  float glint = pow(max(1.0 - along * along, 0.0), ${c(mm)});
  vec2 sun = normalize((mat3(viewMatrix) * uSunDir).xy + 1e-4);
  vUv = vec4(position.x, s, position.x * clamp(dot(perp, sun) * 2.5, -1.0, 1.0), px / wide);
  vLight = vec4(uAmb * aLook.z + beam * ${c(pm)}, lit * same, lit * (1.0 - same) * aLeaf.x * (1.0 + ${c(Pi.halo)} * uForward), aLeaf.y * (lit * same * glint + (lit * ${c(Sl.sun)} + uAmb * ${c(Sl.sky)}) * max(bend.gust, 0.0)));
  vTone = vec4(aTone.x, aTone.y - dot(aSunward.zw, normalize(uSunDir.xz)), aTone.zw);
  vLook = vec3(aLook.x, aLeaf.z, aLeaf.w);
  vFire = fireAt(P, face, 1.0);
#ifdef GRAZED
  vTone.y += ${c(bs.pale)} * cropped;
#endif
}`,fragmentShader:`
varying vec4 vUv;
varying vec4 vLight;
varying vec4 vTone;
varying vec3 vLook;
varying float vFire;
${yt}
varying vec3 vPlantPos;
${fieldShader}
${seasonalSurface}
float rolled(float level) {
  return level < ${c(la)} ? level : ${c(la)} + ${c(1-la)} * (1.0 - exp((${c(la)} - level) / ${c(1-la)}));
}
void main() {
  float cover = clamp((1.0 - abs(vUv.x)) / max(fwidth(vUv.x), 1e-4), 0.0, 1.0) * vUv.w;
  if(insideStructure(vPlantPos))discard;
  if (uPass > 0.5) {
    if (cover < 0.5) discard;
    gl_FragColor = vec4(1.0);
    return;
  }
  if (cover < 0.01) discard;
  float s = vUv.y, low = 1.0 - s;
  float reach = 1.0 - low * low;
  float canopy = mix(vLook.y, 1.0, reach);
  float through = vLight.z * canopy * mix(${c(Pi.thick)}, 1.0, s), direct = (vLight.y + vLight.w * s) * canopy;
  float side = vLook.x * (smoothstep(-0.1, 0.8, vUv.z) - 0.6 * smoothstep(0.1, 0.9, -vUv.z));
  float level = rolled(vLight.x * mix(0.5 + 0.5 * vLook.y, 1.0, reach) + vTone.y + vTone.w * s * s - vTone.z * low * low + side + direct + through * ${c(Pi.share)} + vFire * ${c(Ne.grass)} * mix(0.6, 1.0, s));
  level-=(1.-uDusk)*.065*smoothstep(.54,.98,level);
  float warm = (.76+.24*uDusk)*clamp(direct * ${c(_i.front)} + through * ${c(_i.through)}, 0.0, 1.0) * vLook.z;
  vec3 colour = fireTint(mix(rampAt(vTone.x, level), rampAt(${c(z.glow)}, level + ${c(_i.lift)}), warm), level, vFire);
  ${dwarf?"colour=colour*vec3(.55,.62,.76)+vec3(.025,.045,.093);":elf?"colour=colour*vec3(.72,1.,1.12)+vec3(.009,.022,.043);":""}
  ${dwarf?"":"colour=seasonalGreen(colour,vPlantPos,level,.0);"}
  ${nocturne?shadeStem:""}
  colour=snowOn(colour,vPlantPos,.49+.48*s,level,vFire);
  gl_FragColor = vec4(colour, cover);
}`})}var ue={round:0,leaf:1,flower:2,petal:3,heart:4},Rl=[["aRoot",3],["aTip",3],["aStem",4],["aSpot",4],["aAxis",4],["aNormal",4],["aTone",4],["aInk",4]],Ll=[0,1,0],gm=[0,0,0],ua=120,Fn={graze:[.35,.8],edge:[.6,.9],gain:1.6,base:.56,span:.34},Oi={dome:.12,round:[.05,.3]},Ni=[[-1,-1],[1,-1],[1,1],[-1,1]],vm={room:1};function Hi(t){let e=t.length,o=Object.fromEntries(Rl.map(([s,i])=>[s,new Float32Array(e*i)]));t.forEach((s,i)=>{let r=s.stem,a=s.offset??gm,l=s.axis??Ll,h=s.normal??Ll;o.aRoot.set(r.root,i*3),o.aTip.set(r.tip,i*3),Ke(o.aStem,i*4,r.droop,r.flex,r.curl??0,r.seed),Ke(o.aSpot,i*4,s.at??1,a[0],a[1],a[2]),Ke(o.aAxis,i*4,l[0],l[1],l[2],s.facing??1),Ke(o.aNormal,i*4,h[0],h[1],h[2],s.kind??ue.round),Ke(o.aTone,i*4,s.row,s.tone??0,s.length,s.width??s.length),Ke(o.aInk,i*4,s.heart??s.gilt??s.row,s.petals??5,s.vein??0,s.spin??s.glint??0)});let n=new Ao;n.setIndex(Ni.flatMap((s,i)=>[0,1+i,1+(i+1)%Ni.length])),n.setAttribute("position",new mt([0,0,0,...Ni.flatMap(([s,i])=>[s,i,0])],3));for(let[s,i]of Rl)n.setAttribute(s,new no(o[s],i));return n.instanceCount=e,n}function Ii(t,e=!1){return new kt({uniforms:{...t.uniforms},defines:e?{LOW:1}:{},side:we,alphaToCoverage:!0,vertexShader:`
${seasonData}
attribute vec4 aSpot;
attribute vec4 aAxis;
attribute vec4 aNormal;
attribute vec4 aTone;
attribute vec4 aInk;
varying vec2 vQ;
varying vec4 vTone;
varying vec4 vInk;
varying float vStretch;
${yt}
varying vec3 vPlantPos;
${Bn}
${branchShader}
vec3 turn(vec3 from, vec3 to, vec3 v) {
  vec3 k = cross(from, to);
  return v * dot(from, to) + cross(k, v) + k * (dot(k, v) / (1.0 + dot(from, to)));
}
void main() {
  vStretch = 1.0;
  Stem bend = stemBend();
  vec3 offset = aSpot.yzw, N = aNormal.xyz, A = aAxis.xyz, side = vec3(1.0, 0.0, 0.0);
  if (aNormal.w > 2.5) {
    vec3 rest = normalize(aTip + stemSag() * (2.0 * aSpot.x)), now = normalize(stemDir(bend, aSpot.x));
    offset = turn(rest, now, offset);
    N = turn(rest, now, N);
    A = turn(rest, now, A);
  }
  vec3 C = stemAt(bend, aSpot.x) + offset;
#ifdef LOW
  C = housed(C, aRoot, ${c(vm.room)} * max(aTone.z, aTone.w));
#endif
  vec2 q = position.xy;
  vec3 face = N;
  bool petal = abs(aNormal.w - 3.0) < 0.5, heart = aNormal.w > 3.5;
  if (aAxis.w > 0.5) {
    vec3 Cv = (viewMatrix * vec4(C, 1.0)).xyz;
    vec2 ax = (mat3(viewMatrix) * aAxis.xyz).xy;
    float reach = length(ax), along = aTone.z;
    if (aAxis.w > 1.5 && uPass < 0.5) {
      vStretch = smoothstep(${c(Oi.round[0])}, ${c(Oi.round[1])}, reach);
      ax = reach > 1e-4 ? ax / reach : vec2(0.0, 1.0);
      along = mix(aTone.w, aTone.z, vStretch);
      Cv.z += ${c(Oi.dome)} * (1.0 - max(abs(q.x), abs(q.y)));
    } else {
      ax = normalize(mix(vec2(0.0, 1.0), ax / max(reach, 1e-4), smoothstep(0.12, 0.45, reach)));
    }
    Cv.xy += (ax * q.y * along + vec2(-ax.y, ax.x) * q.x * aTone.w)*(aNormal.w>1.5?1.+.32*uSeasons.x-.73*uSeasons.w:1.+.1*uSeasons.y);
    vPlantPos=C+(Cv-(viewMatrix*vec4(C,1.)).xyz)*mat3(viewMatrix);
    gl_Position = projectionMatrix * vec4(Cv, 1.0);
  } else {
    if (heart) {
      N = normalize(N + uView * 0.3 * clamp(dot(N, uView) * 4.0, 0.0, 1.0));
      A = normalize(A - N * dot(A, N));
    }
    side = normalize(cross(N, A));
    float grow = heart ? smoothstep(-0.15, 0.1, dot(face, uView)) : 1.0;
    if (petal) {
      vec3 turned = cross(uView, A);
      side = normalize(side + turned * sign(dot(side, turned)) * 0.45);
    }
    grow*=aNormal.w>1.5?1.+.34*uSeasons.x-.75*uSeasons.w:1.+.115*uSeasons.y;
    vPlantPos=C + (A * q.y * aTone.z + side * q.x * aTone.w) * grow;
    gl_Position = projectionMatrix * viewMatrix * vec4(vPlantPos, 1.0);
  }
  #ifdef LOW
  vBough=1.;
#else
  vBough=boughReach(aRoot.xz,vPlantPos);
#endif
  vec3 soft = petal ? vec3(0.8, 1.8, 0.5) : vec3(0.35, 1.35, 0.0);
  float ndl = mix(soft.z, 1.0, clamp((dot(N, uSunDir) + soft.x) / soft.y, 0.0, 1.0));
  float shade = shadowAt(C + N * 0.6 + uSunDir * 1.1);
  float lit = poolAt(C) * shade;
  vQ = q;
  vTone = vec4(aTone.x, uAmb * (0.72 + 0.28 * N.y) + uSun * mix(1.25,1.01,(1.-uDusk)*(1.-step(.5,abs(aNormal.w-1.)))) * ndl * lit + aTone.y, aNormal.w, min(aTone.z, aTone.w) * uPxPerUnit / max(1.,gl_Position.w));
  vInk = aInk;
  if (abs(aNormal.w - 1.0) < 0.5) vInk.w = min(1.0, aInk.w * uDusk * uSun * ${c(Fn.gain)} * shade * smoothstep(${c(Fn.graze[0])}, ${c(Fn.graze[1])}, dot(N, uSunDir)) * smoothstep(${c(Fn.edge[0])}, ${c(Fn.edge[1])}, 1.0 - abs(dot(N, uView))));
  if (heart) {
    vTone.y = uAmb * (0.72 + 0.28 * N.y) + aTone.y;
    vInk = vec4(uSun * 1.25 * lit, dot(side, uSunDir), dot(A, uSunDir), dot(N, uSunDir));
  }
}`,fragmentShader:`
varying vec2 vQ;
varying vec4 vTone;
varying vec4 vInk;
varying float vStretch;
${yt}
varying vec3 vPlantPos;
${fieldShader}
varying float vBough;
${seasonalSurface}
void main() {
  float r = length(vQ);
  float inside = 1.0 - r;
  float level = vTone.y;
  float row = vTone.x;
  float tint = 0.0;
  if (vTone.z > 3.5) {
    vec3 dome = normalize(vec3(vQ * 0.85, sqrt(max(1.0 - r * r, 0.0)) + 0.2));
    level += vInk.x * clamp((dot(dome, vInk.yzw) + 0.35) / 1.35, 0.0, 1.0) - 0.15 * smoothstep(0.68, 1.0, r) - 0.07 * (1.0 - smoothstep(0.0, 0.45, r));
    float fine = smoothstep(10.0, 24.0, vTone.w);
    if (fine > 0.0) {
      float near = 9.0, home = 0.0, first = floor(r * r * ${ua.toFixed(1)});
      vec2 at = vec2(0.0);
      int span = int(4.0 + 2.0 * r * sqrt(3.1416 * ${ua.toFixed(1)}));
      for (int k = -span; k <= span; k++) {
        float n = first + float(k);
        if (n < 0.0 || n >= ${ua.toFixed(1)}) continue;
        float rn = sqrt((n + 0.5) / ${ua.toFixed(1)}), an = n * 2.39996;
        vec2 c = rn * vec2(cos(an), sin(an));
        float d = distance(vQ, c);
        if (d < near) {
          near = d;
          at = c;
          home = rn;
        }
      }
      float size = sqrt(3.1416 / ${ua.toFixed(1)}) * 0.5, bump = 1.0 - smoothstep(size * 0.45, size, near);
      level += fine * (bump * (0.07 * dot((vQ - at) / size, vInk.yz) + 0.05 * smoothstep(0.72, 0.9, home)) - 0.08 * (1.0 - bump));
    }
    level = 0.18 + 0.82 * level;
  } else if (vTone.z > 2.5) {
    float along = vQ.y * 0.5 + 0.5;
    float body = mix(0.38, 1.0, smoothstep(0.0, 0.5, along));
    float u = abs(vQ.x) / body;
    float fine = smoothstep(14.0, 30.0, vTone.w);
    float gap = (u - 0.32) / 0.13;
    float tip = max(along + 0.06 * fine * exp(-gap * gap) - 0.68, 0.0) / 0.32;
    float wide = body * sqrt(max(1.0 - tip * tip, 0.0));
    float veins = fine * smoothstep(0.15, 0.32, along) * (1.0 - smoothstep(0.72, 0.9, along)) * max(1.0 - smoothstep(0.0, 0.1, u), 0.6 * (1.0 - smoothstep(0.0, 0.07, abs(u - 0.5))));
    inside = wide - abs(vQ.x);
    level += 0.05 * (along - 0.6) - vInk.z * (1.0 - smoothstep(0.05, 0.45, along)) - 0.035 * veins - 0.06 * (1.0 - smoothstep(0.0, 0.14, inside));
    tint = 0.3 * (1.0 - smoothstep(0.1, 0.36, along));
    level = 0.22 + 0.78 * level;
  } else if (vTone.z > 1.5) {
    float turn = atan(vQ.y, vQ.x) + vInk.w;
    float petal = pow(abs(cos(turn * vInk.y * 0.5)), ${elf?"1.44":"0.55"});
    inside = mix(0.42, 1.0, petal) - r;
    level += 0.07 * (vQ.y - vQ.x) - 0.16 * (1.0 - smoothstep(0.3, 0.8, r)) - 0.08 * (1.0 - petal);
    float heart = 1.0 - smoothstep(0.28, 0.4, r);
    if (heart > 0.5) {
      row = vInk.x;
      level = vTone.y + 0.12 * (vQ.y - vQ.x);
    }
  } else if (vTone.z > 0.5) {
    inside = mix(1.0 - r, pow(max(1.0 - vQ.y * vQ.y, 0.0), 0.7) - abs(vQ.x), vStretch);
    level += 0.07 * vQ.y * vStretch - vInk.z * (1.0 - smoothstep(0.0, 0.22, abs(vQ.x))) * step(vQ.y, 0.7);
  } else {
    level += 0.07 * (vQ.y - vQ.x) + 0.05 * smoothstep(0.45, 0.95, r) - vInk.z * (1.0 - smoothstep(0.0, 0.2, abs(vQ.x))) * step(vQ.y, 0.3);
  }
  float cover = clamp(inside * vTone.w, 0.0, 1.0);
  if(vBough<0.||insideStructure(vPlantPos))discard;
  if (uPass > 0.5) {
    if (cover < 0.5) discard;
    gl_FragColor = vec4(1.0);
    return;
  }
  if (cover < 0.01) discard;
  vec3 colour = tint > 0.0 ? mix(rampAt(row, level), rampAt(vInk.x, level), tint) : rampAt(row, level);
  if (abs(vTone.z - 1.0) < 0.5) colour = mix(colour, rampAt(vInk.x, ${c(Fn.base)} + ${c(Fn.span)} * vInk.w + level - vTone.y), vInk.w);
  ${elf?moonFlower:dwarf?"if(vTone.z<1.5)colour*=vec3(.60,.73,.92);else colour+=vec3(.14,.062,.012)*(.65+.35*uDusk);":""}
  ${dwarf?"":"if(vTone.z<1.5)colour=seasonalGreen(colour,vPlantPos,level,0.);"}
  ${nocturne?shadeBud:""}
  colour=mix(colour,snowOn(colour,vPlantPos,.57+.28*vQ.y,level,.22),.54+.43*smoothstep(.17,.68,level));
  gl_FragColor = vec4(colour, cover);
}`})}var X=(t,e)=>[t[0]+e[0],t[1]+e[1],t[2]+e[2]],st=(t,e)=>[t[0]-e[0],t[1]-e[1],t[2]-e[2]],Y=(t,e)=>[t[0]*e,t[1]*e,t[2]*e];var Qt=(t,e)=>t[0]*e[0]+t[1]*e[1]+t[2]*e[2],Ct=(t,e)=>[t[1]*e[2]-t[2]*e[1],t[2]*e[0]-t[0]*e[2],t[0]*e[1]-t[1]*e[0]],be=t=>Math.hypot(t[0],t[1],t[2]),lt=t=>Y(t,1/(be(t)||1));function mr({rnd:t,blade:e,facing:o},n,s,i,r){let a=Math.round(14+r*1.3);for(let h=0;h<a;h++){let m=(h+.5)/a,f=h*Qo+t.gauss(.2),p=r*.06*m;e(n,s+Math.cos(f)*p,i+Math.sin(f)*p,f,.05+m*.78+t.gauss(.05),r*(1.1-.35*m)*t.range(.8,1.15),{row:z.rim,width:t.range(.7,1.05)*(.55+r*.03),belly:.32,base:.5,droop:.14+m*.36,facing:o(f,.09*m),tone:t.range(-.03,.03)+.03,rootDark:.18,tipLift:.16,edge:.11,flex:.9,ground:.3})}let l=r>12&&t()<.32?t.int(1,4):0;for(let h=0;h<l;h++){let m=t()*6.2832,f=e(n,s+Math.cos(m)*.6,i+Math.sin(m)*.6,m,t.range(.05,.3),r*t.range(1.2,1.5),{row:z.rim,width:.17,belly:.5,base:1,droop:.24,tone:.12,rootDark:.05,tipLift:.08,edge:0,flex:1.15,ground:.3});n.push({...f,from:.66,to:1,width:t.range(.6,.82),belly:.42,base:.12,row:z.plume,tone:.16,rootDark:.12,tipLift:.1,edge:.07,tint:0,through:.7})}}function dn({rnd:t,blade:e,facing:o},n,s,i,r,a=z.lawn){let l=t.int(7,12);for(let h=0;h<l;h++){let m=(h+.5)/l,f=h*Qo+t.gauss(.25);e(n,s+Math.cos(f)*.3,i+Math.sin(f)*.3,f,.08+m*.8,r*(1.05-.4*m)*t.range(.8,1.15),{row:a,width:t.range(.5,.75),belly:.33,base:.5,droop:.18+m*.4,facing:o(f,.06*m),tone:t.range(-.03,.03)+.03,rootDark:.13,tipLift:.09,edge:.06,flex:.9})}}function Pl({rnd:t,blade:e,facing:o},n,s,i,r,a=z.bush){let l=t.int(8,12);for(let h=0;h<l;h++){let m=(h+.5)/l,f=h*Qo+t.gauss(.18);e(n,s+Math.cos(f)*.4,i+Math.sin(f)*.4,f,.3+m*.75+t.gauss(.05),r*(1.1-.3*m)*t.range(.85,1.1),{row:a,width:t.range(1.25,1.8)*(r/9),belly:.45,base:.22,droop:.4+m*.3,facing:o(f,.08),tone:t.range(-.03,.03),rootDark:.2,tipLift:.1,edge:.14,flex:.6,ground:.3})}}var Ut=6.2832,ee=Math.PI/180,he={roots:[5,7],spread:.3,lobe:[.3,.6],width:.33,rise:.08,power:2.2,reach:[2,2.8],start:.55,lift:.45,knee:[1.25,.6,.05],girth:[.4,.17],dip:1.3,sway:.25,near:.02,room:.556},dr={sprigs:6,ring:[1.2,1.8],size:[3.2,5.6]},wm=[[1.5,10],[.8,8],[.45,6],[.12,5],[0,4]],ym=4,gr=.565,St=(t,e,o)=>t+(e-t)*o,pt=(t,e,o)=>Math.max(e,Math.min(o,t)),Po=t=>t*t*(3-2*t),_l=(t,e,o)=>Array.isArray(t)?t.map((n,s)=>St(n,e[s],o)):St(t,e,o),zt=(t,e,o,n)=>n<gr?_l(t,e,n/gr):_l(e,o,(n-gr)/(1-gr)),gn=(t,e)=>Math.cos(t-e),zl=t=>wm.find(([e])=>t>=e)[1],nn=(t,e)=>Math.acos(pt(Qt(lt(t),lt(e)),-1,1))/ee,sn=(t,e)=>[Math.cos(e*ee)*Math.cos(t),Math.sin(e*ee),Math.cos(e*ee)*Math.sin(t)],ha=t=>Math.atan2(t[2],t[0]),fa=t=>Math.asin(pt(t[1],-1,1))/ee;function co(t,e){let o=Math.max(1,t.findIndex(([n])=>n>=e));return e>=1?t.at(-1)[1]:St(t[o-1][1],t[o][1],Po((e-t[o-1][0])/(t[o][0]-t[o-1][0])))}function Bi(t){let e=[0];for(let o=1;o<t.length;o++)e.push(e[o-1]+be(st(t[o],t[o-1])));return e}function Cn(t,e){let o=Bi(t),n=e*o.at(-1),s=pt(o.findIndex(i=>i>=n),1,t.length-1);return{at:t[s],dir:lt(st(t[Math.min(t.length-1,s+1)],t[s-1])),i:s}}function Ve(t,e,o,n=1,s=.1,i=.85){let r=Bi(t),a=r.at(-1);return r.map(l=>{let h=l/a;return St(e,o,h**i)*(1+(n-1)*(1-Po(pt(h/s,0,1))))})}function wo(t,e,o){let n=Math.cos(o),s=Math.sin(o),i=Ct(e,t),r=Qt(e,t)*(1-n);return[t[0]*n+i[0]*s+e[0]*r,t[1]*n+i[1]*s+e[1]*r,t[2]*n+i[2]*s+e[2]*r]}function Gn(t,e){return o=>{let n=pt(o/t,0,1);return t*(e.base*(1-n)**e.taper+e.top*n)*(1+e.swell*Math.exp(-n/e.span))}}function xs(t,e,o){let n=t()*Ut,s=n+t.range(1.2,2.2),i=t()*Ut,r=Array.from({length:o.knots+1},(m,f)=>{let p=f/o.knots,u=o.lean*p**1.4*e,g=o.wave*Math.sin(i+p*5)*p*e;return[Math.cos(n)*u+Math.cos(s)*g,p*e,Math.sin(n)*u+Math.sin(s)*g]}),a=Lo([[0,-o.bury,0],...r],o.steps),l=Gn(e,o),h=m=>{let f=m*e,p=pt(a.findIndex(v=>v[1]>=f),1,a.length-1),[u,g]=[a[p-1],a[p]];return X(u,Y(st(g,u),pt((f-u[1])/(g[1]-u[1]||1),0,1)))};return{node:{path:a,radii:a.map(m=>l(m[1])),depth:0,fork:0},girth:l,point:h,heading:n}}function Xo(t,e,o){let n=Bi(t.path),s=n.at(-1),i=a=>a>=e.length-1?t.path.length-1:n.findIndex(l=>l>=e[a]*s-1e-6),r=[];for(let a=0;a<e.length-1;a++){let l=i(a),h=i(a+1),m=a?r[a-1]:o;r.push({pivot:t.path[l],end:t.path[h],parent:m,depth:m?m.depth+1:1,radius:t.radii[l]})}return t.bones=r,t.ring=n.map(a=>r[Math.max(0,e.findLastIndex((l,h)=>h<r.length&&a>=l*s-1e-6))]),t}function vr(t,e){return t.ring=t.path.map(()=>e),t}var Ms=(t,e)=>t(he.near*e)*(1+he.room);function Es(t,e,o,n){let s=n.girth(he.near*e),i=t.int(he.roots[0],he.roots[1]+1),r=t()*Ut,a=[],l=[],h=[];for(let m=0;m<i;m++){let f=r+m/i*Ut+t.gauss(he.spread),p=t.range(...he.lobe),u=[Math.cos(f),0,Math.sin(f)],g=[-u[2],0,u[0]],v=(k,S,$)=>[u[0]*k+g[0]*$,S,u[2]*k+g[2]*$],d=t.gauss(he.sway)*s,w=s*t.range(...he.reach)*(.7+.5*p),y=v(w,0,d),b=v(s*(he.knee[0]+p*he.knee[1]),s*he.knee[2],d*.3),x=Lo([v(s*he.start,s*he.lift,0),[b[0],o(b[0],b[2])+b[1],b[2]],[y[0],o(y[0],y[2])-he.dip,y[2]]],5);a.push({path:x,radii:Ve(x,s*he.girth[0]*(.8+.4*p),s*he.girth[1]),depth:0,fork:0}),l.push(f),h.push(p)}return n.node.lobes={at:l,size:h,width:he.width,rise:he.rise*e,power:he.power},{roots:a,foot:s*(1+Math.max(...h))}}function ks(t){let e=t.flatMap(o=>o.bones||[]);e.forEach((o,n)=>{o.index=n});for(let o of t)o.tip&&(o.tip.bone=o.ring?o.ring.at(-1).index:-1);return{bones:e,tips:t.filter(o=>o.tip).map(o=>o.tip)}}function $s(t,e){let o=t.flatMap(r=>r.path).concat(e.map(r=>X(r.base,Y(r.along,r.length)))),n=o.reduce((r,a)=>r.map((l,h)=>Math.min(l,a[h])),[1/0,1/0,1/0]),s=o.reduce((r,a)=>r.map((l,h)=>Math.max(l,a[h])),[-1/0,-1/0,-1/0]),i=Y(X(n,s),.5);return[i,o.reduce((r,a)=>Math.max(r,be(st(a,i))),0)]}function Ts(t,e,o,n,s,i,r,a){let{rnd:l,terrain:h,plot:m}=t,f=[o,h.height(o,n),n],{wood:p,bones:u,tips:g,pads:v,foot:d,flaws:w,box:y,crown:b}=r(l,s,(k,S)=>h.height(o+k,n+S)-f[1],i),x=l()*Ut;for(let k=0;k<dr.sprigs;k++){let S=x+k/dr.sprigs*Ut+l.gauss(.3),$=d*l.range(...dr.ring),E=o+Math.cos(S)*$,T=n+Math.sin(S)*$;h.edge(E,T)>1&&h.soil(E,T)<.3&&!m.solid(E,T,.4)&&dn(t,e,E,T,l.range(...dr.size),l()<.5?z.lawn:z.rim)}return{kind:a.kind,root:f,height:s,foot:d,flaws:w,flex:a.flex,seed:l(),leaves:[],tips:g.map(({at:k,dir:S,depth:$,bone:E})=>({at:X(f,k),dir:S,depth:$,bone:E})),bones:u.map(({pivot:k,end:S,parent:$,depth:E,radius:T})=>({pivot:X(f,k),end:X(f,S),parent:$?$.index:-1,depth:E,radius:T})),look:i,pads:v.map(k=>({...k,base:X(f,k.base),centre:X(f,k.centre)})),box:y?{centre:X(f,y[0]),reach:y[1]}:{centre:X(f,[0,s*a.box[0],0]),reach:s*a.box[1]},crown:b?X(f,b):a.crown===void 0?void 0:X(f,[0,s*a.crown,0]),shade:a.shade,branches:p.map(({path:k,radii:S,depth:$,fork:E,broken:T,ring:R,lobes:M})=>({path:k.map(A=>X(f,A)),radii:S,depth:$,fork:E,broken:!!T,rig:R?R.map(A=>A.index):null,lobes:M&&{...M,ground:f[1]},sides:M?a.sides.trunk:T?Math.max(a.sides.stub,zl(S[0])):zl(S[0]),cols:Math.max(3,Math.round(Ut*S[0]/ym))}))}}var bm=2.6,wr=.78,Fi=.86,Ce={age:[4,12],merge:[.45,.95],loose:.2,squash:[.72,.86],sit:.62,drift:.06,shag:[.35,.65],tuft:[.45,2,3],crown:[.88,1],reach:[.5,.85]},me={count:[1,5],norm:120,scale:[.6,1.6],rise:[.12,.85],reach:[.35,.75],bend:.35,leaves:[4,6],fan:.8,size:[1.05,1.35],taper:.3,hang:.7,wide:.5,tone:.05,young:.05,flex:.2,floor:.6},Mt={cover:6,low:-.25,wander:.03,shell:1,bump:.05,hidden:.9,crest:.45,lump:.09,folds:[2.2,3.4],twist:.3,flare:[8,24],size:[1.25,1.6],wide:.56,hang:.85,tone:[-.24,.2],shade:[.6,.4,.08,.025],cap:[.66,.16,2],jitter:.012,vein:0,flex:.1,bloom:[.3,.08]},pa={cover:2.5,shell:.94,hang:.3,size:[1.6,2],tone:-.06},Ge={floor:.62,rank:3,sun:.8,jitter:.5,gap:[4,5.5],count:[3,5],crown:[2,1.4],spread:.68,lift:[.4,.8],size:[.55,.82],tone:[.22,.03],face:.3},Un={row:"jade",wrap:.5,shadow:.3,offset:.02,grain:.07},Ci={body:1.1,step:2},vn=6.2832,br=lt([-.55,0,.56]),xm=Math.PI/180,yr=(t,e,o)=>Math.max(e,Math.min(o,t)),an=(t,e,o)=>t+(e-t)*o;function wn(t,e,o,n){return{root:t,tip:e,droop:0,flex:o,seed:n()}}function Mm({rnd:t,terrain:e},o,n,s,i,r){let a=e.height(n,s)-.6,l=[n,a,s],h=(p,u)=>Math.min(a,e.height(n+p,s+u)-.6),m=[[0,0,1],...Array.from({length:t.int(2,4)},()=>{let p=t()*6.2832,u=i*t.range(.45,.7);return[Math.cos(p)*u,Math.sin(p)*u,t.range(.5,.72)]})],f=[];for(let[p,u,g]of m){let v=i*g,d=[n+p,h(p,u)+v*wr*.55,s+u];f.push([d,v,l]);let w=Math.round(2*Math.PI*v*v/bm);for(let[y,b,x]of Ca(w*2,t)){if(b<-.15)continue;let k=[y,b*wr+.25,x],S=Math.hypot(...k),$=[d[0]+y*v,d[1]+b*v*wr,d[2]+x*v],E=t.range(.85,1.25);o.push({stem:wn(l,[$[0]-n,$[1]-a,$[2]-s],.1,t),kind:ue.leaf,facing:1,axis:k.map(T=>T/S),normal:[y,b,x],row:z.bush,tone:t.range(-.07,.07)-.02+.1*b,length:E*1.7,width:E*.85,vein:.05}),r&&b>.25&&t()<.09&&o.push({stem:wn(l,[$[0]-n+y*.8,$[1]-a+b*.8,$[2]-s+x*.8],.1,t),kind:ue.flower,facing:1,normal:[y,b,x],row:z[r],heart:z.yellow,tone:.22,length:.95,width:.95,petals:5,spin:t()*6.2832})}}return f}function Gi(t,e,o,n){return o.some(([s,i])=>s!==e&&Math.hypot((t[0]-s[0])/i,(t[1]-s[1])/(i*n),(t[2]-s[2])/i)<Mt.hidden)}function Dl(t,e){let o=X([0,-1,0],Y(e,e[1])),n=t()*vn,s=Math.hypot(...o)>Mt.crest?lt(o):lt(st([Math.cos(n),0,Math.sin(n)],Y(e,e[0]*Math.cos(n)+e[2]*Math.sin(n)))),i=wo(s,e,t.gauss(Mt.twist)),r=t.range(...Mt.flare)*xm;return lt(X(Y(i,Math.cos(r)),Y(e,Math.sin(r))))}function Ol(t,e,[o,n,s],i){let r=Math.hypot(o,s),a=i+Mt.tone[0]+Mt.tone[1]*n+t.gauss(Mt.jitter),l=Mt.shade[0]*n+Mt.shade[1]*(r>.001?(o*br[0]+s*br[2])/r:0),h=Math.sin(e[0]*12.9898+e[1]*37.719+e[2]*78.233)*43758.5453;return[l<Mt.shade[2]+t.gauss(Mt.shade[3])?z.jade:l>Mt.cap[0]-i*Mt.cap[2]+(h-Math.floor(h)-.5)*Mt.cap[1]?z.spring:z.fern,a]}function Em(t,e,o,n,s,i,r,a,l){let h=Math.round(Mt.cover*n*n*2/(1-Mt.low)),m=Array.from({length:3},()=>[t.range(...Mt.folds),t()*vn]),f=p=>Mt.lump*m.reduce((u,[g,v],d)=>u+Math.sin(p[d]*g+v+p[(d+1)%3]*g*.6),0)/3;for(let p of Ca(h,t)){let[u,g,v]=lt(X(p,[t.gauss(Mt.wander),t.gauss(Mt.wander),t.gauss(Mt.wander)]));if(g<Mt.low)continue;let d=n*(Mt.shell+t()*Mt.bump+f([u,g,v])),w=[o[0]+u*d,o[1]+g*d*s,o[2]+v*d];if(Gi(w,o,l,s))continue;let y=lt([u,g/s,v]),b=Dl(t,y),x=t.range(...Mt.size),[k,S]=Ol(t,w,[u,g,v],r);e.push({stem:wn(i,st(X(w,Y(b,x*Mt.hang)),i),Mt.flex,t),kind:ue.leaf,facing:2,axis:b,normal:y,row:k,tone:S,length:x,width:x*Mt.wide,vein:Mt.vein,glint:1,gilt:z.gilt}),a&&g>Mt.bloom[0]&&t()<Mt.bloom[1]&&a.push({at:w,normal:y,centre:o,reach:d,seed:t(),turn:t()*vn})}}function km(t,e,o,n,s,i,r,a){let l=Math.round(pa.cover*n*n*2/(1-Mt.low));for(let h of Ca(l,t)){let[m,f,p]=h;if(f<Mt.low)continue;let u=n*pa.shell,g=[o[0]+m*u,o[1]+f*u*s,o[2]+p*u];if(Gi(g,o,a,s))continue;let v=lt([m,f/s,p]),d=Dl(t,v),w=t.range(...pa.size),[y,b]=Ol(t,g,[m,f,p],r);e.push({stem:wn(i,st(X(g,Y(d,w*pa.hang)),i),Mt.flex,t),kind:ue.leaf,facing:2,axis:d,normal:v,row:y,tone:b+pa.tone,length:w,width:w*Mt.wide,vein:Mt.vein,glint:1,gilt:z.gilt})}}function $m(t,e,o,n,s,i,r){let a=o.reduce((f,[,p])=>f+p*p,0),l=Math.round(an(...me.count,i)*yr(a/me.norm,...me.scale)),h=i>Ce.tuft[0]?t.int(Ce.tuft[1],Ce.tuft[2]+1):0,m=o.reduce((f,p)=>p[0][1]+p[1]*s>f[0][1]+f[1]*s?p:f);for(let f=0;f<l+h;f++){let p=f>=l,u=t()*a,g=o[0];for(let A of o)if(u-=A[1]*A[1],u<=0){g=A;break}let[v,d]=p?m:g,w=t()*vn,y=an(...p?Ce.crown:me.rise,t()),b=Math.sqrt(1-y*y),x=[Math.cos(w)*b,y,Math.sin(w)*b],k=lt([x[0],x[1]/s,x[2]]),S=[v[0]+x[0]*d,v[1]+x[1]*d*s,v[2]+x[2]*d],$=d*an(...p?Ce.reach:me.reach,t()),E=lt(X(k,[t.gauss(me.bend),me.bend,t.gauss(me.bend)])),T=lt(Ct(E,Math.abs(E[1])<.9?[0,1,0]:[1,0,0])),R=t.int(me.leaves[0],me.leaves[1]+1),M=r+me.tone+Mt.tone[0]+Mt.tone[1]*Math.max(x[1],me.floor);for(let A=0;A<=R;A++){let P=(A+1)/(R+1),C=A===R,G=X(S,Y(E,$*P)),q=C?E:lt(X(E,Y(T,(A%2?1:-1)*me.fan))),it=t.range(...me.size)*(1-me.taper*P);e.push({stem:wn(n,st(X(G,Y(q,it*me.hang)),n),me.flex,t),kind:ue.leaf,facing:2,axis:q,normal:k,row:z.spring,tone:M+me.young*P,length:it,width:it*me.wide,vein:0,glint:1,gilt:z.gilt})}}}function Tm(t,e,o,n,s,i){let r=so(Math.floor(e[0].seed*4294967296)),a=e.map(({at:p})=>p[1]),l=Math.min(...a),h=Math.max(Math.max(...a)-l,.001),m=e.map(p=>{let[u,,g]=p.normal,v=Math.hypot(u,g),d=(p.at[1]-l)/h,w=v>.001?(u*br[0]+g*br[2])/v:0;return{site:p,rise:d,score:d**Ge.rank*(1+Ge.sun*w)*(1-Ge.jitter/2+Ge.jitter*r())}}).filter(({rise:p})=>p>Ge.floor).sort((p,u)=>u.score-p.score),f=[];for(let p of m){let u=an(...Ge.gap,r());f.every(({site:g})=>Math.hypot(...st(g.at,p.site.at))>u)&&f.push(p)}f.forEach(({site:p,rise:u},g)=>Sm(r,t,p,u,o,n,s,i,g===0))}function Sm(t,e,{at:o,normal:n,centre:s,reach:i,turn:r},a,l,h,m,f,p){let u=lt(Ct(n,Math.abs(n[1])<.9?[0,1,0]:[1,0,0])),g=Ct(n,u),v=Math.max(1,Math.round(an(...Ge.count,a)+t.gauss(.8)))+(p?Ge.crown[0]:0),d=Ge.spread*Math.sqrt(v);for(let w=0;w<v;w++){let y=Math.sqrt((w+.5)/v),b=r+w*2.39996,x=d*y,k=X(o,X(Y(u,Math.cos(b)*x),Y(g,Math.sin(b)*x))),S=lt([k[0]-s[0],(k[1]-s[1])/h,k[2]-s[2]]),$=lt([S[0],S[1]/h,S[2]]),E=[s[0]+S[0]*i,s[1]+S[1]*i*h,s[2]+S[2]*i];if(Gi(E,s,l,h))continue;let T=an(...Ge.lift,1-y)*(p?Ge.crown[1]:1),R=an(...Ge.size,t())*(1.1-.2*y);e.push({stem:wn(m,st(X(E,Y($,T)),m),Mt.flex,t),kind:ue.flower,facing:2,normal:lt(X($,[0,Ge.face,0])),row:z[f],heart:z.yellow,tone:Ge.tone[0]+t.gauss(Ge.tone[1]),length:R,width:R,petals:5,spin:t()*vn})}}function xr(t,e,o,n,s,i){let r=[],a=Mm(t,r,o,n,s,i),l=a[0][2],h=so(Math.floor(r[0].stem.seed*4294967296)),m=yr((s-Ce.age[0])/(Ce.age[1]-Ce.age[0]),0,1),f=an(...Ce.merge,yr(m+h.gauss(Ce.loose),0,1)),p=an(...Ce.squash,h()),u=h.gauss(Ce.drift),g=a.map(([d,w],y)=>{let b=o+(d[0]-o)*(y?f:1),x=n+(d[2]-n)*(y?f:1);return[[b,Math.min(l[1],t.terrain.height(b,x)-.6)+w*p*Ce.sit,x],w,l,p]}),v=i&&!nocturne?[]:null;if(nocturne)for(const core of g)core.rose=i==='pink'?2:i==='white'?1:0;if(elf&&i)for(const core of g)core.berry=i==="white"?1:i==="pink"?2:0;if(dwarf){for(const core of g)core[4]=i==="pink"?2:i==="white"?1:0;return g}for(let[d,w]of g)Em(h,e,d,w,p,l,u,v,g);$m(h,e,g,l,p,yr(Ce.shag[0]*m+Ce.shag[1]*h(),0,1),u);for(let[d,w]of g)km(h,e,d,w,p,l,u,g);return v?.length&&Tm(e,v,g,p,l,i),g}function Ui(t,[e,o,n],s){let[[i,,r],a]=s,l=a*Ci.body,h=Math.ceil(l/Ci.step);if(Math.hypot(i-e,r-o)>n+l)return!1;for(let m=0;m<=h;m++){let f=l*m/h,p=Math.max(1,Math.ceil(vn*f/Ci.step));for(let u=0;u<p;u++){let g=i+Math.cos(u/p*vn)*f,v=r+Math.sin(u/p*vn)*f;if(Math.hypot(g-e,v-o)<n&&t(g,v,s))return!0}}return!1}function Nl(t){if(dwarf)return gemMaterial(_t,t.uniforms,hn,yt,fieldShader);return new kt({side:we,uniforms:{...t.uniforms,uRow:{value:z[Un.row]}},vertexShader:`
${nocturne?'attribute float aLeaf; attribute vec2 aTwig; varying float vLeaf; varying vec2 vTwig;':''}
varying vec3 vP;
varying vec3 vN;
${hn}
void main() {
  vP = position + vec3(0.0, sunkAt(position.xz), 0.0);
  vN = normal;
  ${nocturne?'vLeaf=aLeaf;vTwig=aTwig;':''}
  gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0);
}`,fragmentShader:`
uniform float uRow;
${nocturne?'varying float vLeaf; varying vec2 vTwig;':''}
varying vec3 vP;
varying vec3 vN;
${yt}
${fieldShader}
${seasonalSurface}
void main() {
  if(insideStructure(vP))discard;
  vec3 N = normalize(vN);
  float ndl = clamp((dot(N, uSunDir) + ${c(Un.wrap)}) / ${c(1+Un.wrap)}, 0.0, 1.0);
  float fill = 0.5 + 0.5 * max(N.y, 0.0) + 0.45 * max(0.0, dot(N, normalize(vec3(uSunDir.x, 0.0, uSunDir.z)))) - 0.2 * max(-N.y, 0.0);
  float shade = mix(1.0, shadowAt(vP + N * 0.7 + uSunDir * 0.6), ${c(Un.shadow)});
  float grain = (vnoise(vP.xz * 0.22 + vP.y * 0.31) - 0.5) * ${c(Un.grain)} + (vnoise(vP.xz * 0.7 + vP.y * 0.9 + 5.0) - 0.5) * ${c(Un.grain*.6)};
  gl_FragColor = vec4(rampAt(uRow, uAmb * fill + uSun * ndl * poolAt(vP) * shade + ${c(Un.offset)} + grain), 1.0);
  ${nocturne?thornTint:''}
  gl_FragColor.rgb=snowOn(gl_FragColor.rgb,vP,N.y,uAmb+uSun*ndl*shade,.0);
}`})}function Hl(t){if(nocturne)return thornLeaves(_t,t,new Qc(1,1));if(dwarf)return crystals(_t,t);let e=new Qc(1,2).attributes.position,o=[];for(let[s,i,,r=wr]of t)for(let a=0;a<e.count;a++)o.push(s[0]+e.getX(a)*i*Fi,s[1]+e.getY(a)*i*Fi*r,s[2]+e.getZ(a)*i*Fi);let n=new Ht;return n.setAttribute("position",new mt(o,3)),n.computeVertexNormals(),n}function Il({rnd:t,terrain:e,plot:o},n,s,i,r,a){for(let h=-a;h<=a;h+=1.9*.866)for(let m=-r+Math.round(h/1.9)%2*1.9*.5;m<=r;m+=1.9){let f=m+t.range(-.5,.5),p=h+t.range(-.5,.5),u=Math.hypot(f/r,p/a);if(u>1-t()*.25)continue;let g=s+f*.7071+p*.7071,v=i-f*.7071+p*.7071;if(e.edge(g,v)<1.5||e.soil(g,v)>.3||o.solid(g,v,.5))continue;let d=(1.1+1.7*(1-u*u))*t.range(.8,1.2),w=wn([g,e.height(g,v),v],[t.gauss(.2),d,t.gauss(.2)],.5,t),y=t()*6.2832,b=t.range(.95,1.3),x=t.range(-.05,.05)+.03-.06*u;for(let k=0;k<3;k++){let S=y+k*2.0944,$=t.range(.1,.35),E=[Math.cos(S),0,Math.sin(S)];n.push({stem:w,kind:ue.round,facing:0,offset:E.map(T=>T*b*.8),axis:[E[0]*Math.cos($),Math.sin($),E[2]*Math.cos($)],normal:[-E[0]*Math.sin($),Math.cos($),-E[2]*Math.sin($)],row:z.clover,tone:x+t.range(-.07,.07),length:b,width:b*.92,vein:.12})}t()<.07&&n.push({stem:wn(w.root,[w.tip[0],d+1.6,w.tip[2]],.8,t),kind:ue.flower,facing:1,row:z.white,heart:z.white,tone:.2,length:.7,width:.75,petals:9,spin:t()*6.2832})}}var Mr={row:z.rim,width:.15,belly:.5,base:1,rootDark:.04,tipLift:.06,edge:0,ground:.3},Bl={share:.24,near:.25},Am=new Set([z.daisy,z.white,z.pink,z.violet,z.yellow]),ji=t=>t==="yellow"?.2:.08,Fl=t=>t==="yellow"?"spark":"yellow";function Rm(t,e,o){let n=Math.imul(Math.round(t*256)^o,2246822507)^Math.imul(Math.round(e*256)+o,3266489909);return n=Math.imul(n^n>>>15,739982445),n=Math.imul(n^n>>>12,695872825),((n^n>>>15)>>>0)/4294967296}var Cl=(t,e,o,n)=>(s,i)=>Rm(s,i,n)<Bl.share*(1-((s-t)**2+(i-e)**2)/(o*o)),Gl=(t,e)=>t.grown!==void 0&&Math.abs(Math.log(t.grown/e))>Bl.near;function Ul(t,e){if(t.kind===ue.flower){if(t.row===z[e])return null;if(t.grown===void 0)return{...t,row:z[e]};let n=t.row===z.yellow?"yellow":"white";return{...t,row:z[e],heart:z[Fl(e)],tone:t.tone-ji(n)+ji(e)}}let o=e==="white"?z.daisy:z[e];return Am.has(t.row)&&t.row!==o?{...t,row:o}:null}function Lm({rnd:t,blade:e,facing:o},n,s,i,r,a,l){for(let h=0;h<r;h++){let m=h*Qo+t.gauss(.3);e(n,s+Math.cos(m)*.3,i+Math.sin(m)*.3,m,t.range(.35,1),a*t.range(.7,1.1),{row:l,width:t.range(.45,.7),belly:.4,base:.4,droop:t.range(.25,.5),facing:o(m,.05),tone:t.range(-.03,.03),rootDark:.14,tipLift:.07,edge:.06,flex:.8})}}function Pm(t,e,o,n,s){let i=.7*s*t.range(.85,1.2);e.push({stem:o,kind:ue.flower,facing:1,offset:[0,i*.25,0],row:z[n],heart:z[Fl(n)],tone:ji(n)+t.range(-.03,.03),length:i*.9,width:i,petals:elf?(n==="pink"?8:6):5,spin:t()*6.2832,grown:s})}function jl(t,e,o,n,s){let{rnd:i,blade:r}=t;Lm(t,e.plants,o,n,10+s,4.2,z.fern);for(let a=0;a<s;a++){let l=a*Qo+i.gauss(.3),h=r(e.plants,o+Math.cos(l)*.6,n+Math.sin(l)*.6,l,i.range(.03,.3),i.range(8,12),{...Mr,droop:i.range(.04,.16),tone:.05,flex:1.05}),m=i.int(9,13);for(let f=0;f<m;f++){let p=f/(m-1),u=f*2.2+i()*.6,g=.24*(1-p*.7);e.discs.push({stem:h,kind:ue.round,facing:1,at:.45+.55*p,offset:[Math.cos(u)*g,0,Math.sin(u)*g],normal:[Math.cos(u)*.6,.8,Math.sin(u)*.6],row:z.violet,tone:-.12+.1*p-.08*Math.cos(u-2.3)+i.range(-.05,.05),length:i.range(.6,.78)*(1-p*.4),width:i.range(.46,.58)*(1-p*.4)})}}}function Er(t,e,o,n,s,i,r,a=1){let{rnd:l,blade:h,terrain:m}=t;for(let f=0;f<s;f++){let p=o+l.gauss(i),u=n+l.gauss(i);if(m.edge(p,u)<2||t.plot.solid(p,u,.4))continue;let g=m.soil(p,u)>.4?{plants:[],discs:[]}:e,v=h(g.plants,p,u,l()*6.2832,l.range(.03,.3),l.range(2.2,4.4)*a,{...Mr,width:.13*Math.sqrt(a),droop:l.range(.04,.18),tone:.08,flex:1});Pm(l,g.discs,v,r,a)}}var $r=Math.PI*2,_m=[0,1,0],zm=[0,0,1],Dm=[-.3,0,.95],Xe={main:.75,few:[1,3],away:[.55,1],clear:.8,root:.9,above:1.15,tries:16,room:.97,spread:.035,steepest:.75,bow:[.04,.12],toward:.3,nod:.1},Wl=[{share:.35,heads:.9,top:[10,11.5],drop:.75,lean:[.08,.36],size:1.02,leaf:1},{share:.4,heads:1.5,top:[9,10.5],drop:.85,lean:[.12,.48],size:.95,leaf:.85},{share:.25,heads:2.1,top:[8,9.5],drop:.8,lean:[.16,.58],size:.86,leaf:.72}],lo={leaves:[10,3],most:40,spread:1.2,tall:[4,5.8],short:.3,wide:[.26,.38],rise:[.1,.45,.95],droop:[.15,.3,.35],belly:.48,base:.3,tone:-.05,lift:.14},Yl={width:.17,belly:1,base:1.45,edge:.14,tone:.04,flex:1,to:.9},kr={from:.9,width:.27,tone:-.03,edge:.18},jn={radius:[1.5,1.85],edge:[1.06,.74],span:1.15,jitter:.1,weight:.03,shade:.1,ring:{petals:[11,14],reach:1,long:[.52,.55],wide:[.18,.2],even:.05,tilt:.05,row:z.daisy,tone:-.02,vary:.03,seen:1,glow:z.gold}},Qe={mean:.5,clump:.4,spread:.22,size:[.9,1.04],long:[.86,1.04],cup:[.3,-.15],bend:1.3,old:.8,fade:.04,sprout:.12,lift:[.15,.28],heart:[.29,.34],tone:[-.04,-.26]},Wn={share:.14,edge:.4,scale:.72,short:.6,span:.5,cup:{petals:[6,8],reach:.5,long:[.34,.4],wide:[.2,.24],cup:.85,even:.12,tilt:.06,row:z.spring,tone:.04,vary:.04,seen:-1,glow:z.spring},tips:{petals:[5,7],reach:.5,long:[.32,.4],wide:[.12,.15],cup:1.3,even:.15,tilt:.06,row:z.daisy,tone:.06,vary:.05,seen:-1,glow:z.daisy,rise:.08}},Wi={edge:2,soil:.4,root:.3},ql=(t,e)=>[t[1]*e[2]-t[2]*e[1],t[2]*e[0]-t[0]*e[2],t[0]*e[1]-t[1]*e[0]],Ss=(t,e)=>t.map(o=>o*e),_o=(t,e,o,n)=>t.map((s,i)=>s*e+o[i]*n),Yi=t=>Ss(t,1/Math.hypot(...t)),yn=([t,e],o)=>t+(e-t)*o,qi=t=>Math.min(1,Math.max(0,t)),Om=(t,e)=>[Math.cos(t)*Math.sin(e),Math.cos(e),Math.sin(t)*Math.sin(e)],Vi=({terrain:t,plot:e},o,n,s=Wi.root)=>t.edge(o,n)>=Wi.edge&&t.soil(o,n)<=Wi.soil&&!e.solid(o,n,s),Vl=(t,e)=>{let o=Math.sin(t*12.9898+e*78.233)*43758.5453;return o-Math.floor(o)};function Nm(t,e){let o=Vl(t*1.3+5,e*.7);return Wl.find(({share:n})=>(o-=n)<0)??Wl[0]}function Ql(t){let e=Yi(ql(t,zm));return[e,ql(t,e)]}function Xl({tip:t,droop:e,curl:o=0}){let n=Math.hypot(...t),s=[t[0]/n,0,t[2]/n];return Ss(_o(_o(Ss(_m,-1),1,s,.4),e,[-s[2],0,s[0]],o),n)}var Kl=t=>Yi(_o(t.tip,1,Xl(t),2));function Hm(t,e,o,n,s,i){let{rnd:r,blade:a,facing:l}=t;for(let h=0;h<s;h++){let m=h*Qo+r.gauss(.3),f=h/s,p=lo.spread*Math.sqrt(f)*r.range(.6,1),u=o+Math.cos(m)*p,g=n+Math.sin(m)*p;if(!Vi(t,u,g))continue;let[v,d,w]=lo.rise,[y,b,x]=lo.droop;a(e,u,g,m,v+f*r.range(d,w),r.range(...lo.tall)*i*(1-f*lo.short),{row:z.bush,width:r.range(...lo.wide),belly:lo.belly,base:lo.base,droop:r.range(y,b)+f*x,facing:l(m,.05),tone:lo.tone+f*lo.lift+r.range(-.03,.03),rootDark:.16,tipLift:.1,edge:.08,flex:.85})}}function Ki(t,e,o,n,s,{petals:i,reach:r,long:a,wide:l,cup:h,even:m,tilt:f,row:p,tone:u,vary:g,seen:v,glow:d,rise:w=0}){let[y,b]=Ql(n),x=t.int(...i),k=t()*$r,S=Ss(n,s*w);for(let $=0;$<x;$++){let E=k+($+t.range(-m,m))/x*$r,T=h+t.gauss(f),R=_o(y,Math.cos(E),b,Math.sin(E)),M=_o(R,Math.cos(T),n,Math.sin(T)),A=s*r*t.range(...a);e.push({stem:o,kind:ue.petal,facing:0,offset:_o(S,1,M,A),axis:M,normal:_o(n,v*Math.cos(T),R,-v*Math.sin(T)),row:p,heart:d,tone:u+t.range(-g,g),length:A,width:s*t.range(...l),vein:jn.shade})}}function Im(t,e,o,n,s,i){let r=jn.ring,a=s*yn(Qe.heart,i);Ki(t,e,o,n,s,{...r,long:r.long.map(l=>l*yn(Qe.long,i)),cup:yn(Qe.cup,i**Qe.bend),tone:r.tone-Qe.fade*qi((i-Qe.old)/(1-Qe.old))}),e.push({stem:o,kind:ue.heart,facing:0,offset:Ss(n,s*yn(Qe.lift,i)),axis:Ql(n)[1],normal:n,row:i<Qe.sprout?z.sprout:z.gold,tone:yn(Qe.tone,i),length:a,width:a,head:!0})}function Bm(t,e,o,n,s){Ki(t,e,o,n,s,Wn.cup),Ki(t,e,o,n,s,Wn.tips),e[e.length-1].head=!0}function Fm(t,e,o){let n=kr.width*o;t.push({...e,from:kr.from,to:1,width:n,base:Yl.width/n,tone:kr.tone,edge:kr.edge})}function Cm(t,e,o,n,{out:s,turn:i,lean:r,own:a,height:l,droop:h,reach:m}){for(let f=0;f<Xe.tries;f++){let p=i+a.gauss(.35),u=Math.min(Xe.steepest,Math.max(.02,r+a.gauss(.05)+f*Xe.spread)),g=o+Math.cos(p)*s,v=n+Math.sin(p)*s;if(!Vi(t,g,v))continue;let d=l/(Math.cos(u)-h),w=Ss(Om(p,u),d),y=_o(_o([g,t.terrain.height(g,v),v],1,w,1),1,Xl({tip:w,droop:h}),1);if(!e.some(b=>Math.hypot(b.at[0]-y[0],b.at[1]-y[1],b.at[2]-y[2])<(b.reach+m)*Xe.room))return e.push({at:y,reach:m}),{x:g,z:v,az:p,tilt:u,length:d}}return null}function Gm(t,e,o,n,s,i){let{rnd:r,blade:a,terrain:l}=t;if(!Vi(t,o,n,Xe.clear))return;let h=Nm(o,n),m=(Vl(n*.7+3,o*1.3)-.5)*Qe.clump,f=El(l,o,n)*Xe.above,p=Math.max(1,Math.round(s*h.heads)),u=Math.max(f,r.range(...h.top)),g=r()*$r;Hm(t,e.plants,o,n,Math.min(lo.most,lo.leaves[0]+p*lo.leaves[1]),h.leaf);for(let v=0;v<p;v++){let d=(v+.5)/p,w=so(Math.floor(r()*2**32)),y=w()<Wn.share*(Wn.edge+d),b=y?0:qi(Qe.mean+m+w.gauss(Qe.spread)),x=w.range(...jn.radius)*h.size*yn(jn.edge,d)*(y?Wn.scale:yn(Qe.size,b)),k=f+(u-f)*qi(1-h.drop*d**1.3+w.gauss(jn.jitter))*(y?Wn.short:1),S=w.range(...Xe.bow)+jn.weight*x,$=Cm(t,i,o,n,{out:Xe.root*Math.sqrt(d),turn:g+v*Qo,lean:yn(h.lean,d),own:w,height:k,droop:S,reach:x*(y?Wn.span:jn.span)});if(!$)continue;let E=a(e.plants,$.x,$.z,$.az,$.tilt,$.length,{...Mr,...Yl,droop:S});Fm(e.plants,E,x),y?Bm(w,e.discs,E,Kl(E),x):Im(w,e.discs,E,Yi(_o(_o(Kl(E),1,Dm,Xe.toward),1,[w.gauss(Xe.nod),0,w.gauss(Xe.nod)],1)),x,b)}}function Zl(t,e,o,n,s,i){let{rnd:r}=t,a=[];for(let l=s,h=!0;l>0;h=!1){let m=Math.min(l,h?Math.ceil(s*Xe.main):r.int(...Xe.few)),f=r()*$r,p=h?0:i*r.range(...Xe.away);Gm(t,e,o+Math.cos(f)*p,n+Math.sin(f)*p,m,a),l-=m}}var Tr={step:1.5,each:2,lean:[1.15,1.9],length:[2.6,5.6]},qn={step:3.4,chance:.65,strands:[1,4],low:.3,under:[2.8,6],base:[9,15],length:[1.8,5.5]};function Jl({rnd:t,terrain:e,shoot:o},n){for(let[s,i]of Ro(e.outline,Tr.step)){let r=e.soil(s,i)>.3?[]:n,[a,l]=e.inward(s,i),h=Math.atan2(-l,-a);for(let m=0;m<Tr.each;m++){let f=t.range(.1,.75);o(r,[s-a*f,e.rim-f*.9,i-l*f],h+t.gauss(.45),t.range(...Tr.lean),t.range(...Tr.length),{row:t()<.6?z.rim:z.lawn,width:t.range(.5,.78),droop:t.range(.18,.42),tone:t.range(0,.08),rootDark:.1,tipLift:.08,edge:.05,flex:.9})}}}function tu({rnd:t,terrain:e,shoot:o},n){for(let[s,i]of Ro(e.outline,qn.step)){if(t()>qn.chance)continue;let r=t.range(...t()<qn.low?qn.base:qn.under),a=ra(e,s,i,r),l=sr(e,s,i,r);for(let h=t.int(...qn.strands);h>0;h--){let m=t.gauss(.5);o(n,[a[0]+l[0]*.15-l[2]*m,a[1]-t.range(0,.6),a[2]+l[2]*.15+l[0]*m],Math.atan2(l[2],l[0])+t.gauss(1.2),t.range(2.8,3.1),t.range(...qn.length),{row:z.soil,width:t.range(.09,.2),belly:.1,base:1,droop:t.range(0,.1),tone:.03,rootDark:0,tipLift:-.04,edge:.03,flex:.7,through:0,sheen:0})}}}var Um=2.39996,da={base:.031,top:.002,taper:1.5,swell:.22,span:.035,sides:28,lean:.045,wave:.024,bury:1.5,knots:6,steps:4},ie={from:.22,to:.92,reach:.21,limbs:[16,28],tall:[24,64],shape:[[0,.75],[.2,.95],[.38,1],[.55,.8],[.7,.58],[.85,.4],[1,.22]],short:[.25,.55,.8],long:[.9,1.15]},oe={rise:[[0,-16],[.3,-10],[.5,4],[.7,18],[.9,32],[1,42]],jitter:6,spin:.3,crooks:[3,4],crook:[8,15],curl:[5,2],wobble:8,girth:[.48,.62],most:.56,tip:.32,power:1,collar:[1.15,.25],sink:.25,lead:1.35,steps:5,lowest:-24,highest:72},Ze={count:[2,5],along:[.45,.88],open:[25,50],rise:[0,22],length:[.3,.5],fade:.45,girth:.55,crooks:2,crook:[8,16],curl:6,tip:.35},bn={count:[2,3],fan:[18,36],rise:[24,40],length:[.1,.16],girth:.95,crook:[6,12],tip:.4},uo={count:[2,3],from:.05,to:.2,out:[.5,.9],girth:[.16,.24],rise:[20,45],sink:.3,end:.62,sides:10,collar:[1.3,.3]},xn={count:[5,8],from:.24,to:.88,length:[.025,.055],girth:.18,rise:[10,40],tip:.3},ma={at:.9,count:[2,3],fan:[12,24],rise:[62,76],length:[.05,.085],girth:.7,tip:.25},Mn={size:1.7,most:3,drift:.12,slip:.03,spin:.35,gap:.05},eu={long:[0,.38,.72,1],short:[0,.5,1]},Je={cards:[3,5],size:[.065,.095],along:{limb:[.72,.88],side:[.55,.8]},extra:{limb:.8,side:.68},wide:.55,lift:.35,back:.2,spread:14,centre:[.4,.25],outer:[.1,.8]},Ue={sun:[.45,.35,.2],short:[1.25,.8],dense:[.65,1.35],sparse:.4,rise:[.25,.15],droop:-.12,youth:{tip:1,limb:.25,side:.45},hue:.05,vigour:.12},jm=lt([-.55,0,.56]),ga={gap:.15,tries:6,nudge:26},Wm={kind:"pine",flex:.022,box:[.6,.62],sides:{trunk:da.sides,stub:uo.sides}},re={from:[.12,.22,.34],drift:.04,wide:.1,most:[.8,1.25],grow:[.92,1,1],flat:.16,young:[[0,1],[.2,.95],[.4,.84],[.6,.66],[.8,.44],[1,.22]],old:[[0,.62],[.2,.86],[.4,.98],[.6,.92],[.8,.74],[1,.46]],lift:[8,0,-10],lean:[.01,.15],bend:2,wave:[.01,.05],side:[.04,1.6,.05,.35],gap:[.02,.04,.08],girth:[.86,1,1.16],stubs:[[1,2],[2,3],[4,6]],pad:[1.14,1,.9],leader:{count:[[2,3],[2,3],[2,3]],rise:[[66,80],[62,76],[44,64]],length:[[.06,.1],[.05,.085],[.045,.075]]}},qm={wild:!1,trunk:da,from:ie.from,reach:ie.reach,spread:t=>co(ie.shape,t),rise:t=>co(oe.rise,t),side:0,gap:0,stubs:uo.count,bole:uo.to,pad:1,leader:ma},Km={tone:"forest",fullness:.7};function va(t,e,o,n,s,i,r,a,l,h=1){let m=Array.from({length:i},(d,w)=>(w?1:h)-.35*(w/Math.max(1,i-1))),f=m.reduce((d,w)=>d+w,0),p=[e],u=o,g=n,v=t()<.5?1:-1;for(let d=0;d<i;d++)d&&(g+=a*(2*d)/i+v*t.range(...r),v=-v,u+=t.gauss(oe.wobble)*ee),g=pt(g,oe.lowest,oe.highest),p.push(X(p.at(-1),Y(sn(u,g),s*m[d]/f)));return Lo(p,l)}function ou(t,e,o,n,s){let i=e.path.at(-1),r=lt(st(i,e.path.at(-2))),a=t.int(bn.count[0],bn.count[1]+1),l=e.radii.at(-1)*bn.girth;for(let h=0;h<a;h++){let m=a===1?0:St(-1,1,h/(a-1)),f=ha(r)+(m*t.range(...bn.fan)+t.gauss(6))*ee,p=fa(r)+t.range(...bn.rise),u=va(t,i,f,p,o*t.range(...bn.length),2,bn.crook,4,1);n.push(vr({path:u,radii:Ve(u,l,l*bn.tip),depth:s,fork:nn(st(u[1],u[0]),r),of:e,tip:{at:u.at(-1),dir:lt(st(u.at(-1),u.at(-2))),depth:s}},e.ring.at(-1)))}}function Ym(t,e,o,n,s,i,r){let a=e.point(n),l=e.girth(a[1]),h=X(a,Y([Math.cos(s),0,Math.sin(s)],l*oe.sink)),m=r.spread(i),f=t()<ie.short[0]?t.range(ie.short[1],ie.short[2]):t.range(...ie.long),p=r.reach*o*m*f*(1+r.side*gn(s,e.heading)),u=r.rise(i)+t.gauss(oe.jitter),g=t.int(oe.crooks[0],oe.crooks[1]+1),v=va(t,h,s,u,p,g,oe.crook,St(oe.curl[0],oe.curl[1],i),oe.steps,oe.lead),d=Math.min(oe.most*l,St(oe.girth[0],oe.girth[1],i)*l*(.8+.25*m)),w=Xo({path:v,radii:Ve(v,d,d*oe.tip,oe.collar[0],oe.collar[1],oe.power),depth:1,fork:nn(sn(s,u),[0,1,0])},g>=4?eu.long:eu.short,null),y=[w],b=Math.max(1,Math.round(St(Ze.count[0],Ze.count[1],m)+t.gauss(.5))),x=t()<.5?1:-1;for(let k=0;k<b;k++){let S=St(Ze.along[0],Ze.along[1],pt((k+.5+t.gauss(.15))/b,0,1)),{at:$,dir:E,i:T}=Cn(v,S),R=va(t,$,ha(E)+x*t.range(...Ze.open)*ee,fa(E)+t.range(...Ze.rise),p*(1-Ze.fade*S)*t.range(...Ze.length),Ze.crooks,Ze.crook,Ze.curl,2),M=Xo({path:R,radii:Ve(R,w.radii[T]*Ze.girth,w.radii[T]*Ze.girth*Ze.tip),depth:2,fork:nn(st(R[1],R[0]),E),of:w},[0,1],w.ring[T]);x=-x,y.push(M),ou(t,M,p*.7,y,3)}return ou(t,w,p,y,2),{parts:y}}function nu(t){let e=t.flatMap(n=>n.path),o=Y(e.reduce((n,s)=>X(n,s),[0,0,0]),1/e.length);return[o,Math.max(...e.map(n=>be(st(n,o))))+Math.max(...t.map(n=>n.radii[0]))]}function Vm(t,e,o){return t.depth>=2&&t.path.some((n,s)=>{if(!s)return!1;let i=e.point(pt(n[1]/o,0,1));return Math.hypot(n[0]-i[0],n[2]-i[2])<e.girth(n[1])+ga.gap+t.radii[s]})}function Qm(t,e,o){
 const [center,radius]=nu(t.parts),hits=new Set(),free=(o*2.5)**2;
 const dist=(a,b)=>(a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2;
 for(const other of e){
   if(dist(center,other.ball[0])>(radius+other.ball[1]+ga.gap)**2)continue;
   branch:for(const h of t.parts){
     if(hits.has(h))continue;
     for(const m of other.parts)for(let j=0;j<h.path.length;j++){
       const p=h.path[j];
       if(h.depth===1&&dist(p,h.path[0])<free)continue;
       const r=h.radii[j]+ga.gap;
       for(let k=0;k<m.path.length;k++)if(dist(p,m.path[k])<(r+m.radii[k])**2){
         hits.add(h);continue branch;
       }
     }
   }
 }
 return hits;
}function Xm(t,e,o,n,s,i){let r=[],a=1+t.gauss(Ue.vigour),l=t.gauss(Ue.hue),h=St(.45,1.35,s.fullness)*a;for(let{at:m,dir:f,depth:p,bone:u,youth:g}of e){if(t()<Ue.sparse*(1-Po(pt(s.fullness/.6,0,1))))continue;let v=o.point(pt(m[1]/n,0,1)),d=[m[0]-v[0],0,m[2]-v[2]],w=Math.hypot(d[0],d[2])/(i.reach*n),y=Math.hypot(d[0],d[2])>.001?Qt(lt(d),jm):0,b=pt(Ue.sun[0]*pt(w,0,1)+Ue.sun[1]*pt(m[1]/n,0,1)+Ue.sun[2]*(.5+.5*y),0,1),x=Math.max(1,Math.round(t.int(Je.cards[0],Je.cards[1]+(p<=2?1:0))*St(Ue.dense[0],Ue.dense[1],b)*h)),k=n*t.range(...Je.size)*(p<=2?1.1:.9)*St(Ue.short[0],Ue.short[1],b)*i.pad,S=Je.lift+Ue.rise[0]*(g-.5)+Ue.rise[1]*(b-.5)+Ue.droop*(1-Po(pt((b-.15)/.35,0,1))),$=lt(X(f,[0,S,0])),E=lt(Ct($,[0,1,0])),T=t()*Math.PI,R=t(),M=X(X(m,Y($,k*Je.centre[0])),[0,-k*Je.centre[1],0]);for(let A=0;A<x;A++){let P=wo($,lt([t.gauss(1),t.gauss(1),t.gauss(1)]),t.gauss(Je.spread)*ee),C=wo(E,P,T+A/x*Math.PI+t.gauss(.2));r.push({base:st(m,Y(P,k*Je.back)),along:P,side:lt(st(C,Y(P,Qt(C,P)))),length:k,width:k*Je.wide,bone:u,centre:M,variant:t.int(0,2),flip:t()<.5,seed:R,youth:g,sun:b,hue:l,ao:.5+.5*Po(pt((w-Je.outer[0])/(Je.outer[1]-Je.outer[0]),0,1))})}}return r}function Zm(t,e){if(e.age===void 0)return qm;let o=e.age,n=pt(zt(...re.from,o)+t.gauss(re.drift),.08,.45),s=pt(o+t.gauss(re.flat),0,1),i=St(...re.lean,t()**re.bend),r=zt(...re.lift,s),{count:a,rise:l,length:h}=re.leader;return{wild:!0,trunk:{...da,base:da.base*zt(...re.girth,o),lean:i,wave:St(...re.wave,t())},from:n,reach:ie.reach*zt(...re.grow,o)*pt(1+t.gauss(re.wide),...re.most),spread:m=>zt(co(re.young,m),co(ie.shape,m),co(re.old,m),s),rise:m=>co(oe.rise,m)+r*m,side:pt(re.side[0]+re.side[1]*i+t.gauss(re.side[2]),0,re.side[3]),gap:zt(...re.gap,o),stubs:zt(...re.stubs,o).map(Math.round),bole:Math.max(uo.to,n*.9),pad:zt(...re.pad,o),leader:{...ma,count:zt(...a,s).map(Math.round),rise:zt(...l,s),length:zt(...h,s)}}}function Jm(t,e,o,n){let s=Zm(t,n),i=xs(t,e,s.trunk),r=[i.node],a=Math.round(St(ie.limbs[0],ie.limbs[1],pt((e-ie.tall[0])/(ie.tall[1]-ie.tall[0]),0,1))*((ie.to-s.from)/(ie.to-ie.from))),l=Math.max(3,Math.round(a/Mn.size)),h=t()*Ut,m=[],f=[];for(let M=0,A=a;M<l;M++){let P=M===l-1?A:pt(Math.round(A/(l-M)+t.gauss(.8)),1,Math.min(Mn.most,A-(l-M-1))),C=St(s.from,ie.to,pt((M+.5+t.gauss(Mn.drift))/l,0,1)),G=h+M*Um;for(let q=0;q<P;q++)f.push([pt(C+t.gauss(Mn.slip),s.from,ie.to),G+q/P*Ut+t.gauss(Mn.spin)]);A-=P}f.sort((M,A)=>M[0]-A[0]);for(let M=f.length-1;M>0;M--){let[A,P]=f[M-1],C=f[M][0];C-A>Mn.gap&&f.splice(M,0,[(A+C)/2+t.gauss(Mn.slip/2),P+Math.PI+t.gauss(Mn.spin)])}for(let[M,A]of f){let P=(M-s.from)/(ie.to-s.from),C=A+t.gauss(oe.spin),G=i.girth(M*e);if(s.gap&&t()<s.gap*(1-gn(C,i.heading)))continue;let q=null;for(let tt=0;tt<ga.tries&&(!q||q.hits.size);tt++){let I=tt?(tt%2?1:-1)*Math.ceil(tt/2)*ga.nudge*ee:0,K=Ym(t,i,e,M,C+I,P,s);K.hits=Qm(K,m,G),(!q||K.hits.size<q.hits.size)&&(q=K)}let it=tt=>tt&&(q.hits.has(tt)&&tt.depth>=2||Vm(tt,i,e)?!0:it(tt.of));q.parts=q.parts.filter(tt=>!it(tt)),q.stuck=[...q.hits].filter(tt=>tt.depth<2).length,q.ball=nu(q.parts),m.push(q)}for(let M of m)r.push(...M.parts);let p=t.int(s.stubs[0],s.stubs[1]+1);for(let M=0;M<p;M++){let A=t()*Ut,P=i.point(t.range(uo.from,s.bole)),C=i.girth(P[1]),G=sn(A,t.range(...uo.rise)),q=X(P,Y([Math.cos(A),0,Math.sin(A)],C*uo.sink)),it=C*(1-uo.sink+t.range(...uo.out)),tt=[0,.25,.5,.75,1].map(K=>X(q,Y(G,it*K))),I=C*t.range(...uo.girth);r.push({path:tt,radii:Ve(tt,I,I*uo.end,uo.collar[0],uo.collar[1]),depth:1,fork:90,broken:!0})}let u=t.int(xn.count[0],xn.count[1]+1);for(let M=0;M<u;M++){let A=i.point(t.range(xn.from,xn.to)),P=i.girth(A[1])*xn.girth,C=va(t,A,t()*Ut,t.range(...xn.rise),i.girth(A[1])+t.range(...xn.length)*e,2,[10,20],4,2);r.push({path:C,radii:Ve(C,P,P*xn.tip),depth:1,fork:nn(st(C[1],C[0]),[0,1,0])})}let g=i.point(ma.at),v=t.int(s.leader.count[0],s.leader.count[1]+1),d=t()*Ut;for(let M=0;M<v;M++){let A=va(t,g,d+M/v*Ut,t.range(...s.leader.rise),t.range(...s.leader.length)*e,2,[6,12],3,2),P=i.girth(g[1])*ma.girth;r.push(Xo({path:A,radii:Ve(A,P,P*ma.tip),depth:2,fork:nn(st(A[1],A[0]),[0,1,0]),tip:{at:A.at(-1),dir:lt(st(A.at(-1),A.at(-2))),depth:2}},[0,1],null))}let{roots:w,foot:y}=Es(t,e,o,i),b=s.wild?Ms(Gn(e,da),e):y;r.push(...w);let x=r.filter(M=>M.depth>=2&&M.fork>62).length+m.reduce((M,A)=>M+A.stuck,0),{bones:k,tips:S}=ks(r),$=M=>{let A=M.depth===1?"limb":"side",P=n.fullness<.4&&A==="limb"?[]:[...Je.along[A]];return n.fullness>.85?[...P,Je.extra[A]]:P},E=r.filter(M=>M.bones&&(M.depth===1||M.of)).flatMap(M=>$(M).map(A=>{let{at:P,dir:C,i:G}=Cn(M.path,A);return{at:P,dir:C,depth:M.depth+1,bone:M.ring[G].index,youth:Ue.youth[M.depth===1?"limb":"side"]}})),T=S.map(M=>({...M,youth:Ue.youth.tip})),R=Xm(t,T.concat(E),i,e,n,s);addPineBoughs(R,i,e,n,r);return{wood:r,bones:k,tips:S,pads:R,foot:b,flaws:x,...s.wild&&{crown:i.point((s.from+ie.to)/2),box:$s(r,R)}}}function Sr(t,e,o,n,s,i=Km){return Ts(t,e,o,n,s,i,Jm,Wm)}var td={tuft:t=>1.2+t*.05,shrub:t=>t*.45,rosette:t=>t*.2,sprig:()=>.8},ed=["shrub","tuft","rosette","sprig"],od=.2;function wa(t,e,o,n,s,i){let{g:r,cores:a}=t,l=td[e](s);if(!r.plot.free(o,n,l))return;r.plot.keep(o,n,l);let h=r.terrain.soil(o,n)>od,m=h?{plants:[],discs:[]}:t.lists;if(e==="tuft")mr(r,m.plants,o,n,s);else if(e==="rosette")Pl(r,m.plants,o,n,s,i??z.bush);else if(e==="sprig")dn(r,m.plants,o,n,s,i??z.rim);else{let f=xr(r,m.discs,o,n,s,i??null);r.plot.block(o,n,s*.5),h||a.push(...f)}}function su(t){let{rnd:e,terrain:o}=t.g,n=o.outline.map(([a,l])=>a+l),s=Math.max(...n),i=Math.min(...n),r=[];for(let[a,l]of Ro(o.outline,ta.step*(largeLand?1.22:1))){let h=1-(a+l-i)/(s-i),m=e(),[,f,p]=ta.zones.find(g=>h>g.from).picks.find(([g])=>m<g),u=f==="rosette"||f==="sprig";r.push([f,...o.sink(a+e.gauss(1.5),l+e.gauss(1.5),e.range(...ta.inset)),e.range(...p),u?e()<.5?z.rim:z.bush:f==="shrub"&&e()<.25?"white":void 0]),e()<.45&&r.push(["sprig",...o.sink(a+e.gauss(3),l+e.gauss(3),ta.inner+e.range(-3,4)),e.range(5,8),e()<.5?z.rim:z.lawn])}for(let a of ed)for(let l of r)l[0]===a&&wa(t,...l)}var yo=256,zo=512,nd=[{count:10,wide:[.2,.4],long:[.5,.9],tone:[.4,.6]},{count:18,wide:[.08,.16],long:[.3,.6],tone:[.5,.68]},{count:12,wide:[.03,.07],long:[.15,.35],tone:[.64,.78]}],au=.7,sd=.04,ad=29;function rd(t){let e=t>>>0;return()=>{e=e+1831565813|0;let o=Math.imul(e^e>>>15,1|e);return o=o+Math.imul(o^o>>>7,61|o)^o,((o^o>>>14)>>>0)/4294967296}}function id(t,e,o,n,s,i,r,a,l){let h=s/2*yo,m=i/2*zo,f=Math.ceil(Math.max(h,m)+2);for(let p=-f;p<=f;p++)for(let u=-f;u<=f;u++){let g=p/m,v=(u-r*p)/h,d=Math.hypot(v,g),w=1-Math.min(1,Math.max(0,(d-(1-au))/au));if(w<=0)continue;let y=((o+u)%yo+yo)%yo,b=((n+p)%zo+zo)%zo,x=b*yo+y,k=w*w*(3-2*w);t[x]=t[x]*(1-k)+a*k,e[x]=e[x]*(1-k)+l*k}}var cd=null,As=()=>cd??=ld();function ld(){let t=rd(ad),e=([r,a])=>r+(a-r)*t(),o=new Float32Array(yo*zo).fill(.5),n=new Float32Array(yo*zo).fill(.5);for(let r of nd)for(let a=0;a<r.count;a++){let l=e(r.tone);id(o,n,Math.floor(t()*yo),Math.floor(t()*zo),e(r.wide),e(r.long),(t()-.5)*2*sd*(zo/yo),l,.3+l*.8)}let s=new Uint8Array(yo*zo*4);for(let r=0;r<yo*zo;r++)s[r*4]=Math.round(255*Math.min(1,n[r])),s[r*4+1]=Math.round(255*o[r]),s[r*4+2]=Math.round(255*Math.max(0,Math.min(1,(o[r]-.62)*4))),s[r*4+3]=255;let i=new qo(s,yo,zo,jo);return i.wrapS=i.wrapT=Ha,i.magFilter=Le,i.minFilter=ls,i.generateMipmaps=!0,i.needsUpdate=!0,i}var En=512,Rs={fast:2.6,slow:1.4,loose:.12,stiff:.22,thin:.08,thick:.6},ru={thin:.14,thick:.04},Ar={reach:.3,floor:.35,delay:.028},ud=1/240,Rr={angle:2e-4,speed:.002},hd={slack:1.2},iu={colour:16739146,order:9},Lr=`
uniform sampler2D uBones;
vec3 boneTurn(vec4 q, vec3 v) {
  return v + 2.0 * cross(q.xyz, cross(q.xyz, v) + q.w * v);
}
void skin(float bone, inout vec3 p, inout vec3 n, inout vec3 t) {
  if (bone < 0.0) return;
  int i = int(bone + 0.5) * 2;
  vec4 q = texelFetch(uBones, ivec2(i % ${En}, i / ${En}), 0);
  vec3 o = texelFetch(uBones, ivec2((i + 1) % ${En}, (i + 1) / ${En}), 0).xyz;
  p = boneTurn(q, p) + o;
  n = boneTurn(q, n);
  t = boneTurn(q, t);
}
`,fd=(t,e,o)=>{let n=Math.min(1,Math.max(0,(o-t)/(e-t)));return n*n*(3-2*n)},Qi=(t,e,o)=>t+(e-t)*o,pd=(t,e)=>[t[3]*e[0]+t[0]*e[3]+t[1]*e[2]-t[2]*e[1],t[3]*e[1]-t[0]*e[2]+t[1]*e[3]+t[2]*e[0],t[3]*e[2]+t[0]*e[1]-t[1]*e[0]+t[2]*e[3],t[3]*e[3]-t[0]*e[0]-t[1]*e[1]-t[2]*e[2]],Xi=(t,e)=>{let o=[t[0],t[1],t[2]],n=X(Ct(o,e),Y(e,t[3]));return X(e,Y(Ct(o,n),2))};function md(t){let e=be(t);if(e<1e-9)return[0,0,0,1];let o=Math.sin(e/2)/e;return[t[0]*o,t[1]*o,t[2]*o,Math.cos(e/2)]}function cu(t){let e=Math.max(1,Math.ceil(2*t/En)),o=new Float32Array(En*e*4);for(let s=0;s<En*e;s+=2)o[s*4+3]=1;let n=new qo(o,En,e,jo,Bc);return n.magFilter=n.minFilter=Ic,n.needsUpdate=!0,n}function dd(t,e,o,n){let s=st(n,o),i=st(t,o),r=Qt(s,s),a=Qt(s,e),l=Qt(s,i),h=Qt(e,i),m=r-a*a,f=m>1e-9?Math.min(1,Math.max(0,(l-a*h)/m)):0,p=Math.max(0,Qt(st(X(o,Y(s,f)),t),e)),u=X(t,Y(e,p)),g=X(o,Y(s,f));return{gap:be(st(u,g)),along:p,at:g}}function lu(t){let e={uBones:{value:cu(1)}},o={geometry:null,bones:[],trees:[],kicks:[],clock:0,moving:!1,lines:null,shown:!1};function n(u){let g=lt(st(u.end,u.pivot)),v=lt(Ct(g,Math.abs(g[1])<.9?[0,1,0]:[1,0,0])),d=1-fd(Math.sqrt(Rs.thin),Math.sqrt(Rs.thick),Math.sqrt(u.radius)),w=Qi(Rs.slow,Rs.fast,d),y=Qi(Rs.stiff,Rs.loose,d);return{...u,dir:g,a:v,b:Ct(g,v),omega:2*Math.PI*w,damp:y,swing:Qi(ru.thick,ru.thin,d),x:0,y:0,vx:0,vy:0,q:[0,0,0,1],t:[0,0,0],at:u.pivot,tip:u.end}}function s(){let u=e.uBones.value.image.data;o.bones.forEach((g,v)=>{u.set(g.q,v*8),u.set([g.t[0],g.t[1],g.t[2],0],v*8+4)}),e.uBones.value.needsUpdate=!0}function i(u){u!==o.geometry&&(o.geometry=u,o.bones=(u.userData.bones||[]).map(n),o.trees=u.userData.trees||[],o.kicks.length=0,o.moving=!1,e.uBones.value.dispose(),e.uBones.value=cu(o.bones.length),f())}function r(){for(let u of o.bones){let g=md(X(Y(u.a,u.x),Y(u.b,u.y))),v=u.parent>=0?o.bones[u.parent]:null;u.q=v?pd(v.q,g):g,u.at=v?X(Xi(v.q,u.pivot),v.t):u.pivot,u.t=st(u.at,Xi(u.q,u.pivot)),u.tip=X(Xi(u.q,u.end),u.t)}}function a(){return o.kicks.length?!1:o.bones.every(u=>Math.abs(u.x)<Rr.angle&&Math.abs(u.y)<Rr.angle&&Math.abs(u.vx)<Rr.speed&&Math.abs(u.vy)<Rr.speed)}function l(u){if(!o.moving)return;o.clock+=u,o.kicks=o.kicks.filter(d=>{if(d.when>o.clock)return!0;let w=o.bones[d.bone];return w.vx+=d.x,w.vy+=d.y,!1});let g=Math.max(1,Math.ceil(u/ud)),v=u/g;for(let d=0;d<g;d++)for(let w of o.bones)w.vx+=(-w.omega*w.omega*w.x-2*w.damp*w.omega*w.vx)*v,w.vy+=(-w.omega*w.omega*w.y-2*w.damp*w.omega*w.vy)*v,w.x+=w.vx*v,w.y+=w.vy*v;if(a()){for(let d of o.bones)Object.assign(d,{x:0,y:0,vx:0,vy:0});o.moving=!1}r(),s(),f()}function h(u,g){let v=null,d=(w,y,b,x)=>{let k=dd(u,g,y,b);k.gap<x+hd.slack&&(!v||k.along<v.along)&&(v={tree:w,at:k.at,along:k.along})};for(let w of o.bones)d(w.tree,w.at,w.tip,w.radius);return o.trees.forEach((w,y)=>{let b=w.branches[0];for(let x=1;x<b.path.length;x++)d(y,b.path[x-1],b.path[x],b.radii[x])}),v}function m(u,g){let v=h(u,g);if(!v)return!1;let d=Ar.reach*o.trees[v.tree].height;return o.bones.forEach((w,y)=>{if(w.tree!==v.tree)return;let b=be(st(w.at,v.at)),x=Ar.floor+(1-Ar.floor)*Math.exp(-((b/d)**2)),k=st(g,Y(w.dir,Qt(g,w.dir))),S=be(k)||1,$=w.swing*w.omega*x/S;o.kicks.push({bone:y,when:o.clock+w.depth*Ar.delay,x:Qt(k,w.a)*$,y:Qt(k,w.b)*$})}),o.moving=!0,!0}function f(){if(!o.shown)return;let u=o.trees.flatMap(({branches:[v]})=>v.path.slice(1).map((d,w)=>[v.path[w],d])),g=new Float32Array((o.bones.length+u.length)*6);if(o.bones.forEach((v,d)=>{g.set(v.at,d*6),g.set(v.tip,d*6+3)}),u.forEach(([v,d],w)=>{g.set(v,(o.bones.length+w)*6),g.set(d,(o.bones.length+w)*6+3)}),!o.lines){let v=new Yc({color:iu.colour,depthTest:!1,transparent:!0});o.lines=new Vc(new Ht,v),o.lines.renderOrder=iu.order,o.lines.frustumCulled=!1,o.lines.name="skeleton",t.add(o.lines)}o.lines.geometry.setAttribute("position",new Wo(g,3)),o.lines.geometry.attributes.position.needsUpdate=!0}function p(u){o.shown=u,u?(r(),f()):o.lines&&(t.remove(o.lines),o.lines.geometry.dispose(),o.lines.material.dispose(),o.lines=null)}return{uniforms:e,state:o,sync:i,step:l,shake:m,show:p}}var uu=6.2832,gd=.2,ya={jag:[-.35,.85],dip:.25,waves:3.7},Zi={floor:.55,rise:.1},Ji={floor:.68,reach:3},vd={long:2},Do={wrap:.25,edge:[.04,.24],lift:.09,sky:[.62,.38,.4],rim:.42,graze:[.15,.85]},je={relief:.9,thin:[.03,.5],stroke:.32,streak:.05,cavity:0,patch:[.12,.1],rough:[.15,1.2],shift:3,texel:[2/256,2/512]},Kn={knee:.46,top:.72},tc=.002,Ls={normal:[.6,.15,.7],sun:[.5,.2,.6]},ec={base:.62,light:.32,grain:.08};function wd(t,e,o){if(!t)return 1;let n=Math.max(0,1-(o-t.ground)/t.rise)**t.power;if(!n)return 1;let s=0;return t.at.forEach((i,r)=>{let a=Math.atan2(Math.sin(e-i),Math.cos(e-i))/t.width;s+=t.size[r]*Math.exp(-a*a)}),1+s*n}import {branchPage} from "../branch-page.js";function hu(t){return branchPage(_t,t,largeLand,{uu,gd,ya,Zi,Ji,vd,tc,wd,lt,st,be,Y,Qt,Ct,Jt})}function fu(t){return new kt({uniforms:{...t.uniforms,uBark:{value:As()}},side:we,vertexShader:`
attribute vec3 aTangent;
attribute float aLook;
attribute vec4 aBark;
attribute float aCut;
attribute float aBone;
varying vec3 vP;
varying vec3 vN;
varying vec3 vT;
varying float vLook;
varying vec4 vBark;
varying float vCut;
${yt}
${Bn}
${branchShader}
${Lr}
void main() {
  vec3 p = position, n = normal, t = aTangent;
  skin(aBone, p, n, t);
  vP = stemAt(stemBend(), 1.0) + p - position;
  vBough=boughReach(aRoot.xz,vP);
  vN = n;
  vT = t;
  vLook = aLook;
  vBark = aBark;
  vCut = aCut;
  gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0);
}`,fragmentShader:`
uniform sampler2D uBark;
varying vec3 vP;
varying vec3 vN;
varying vec3 vT;
varying float vLook;
varying vec4 vBark;
varying float vCut;
${yt}
${fieldShader}
varying float vBough;
${seasonalSurface}
void main() {
  if(vBough<0.||insideStructure(vP))discard;
  vec3 N = normalize(vN);
  vec3 T = normalize(vT - N * dot(vT, N) + 1e-5);
  vec3 B = cross(N, T);
  vec2 uv = vec2(vBark.x * vBark.z, vBark.y);
  uv.y += hash21(vec2(floor(uv.x), vBark.z)) * ${c(je.shift)};
  vec4 bark = texture2D(uBark, uv);
  float hx = texture2D(uBark, uv + vec2(${c(je.texel[0])}, 0.0)).r - texture2D(uBark, uv - vec2(${c(je.texel[0])}, 0.0)).r;
  float hy = texture2D(uBark, uv + vec2(0.0, ${c(je.texel[1])})).r - texture2D(uBark, uv - vec2(0.0, ${c(je.texel[1])})).r;
  float relief = ${c(je.relief)} * smoothstep(${c(je.thin[0])}, ${c(je.thin[1])}, vBark.w) * (1.0 - vCut);
  vec3 Nb = normalize(N - relief * (hx * B + hy * T));
  vec3 low = normalize(vec3(uSunDir.x, 0.0, uSunDir.z));
  vec3 lift = Nb * clamp(vBark.w * ${c(Ls.normal[0])}, ${c(Ls.normal[1])}, ${c(Ls.normal[2])}) + uSunDir * clamp(vBark.w * ${c(Ls.sun[0])}, ${c(Ls.sun[1])}, ${c(Ls.sun[2])});
  float shade = shadowAt(vP + lift);
  float direct = uSun * clamp((dot(Nb, uSunDir) + ${c(Do.wrap)}) / ${c(1+Do.wrap)}, 0.0, 1.0) * poolAt(vP) * shade;
  float rim = uDusk * uSun * ${c(Do.rim)} * shade * smoothstep(${c(Do.graze[0])}, ${c(Do.graze[1])}, dot(N, low));
  float sky = ${c(Do.sky[0])} + ${c(Do.sky[1])} * max(Nb.y, 0.0) + ${c(Do.sky[2])} * max(0.0, dot(Nb, low));
  float rough = smoothstep(${c(je.rough[0])}, ${c(je.rough[1])}, vBark.w);
  float L = uAmb * vLook * sky + direct + rim + ${c(Do.lift)} * smoothstep(${c(Do.edge[0])}, ${c(Do.edge[1])}, direct + rim);
  L = L < ${c(Kn.knee)} ? L : ${c(Kn.knee)} + ${c(Kn.top-Kn.knee)} * (1.0 - exp(-(L - ${c(Kn.knee)}) / ${c(Kn.top-Kn.knee)}));
  L += (vnoise(vec2(vP.x + vP.z, vP.y) * ${c(je.patch[0])}) - 0.5) * ${c(je.patch[1])} + (bark.g - 0.5) * ${c(je.stroke)} + bark.b * ${c(je.streak)} * smoothstep(0.0, 0.3, direct + rim) - (1.0 - bark.a) * ${c(je.cavity)} * (0.5 + 0.5 * rough);
  vec3 wood = rampAt(${c(z.soil)}, L);
  vec3 cut = rampAt(${c(z.soil)}, ${c(ec.base)} + ${c(ec.light)} * (direct + rim) + (bark.a - 0.5) * ${c(ec.grain)});
  gl_FragColor = vec4(mix(wood, cut, vCut), 1.0);
  gl_FragColor.rgb=snowOn(gl_FragColor.rgb,vP,N.y,L,0.);
}`})}var oc=[[[1,0,0],[0,0,-1],[0,1,0]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[1,0,0],[0,0,-1]],[[0,-1,0],[1,0,0],[0,0,1]],[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[-1,0,0],[0,1,0]]];function ba(t){let e=Math.hypot(t[0],t[1],t[2])||1;return[t[0]/e,t[1]/e,t[2]/e]}function bd(t,e){return(Math.abs(t[0])*e[0]+Math.abs(t[1])*e[1]+Math.abs(t[2])*e[2]+Math.hypot(t[0]*e[0],t[1]*e[1],t[2]*e[2]))*.5}function xd(t,e){return t>e?t:t<-e?0:(t+e)*(t+e)/(4*e)}function pu(t,e,o={}){let n=[e*t.range(.85,1.2),e*t.range(...o.tall??[.6,.85]),e*t.range(.75,1.05)],s=e*(o.round??.035),i=[{n:ba([t.gauss(.14),1,t.gauss(.14)]),d:n[1]*t.range(...o.top??[.72,.94]),round:s}],r=t.int(5,8);for(let h=0;h<r;h++){let m=h/r*6.2832+t.gauss(.35),f=t()<.45,p=ba([Math.cos(m),f?t.range(.45,.95):t.range(-.25,.25),Math.sin(m)]);i.push({n:p,d:bd(p,n)*(f?t.range(.58,.8):t.range(.66,.9)),round:s})}let a=t()*6.2832,l=t.range(0,.13);return{half:n,cuts:i,grid:Math.min(o.grid??12,Math.max(4,Math.ceil(e*1.35)+3)),power:t.range(...o.power??[2.6,3.8]),lump:o.lump??.16,yaw:t()*6.2832,reach:Math.max(...n),taper:t.range(.08,.3),seed:t()*90,tilt:[Math.cos(a)*l,Math.sin(a)*l]}}function Md(t,e){let o=ba(t),s=Math.pow(Math.abs(o[0])**e.power+Math.abs(o[1])**e.power+Math.abs(o[2])**e.power,-1/e.power)*(1+(Te(o[0]*1.6+o[1]*1.1+e.seed,o[2]*1.6-o[1]*.9+e.seed)-.5)*e.lump),i=[o[0]*s*e.half[0],o[1]*s*e.half[1],o[2]*s*e.half[2]];for(let l of e.cuts){let h=xd(i[0]*l.n[0]+i[1]*l.n[1]+i[2]*l.n[2]-l.d,l.round);i[0]-=l.n[0]*h,i[1]-=l.n[1]*h,i[2]-=l.n[2]*h}let r=[0,0,0,0];for(let l of e.cuts){let h=Jt(-l.round*1.4,-l.round*.3,i[0]*l.n[0]+i[1]*l.n[1]+i[2]*l.n[2]-l.d);r[0]+=l.n[0]*h,r[1]+=l.n[1]*h,r[2]+=l.n[2]*h,r[3]=Math.max(r[3],h)}let a=1-e.taper*.5*Math.max(-1,Math.min(1,i[1]/e.half[1]));return i[0]=i[0]*a+i[1]*e.tilt[0],i[2]=i[2]*a+i[1]*e.tilt[1],{v:i,plane:r}}function mu(t,e){let o=t.grid,n=o+1,s=oc.length*n*n,i=new Float32Array(s*3),r=new Float32Array(s*4),a=new Int32Array(s),l=[],h=new Map,m=oc.map(()=>[e(),e()]).flat();oc.forEach(([d,w,y],b)=>{for(let x=0;x<n;x++)for(let k=0;k<n;k++){let S=2*k/o-1,$=2*x/o-1,E=b*n*n+x*n+k,{v:T,plane:R}=Md([d[0]+w[0]*S+y[0]*$,d[1]+w[1]*S+y[1]*$,d[2]+w[2]*S+y[2]*$],t);i.set(T,E*3),r.set(R,E*4);let M=Math.round(T[0]*500)+","+Math.round(T[1]*500)+","+Math.round(T[2]*500);h.has(M)||h.set(M,h.size),a[E]=h.get(M),k<o&&x<o&&l.push(E,E+1,E+n+1,E,E+n+1,E+n)}});let f=h.size,p=new Float32Array(f*3),u=new Float32Array(f*4);for(let d=0;d<l.length;d+=3){let w=[l[d],l[d+1],l[d+2]],[y,b,x]=w.map(T=>[i[T*3],i[T*3+1],i[T*3+2]]),k=[b[0]-y[0],b[1]-y[1],b[2]-y[2]],S=[x[0]-y[0],x[1]-y[1],x[2]-y[2]],$=[k[1]*S[2]-k[2]*S[1],k[2]*S[0]-k[0]*S[2],k[0]*S[1]-k[1]*S[0]],E=[(y[0]+b[0]+x[0])/3,(y[1]+b[1]+x[1])/3,(y[2]+b[2]+x[2])/3];for(let T of w){let R=a[T];for(let M=0;M<3;M++)p[R*3+M]+=$[M],u[R*4+M]+=E[M];u[R*4+3]+=1}}let g=new Float32Array(s*3),v=new Float32Array(s);for(let d=0;d<s;d++){let w=a[d],y=ba([p[w*3],p[w*3+1],p[w*3+2]]),b=1-r[d*4+3];g.set(ba([r[d*4]+y[0]*b,r[d*4+1]+y[1]*b,r[d*4+2]+y[2]*b]),d*3);let x=u[w*4+3]||1,k=(i[d*3]-u[w*4]/x)*y[0]+(i[d*3+1]-u[w*4+1]/x)*y[1]+(i[d*3+2]-u[w*4+2]/x)*y[2];v[d]=Math.max(-1,Math.min(1,k/t.reach*o*3.2))}return{pos:i,nor:g,edge:v,index:l,count:s,drift:m}}var rn=512,Ed=[[5,3,.5,31],[9,6,.28,47],[19,15,.14,61],[41,33,.08,67]],kd=[[6,4,.5,59],[13,5,.28,73],[23,17,.14,79],[47,35,.08,89]],$d=[[3,3,1,83]],du={field:[[96,96,1,7]],depth:.1},xa={cells:44,share:.09,size:.26,depth:.22};function Ma(t,e,o){let n=(Math.imul(t+o*131,1597334673)^Math.imul(e+o*71,3812015801))>>>0;return n=Math.imul(n^n>>>15,2246822519)>>>0,((n^n>>>13)&16777215)/16777215}function Td([t,e,o,n]){let s=Float32Array.from({length:t*e},(i,r)=>Ma(r%t,Math.floor(r/t),n)*o);return(i,r)=>{let a=i*t,l=r*e,h=Math.floor(a),m=Math.floor(l),f=(a-h)*(a-h)*(3-2*(a-h)),p=(l-m)*(l-m)*(3-2*(l-m)),u=(h+1)%t,g=m*t,v=(m+1)%e*t;return(s[g+h]*(1-f)+s[g+u]*f)*(1-p)+(s[v+h]*(1-f)+s[v+u]*f)*p}}function Pr(t){let e=t.map(Td);return(o,n)=>{let s=0;for(let i of e)s+=i(o,n);return s}}function Sd(t,e){let o=t*xa.cells,n=e*xa.cells,s=Math.floor(o),i=Math.floor(n);if(Ma(s,i,21)>xa.share)return 0;let r=xa.size*(.6+.4*Ma(s,i,22));return 1-Jt(r*.6,r,Math.hypot(o-s-r-Ma(s,i,23)*(1-2*r),n-i-r-Ma(s,i,24)*(1-2*r)))}function gu(){let t=new Uint8Array(rn*rn*4),e=a=>Math.round(255*Math.max(0,Math.min(1,a))),o=Pr(du.field),n=Pr(Ed),s=Pr(kd),i=Pr($d);for(let a=0;a<rn;a++)for(let l=0;l<rn;l++){let h=l/rn,m=a/rn,f=(a*rn+l)*4;t[f]=e(.5+(o(h,m)-.5)*du.depth-Sd(h,m)*xa.depth),t[f+1]=e(n(h,m)),t[f+2]=e(s(h,m)),t[f+3]=e(i(h,m))}let r=new qo(t,rn,rn,jo);return r.wrapS=r.wrapT=Ha,r.magFilter=Le,r.minFilter=ls,r.generateMipmaps=!0,r.needsUpdate=!0,r}var nc=[.8,1.45],sc={span:3.2,power:.7,shuffle:7.3},vu=[.1,.35],bo={edge:[.545,.605],inner:.14,low:.5,side:.65,top:.25,light:.09,dark:.055,wash:.05,fine:.3},wu=null;function Ad(t,e){return wu??=gu(),new kt({uniforms:{...t.uniforms,uDetail:{value:wu},uRow:{value:z.rock},uWarm:{value:z.rockwarm},uMoss:{value:z.lawn},uOffset:{value:e.offset}},vertexShader:`
attribute vec4 aLook;
attribute vec3 aGrain;
varying vec3 vP;
varying vec3 vN;
varying vec3 vGrain;
varying vec4 vLook;
${hn}
void main() {
  vP = position + vec3(0.0, ${e.bedrock?"waterSunkAt":"sunkAt"}(position.xz), 0.0);
  vN = normal;
  vGrain = aGrain;
  vLook = aLook;
  gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0);
}`,fragmentShader:`
uniform sampler2D uDetail;
uniform float uRow;
uniform float uWarm;
uniform float uMoss;
uniform float uOffset;
varying vec3 vP;
varying vec3 vN;
varying vec3 vGrain;
varying vec4 vLook;
${yt}
${seasonalSurface}
void main() {
  vec3 N = normalize(vN);
  vec3 w = pow(abs(N), vec3(4.0));
  w /= w.x + w.y + w.z;
  vec4 d = texture2D(uDetail, vGrain.zy) * w.x + texture2D(uDetail, vGrain.xz) * w.y + texture2D(uDetail, vGrain.xy) * w.z;
  float facing = dot(N, uSunDir);
  float direct = uSun * clamp((facing + 0.2) / 1.2, 0.0, 1.0) * poolAt(vP) * shadowSmooth(vP + N * 0.7 + uSunDir * 0.6, 1.0 - smoothstep(${c(vu[0])}, ${c(vu[1])}, facing));
  float sky = max(0.3, 0.55 + 1.7 * smoothstep(-0.05, 0.9, N.y) + 0.5 * dot(N, normalize(vec3(uSunDir.x, 0.0, uSunDir.z))));
  float up = smoothstep(0.0, 0.8, N.y), inner = 1.0 - smoothstep(0.05, 0.6, abs(vLook.y));
  float lit = smoothstep(${c(bo.edge[0])}, ${c(bo.edge[1])}, d.g + (inner - 0.5) * ${c(bo.inner)}) * mix(${c(bo.side)}, 1.0, up);
  float dim = smoothstep(${c(bo.edge[0])}, ${c(bo.edge[1])}, d.b + (0.8 - vLook.x) * ${c(bo.low)}) * mix(1.0, ${c(bo.top)}, up);
  float mottle = lit * ${c(bo.light)} - dim * ${c(bo.dark)} + (d.a - 0.5) * ${c(bo.wash)} + (d.r - 0.5) * ${c(bo.fine)};
  float fire = fireAt(vP, N, 0.35);
  float L = min(uAmb * vLook.x * sky, 0.72) + direct + uOffset + vLook.z + mottle + max(vLook.y, 0.0) * 0.16 + fire * ${c(Ne.rock)};
  vec3 colour = mix(rampAt(uRow, L), rampAt(uWarm, L - min(fire, 1.0) * 0.12), clamp(direct * 2.4 + min(fire * ${c(Ne.stone)}, 0.8), 0.0, 1.0));
  float tuft = vnoise(vP.xz * 0.45 + vP.y * 0.3) * 0.65 + vnoise(vP.xz * 1.1 + 4.0) * 0.35;
  float field = smoothstep(0.35, 0.95, N.y) * 0.6 + tuft * 0.75;
  float mossy = 0.9 * smoothstep(0.0, 0.2, field - mix(1.12, 0.74, vLook.w));
  ${elf?starlitRock:dwarf?`
  ${e.cliff?cliffShader:`float vein=abs(tuft+.12*sin(vP.y*1.14+vP.x*.53)-.55);
  float ore=(1.-smoothstep(.015,.048,vein))*smoothstep(.58,.83,d.g);
  colour=mix(colour*vec3(.59,.75,.88),vec3(.91,.55,.21)*(.57+.48*direct),ore);
  mossy*=.15;`} `:""}
  gl_FragColor = vec4(mix(colour, rampAt(uMoss, L - 0.1 + (tuft - 0.5) * 0.12), mossy), 1.0);
  gl_FragColor.rgb=snowOn(gl_FragColor.rgb,vP,N.y,L,fire);
}`})}function Rd([t,e]){let o=Math.hypot(t,1,e),n=[-t/o,1/o,-e/o],s=Math.hypot(1-n[0]*n[0],n[0]*n[1],n[0]*n[2]),i=[(1-n[0]*n[0])/s,-n[0]*n[1]/s,-n[0]*n[2]/s],r=[i[1]*n[2]-i[2]*n[1],i[2]*n[0]-i[0]*n[2],i[0]*n[1]-i[1]*n[0]];return(a,l,h)=>[a*i[0]+l*n[0]+h*r[0],a*i[1]+l*n[1]+h*r[1],a*i[2]+l*n[2]+h*r[2]]}function kn(t,e,o,n){let s={offset:.1,moss:.5,sink:[.14,.3],rise:1,seed:41,perch:1,near:[],...n},i=so(s.seed),r=s.near.map(({x:y,y:b,z:x,reach:k})=>({centre:[y,b,x],spec:{reach:k}})),a=s.slope&&Rd(s.slope),l=o.map(([y,b,x,k,S=1])=>{let $=pu(i,x,s),E=k===void 0?s.floor??e.height(y,b):null,T=[y,E===null?k:E+$.half[1]*(1-2*i.range(...s.sink)*s.perch),b];return{spec:$,size:x,centre:T,ground:E,shade:S,mesh:mu($,i),tone:i.range(-.035,.035),moss:s.moss*i.range(.3,1)}}),h=l.reduce((y,b)=>y+b.mesh.count,0),m=new Float32Array(h*3),f=new Float32Array(h*3),p=new Float32Array(h*3),u=new Float32Array(h*4),g=[],v=0;for(let y of l){let{spec:b,centre:x,mesh:k}=y,S=Math.cos(b.yaw),$=Math.sin(b.yaw),E=sc.span*b.reach**sc.power,T=[...l,...r].filter(M=>M!==y&&Math.hypot(M.centre[0]-x[0],M.centre[1]-x[1],M.centre[2]-x[2])<b.reach+M.spec.reach*nc[1]),R=y.ground===null?0:Math.max(s.rise,x[1]+b.half[1]*.7-y.ground);for(let M=0;M<k.count;M++){let A=k.pos[M*3],P=k.pos[M*3+1],C=k.pos[M*3+2],G=a?a(A*S-C*$,P,A*$+C*S).map((_,O)=>x[O]+_):[x[0]+A*S-C*$,x[1]+P,x[2]+A*$+C*S],q=k.nor[M*3],it=k.nor[M*3+2],tt=y.shade*(1+Math.min(0,k.edge[M])*.45);R&&(tt*=.5+.5*Jt(0,.55,(G[1]-y.ground)/R));let I=0;for(let _ of T){let O=Math.hypot(G[0]-_.centre[0],G[1]-_.centre[1],G[2]-_.centre[2])/_.spec.reach;I=Math.max(I,1-Jt(nc[0],nc[1],O))}let K=v+M;m.set(G,K*3),f.set(a?a(q*S-it*$,k.nor[M*3+1],q*$+it*S):[q*S-it*$,k.nor[M*3+1],q*$+it*S],K*3),p.set([0,1,2].map(_=>(G[_]-x[_])/E+k.drift[_]*sc.shuffle),K*3),u.set([tt*(1-.5*I),k.edge[M],y.tone,y.moss],K*4)}y.range=[g.length,g.length+k.index.length],y.span=[v,v+k.count];for(let M of k.index)g.push(v+M);v+=k.count}let d=new Ht;d.setAttribute("position",new Wo(m,3)),d.setAttribute("normal",new Wo(f,3)),d.setAttribute("aGrain",new Wo(p,3)),d.setAttribute("aLook",new Wo(u,4)),d.setIndex(g);let w=ao(new At(d,Ad(t,s)));return w.userData={bedrock:!!s.bedrock,index:g,rocks:l.map(({centre:y,spec:b,size:x,range:k,span:S,moss:$})=>({x:y[0],y:y[1],z:y[2],reach:b.reach,size:x,range:k,span:S,moss:$,shown:!0}))},w}function Ps(t,e,o){let n=t.geometry.attributes.aLook;for(let s=e.span[0];s<e.span[1];s++)n.setW(s,o);n.needsUpdate=!0,e.moss=o}function yu(t,e,o,n){let s=t.geometry.attributes.position.array,{index:i}=t.userData,r=1/0;for(let a=e.range[0];a<e.range[1];a+=3){let l=i[a]*3,h=i[a+1]*3,m=i[a+2]*3,f=s[h]-s[l],p=s[h+1]-s[l+1],u=s[h+2]-s[l+2],g=s[m]-s[l],v=s[m+1]-s[l+1],d=s[m+2]-s[l+2],w=n[1]*d-n[2]*v,y=n[2]*g-n[0]*d,b=n[0]*v-n[1]*g,x=f*w+p*y+u*b;if(Math.abs(x)<1e-9)continue;let k=o[0]-s[l],S=o[1]-s[l+1],$=o[2]-s[l+2],E=(k*w+S*y+$*b)/x;if(E<0||E>1)continue;let T=S*u-$*p,R=$*f-k*u,M=k*p-S*f,A=(n[0]*T+n[1]*R+n[2]*M)/x;if(A<0||E+A>1)continue;let P=(g*T+v*R+d*M)/x;P>0&&P<r&&(r=P)}return r}function bu(t,e,o){let{index:n,rocks:s}=t.userData;e.shown=o,t.geometry.setIndex(s.flatMap(i=>i.shown?n.slice(...i.range):[]))}var Ld=largeLand?4:6,Pd=.85,_s=8,_d=.5,Ea=t=>[t.root[0],t.root[2]],zd=([t])=>[t[0],t[2]],Dd=(t,e)=>`${Math.floor(t/on.size)},${Math.floor(e/on.size)}`;function Od({stem:t,at:e=1,offset:o=[0,0,0]}){return[t.root[0]+t.tip[0]*e+o[0],t.root[2]+t.tip[2]*e+o[2]]}function xu(t,e,o,n,s=()=>{}){let i={mesh:t,records:n,first:[...n],stale:!1},r=new Map,a=(f,p)=>`${Math.floor(f/_s)},${Math.floor(p/_s)}`,l=f=>{let[p,u]=o(f),g=a(p,u);r.has(g)||r.set(g,[]),r.get(g).push({record:f,x:p,z:u})},h=f=>{let p=r.get(a(...o(f)));p.splice(p.findIndex(u=>u.record===f),1)},m=([f,p,u])=>{let g=[];for(let v=Math.floor((f-u)/_s);v<=Math.floor((f+u)/_s);v++)for(let d=Math.floor((p-u)/_s);d<=Math.floor((p+u)/_s);d++)g.push(...r.get(`${v},${d}`)??[]);return g};return n.forEach(l),i.scan=(f,p)=>{const found=[];if(p){for(const u of m(p))if(f(u.x,u.z,u.record))found.push(u.record)}else{for(const bucket of r.values())for(const u of bucket)if(f(u.x,u.z,u.record))found.push(u.record)}return found},i.take=(f,p)=>{let u=i.scan(f,p);return i.drop(u),u},i.drop=f=>{if(!f.length)return;let p=new Set(f),u=[],g=[];for(let v of i.records)(p.has(v)?g:u).push(v);if(g.length){i.records=u,i.stale=!0;for(let v of g)h(v),s(v,!1)}},i.give=f=>{if(f.length){i.records=i.records.concat(f),i.stale=!0;for(let p of f)l(p),s(p,!0)}},i.reset=()=>{let f=new Set(i.records),p=new Set(i.first);i.drop(i.records.filter(u=>!p.has(u))),i.give(i.first.filter(u=>!f.has(u)))},i.flush=()=>{i.stale&&(t.geometry.dispose(),t.geometry=e(i.records),i.stale=!1)},i}function ka(t,e,o,n,s){
 if(e===hu||e===Hl){
   const pages=plantPages(_t,ao,t,e,n,e===hu);
   const bank=xu(pages.mesh,e,o,n,s);
   bank.flush=()=>{if(bank.stale){pages.sync(bank.records);bank.stale=false}};
   return bank;
 }
 let i=ao(new At(e(n),t));return i.frustumCulled=!1,xu(i,e,o,n,s)}var Mu=(t,e)=>ka(Di(t),o=>zi(o,Ld),Ea,e),Eu=(t,e)=>ka(Ii(t,!0),Hi,Od,e),ku=(t,e,o)=>ka(fu(t),hu,Ea,o,(n,s)=>s?e.block(n.root[0],n.root[2],n.foot,n):e.unblock(n.root[0],n.root[2],n)),$u=(t,e)=>ka(Ii(t),Hi,({stem:o})=>Ea(o),e),Tu=(t,e,o)=>ka(Nl(t),Hl,zd,o,(n,s)=>s?e.block(n[0][0],n[0][2],n[1]*_d,n):e.unblock(n[0][0],n[0][2],n));function Su(t,e,o,n,s,i){let r=Di(t,i),a=new Map,l=u=>{let g=zi(u,o);return g.boundingSphere=new Wc(new Nt,on.size*Math.SQRT1_2+on.reach),g},h=u=>{let g=new Map;for(let v of u){let d=Dd(...Ea(v));g.has(d)||g.set(d,[]),g.get(d).push(v)}return g};function m(u,g){let[v,d]=u.split(",").map(Number),w=new At(l(g),r);w.position.set((v+.5)*on.size,0,(d+.5)*on.size),w.renderOrder=-1,a.set(u,xu(w,l,Ea,g,s)),n(w)}let f=()=>[...a.values()],p=u=>u?f().filter(({mesh:g})=>Math.abs(g.position.x-u[0])<on.size/2+u[2]&&Math.abs(g.position.z-u[1])<on.size/2+u[2]):f();for(let[u,g]of h(e))m(u,g);for(let u of e)s(u,!0);return{scan:(u,g)=>p(g).flatMap(v=>v.scan(u,g)),take:(u,g)=>p(g).flatMap(v=>v.take(u,g)),drop(u){for(let[g,v]of h(u))a.get(g)?.drop(v)},give(u){for(let[g,v]of h(u))a.has(g)?a.get(g).give(v):(m(g,v),a.get(g).first=[])},reset:()=>f().forEach(u=>u.reset()),flush:()=>f().forEach(u=>u.flush())}}function Au(t,e){let o=e.flatMap(a=>a.userData.rocks.map(l=>({mesh:a,rock:l}))),n=[...o],s=new Map(o.map(a=>[a,a.rock.moss])),i=(a,l)=>{for(let{mesh:h,rock:m}of a)m.shown!==l&&(bu(h,m,l),!m.host&&(l?t.block(m.x,m.z,m.reach*Pd,m):t.unblock(m.x,m.z,m)))},r={ball:a=>a.rock,ray:(a,l,h)=>yu(a.mesh,a.rock,l,h),scan:a=>o.filter(l=>l.rock.shown&&a(l.rock.x,l.rock.z,l)),take(a){let l=r.scan(a);return i(l,!1),l},drop:a=>i(a,!1),give(a){for(let l of a)o.includes(l)||o.push(l);i(a,!0)},reset(){i(o.filter(a=>!n.includes(a)),!1),i(n.filter(a=>!a.rock.shown),!0);for(let[a,l]of s)a.rock.moss!==l&&Ps(a.mesh,a.rock,l)},flush(){}};return r}var Nd={bedrock:true,offset:.06,moss:.25,tall:[.7,1],grid:8,seed:43},Lu={offset:.08,moss:.7,power:[2.2,3],lump:.22,seed:41},Hd={offset:.2,moss:.2,tall:[.38,.55],top:[.5,.8],sink:[.25,.4],grid:8,seed:47},Pu={offset:.2,moss:.12,power:[2.2,3],lump:.2,sink:[.3,.5],rise:.3,grid:5,seed:53},Id=.4,Bd=.25;function Fd({rnd:t,terrain:e}){let o=[];for(let n of ii.rows)for(let[s,i]of Ro(e.outline,ii.step*(largeLand?1.18:1))){if(t()>n.chance)continue;let r=s+t.gauss(1.2),a=i+t.gauss(1.2),l=t.range(...n.depth),h=ra(e,r,a,l),m=sr(e,r,a,l),f=t.range(...n.size)*(t()<n.hero?1.6:1),p=f*t.range(...n.bury);o.push([h[0]-m[0]*p,h[2]-m[2]*p,f,h[1]-m[1]*p,n.shade])}return o}function _u(t,e,o,n,s,i){t.terrain.edge(o,n)>1&&!t.plot.solid(o,n,.4)&&dn(t,e,o,n,s,i)}function Cd(t,e){let{rnd:o,terrain:n,plot:s}=t,i=[],r=(a,l,h)=>{n.edge(a,l)<2+h||s.solid(a,l,h*.5)||(i.push([a,l,h]),s.block(a,l,h))};for(let[a,l,h]of brook||throne||elf||yun||nocturne?[]:willow?[[17,137,4],[70,66,3],[195,76,4],[114,241,3],[273,154,4],[165,132,2]]:c0){r(a,l,h);let m=o()*6.2832;for(let f=0,p=o.int(2,4);f<p;f++){let u=m+f*2.2+o.gauss(.3),g=h*o.range(.42,.7),v=h*o.range(.95,1.25)+g*.6;r(a+Math.cos(u)*v,l+Math.sin(u)*v,g)}for(let f=0,p=o.int(1,3);f<p;f++){let u=o()*6.2832,g=h*o.range(1.3,1.9);r(a+Math.cos(u)*g,l+Math.sin(u)*g,h*o.range(.22,.34))}for(let f=0;f<5;f++){let p=m+f*1.26+o.gauss(.2),u=h*o.range(1.1,1.4);_u(t,e,a+Math.cos(p)*u,l+Math.sin(p)*u,o.range(3.5,6),o()<.5?z.lawn:z.rim)}}return i}function Ru({rnd:t,plot:e,terrain:o},n,s,i){let{trail:r}=o,a=[];for(let l=n*80;a.length<n&&l>0;l--){let[h,m]=t.pick(r.track),f=h+t.gauss(4),p=m+t.gauss(4),u=r.at(f,p),g=i();u<s[0]||u>s[1]||u<s[2]&&t()>s[3]||!e.free(f,p,g)||(a.push([f,p,g]),e.block(f,p,g*.7))}return a}function Gd(t,e){let{rnd:o,terrain:n}=t,{track:s}=n.trail;for(let i=1;i<s.length-1;i+=2){let r=s[i-1],a=s[i+1],l=i%4===1?1:-1,h=Math.hypot(a[0]-r[0],a[1]-r[1])||1,m=-(a[1]-r[1])/h*l,f=(a[0]-r[0])/h*l,[p,u]=s[i];for(let g=0;g<24&&n.trail.at(p,u)<Id;g++)p+=m*.5,u+=f*.5;_u(t,e,p,u,o.range(3,5.2),o()<.6?z.lawn:z.fern)}}function zu({light:t,terrain:e},o,n){return kn(t,e,Cd(o,n),Lu)}function Du({light:t,terrain:e},o){return kn(t,e,ranges||yun||nocturne?[]:Fd(o),Nd)}function Ou({light:t,terrain:e},o,n){let{rnd:s}=o,i=Ru(o,l0,[-2.4,-.9,-9,1],()=>s.range(1.1,1.9)),r=Ru(o,_n.pebbles,[-2.2,.2,-9,1],()=>s.range(.45,1.1));return Gd(o,n),[kn(t,e,i,Hd),kn(t,e,r,Pu)]}function Nu({light:t,terrain:e},o,n,s,i,r,kind){if((dwarf||elf)&&kind&&kind!=="ore")return ao(outcrop(_t,Ad(t,{offset:.02,cliff:true}),e,o,n,s,i,r,kind));let a=r?.host?{floor:r.y,slope:r.slope,perch:Bd,near:[r.host.rock]}:{};return kn(t,e,[[o,n,s]],{...s<2?Pu:Lu,grid:s<2?6:s<4?10:16,seed:i,...a})}var Ud=0,jd=1,Hu=["white","yellow","violet","pink"];function Iu(t,e){let o=new So(2,2),n=new Ao;n.index=o.index,n.setAttribute("position",o.attributes.position);for(let[s,i,r]of t)n.setAttribute(s,new no(new Float32Array(r),i));return n.instanceCount=e,n}function Wd(t,e,o,n){let s=[],i=[],r=[],a=(f,p,u,g)=>{s.push(p,e.height(p,u)+g,u),i.push(n()*6.2832,n.range(.25,.6),n.range(3,9),n.range(.5,1.1)),r.push(f)},{box:l}=e;for(;r.length<o.LIFE.fireflies;){let f=n.range(l.x0,l.x1),p=n.range(l.z0,l.z1),u=e.edge(f,p);u>-22&&u<12&&a(Ud,f,p,n.range(3,24))}for(let f=0;f<o.LIFE.motes;f++)a(jd,o.POOL.centre[0]+n.gauss(36),o.POOL.centre[1]+n.gauss(26),n.range(1,5));let h=new kt({uniforms:{...t.uniforms,uRow:{value:z.spark}},transparent:!0,depthWrite:!1,blending:cs,vertexShader:`
attribute vec3 aHome;
attribute vec4 aSeed;
attribute float aKind;
varying vec2 vQ;
varying vec2 vLife;
${fieldShader}
${yt}
void main() {
  float t = uTime * aSeed.y + aSeed.x;
  vec3 at = aHome;
  float power = 0.0, size = 0.0;
  if (aKind < 0.5) {
    at += vec3(sin(t) * aSeed.z, sin(t * 1.7 + aSeed.x) * 2.0, cos(t * 0.8 + aSeed.x * 2.0) * aSeed.z);
    power = uGlow * smoothstep(0.15, 0.85, uDusk) * (0.65 + 0.35 * sin(uTime * aSeed.w + aSeed.x * 3.0));
    size = 7.5;
  } else {
    float rise = fract(uTime * 0.035 * aSeed.w + aSeed.x);
    at += vec3(uPoolShift.x + sin(t * 0.6) * 2.5, rise * 20.0, uPoolShift.y + cos(t * 0.5) * 2.5);
    power = 0.42 * uGlow * smoothstep(0.55, 0.9, poolAt(at)) * smoothstep(0.0, 0.15, rise) * (1.0 - smoothstep(0.75, 1.0, rise)) * smoothstep(-0.3, 0.8, sin(uTime * 2.2 * aSeed.w + aSeed.x * 9.0));
    size = 0.5;
  }
  at.y += soilHeightAt(aHome.xz);
  if(insideStructure(at))power=0.;
  vec3 Pv = (viewMatrix * vec4(at, 1.0)).xyz;
  Pv.xy += position.xy * size;
  gl_Position = uPass > 0.5 || power < 0.01 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * vec4(Pv, 1.0);
  vQ = position.xy;
  vLife = vec2(aKind, power);
}`,fragmentShader:`
uniform float uRow;
varying vec2 vQ;
varying vec2 vLife;
${yt}
void main() {
  float r = length(vQ);
  float core = vLife.x < 0.5 ? 1.0 - smoothstep(0.04, 0.1, r) : 1.0 - smoothstep(0.3, 1.0, r);
  float halo = vLife.x < 0.5 ? pow(max(1.0 - r, 0.0), 2.4) * 0.45 : 0.0;
  gl_FragColor = vec4((rampAt(uRow, 0.56) * core + rampAt(uRow, 0.24) * halo * 1.7) * vLife.y, 1.0);
}`}),m=new At(Iu([["aHome",3,s],["aSeed",4,i],["aKind",1,r]],r.length),h);return m.frustumCulled=!1,m.renderOrder=2,m}function qd(t,e,o,n){let s=[],i=[],r=[],a=[...o.DAISIES,...o.LAVENDER];for(let m=0;m<o.LIFE.butterflies;m++){let[f,p]=a[m*5%a.length],u=[f,e.height(f,p)+n.range(6,10),p],g=[n()*6.2832,n.range(.3,.5),n.range(8,15),n.range(.8,1.2)];for(let v of[-1,1])s.push(...u),i.push(...g),r.push(v,z[Hu[m%Hu.length]])}let l=new kt({uniforms:{...t.uniforms},side:we,alphaToCoverage:!0,vertexShader:`
attribute vec3 aHome;
attribute vec4 aSeed;
attribute vec2 aWing;
varying vec2 vQ;
varying vec2 vTone;
${fieldShader}
${yt}
vec3 pathAt(float t) {
  return aHome + vec3(sin(t) * aSeed.z, sin(t * 2.3) * 1.6 + sin(t * 5.1) * 0.5, cos(t * 0.7 + aSeed.x) * aSeed.z * 0.8);
}
void main() {
  float t = uTime * aSeed.y + aSeed.x;
  vec3 at = pathAt(t);
  vec3 ahead = normalize(pathAt(t + 0.05) - at + vec3(1e-4, 0.0, 0.0));
  vec3 across = normalize(cross(vec3(0.0, 1.0, 0.0), ahead));
  float flap = 0.2 + 1.0 * (0.5 + 0.5 * sin(uTime * 11.0 * aSeed.w + aSeed.x * 7.0));
  vec3 reach = across * cos(flap) * aWing.x + vec3(0.0, 1.0, 0.0) * sin(flap);
  vec2 q = position.xy * 0.5 + 0.5;
  vec3 P = at + vec3(0.,soilHeightAt(aHome.xz),0.) + reach * q.x * 2.4 + ahead * (q.y - 0.5) * 2.3;
  // Test both wing tips together, so neither wing is left floating behind a wall.
  vec3 centre=at+vec3(0.,soilHeightAt(aHome.xz),0.);
  vec3 tip=across*cos(flap)*2.4;
  bool blocked=insideStructure(centre)||insideStructure(centre+tip)||insideStructure(centre-tip)
    ||insideStructure(centre+ahead*1.2)||insideStructure(centre-ahead*1.2);

  gl_Position = blocked || uPass > 0.5 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * viewMatrix * vec4(P, 1.0);
  vQ = q;
  vTone = vec2(aWing.y, uAmb + uSun * 0.9 * poolAt(at) + 0.08);
}`,fragmentShader:`
varying vec2 vQ;
varying vec2 vTone;
${yt}
void main() {
  float fore = 1.0 - length((vQ - vec2(0.52, 0.66)) / vec2(0.48, 0.32));
  float hind = 1.0 - length((vQ - vec2(0.4, 0.27)) / vec2(0.38, 0.26));
  float inside = max(fore, hind);
  float cover = clamp(inside / max(fwidth(inside), 1e-4), 0.0, 1.0);
  if (cover < 0.01) discard;
  float body = 1.0 - smoothstep(0.04, 0.1, vQ.x);
  gl_FragColor = vec4(rampAt(vTone.x, vTone.y - 0.5 * body - 0.14 * smoothstep(0.25, 0.0, inside)), cover);
}`}),h=new At(Iu([["aHome",3,s],["aSeed",4,i],["aWing",2,r]],r.length/2),l);return h.frustumCulled=!1,h}function Bu(t,e,o){let n=so(19);return[Wd(t,e,o,n),qd(t,e,o,n)]}var bt={tall:.85,wide:1.1,card:1.3,base:-.04,ahead:.2,width:[.28,.4],peak:.45,crown:[2.4,1.3,.6,.6],round:[.02,.24],swirl:[.22,.1],gain:1.9,streaks:[7,1.4],rise:2.6,erode:[.3,1.25],lick:[.9,.78,.36,.07,.35],curl:[.9,1.1],bands:[.08,.2,.36,.55],soft:.035,tone:[.4,.56,.72,.86,1],breath:[.12,.08]},$a={count:40,rate:[.26,.2],birth:[.45,.8],core:.09,rise:[.9,.8],spread:[.1,.5],wobble:.08,size:.012,big:[.9,1.6],glow:2.4,streak:.75,long:3.2,fade:[.12,.55],cool:[.95,.5],twinkle:.35,alpha:.95,power:.8,day:.3},_r={size:1.7,rise:.4,power:.38},Dt={from:.88,tall:3,wide:1.9,puffs:9,rate:.11,climb:[.87,1],size:[.16,.4],sway:[.12,.22],edge:[.4,1],curl:[.4,3,.3],life:[.08,.25,.9],cone:[.24,.36],foot:.3,alpha:.85,tint:.06,grey:[.1,.4]},xo={sky:.5,sun:.2,fire:.25,mottle:.12,dark:.5,coals:[.62,.78],core:.35,glow:.9,alpha:.9,edge:[.55,1]};function Fu(t){return new kt({uniforms:{...t.uniforms},transparent:!0,depthWrite:!1,vertexShader:ac(!0),fragmentShader:`
varying vec2 vQ;
varying float vGrain;
${yt}
void main() {
  float h = vQ.y, dense = 0.0;
  vec2 at = vec2(vQ.x * ${c(Dt.wide/2)}, h * ${c(Dt.tall)});
  if (abs(at.x) > ${c(Dt.cone[0])} + ${c(Dt.cone[1])} * at.y) discard;
  float edge = (vnoise(at * ${c(Dt.curl[1])} + vec2(0.0, -uTime * ${c(Dt.curl[2])})) - 0.5) * ${c(Dt.curl[0])};
  for (int i = 0; i < ${Dt.puffs}; i++) {
    float k = float(i), age = fract(uTime * ${c(Dt.rate)} + k / ${c(Dt.puffs)} + vGrain), r = ${c(Dt.size[0])} + ${c(Dt.size[1])} * age;
    float y = pow(age, ${c(Dt.climb[1])}) * ${c(Dt.tall*Dt.climb[0])};
    if (abs(at.y - y) > r * 1.3) continue;
    vec2 c = vec2((sin(k * 2.4 + vGrain * 6.0 + age * 3.0) * ${c(Dt.sway[0])} + (fract(k * 0.37 + vGrain) - 0.5) * ${c(Dt.sway[1])}) * age, y);
    dense = max(dense, (1.0 - smoothstep(${c(Dt.edge[0])}, ${c(Dt.edge[1])}, length(at - c) / r + edge)) * smoothstep(0.0, ${c(Dt.life[0])}, age) * (1.0 - smoothstep(${c(Dt.life[1])}, ${c(Dt.life[2])}, age)));
  }
  float alpha = dense * smoothstep(0.0, ${c(Dt.foot)}, at.y) * ${c(Dt.alpha)};
  if (alpha < 0.004) discard;
  vec3 grey = mix(rampAt(${c(z.daisy)}, 0.0), rampAt(${c(z.soil)}, ${c(Dt.grey[0])} + ${c(Dt.grey[1])} * uAmb), 0.55);
  gl_FragColor = vec4(mix(rampAt(${c(z.fire)}, 0.42), grey, smoothstep(0.0, ${c(Dt.tint)}, h)), alpha);
}`})}function Cu(t){return new kt({uniforms:{...t.uniforms},transparent:!0,depthWrite:!1,vertexShader:`
attribute vec3 aLook;
varying vec3 vP;
varying vec3 vLook;
${yt}
void main() {
  vP = position + vec3(0.,soilHeightAt(position.xz),0.);
  vLook = aLook;
  gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0);
}`,fragmentShader:`
varying vec3 vP;
varying vec3 vLook;
${yt}
void main() {
  float r = vLook.x;
  float fire = min(fireAt(vP, vec3(0.0, 1.0, 0.0), 0.6), 1.0);
  float mottle = vnoise(vP.xz * 1.6) * 0.6 + vnoise(vP.xz * 4.1 + 7.0) * 0.4;
  float L = uAmb * ${c(xo.sky)} + uSun * poolAt(vP) * ${c(xo.sun)} + fire * ${c(xo.fire)} + (mottle - 0.5) * ${c(xo.mottle)};
  vec3 soot = rampAt(${c(z.soil)}, L * ${c(xo.dark)});
  float coal = (1.0 - smoothstep(0.0, ${c(xo.core)}, r)) * smoothstep(${c(xo.coals[0])}, ${c(xo.coals[1])}, vnoise(vP.xz * 3.2 + vec2(uTime * 0.07, 0.0)));
  vec3 colour = mix(soot, rampAt(${c(z.fire)}, 0.55 + 0.25 * coal), coal * ${c(xo.glow)});
  gl_FragColor = vec4(colour, (1.0 - smoothstep(${c(xo.edge[0])}, ${c(xo.edge[1])}, r)) * ${c(xo.alpha)});
}`})}var ac=(t,e=0)=>`
attribute vec4 aAt;
attribute vec2 aForm;
varying vec2 vQ;
varying float vGrain;
varying float vBreath;
${yt}
void main() {
  vec3 Pv = (viewMatrix * vec4(aAt.xyz + vec3(0.,soilHeightAt(aAt.xz),0.), 1.0)).xyz;
  vec2 q = position.xy;
  Pv.xy += ${t?"vec2(q.x * aForm.x * 0.5, (q.y * 0.5 + 0.5) * aAt.w)":"q * aAt.w"};
  Pv.z += aAt.w * ${c(e)};
  gl_Position = uPass > 0.5 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * vec4(Pv, 1.0);
  vQ = ${t?"vec2(q.x, q.y * 0.5 + 0.5)":"q"};
  vGrain = aForm.y;
  vBreath = vnoise(vec2(uTime * ${c(Ne.pace)}, aAt.x * ${c(Ne.seed)}));
}`;function Gu(t){let[e,o,n,s]=bt.bands,[i,r,a,l,h]=bt.tone,m=(f,p)=>`smoothstep(${c(p-bt.soft)}, ${c(p+bt.soft)}, ${f})`;return new kt({uniforms:{...t.uniforms},transparent:!0,depthWrite:!1,vertexShader:ac(!0,bt.ahead/bt.card),fragmentShader:`
varying vec2 vQ;
varying float vGrain;
varying float vBreath;
${yt}
float fbm(vec2 p) {
  return vnoise(p) * 0.65 + vnoise(p * 2.13 + 17.3) * 0.35;
}
void main() {
  float t = uTime + vGrain * 17.0;
  float grow = 1.0 + (vBreath - 0.5) * ${c(bt.breath[0])}, thin = 1.0 - (vBreath - 0.5) * ${c(bt.breath[1])};
  vec2 p = vec2(vQ.x * ${c(bt.wide/2)} / thin, vQ.y * ${c(bt.card)} / grow);
  vec2 w = vec2(fbm(vec2(p.x * 2.4, p.y * 1.8 - t * 1.2)), fbm(vec2(p.x * 2.4 + 5.2, p.y * 1.8 - t * 1.2 + 3.7))) - 0.5;
  vec2 q = p + w * vec2(${c(bt.swirl[0])}, ${c(bt.swirl[1])}) * smoothstep(0.0, 0.4, p.y);
  float y = clamp(q.y, 0.0, 1.0), x = q.x / (${c(bt.width[0])} * (1.0 - ${c(bt.width[1])} * y)), x2 = x * x;
  float crown = 1.0 - abs(vnoise(vec2(x * ${c(bt.crown[0])} + vGrain * 9.0, t * ${c(bt.crown[1])})) * 2.0 - 1.0);
  float top = (1.0 - ${c(bt.peak)} * x2) * (${c(bt.crown[2])} + ${c(bt.crown[3])} * crown);
  float body = max(1.0 - x2, 0.0) * pow(clamp(1.0 - y / top, 0.0, 1.0), 0.8) * smoothstep(${c(bt.round[0])}, ${c(bt.round[1])}, q.y);
  float F = body * ${c(bt.gain)} - fbm(vec2(q.x * ${c(bt.streaks[0])}, q.y * ${c(bt.streaks[1])} - t * ${c(bt.rise)})) * mix(${c(bt.erode[0])}, ${c(bt.erode[1])}, y);
  float beat = t * ${c(bt.lick[0])} + vGrain, phase = fract(beat), luck = hash21(vec2(floor(beat), vGrain * 31.0));
  vec2 drop = (q - vec2(w.x * 0.3, ${c(bt.lick[1])} + phase * ${c(bt.lick[2])})) / (${c(bt.lick[3])} * (1.0 - 0.5 * phase) * vec2(1.0, 1.8));
  float side = luck > 0.67 ? 1.0 : -1.0;
  F = max(F, min(1.0 - length(drop), length(drop - vec2(0.45 * side, -0.3)) - 0.78) * ${c(bt.bands[2]*2)} * (1.0 - phase) * smoothstep(0.0, 0.12, phase) * step(${c(bt.lick[4])}, luck));
  float alpha = smoothstep(0.0, ${c(bt.soft*1.4)}, F);
  if (alpha < 0.01) discard;
  float n = fbm(vec2(q.x * 4.0 + 2.0, q.y * 2.4 - t * ${c(bt.rise*.8)}) + w * 2.0);
  float core = min(F, ${c(bt.curl[0])}) - n * n * ${c(bt.curl[1])};
  float L = ${c(i)} + ${c(r-i)} * ${m("F",e)} + ${c(a-r)} * ${m("F",o)} + ${c(l-a)} * ${m("core",n)} + ${c(h-l)} * ${m("core",s)};
  gl_FragColor = vec4(rampAt(${c(z.fire)}, L), alpha);
}`})}function Uu(t){let e=$a;return new kt({uniforms:{...t.uniforms},transparent:!0,depthWrite:!1,premultipliedAlpha:!0,vertexShader:`
attribute vec4 aAt;
attribute vec2 aForm;
varying vec2 vQ;
varying float vLife;
varying float vHeat;
${yt}
vec3 path(float phase, float u, float g, float h) {
  float a = u * 39.7 + g * 6.2832, born = h * mix(${c(e.birth[0])}, ${c(e.birth[1])}, fract(u * 5.3 + g * 0.7));
  float lift = h * (${c(e.rise[0])} + ${c(e.rise[1])} * fract(u * 9.1 + g * 0.3)) * (1.0 - (1.0 - phase) * (1.0 - phase));
  float drift = h * (${c(e.core)} * sqrt(fract(u * 3.7 + g * 1.3)) + (${c(e.spread[0])} + ${c(e.spread[1])} * fract(u * 7.9 + g)) * pow(phase, 1.3));
  float wob = sin(uTime * 2.3 + u * 23.0) * ${c(e.wobble)} * h * phase;
  return aAt.xyz + vec3(0.,soilHeightAt(aAt.xz),0.) + vec3(cos(a) * drift + wob, born + lift, sin(a) * drift - wob);
}
void main() {
  float u = aForm.y, g = aForm.x, h = aAt.w;
  float phase = fract(uTime * (${c(e.rate[0])} + ${c(e.rate[1])} * fract(u * 7.13 + g)) + u * 0.618 + g * 0.37);
  vec3 Pv = (viewMatrix * vec4(path(phase, u, g, h), 1.0)).xyz;
  vec2 dir = Pv.xy - (viewMatrix * vec4(path(max(phase - 0.02, 0.0), u, g, h), 1.0)).xy;
  vec2 along = length(dir) > 1e-5 ? normalize(dir) : vec2(0.0, 1.0), q = position.xy;
  float pick = fract(u * 11.3 + g * 3.1), size = h * ${c(e.size*e.glow)} * (0.6 + 0.8 * pick) * (pick > ${c(e.big[0])} ? ${c(e.big[1])} : 1.0) * (1.0 - 0.55 * phase);
  float stretch = step(${c(e.streak)}, fract(u * 13.7 + g)) * ${c(e.long-1)} * (1.0 - phase) * (1.0 - phase);
  Pv.xy += (along * q.y * (1.0 + stretch) + vec2(along.y, -along.x) * q.x) * size;
  gl_Position = uPass > 0.5 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * vec4(Pv, 1.0);
  vQ = q;
  vHeat = 1.0 - phase;
  vLife = smoothstep(0.0, ${c(e.fade[0])}, phase) * (1.0 - smoothstep(${c(e.fade[1])}, 1.0, phase)) * (1.0 - ${c(e.twinkle)} * smoothstep(0.35, 0.9, phase) * (0.5 + 0.5 * sin(uTime * 13.0 + u * 41.0)));
}`,fragmentShader:`
varying vec2 vQ;
varying float vLife;
varying float vHeat;
${yt}
void main() {
  float r = length(vQ);
  if (r > 1.0) discard;
  float core = 1.0 - smoothstep(${c(.7/e.glow)}, ${c(1.3/e.glow)}, r), halo = (1.0 - r) * (1.0 - r);
  vec3 hot = rampAt(${c(z.fire)}, ${c(e.cool[1])} + ${c(e.cool[0]-e.cool[1])} * vHeat);
  gl_FragColor = vec4((hot * core + rampAt(${c(z.fire)}, 0.6) * halo * ${c(e.power)} * mix(${c(e.day)}, 1.0, uGlow)) * vLife, core * vLife * ${c(e.alpha)});
}`})}function ju(t){return new kt({uniforms:{...t.uniforms},transparent:!0,depthWrite:!1,blending:cs,vertexShader:ac(!1),fragmentShader:`
varying vec2 vQ;
varying float vGrain;
varying float vBreath;
${yt}
void main() {
  float r = length(vQ);
  if (r > 1.0) discard;
  gl_FragColor = vec4(rampAt(${c(z.fire)}, 0.6) * (1.0 - r) * (1.0 - r) * ${c(_r.power)} * (0.85 + 0.3 * vBreath) * uGlow, 1.0);
}`})}var de={foot:1.35,lawn:.72,plants:1.9,mow:[1.1,3.2],cap:[.3,1.5],reach:2.4,rise:.55,wet:7.5,most:qa},Yn=6.2832,Wu=[.7071,.7071],Oo={gap:1.02,size:[.24,.32],front:.8,big:[.44,.52],out:1.08,chance:.75,wobble:.06,aim:-1.75,spread:.45},Kd={offset:.16,moss:.05,power:[2.2,3],lump:.2,sink:[.3,.45],rise:.3,grid:7},ce={count:5,foot:[.52,.64],inner:[.06,.14],lift:[.03,.06],thick:[.09,.11],jitter:.18,round:[8,11],split:.5,arc:3.6,wobble:.12,sink:.4,taper:.85,rings:6,reach:.6,margin:1.2,least:.3},Ae={reach:.82,rings:5,sides:24,lift:.07};function Yd(t,e,o,n,s){let i=s*(Oo.size[0]+Oo.size[1]),r=Math.max(7,Math.round(Yn*s/(i*Oo.gap))),a=t()*Yn,l=t()<Oo.chance?Oo.aim+t.gauss(Oo.spread):null,h=Array.from({length:r},(f,p)=>a+p/r*Yn+t.gauss(.12)),m=l===null?-1:h.reduce((f,p,u)=>Math.abs(Math.atan2(Math.sin(p-l),Math.cos(p-l)))<Math.abs(Math.atan2(Math.sin(h[f]-l),Math.cos(h[f]-l)))?u:f,0);return h.map((f,p)=>{let u=Math.cos(f)*Wu[0]+Math.sin(f)*Wu[1],g=p===m,v=s*(g?t.range(...Oo.big):t.range(...Oo.size)*(u>.5?Oo.front:1)),d=s*(g?Oo.out:1+t.gauss(Oo.wobble));return[o+Math.cos(f)*d,n+Math.sin(f)*d,v]})}function Vd(t,e){let o=t.int(...ce.round),n=t()*Yn,s=e?ce.arc:Yn,i=e?o-1:o;return Array.from({length:o},(r,a)=>{let l=n+a/i*s,h=t.range(1-ce.wobble,1+ce.wobble);return[Math.cos(l)*h,Math.sin(l)*h]})}function Qd(t,e,o,n,s,i){return t.reduce((r,[a,l,h])=>{let m=(a-e)*n+(l-o)*s,f=Math.abs((a-e)*s-(l-o)*n),p=h*ce.margin+i;return m>0&&f<p?Math.min(r,m-Math.sqrt(p*p-f*f)):r},1/0)}function Xd(t,e,o,n,s,i,r){let a=t()*Yn;return Array.from({length:ce.count},(l,h)=>{let m=a+h/ce.count*Yn+t.gauss(ce.jitter),f=Math.cos(m),p=Math.sin(m),u=i*t.range(...ce.foot),g=i*t.range(...ce.thick),v=i*t.range(...ce.inner),d=i*t.range(...ce.lift),w=t()<ce.split,y=Math.max(i*ce.least,Math.min(u,Qd(r,o,s,f,p,g))),b=o+f*y,x=s+p*y;return{from:[b,e.height(b,x)+g*(1-ce.sink),x],to:[o+f*v,n+g+d,s+p*v],r:g,split:w,outline:Vd(t,w)}})}function qu(t,e,o){let n=Math.min(1,Math.max(0,(e-de.mow[0])/(de.mow[1]-de.mow[0]))),s=Math.hypot(...t.tip),i=o*(de.cap[0]+(de.cap[1]-de.cap[0])*n*n*(3-2*n));if(n>=1||s<=i*1.02)return null;let r=i/s;return{...t,tip:t.tip.map(a=>a*r),width:t.width*r**.25,grown:(t.grown??1)*r}}function Ku(t,e,o,n,s,i){let r=so(i),a=e.height(o,n),l=Yd(r,e,o,n,s),h=kn(t,e,l,{...Kd,seed:i}),m=s*bt.tall*r.range(.94,1.06),f=Xd(r,e,o,a,n,s,l),p={at:[o,a+s*bt.base,n],tall:m,wide:m*bt.wide,grain:r()*97};return{x:o,z:n,y:a,size:s,born:i,foot:s*de.foot,rocks:h,logs:f,flame:p,light:[o,a+s*de.rise,n,s*de.reach]}}var ge={amb:.8,sky:[.62,.38,.4],wrap:.25,rim:.42,graze:[.15,.85],lift:.09,edge:[.04,.24],knee:.46,top:.72},zr={stroke:.5,streak:.06,patch:[.12,.12]},cn={base:.62,light:.32,grain:.1,fibre:[36,1.5],rings:4.5,ring:.08,rim:.84,wobble:.1},ne={char:[.42,.55],edge:.24,scorch:[.16,.4],coal:[0,.08],ash:[.68,.76],dust:[.12,.2],scales:[3,2.5],seam:[.1,.18],warp:.35,hot:[.55,.92],cap:[.62,.2]},Mo={tint:.5,top:.62,lit:[.3,.36],soot:.7,crack:[.6,.3],heat:[.72,.95,.3,.45],glow:.3},Zd=`(${c(Ne.flicker[0])} + ${c(Ne.flicker[1])} * vnoise(vec2(uTime * ${c(Ne.pace)}, vLook.w * ${c(Ne.seed)})))`;function Yu(t){return new kt({uniforms:{...t.uniforms,uBark:{value:As()}},vertexShader:`
attribute vec4 aLook;
attribute vec2 aBark;
varying vec3 vP;
varying vec3 vN;
varying vec4 vLook;
varying vec2 vBark;
${yt}
void main() {
  vP = position + vec3(0.,soilHeightAt(position.xz),0.);
  vN = normal;
  vLook = aLook;
  vBark = aBark;
  gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0);
}`,fragmentShader:`
uniform sampler2D uBark;
varying vec3 vP;
varying vec3 vN;
varying vec4 vLook;
varying vec2 vBark;
${yt}
float seams(vec2 p) {
  vec2 i = floor(p), g = fract(p);
  float d1 = 8.0, d2 = 8.0;
  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 o = vec2(float(x), float(y)), c = o + vec2(hash21(i + o), hash21(i + o + 19.7)) - g;
      float d = dot(c, c);
      d2 = d < d1 ? d1 : min(d2, d);
      d1 = min(d1, d);
    }
  }
  return sqrt(d2) - sqrt(d1);
}
void main() {
  vec3 N = normalize(vN), low = normalize(vec3(uSunDir.x, 0.0, uSunDir.z));
  float t = vLook.x, kind = vLook.z, pulse = ${Zd};
  float shade = shadowAt(vP + N * 0.3 + uSunDir * 0.4);
  float direct = uSun * clamp((dot(N, uSunDir) + ${c(ge.wrap)}) / ${c(1+ge.wrap)}, 0.0, 1.0) * poolAt(vP) * shade;
  float rim = uDusk * uSun * ${c(ge.rim)} * shade * smoothstep(${c(ge.graze[0])}, ${c(ge.graze[1])}, dot(N, low));
  float sky = ${c(ge.sky[0])} + ${c(ge.sky[1])} * max(N.y, 0.0) + ${c(ge.sky[2])} * max(0.0, dot(N, low));
  float L = uAmb * ${c(ge.amb)} * sky + direct + rim + ${c(ge.lift)} * smoothstep(${c(ge.edge[0])}, ${c(ge.edge[1])}, direct + rim);
  L = L < ${c(ge.knee)} ? L : ${c(ge.knee)} + ${c(ge.top-ge.knee)} * (1.0 - exp(-(L - ${c(ge.knee)}) / ${c(ge.top-ge.knee)}));
  vec4 bark = texture2D(uBark, vBark);
  vec3 colour = rampAt(${c(z.soil)}, L + (vnoise(vec2(vP.x + vP.z, vP.y) * ${c(zr.patch[0])}) - 0.5) * ${c(zr.patch[1])} + (bark.g - 0.5) * ${c(zr.stroke)} + bark.b * ${c(zr.streak)} * smoothstep(0.0, 0.3, direct + rim));
  float ends = step(1.5, kind) * step(kind, 2.5), cleft = step(2.5, kind);
  float r = vLook.y + (vnoise(vBark * 3.0 + 4.0) - 0.5) * ${c(cn.wobble)};
  float fibre = cleft * vnoise(vec2(vLook.y * ${c(cn.fibre[0])}, vBark.y * ${c(cn.fibre[1])})) + ends * vnoise(vBark * 6.0);
  float ring = ends * smoothstep(0.7, 1.0, fract(r * ${c(cn.rings)}));
  vec3 heart = rampAt(${c(z.soil)}, ${c(cn.base)} + ${c(cn.light)} * (direct + rim) + (fibre - 0.5) * ${c(cn.grain)} - ring * ${c(cn.ring)});
  colour = mix(colour, heart, cleft + ends * step(r, ${c(cn.rim)}));
  float burn = t + (vnoise(vec2(vLook.y * 5.0, t * 4.0) + vBark * 0.5) - 0.5) * ${c(ne.edge)};
  float charred = (1.0 - ends) * smoothstep(${c(ne.char[0])}, ${c(ne.char[1])}, burn);
  colour *= 1.0 - ${c(ne.scorch[1])} * smoothstep(${c(ne.char[0]-ne.scorch[0])}, ${c(ne.char[0])}, burn) * (1.0 - charred);
  vec3 coal = rampAt(${c(z.soil)}, ${c(ne.coal[0])} + ${c(ne.coal[1])} * L);
  float ash = smoothstep(${c(ne.ash[0])}, ${c(ne.ash[1])}, vnoise(vBark * vec2(5.0, 2.5) + 3.0)) * smoothstep(0.1, 0.6, N.y) * smoothstep(0.58, 0.68, burn) * (1.0 - smoothstep(0.82, 0.92, burn));
  coal = mix(coal, rampAt(${c(z.daisy)}, ${c(ne.dust[0])} + ${c(ne.dust[1])} * L), ash);
  colour = mix(colour, coal, charred);
  float fire = min(fireAt(vP, N, 0.0), 1.2);
  colour = mix(colour, rampAt(${c(z.fire)}, ${c(Mo.lit[0])} + ${c(Mo.lit[1])} * min(fire, 1.0)), clamp(fire * ${c(Mo.tint)}, 0.0, ${c(Mo.top)}) * (1.0 - ${c(Mo.soot)} * charred));
  float heat = charred * smoothstep(${c(ne.hot[0])}, ${c(ne.hot[1])}, burn) * pulse;
  colour = mix(colour, rampAt(${c(z.fire)}, ${c(Mo.heat[2])} + ${c(Mo.heat[3])} * heat), smoothstep(${c(Mo.heat[0])}, ${c(Mo.heat[1])}, burn) * charred * ${c(Mo.glow)});
  if (charred > 0.0) {
    vec2 scale = vec2(vLook.y * ${c(ne.scales[0])}, vBark.y * ${c(ne.scales[1])});
    float crack = 1.0 - smoothstep(0.0, ${c(ne.seam[0])} + ${c(ne.seam[1])} * heat, seams(scale + (vec2(vnoise(scale * 1.7), vnoise(scale * 1.7 + 7.3)) - 0.5) * ${c(ne.warp)}));
    colour = mix(colour, rampAt(${c(z.fire)}, ${c(Mo.crack[0])} + ${c(Mo.crack[1])} * heat), clamp(crack * charred * (0.7 + heat), 0.0, 1.0) * (1.0 - ash));
  }
  if (kind > 0.5 && kind < 1.5) colour = rampAt(${c(z.fire)}, ${c(ne.cap[0])} + ${c(ne.cap[1])} * pulse);
  gl_FragColor = vec4(colour, 1.0);
}`})}var th=6.2832,Jd=.35,Vu=2;function t1(t){let e=[],o=[],n=[],s=[],i=[],r=(a,l,h,m)=>(e.push(...a),o.push(...l),n.push(...h),s.push(...m),e.length/3-1);for(let a of t)for(let{from:l,to:h,r:m,split:f,outline:p}of a.logs){let u=st(h,l),g=be(u),v=Y(u,1/g),d=p.length,w=lt(Ct(v,Math.abs(v[1])<.9?[0,1,0]:[1,0,0])),y=Ct(w,v),b=([R,M])=>X(Y(w,R),Y(y,M)),x=R=>X(l,Y(u,R)),k=R=>m*(1-(1-ce.taper)*R),S=R=>Math.max(0,1-Math.hypot(x(R)[0]-a.x,x(R)[2]-a.z)/(a.size*ce.reach)),$=p.map((R,M)=>Math.hypot(p[(M+1)%d][0]-R[0],p[(M+1)%d][1]-R[1])),E=$.reduce((R,M)=>R+M,0),T=0;p.forEach((R,M)=>{let A=p[(M+1)%d],P=f&&M===d-1,C=lt(b([A[1]-R[1],R[0]-A[0]])),G=e.length/3,q=I=>P?C:lt(X(C,Y(lt(b(I)),Jd))),it=T/E,tt=(T+=$[M])/E;for(let I=0;I<=ce.rings;I++){let K=I/ce.rings,_=K*g/(th*m);r(X(x(K),Y(b(R),k(K))),q(R),[S(K),it,P?3:0,a.x],[it*Vu,_]),r(X(x(K),Y(b(A),k(K))),q(A),[S(K),tt,P?3:0,a.x],[tt*Vu,_])}for(let I=0;I<ce.rings;I++)i.push(G+I*2,G+I*2+2,G+I*2+1,G+I*2+1,G+I*2+2,G+I*2+3)});for(let[R,M,A]of[[0,2,-1],[1,1,1]]){let P=Y(v,A),C=r(x(R),P,[S(R),0,M,a.x],[0,0]);p.forEach(G=>r(X(x(R),Y(b(G),k(R))),P,[S(R),1,M,a.x],G));for(let G=0;G<d;G++){let q=C+1+G,it=C+1+(G+1)%d;i.push(...A<0?[C,q,it]:[C,it,q])}}}return eh({position:[e,3],normal:[o,3],aLook:[n,4],aBark:[s,2]},i)}function e1(t,e){let o=[],n=[],s=[];for(let i of t){let r=o.length/3;for(let a=0;a<=Ae.rings;a++)for(let l=0;l<Ae.sides;l++){let h=a/Ae.rings*i.size*Ae.reach,m=l/Ae.sides*th,f=i.x+Math.cos(m)*h,p=i.z+Math.sin(m)*h;o.push(f,e.height(f,p)+Ae.lift,p),n.push(a/Ae.rings,l/Ae.sides,2)}for(let a=0;a<Ae.rings;a++)for(let l=0;l<Ae.sides;l++){let h=r+a*Ae.sides+l,m=r+a*Ae.sides+(l+1)%Ae.sides;s.push(h,m,h+Ae.sides,m,m+Ae.sides,h+Ae.sides)}}return eh({position:[o,3],aLook:[n,3]},s)}function eh(t,e){let o=new Ht;for(let[n,[s,i]]of Object.entries(t))o.setAttribute(n,new mt(s,i));return o.setIndex(e),o}function zs(t,e){let o=new So(2,2),n=new Ao,s=[],i=[];for(let r of t){let[a,l]=e(r);s.push(...a),i.push(...l)}return n.index=o.index,n.setAttribute("position",o.attributes.position),n.setAttribute("aAt",new no(new Float32Array(s),4)),n.setAttribute("aForm",new no(new Float32Array(i),2)),n.instanceCount=t.length,n}var Qu=({flame:t})=>[[...t.at,t.tall*bt.card],[t.wide,t.grain]];function Xu(t){let e=new So(2,2),o=new Ao,n=[],s=[];for(let{flame:i}of t)for(let r=0;r<$a.count;r++)n.push(...i.at,i.tall),s.push(i.grain,r/$a.count);return o.index=e.index,o.setAttribute("position",e.attributes.position),o.setAttribute("aAt",new no(new Float32Array(n),4)),o.setAttribute("aForm",new no(new Float32Array(s),2)),o.instanceCount=t.length*$a.count,o}var Zu=({flame:t})=>[[t.at[0],t.at[1]+t.tall*_r.rise,t.at[2],t.tall*_r.size],[0,t.grain]],Ju=({flame:t})=>[[t.at[0],t.at[1]+t.tall*Dt.from,t.at[2],t.tall*Dt.tall],[t.tall*Dt.wide,t.grain]];function oh(t,e,o){let n=new us,s=[],i=new At(new Ht,Yu(t)),r=new At(new Ht,Cu(t)),a=new At(zs([],Qu),Gu(t)),l=new At(zs([],Zu),ju(t)),h=new At(zs([],Ju),Fu(t)),m=new At(Xu([]),Uu(t));if(elf)elfFlame([a,l,h,m]);r.renderOrder=1,h.renderOrder=2,a.renderOrder=3,l.renderOrder=4,m.renderOrder=5;for(let u of[i,r,h,a,l,m])u.frustumCulled=!1;n.add(i,r,h,a,l,m);function f(){for(let[u,g]of[[i,()=>t1(s)],[r,()=>e1(s,e)],[h,()=>zs(s,Ju)],[a,()=>zs(s,Qu)],[l,()=>zs(s,Zu)],[m,()=>Xu(s)]])u.geometry.dispose(),u.geometry=g(),u.visible=s.length>0;Ka(t,"fires",s.slice(0,qa).map(u=>u.light))}let p={mesh:n,get records(){return s},stale:!1,scan:u=>s.filter(g=>u(g.x,g.z,g)),take(u,g){let v=p.scan(u,g);return p.drop(v),v},drop(u){for(let g of u){let v=s.indexOf(g);v<0||(s.splice(v,1),n.remove(g.rocks),o.unblock(g.x,g.z,g),p.stale=!0)}},give(u){for(let g of u)s.includes(g)||(s.push(g),n.add(g.rocks),o.block(g.x,g.z,g.foot,g),p.stale=!0)},reset:()=>p.drop([...s]),flush(){p.stale&&(f(),p.stale=!1)}};return f(),p}var ve={wrap:.3,edge:[.04,.24],lift:.09,sky:[.62,.38,.4],rim:.42,graze:[.15,.85],knee:.5,top:.78,warm:.06},ze={columns:3,plate:2,shift:3,relief:.25,thin:[.03,.5],stroke:.15,streak:.03,patch:[.12,.05],texel:[2/256,2/512]},Vn={base:.76,light:.22,grain:.06,rings:4.5,ring:.06,rim:.86,wobble:.08},No={gap:.09,rim:.16,dark:.1,light:.04,reach:.9,shade:.05},nh={post:18,rail:14},Eo={inner:.56,outer:1,soft:.12,fill:.26,base:.75,pace:6,colour:"vec3(1.0, 0.96, 0.84)"},ko={drop:.86,deep:.12,tilt:[.6,.8]};function sh(t,e,o){let n=[],s=[],i=[],r=[],a=[];t.forEach(([h,m,f,p,u],g)=>{let v=Math.hypot(p,u)||1;for(let d=0;d<=e;d++){let w=d/e*Math.PI*2,y=Math.cos(w),b=Math.sin(w);if(n.push(...o(h,m*y,m*b)),s.push(...o(p/v,y*u/v,b*u/v)),i.push(f),r.push(d/e),g&&d<e){let x=(g-1)*(e+1)+d,k=g*(e+1)+d;a.push(x,k,x+1,x+1,k,k+1)}}});let l=new Ao;return l.setIndex(a),l.setAttribute("position",new mt(n,3)),l.setAttribute("normal",new mt(s,3)),l.setAttribute("aPart",new mt(i,1)),l.setAttribute("aAround",new mt(r,1)),l}var[Ds,Os]=ko.tilt,o1=[[0,1,0,0,1],[1,1,0,0,1],[0,1,1,Ds,Os],[Ft.post.bevel,ko.drop,1,Ds,Os],[Ft.post.bevel,ko.drop,2,1,0],[Ft.post.bevel,0,2,1,0]],n1=[[0,0,2,-1,0],[0,ko.drop,2,-1,0],[0,ko.drop,1,-Ds,Os],[ko.deep,1,1,-Ds,Os],[0,1,0,0,1],[1,1,0,0,1],[ko.deep,1,3,Ds,Os],[0,ko.drop,3,Ds,Os],[0,ko.drop,4,1,0],[0,0,4,1,0]],rc=`
varying vec3 vP;
varying vec3 vN;
varying vec3 vT;
varying vec3 vBark;
varying vec3 vDisc;
varying float vTone;
varying float vSeed;
varying vec4 vPosts;
varying vec2 vReach;
varying vec4 vJoin;
varying vec4 vSeat;
varying vec2 vCentre;
${yt}`,s1=`
uniform sampler2D uBark;
${rc}
${seasonalSurface}
float fitted() {
  float best = 9.0;
  for (int i = 0; i < 2; i++) {
    vec3 q = vP - vec3(vCentre.x, vSeat.x + (i == 0 ? ${c(Ft.rail.rise[0])} : ${c(Ft.rail.rise[1])}) * vSeat.y, vCentre.y);
    for (int s = 0; s < 2; s++) {
      float ang = s == 0 ? vJoin.x : vJoin.y;
      if (ang > ${c(Ft.none-1)}) continue;
      vec3 D = normalize(vec3(cos(ang), s == 0 ? vJoin.z : vJoin.w, sin(ang)));
      float along = dot(q, D);
      if (along > 0.0) best = min(best, length(q - D * along) - vSeat.z);
    }
  }
  return best;
}
float rings(vec2 at, float seed) {
  float rho = length(at) + (vnoise(at * 3.0 + seed * 9.0) - 0.5) * ${c(Vn.wobble)};
  return smoothstep(0.7, 1.0, fract(rho * ${c(Vn.rings)}));
}
void main() {
  if (uPass > 0.5) {
    gl_FragColor = vec4(1.0);
    return;
  }
  vec3 N = normalize(vN), T = normalize(vT - N * dot(vT, N) + 1e-5), B = cross(N, T);
  vec2 uv = vBark.xy;
  uv.y += hash21(vec2(floor(uv.x), vSeed * 17.0)) * ${c(ze.shift)};
  vec4 bark = texture2D(uBark, uv);
  float hx = texture2D(uBark, uv + vec2(${c(ze.texel[0])}, 0.0)).r - texture2D(uBark, uv - vec2(${c(ze.texel[0])}, 0.0)).r;
  float hy = texture2D(uBark, uv + vec2(0.0, ${c(ze.texel[1])})).r - texture2D(uBark, uv - vec2(0.0, ${c(ze.texel[1])})).r;
  float cut = vDisc.x, relief = ${c(ze.relief)} * smoothstep(${c(ze.thin[0])}, ${c(ze.thin[1])}, vBark.z) * (1.0 - cut);
  vec3 Nb = normalize(N - relief * (hx * B + hy * T)), low = normalize(vec3(uSunDir.x, 0.0, uSunDir.z));
  float shade = shadowAt(vP + Nb * 0.3 + uSunDir * 0.4);
  float direct = uSun * clamp((dot(Nb, uSunDir) + ${c(ve.wrap)}) / ${c(1+ve.wrap)}, 0.0, 1.0) * poolAt(vP) * shade;
  float rim = uDusk * uSun * ${c(ve.rim)} * shade * smoothstep(${c(ve.graze[0])}, ${c(ve.graze[1])}, dot(N, low));
  float sky = ${c(ve.sky[0])} + ${c(ve.sky[1])} * max(Nb.y, 0.0) + ${c(ve.sky[2])} * max(0.0, dot(Nb, low));
  float L = uAmb * sky + direct + rim + ${c(ve.lift)} * smoothstep(${c(ve.edge[0])}, ${c(ve.edge[1])}, direct + rim);
  L = L < ${c(ve.knee)} ? L : ${c(ve.knee)} + ${c(ve.top-ve.knee)} * (1.0 - exp(-(L - ${c(ve.knee)}) / ${c(ve.top-ve.knee)}));
  float gap = min(length(vP.xz - vPosts.xy) - vReach.x, length(vP.xz - vPosts.zw) - vReach.y);
  float tone = L + vTone + ${c(ve.warm)} - (1.0 - smoothstep(0.0, ${c(No.reach)}, gap)) * ${c(No.shade)} + (vnoise(vec2(vP.x + vP.z, vP.y) * ${c(ze.patch[0])}) - 0.5) * ${c(ze.patch[1])};
  if (vSeat.z > 0.0) {
    float fit = fitted();
    float hole = step(-0.03, fit) * (1.0 - smoothstep(0.0, vSeat.z * ${c(No.gap)}, fit));
    float lip = smoothstep(vSeat.z * ${c(No.gap*.5)}, vSeat.z * ${c(No.gap)}, fit) * (1.0 - smoothstep(vSeat.z * ${c(No.gap+No.rim*.4)}, vSeat.z * ${c(No.gap+No.rim)}, fit));
    tone += lip * ${c(No.light)} - hole * ${c(No.dark)};
  }
  vec3 colour = rampAt(${c(z.soil)}, tone + (bark.g - 0.5) * ${c(ze.stroke)} + bark.b * ${c(ze.streak)} * smoothstep(0.0, 0.3, direct + rim));
  if (cut * step(length(vDisc.yz), ${c(Vn.rim)}) > 0.0) {
    vec3 heart = rampAt(${c(z.soil)}, ${c(Vn.base)} + ${c(Vn.light)} * (direct + rim) + (vnoise(vDisc.yz * 6.0 + vSeed) - 0.5) * ${c(Vn.grain)} - rings(vDisc.yz, vSeed) * ${c(Vn.ring)} + vTone);
    colour = heart;
  }
  colour=snowOn(colour,vP,N.y,L,.0);
  gl_FragColor = vec4(fireTint(colour, L, min(fireAt(vP, N, 0.0), 1.2)), 1.0);
}`,rh=t=>`((6.2832 * ${t}) / ${c(ze.columns)}) * ${c(ze.plate)}`,a1=`
attribute vec4 aBase;
attribute vec4 aPost;
attribute vec4 aJoin;
attribute vec4 aSeat;
attribute float aPart;
attribute float aAround;
${rc}
void main() {
  float r = aPost.x, body = max(aBase.w - r * ${c(Ft.post.bevel)}, 0.0);
  float y = aPart < 0.5 ? position.y * body : body + position.y * r;
  vSeed = hash21(aBase.xz * 0.37);
  vP = aBase.xyz + vec3(position.x * r, y, position.z * r);
  vN = normal;
  vT = vec3(0.0, 1.0, 0.0);
  vBark = vec3(aAround * ${c(ze.columns)}, y / ${rh("max(r, 0.05)")}, r);
  vDisc = vec3(step(1.5, aPart), position.xz / ${c(ko.drop)});
  vTone = aPost.w;
  vPosts = vec4(1e4);
  vReach = vec2(0.0);
  vJoin = aJoin;
  vSeat = aSeat;
  vCentre = aBase.xz;vP.y += soilHeightAt(aBase.xz);
  gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0);
}`,r1=`
attribute vec4 aFrom;
attribute vec4 aTo;
attribute vec4 aEnds;
attribute float aPart;
attribute float aAround;
${rc}
void main() {
  vec3 d = aTo.xyz - aFrom.xyz;d.y += soilHeightAt(aTo.xz)-soilHeightAt(aFrom.xz);
  float len = max(length(d), 1e-3), r = aFrom.w, lip = r * ${c(ko.deep)};
  vec3 X = d / len, Z = normalize(cross(X, vec3(0.0, 1.0, 0.0)) + vec3(1e-5, 0.0, 0.0)), Y = cross(Z, X);
  float along = aPart < 0.5 ? lip + position.x * (len - 2.0 * lip) : (aPart < 2.5 ? position.x * r : len - position.x * r);
  vec2 heading = normalize(d.xz + vec2(1e-5, 0.0));
  vSeed = hash21((aFrom.xz + aTo.xz) * 0.21);
  vP = aFrom.xyz + vec3(0.,soilHeightAt(aFrom.xz),0.) + X * along + (Y * position.y + Z * position.z) * r;
  vN = normalize(X * normal.x + Y * normal.y + Z * normal.z);
  vT = X;
  vBark = vec3(aAround * ${c(ze.columns)}, along / ${rh("max(r, 0.05)")}, r);
  vDisc = vec3(step(1.5, aPart) * (1.0 - step(2.5, aPart)) + step(3.5, aPart), position.yz / ${c(ko.drop)});
  vTone = aTo.w;
  vPosts = vec4(aFrom.xz + heading * aEnds.x, aTo.xz - heading * aEnds.y);
  vReach = aEnds.zw;
  vJoin = vec4(${c(Ft.none)});
  vSeat = vec4(0.0);
  vCentre = vec2(0.0);
  gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0);
}`;function ah(t,e,o,n,s){let i=ao(new At(e,new kt({uniforms:{...t.uniforms,uBark:{value:s}},vertexShader:o,fragmentShader:s1})));i.frustumCulled=!1;let r=0;return{mesh:i,write(a,l){if(!r||a>r){r=Math.max(64,a*2);for(let m of n)e.setAttribute(m,new no(new Float32Array(r*4),4))}let h=n.map(m=>e.getAttribute(m).array);for(let m=0;m<a;m++)l(m,...h);for(let m of n){let f=e.getAttribute(m);f.needsUpdate=!0,f.clearUpdateRanges?.()}e.instanceCount=a,i.visible=a>0}}}function ih(t){let e=new At(new So(2,2).rotateX(-Math.PI/2),new kt({uniforms:{uTime:t.uniforms.uTime,uFade:{value:0}},transparent:!0,depthTest:!1,depthWrite:!1,vertexShader:`
varying vec2 vLocal;
void main() {
  vLocal = position.xz;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,fragmentShader:`
uniform float uTime;
uniform float uFade;
varying vec2 vLocal;
void main() {
  float r = length(vLocal), beat = 0.5 + 0.5 * sin(uTime * ${c(Eo.pace)});
  float band = smoothstep(${c(Eo.inner)}, ${c(Eo.inner+Eo.soft)}, r) * (1.0 - smoothstep(${c(Eo.outer-Eo.soft)}, ${c(Eo.outer)}, r));
  float glow = (1.0 - smoothstep(0.0, ${c(Eo.inner)}, r)) * ${c(Eo.fill)};
  gl_FragColor = vec4(${Eo.colour}, (band * (${c(Eo.base)} + ${c(1-Eo.base)} * beat) + glow) * uFade);
}`}));return e.renderOrder=10,e.frustumCulled=!1,e.visible=!1,e}function Dr(t){let e=As(),o={posts:ah(t,sh(o1,nh.post,(n,s,i)=>[s,n,i]),a1,["aBase","aPost","aJoin","aSeat"],e),rails:ah(t,sh(n1,nh.rail,(n,s,i)=>[n,i,s]),r1,["aFrom","aTo","aEnds"],e)};for(let n of Object.values(o))n.write(0,()=>{});return o}var Qn={move:32,spring:170,damp:17,done:.001,match:1.2},Ns={rim:.3,wet:.6,trunk:.5,stone:.8,bush:.45,near:30},Or={hold:.12,fade:.25,lift:.3};function ch(t,e,o){let n=new us,s=[],i=new Map,r=new Map,a=new WeakMap,{posts:l,rails:h}=Dr(t),m=ih(t);
const built=new Map(),walls=ao(new At(new Ht,fh(t)));
walls.frustumCulled=false;walls.visible=false;n.add(l.mesh,h.mesh,m,walls);
function packBarriers(){
  const geom=houseGeometry(_t,[...built.values()],[...built.keys()].map(()=>({x:0,z:0})));
  const pos=geom.attributes.position,anchor=geom.attributes.aSoilAnchor;
  for(let v=0;v<pos.count;v++)anchor.setXY(v,pos.getX(v),pos.getZ(v));
  walls.geometry.dispose();walls.geometry=geom;walls.visible=pos.count>0;
}let f=new Set,p=new WeakSet,u={age:9},g=new Map,v=new WeakMap,d=new WeakMap,w="",y=!1,b=!1,x=new WeakMap,k=(_,O)=>e.height(_,O)+e.trail.drop(_,O),S=(_,O,H)=>e.water.at(_,O)<H+Ns.wet,$=0;function E(_,O,H){let rt=o(),Z=[_,O,H+Ns.near];return e.edge(_,O)<H+Ns.rim||rt.wood.scan((ot,L,B)=>Math.hypot(ot-_,L-O)<H+(B.foot||0)*Ns.trunk,Z).length||rt.stones.scan((ot,L,{rock:B})=>Math.hypot(ot-_,L-O)<H+B.reach*Ns.stone,Z).length||rt.fires.scan((ot,L,B)=>Math.hypot(ot-_,L-O)<H+B.foot,Z).length||rt.sheds.scan((ot,L,B)=>oa(B,_,O,H)).length?!0:rt.cores.scan((ot,L,[,B])=>Math.hypot(ot-_,L-O)<H+B*Ns.bush,Z).length>0}let T={height:k,blocked:(_,O,H)=>S(_,O,H)||E(_,O,H)},R=_=>x.get(_)??x.set(_,++$).get(_);function M(){let _=o();return["wood","stones","fires","cores","sheds"].map(O=>_[O].scan(()=>!0).map(R).join(".")).join("|")}let A=()=>s.some(_=>i.get(_)?.probes.some(([O,H,rt,Z])=>S(O,H,rt)!==Z));function P(_,O){let H=g.get(_)??v.get(_),rt=H&&O&&H.first===O.first&&H.count===O.count;g.get(_)?.swing>ro.clear&&!rt&&K.turns++,O?g.set(_,{...O,swing:rt?H.swing:ro.ajar,pace:rt?H.pace:0,want:rt?H.want:0}):g.has(_)&&(v.set(_,g.get(_)),g.delete(_)),b=!0}function C(_){let O=[],H=Ya(_,{height:k,wet:S,blocked:(L,B,V)=>(O.push([L,B,V,S(L,B,V)]),E(L,B,V))}),rt=r.get(_)?.filter(Boolean),Z=_.height*Qn.match,ot=p.has(_)&&!_.closed?H.posts.length-1:-1;const generated=buildPathBarrier(_,H,e,o().sheds.doors.flat());
if(generated)built.set(_,generated);else built.delete(_);
H.probes=O,i.set(_,H),P(_,!generated&&_.closed?fi(H,_.path[0],T.blocked,d.get(_)):null),r.set(_,H.posts.map((L,B)=>{if(!L)return null;if(!rt)return{...L,grow:1};let V=-1,ct=Z;if(rt.forEach((Wt,Vt)=>{let qt=Math.hypot(Wt.x-L.x,Wt.z-L.z);qt<ct&&([V,ct]=[Vt,qt])}),V<0)return{...L,grow:0};let[Et]=rt.splice(V,1);return B===ot?{...L,grow:Et.grow,pace:Et.pace}:{...L,x:Et.x,z:Et.z,y:Et.y,top:Et.top,foot:Et.foot,grow:Et.grow,pace:Et.pace}}))}function G(){let _=s.filter(Z=>i.has(Z)&&!built.has(Z)),O=Z=>{let ot={...i.get(Z),posts:r.get(Z)},L=g.get(Z),B=ot.posts.length;return L?{...ot,gate:L,links:ot.links.map((V,ct)=>V&&!hi(L,ct,B))}:ot},H=_.flatMap(Z=>{let ot=O(Z),L=M0(ot);return ot.posts.flatMap((B,V)=>B&&!B.hidden&&!(ot.gate&&Qa(ot.gate,V,ot.posts.length))?[{post:B,fit:L[V],tall:Z.height,size:ot.gate&&$0(ot.gate,V,ot.posts.length)?ro.post:[1,1]}]:[])});l.write(H.length,(Z,ot,L,B,V)=>{let{post:ct,fit:Et,tall:Wt,size:Vt}=H[Z],qt=ct.grow,qe=ct.r*(.55+.45*qt)*Vt[0];ot.set([ct.x,ct.y,ct.z,(ct.top-ct.y)*qt*Vt[1]],Z*4),L.set([qe,0,0,ct.tone],Z*4),B.set(Et,Z*4),V.set([ct.foot,Wt*qt,Wt*Ft.rail.radius*qt,0],Z*4)});let rt=_.flatMap(Z=>{let ot=O(Z);return ot.gate?[...ui(ot,Z.height,Z.seed),...T0(ot.gate,ot.posts,Z.height)]:ui(ot,Z.height,Z.seed)});h.write(rt.length,(Z,ot,L,B)=>{let V=rt[Z];ot.set([...V.from,V.r],Z*4),L.set([...V.to,V.tone],Z*4),B.set(V.ends,Z*4)})}function q(_){let O=1-Math.exp(-Qn.move*_),H=!1;for(let rt of s){if(!i.has(rt))continue;let Z=i.get(rt).posts;r.get(rt).forEach((ot,L)=>{let B=Z[L];if(!(!ot||!B)){for(let V of["x","z","y","top","foot"])ot[V]+=(B[V]-ot[V])*O,Math.abs(B[V]-ot[V])>Qn.done&&(H=!0);ot.pace=(ot.pace??0)+(Qn.spring*(1-ot.grow)-Qn.damp*(ot.pace??0))*_,ot.grow+=ot.pace*_,Math.abs(1-ot.grow)>Qn.done||Math.abs(ot.pace)>Qn.done*10?H=!0:[ot.grow,ot.pace]=[1,0]}})}return H}function it(_){let O=!1;for(let H of g.values()){let rt=H.swing>ro.clear;H.pace+=(ro.spring*(H.want-H.swing)-ro.damp*H.pace)*_,H.swing=Math.max(0,H.swing+H.pace*_),Math.abs(H.want-H.swing)<ro.done&&Math.abs(H.pace)<ro.done*10?[H.swing,H.pace]=[H.want,0]:O=!0,H.swing>ro.clear!==rt&&K.turns++}return O}function tt(_,O){let H=g.get(_);return!H||H.swing<=ro.clear?O:(H.of!==O&&Object.assign(H,{of:O,view:{...O,posts:O.posts.map((rt,Z)=>Qa(H,Z,O.posts.length)?null:rt),links:O.links.map((rt,Z)=>rt&&!hi(H,Z,O.posts.length))}}),H.view)}function I(_){u.age+=_;let O=u.age<Or.hold?1:Math.max(0,1-(u.age-Or.hold)/Or.fade);m.visible=O>0,m.material.uniforms.uFade.value=O,m.visible&&m.position.set(u.x,k(u.x,u.z)+Or.lift,u.z)}let K={mesh:n,surfaceVersion:0,get records(){return s},stale:!1,turns:0,scan:_=>s.filter(O=>_(O.path[0][0],O.path[0][1],O)),take(_,O){let H=K.scan(_,O);return K.drop(H),H},drop(_){for(let O of _){let H=s.indexOf(O);H<0||(P(O,null),s.splice(H,1),r.has(O)&&a.set(O,r.get(O)),i.delete(O),r.delete(O),built.delete(O),K.stale=!0)}},give(_){for(let O of _)s.includes(O)||(s.push(O),f.add(O),K.stale=!0)},follow(_,O,H=!1){r.set(_,O.flatMap(Z=>r.get(Z)??a.get(Z)??[]).filter(Boolean).map(Z=>({...Z})));let rt=O.map(Z=>g.get(Z)??v.get(Z)).find(Boolean);rt&&v.set(_,rt),H&&p.add(_)},reset:()=>K.drop([...s]),flush(){let _=s.length?M():w,O=_!==w||A();if(!(!K.stale&&!O)){w=_,K.stale=!1;for(let H of s)(O||f.has(H))&&C(H);f.clear(),packBarriers(),K.surfaceVersion++,y=!0,G()}},step(_,O=1){if(I(_),!(!y&&!b)){for(let H=Math.min(_,.05)*O;b&&H>0;H-=ro.step)b=it(Math.min(H,ro.step));y=q(Math.min(_,.05)),G()}},gated:_=>g.get(_)??null,suit(_,O){d.set(_,O),i.has(_)&&P(_,!built.has(_)&&_.closed?fi(i.get(_),_.path[0],T.blocked,O):null)},plain:_=>i.get(_)??Ya(_,T),sway(_,O){let H=g.get(_);!H||H.want===(O?1:0)||(H.want=O?1:0,b=!0)},hint(_,O,H){Object.assign(u,{x:_,z:O,age:0}),m.scale.setScalar(H)},invalidateSurface(bounds){
  for(const record of s){
    if(bounds){
      const [x,z,u,v]=bounds,span=24;
      if(record.path.every(p=>p[0]<x-span)||record.path.every(p=>p[0]>u+span)||record.path.every(p=>p[1]<z-span)||record.path.every(p=>p[1]>v+span))continue;
    }
    f.add(record);K.stale=true;
  }
},laid:_=>built.get(_)?.collision??tt(_,i.get(_)??Ya(_,T)),ends(_=[]){return s.filter(O=>!O.closed&&!_.includes(O)).flatMap(O=>[0,1].map(H=>({record:O,end:H,at:H?O.path[O.path.length-1]:O.path[0]})))},stands(_=[]){return s.filter(O=>!_.includes(O)).flatMap(O=>{let H=g.get(O),rt=K.plain(O).posts;return rt.filter((Z,ot)=>Z&&!Z.hidden&&!(H&&Qa(H,ot,rt.length)))})},near(_,O,H){return s.some(rt=>{let{posts:Z,links:ot}=K.laid(rt);return ot.some((L,B)=>{let V=Z[B],ct=Z[(B+1)%Z.length];return L&&i1(_,O,V,ct)<H+Math.max(V.r,ct.r)})||Z.some(L=>L&&Math.hypot(L.x-_,L.z-O)<H+L.r)})},crosses(_,O,H,rt){return s.some(Z=>{let{posts:ot,links:L}=K.laid(Z);return L.some((B,V)=>B&&c1([_,O],[H,rt],ot[V],ot[(V+1)%ot.length]))})}};return K}function i1(t,e,o,n){let s=n.x-o.x,i=n.z-o.z,r=Math.max(0,Math.min(1,((t-o.x)*s+(e-o.z)*i)/(s*s+i*i||1)));return Math.hypot(t-o.x-s*r,e-o.z-i*r)}function c1(t,e,o,n){let s=(h,m,f,p,u,g)=>(f-h)*(g-m)-(p-m)*(u-h),i=s(o.x,o.z,n.x,n.z,...t),r=s(o.x,o.z,n.x,n.z,...e),a=s(...t,...e,o.x,o.z),l=s(...t,...e,n.x,n.z);return i*r<0&&a*l<0}var xe={wrap:.3,edge:[.04,.24],lift:.09,sky:[.62,.38,.4],rim:.42,graze:[.15,.85],knee:.5,top:.78},ic={inside:.5,under:.55,floor:.5},ln={width:1.25,gap:.07,light:.12,vary:.08,grain:.06,groove:.17,grime:[1.8,.09]},Me={row:1.9,width:2.5,gap:.05,jitter:.3,vary:.2,lip:.11,shadow:.24,groove:.1,grey:.3,tone:-.05,odd:[.84,.55],moss:[.58,.8,.7,-.03,.6]},lh={lift:.14,vary:.14},uh={wrap:.35,lift:.34},l1=.12,un={lift:.3,trowel:[.35,.05],speck:[2.2,.025],grime:[2.4,.1],stain:[.5,.05]},ho={row:1.15,width:1.9,jitter:.4,tone:.1,vary:.16,round:3,mortar:[.62,.95,.22],dome:.08,warm:.45},$n={day:.25,low:.36,high:.74,core:.3,rim:[.8,1],carve:.18},hh=`
uniform float uBuildHover;
varying vec4 vFinish;
varying float vBuildPart;
varying float vOccupancy;
varying vec3 vFacade;
varying vec3 vP;
varying vec3 vN;
varying vec2 vUv;
varying float vKind;
varying float vTone;
${yt}`,u1=`
attribute float aBuildPart;
attribute vec4 aFinish;
uniform vec4 uTryLook;
uniform vec2 uVillageTime;
uniform float uPatina;
attribute vec4 aHome;
attribute vec3 aFacade;
attribute vec2 aSoilAnchor;
attribute float aKind;
attribute vec2 aUv;
attribute float aTone;
${hh}
void main() {
  vBuildPart=aBuildPart;
  float building=1.+floor((aBuildPart-1.)/16.);
  vFinish=vec4(abs(building-uTryLook.x)<.25?uTryLook.yzw:aFinish.xyz,max(1.,aFinish.w*.01));
  vFacade=aFacade;
  vOccupancy=aHome.w;
  vP = position + vec3(0.,soilHeightAt(aSoilAnchor),0.);
  vN = normal;
  if(abs(aFacade.x+4.)<.25||abs(aFacade.x+5.)<.25){
    float age=smoothstep(0.,720.,uPatina-aHome.w);
    vFacade.y=age;
    if(aFacade.x< -4.5)vFacade.z=position.y-aFacade.y-age*(aFacade.z+1.4);
  }
  if(aFacade.x< -5.5){
    ${mechanismShader}
  }else if(abs(aHome.z)>0.){
    float ca=cos(aHome.z),sa=sin(aHome.z);
    mat2 turn=mat2(ca,sa,-sa,ca);
    vP.xz=aHome.xy+turn*(vP.xz-aHome.xy);
    vN.xz=turn*vN.xz;
  }
  vUv = aUv;
  vKind = aKind;
  vTone = aTone;
  gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0);
  if(aKind>22.5&&abs(aKind-22.-vFinish.x)>.25)gl_Position=vec4(2.,2.,2.,1.);
}`,h1=`
${hh}
${facadeShader}
${seasonalSurface}
float boards(vec2 uv, float salt, out float seed) {
  float px = uv.x / ${c(ln.width)}, fx = fract(px);
  seed = hash21(vec2(floor(px), salt));
  float groove = 1.0 - smoothstep(0.0, ${c(ln.gap)}, fx) * smoothstep(1.0, ${c(1-ln.gap)}, fx);
  float grain = vnoise(vec2(uv.x * 7.0 + seed * 23.0, uv.y * 0.55)) - 0.5;
  return ${c(ln.light)} + (seed - 0.5) * ${c(ln.vary)} + grain * ${c(ln.grain)} - groove * ${c(ln.groove)};
}
float heart(vec2 q) {
  vec2 p = vec2(abs(q.x) * 1.18, q.y * 1.12 + 0.28);
  float a = p.x * p.x + p.y * p.y - 1.0;
  return a * a * a - p.x * p.x * p.y * p.y * p.y;
}
void main() {
  bool pane = vKind > 5.5 && vKind < 6.5, carved = pane && vTone > 0.5;
  if (carved && heart(vUv) > 0.0) discard;
  if (uPass > 0.5) {
    gl_FragColor = vec4(1.0);
    return;
  }
  if(abs(vKind-21.)<.1){
    gl_FragColor=vec4(mix(vec3(.177,.110,.106),vec3(.091,.063,.100),uDusk),1.);
    return;
  }
  if (pane && !carved) {
    vec2 q=vUv*vec2(1.42,1.85);
    vec2 diag=${yun?"vUv*vec2(2.,2.46)":"vec2(q.x+q.y,q.x-q.y)"};
    vec2 density=max(fwidth(diag),vec2(.001));
    vec2 lead=abs(fract(diag+.5)-.5)/density;
    float lattice=(1.-smoothstep(.08,.76,min(lead.x,lead.y)))*(1.-smoothstep(.28,.75,density.x));
    ${yun?`
    vec2 fret=abs(vUv);
    vec2 frame=abs(fret-vec2(.81,.86));
    float edge=1.-smoothstep(.017,.017+max(.015,length(fwidth(fret))*.72),min(frame.x,frame.y));
    lattice=max(.73*lattice,edge);
    `:""}
    float glow=.5+.5*vUv.y;
    float bevel=smoothstep(.74,1.,max(abs(vUv.x),abs(vUv.y)));
    vec3 glass=mix(vec3(.115,.225,.26),vec3(.45,.68,.71),glow*glow);
    glass+=vec3(.14,.16,.15)*(1.-smoothstep(.01,.15,abs(vUv.y-.51*vUv.x-.32)));
    glass=mix(glass,glass*vec3(.24,.33,.45),uDusk);
    ${yun?"glass=mix(glass,vec3(.67,.75,.632),.23*(1.-uDusk));glass+=vec3(.3,.133,.044)*uDusk*glow;":""}
    ${elf?`
    // Moon-glass stores a little daylight. Occupied rooms still outshine it.
    float roomGlow=hash21(vec2(floor(vBuildPart/16.),27.31));
    float paneCore=1.-smoothstep(.24,1.57,length(vUv*vec2(1.,.69)));
    vec3 goldLight=mix(vec3(.88,.456,.183),vec3(1.,.781,.435),paneCore);
    vec3 moonLight=mix(vec3(.14,.454,.524),vec3(.444,.878,.832),paneCore);
    vec3 glowLight=mix(moonLight,goldLight,smoothstep(.19,.48,roomGlow));
    glass+=vec3(.044,.096,.083)*(1.-uDusk);
    glass=mix(glass,glowLight*(.72+.15*roomGlow),smoothstep(.2,.87,uDusk));
    lattice*=.73;`:""}
    ${nocturne?glassShader:"glass=mix(glass,mix(vec3(1.,.55,.19),vec3(1.,.90,.53),1.-.65*dot(vUv,vUv)),vOccupancy);"}
    gl_FragColor=vec4(mix(glass*(1.-.23*bevel),vec3(.18,.148,.144),lattice*.71),1.);
    return;
  }
  if (pane) {
    float heat = mix(${c($n.day)}, 1.0, vOccupancy), core = 1.0 - ${c($n.core)} * dot(vUv, vUv);
    float rim = carved ? smoothstep(-0.25, 0.0, heart(vUv)) : smoothstep(${c($n.rim[0])}, ${c($n.rim[1])}, max(abs(vUv.x), abs(vUv.y)));
    gl_FragColor = vec4(rampAt(${c(z.spark)}, ${c($n.low)} + ${c($n.high-$n.low)} * heat * core - rim * ${c($n.carve)}), 1.0);
    return;
  }
  vec3 N = normalize(vN);
  if (!gl_FrontFacing) N = -N;
  bool walling = vKind < 0.5 || (vKind > 3.5 && abs(vKind-8.)>.4);
  float ao = walling ? (gl_FrontFacing ? 1.0 : ${c(ic.inside)}) : (vKind > 2.5 ? ${c(ic.under)} : (vKind > 1.5 ? ${c(ic.floor)} : 1.0));
  vec3 low = normalize(vec3(uSunDir.x, 0.0, uSunDir.z));
  float shade = shadowSmooth(vP + N * .3 + uSunDir * .4, .48);
  float direct = uSun * clamp((dot(N, uSunDir) + ${c(xe.wrap)}) / ${c(1+xe.wrap)}, 0.0, 1.0) * poolAt(vP) * shade;
  float rim = uDusk * uSun * ${c(xe.rim)} * shade * smoothstep(${c(xe.graze[0])}, ${c(xe.graze[1])}, dot(N, low));
  float sky = ${c(xe.sky[0])} + ${c(xe.sky[1])} * max(N.y, 0.0) + ${c(xe.sky[2])} * max(0.0, dot(N, low));
  float L = uAmb * sky * ao + direct + rim + ${c(xe.lift)} * smoothstep(${c(xe.edge[0])}, ${c(xe.edge[1])}, direct + rim);
  L = L < ${c(xe.knee)} ? L : ${c(xe.knee)} + ${c(xe.top-xe.knee)} * (1.0 - exp(-(L - ${c(xe.knee)}) / ${c(xe.top-xe.knee)}));
  float fire = min(fireAt(vP, N, ${c(uh.wrap)}), 1.2), seed;
  L += fire * ${c(uh.lift)};
  vec3 colour;
  ${nocturne?nightSurface:""}if ((vKind > 0.5 && vKind < 1.5) || abs(vKind-8.)<.4) {
    float r = vUv.y / ${c(Me.row)}, row = floor(r), fy = fract(r);
    float c = vUv.x / ${c(Me.width)} + mod(row, 2.0) * 0.5 + (hash21(vec2(row, 3.1)) - 0.5) * ${c(Me.jitter)}, fx = fract(c);
    seed = hash21(vec2(floor(c), row));
    vec2 footprint = fwidth(vUv / vec2(${c(Me.width)}, ${c(Me.row)}));
    float detail = 1.0 - smoothstep(0.28, 0.95, max(footprint.x, footprint.y));
    float halfPixel = max(0.001, footprint.x * 0.5);
    float gap = 1.0 - smoothstep(-halfPixel, ${c(Me.gap)} + halfPixel, min(fx, 1.0 - fx));
    float under = 1.0 - smoothstep(0.0, 0.22, fy);
    float tone = L + ${c(Me.tone)} + (seed - 0.5) * ${c(Me.vary)} + smoothstep(0.72, 0.97, fy) * ${c(Me.lip)} - under * ${c(Me.shadow)} - gap * ${c(Me.groove)} * (1.0 - under);
    float averageTile = L + ${c(Me.tone)} + 0.15 * ${c(Me.lip)} - 0.11 * ${c(Me.shadow)} - ${c(Me.gap * Me.groove)};
    tone = mix(averageTile, tone, detail);
    float moss = smoothstep(${c(Me.moss[0])}, ${c(Me.moss[1])}, vnoise(vUv * 0.16 + 7.0) + (vTone - 0.5) * ${c(Me.moss[4])}) * smoothstep(0.3, 1.0, vnoise(vUv * 0.9 + seed)) * ${c(Me.moss[2])};
    vec3 slate = mix(rampAt(${c(z.violet)}, tone), rampAt(${c(z.rock)}, tone + 0.04), ${c(Me.grey)});
    slate = mix(slate, rampAt(${c(z.rockwarm)}, tone + 0.05), step(${c(Me.odd[0])}, hash21(vec2(row, floor(c)) + 5.3)) * ${c(Me.odd[1])} * detail);
    if(vKind>7.5){
      vec2 uv=vUv/vec2(1.72,1.23);
      float row2=floor(uv.y), x=uv.x+mod(row2,2.)*.5+.075*sin(row2*5.23);
      float cell=hash21(vec2(floor(x),row2)),side=fract(x)-.5;
      float course=fract(uv.y+.12*(.25-side*side)*4.+.045*sin(x*2.9));
      float aa=max(.018,max(fwidth(uv.x),fwidth(uv.y)));
      float joint=1.-smoothstep(0.,aa+.044,.5-abs(side));
      float lip=smoothstep(.64,.92,course)*(1.-smoothstep(.92,1.,course));
      float relief=(cell-.5)*.21+.11*lip-.25*(1.-smoothstep(.0,.2+aa,course))-.15*joint-.10*side*side*4.;
      float fade=1.-smoothstep(.18,.85,aa);
      float tile=L-.12+fade*relief+.065*(vnoise(vUv*.21)-.5);
      slate=mix(rampAt(${c(z.soil)},tile-.085),rampAt(${c(z.path)},tile-.095),.18+(.12*cell)*fade);
      moss*=.48;
    }
    colour = mix(slate, rampAt(${c(z.clover)}, tone - ${c(Me.moss[3])}), moss);
  } else if (vKind > 1.5 && vKind < 2.5) {
    float strands = vnoise(vec2(vUv.x * 5.0, vUv.y * 0.6)) * 0.6 + vnoise(vUv * 2.3) * 0.4;
    colour = rampAt(${c(z.straw)}, L + vTone + ${c(lh.lift)} + (strands - 0.5) * ${c(lh.vary)});
  } else if (vKind > 3.5 && vKind < 4.5) {
    float trowel = (vnoise(vUv * ${c(un.trowel[0])} + 3.0) - 0.5) * ${c(un.trowel[1])} + (vnoise(vUv * ${c(un.speck[0])}) - 0.5) * ${c(un.speck[1])};
    float grime = ${c(un.grime[1])} * (1.0 - smoothstep(${c(Rt.stone)}, ${c(Rt.stone+un.grime[0])}, vUv.y)) + ${c(un.stain[1])} * smoothstep(${c(un.stain[0])}, 1.0, vnoise(vec2(vUv.x * 0.7, 1.7)));
    vec2 wall=vec2(vP.x*.71+vP.z*.83,vUv.y);
    float wash=vnoise(wall*.19)+.45*vnoise(wall*.51+3.4)-.72;
    float damp=(1.-smoothstep(1.0,6.5+2.*wash,vUv.y))*(.035+.045*vnoise(wall*.45));
    float mineral=(vnoise(wall*1.9)-.5)*.052;
    float eave=vFacade.x>0. ? 1.-smoothstep(.78,3.1,vFacade.x-vUv.y) : 0.;
    float plaster=L+vTone+.255+.065*(1.-uDusk)*(1.-smoothstep(.28,.68,L))+wash*.083+trowel*.58+mineral-damp-grime*.43-eave*.125;
    // Limewash thins in patches along the plinth and below the eaves.
    vec2 uv=vUv+vec2(.13,.09)*(vnoise(vUv*1.65)-.5);
    vec2 coursing=uv/vec2(2.65,1.25);
    coursing.x+=.5*mod(floor(coursing.y),2.)+.23*hash21(vec2(floor(coursing.y),5.));
    vec2 joint=abs(fract(coursing)-.5);
    float stone=1.-smoothstep(.396,.495,max(joint.x,joint.y)+.17*joint.x*joint.y);
    float lowWall=1.-smoothstep(1.7,7.5,vUv.y);
    float wear=smoothstep(.58,.90,vnoise(uv*.32)+.22*lowWall+.09*eave);
    float grain=(hash21(floor(uv*9.))-.5)*(1.-smoothstep(.085,.26,length(fwidth(uv))));
    plaster+=wash*.045+grain*.041+wear*((.035+.046*hash21(floor(coursing)))*stone-.053);
    colour=rampAt(${c(z.plume)},plaster)*vec3(1.025,1.0,.958);
    colour=mix(colour,colour*vec3(1.,.86,.76),wear*stone*.49);
    if(vFacade.x>0.&&(vFinish.x>.5||vFinish.y>.5))colour=wallFinish(colour,vUv,plaster-.22);
  } else if(abs(vFacade.x+4.)<.25&&vFinish.x>.5&&vKind<22.5){
    colour=wallFinish(vec3(0.),vUv,L);
  } else if(vKind>22.5){
    colour=wallFinish(vec3(0.),vUv,L+vTone);
  } else if(vKind>19.5){
    float fleck=.066*(vnoise(vP.xz*2.2+vP.y*.97)-.5);
    colour=mix(rampAt(${c(z.plume)},L+.22+vTone+fleck),rampAt(${c(z.rockwarm)},L+.31+vTone),.28);
  } else if(vKind>18.5){
    colour=mix(vec3(.96,.68,.29),vec3(1.,.93,.61),uDusk);
  } else if(vKind>17.5){
    colour=mix(vec3(.14,.112,.14),vec3(.55,.38,.20),clamp(.46*L+1.7*vTone,0.,1.));
  } ${yun?yunSurface:""}else if(vKind>15.5){
    vec2 block=vec2(vUv.x/3.2,vP.y/1.65);
    block.x+=mod(floor(block.y),2.)*.5;
    vec2 edge=min(fract(block),1.-fract(block));
    float joint=1.-smoothstep(.01,.070,min(edge.x,edge.y));
    float grain=(vnoise(vP.xz*1.8+vP.y)-.5)*.022;
    float tone=L+vTone+.19+grain;
    if(vKind<16.5)tone+=(hash21(floor(block))-.5)*.07-joint*.122;
    colour=mix(rampAt(${c(z.plume)},tone),rampAt(${c(z.rockwarm)},tone+.11),.32);
  } else if(vKind>14.5){
    colour=mix(rampAt(${c(z.violet)},L+.34),rampAt(${c(z.plume)},L+.47),smoothstep(-.8,.85,vTone));
  } else if(vKind>12.5){
    float chip=(vnoise(vP.xz*.72+vP.y*.31)-.5)*.061+(vnoise(vP.xz*3.3+vP.y*2.)-.5)*.032;
    float moon=uDusk*(.10+.12*max(N.y,0.));
    float topTile=1.-step(13.5,vKind);
    float patina=smoothstep(.57,.84,vnoise(vP.xz*.12+vec2(vP.y*.075,1.3)))*.16*topTile;
    float lap=topTile*(.10*smoothstep(.65,.92,vUv.y)-.042*(1.-smoothstep(.05,.23,vUv.y)));
    float clay=L+moon+vTone+chip-lap-(vKind>13.5?.17:.056);
    // Keep the narrow returns terracotta at a distance, not black pinholes.
    if(vKind>13.5)clay=max(clay,.045+.22*(1.-uDusk)+vTone);
    float kiln=vnoise(vP.xz*.17+vec2(.1,.22)*vP.y);
    colour=mix(rampAt(${c(z.soil)},clay),rampAt(${c(z.path)},clay-.075),.16);
    colour*=mix(vec3(1.04,.83,.84),vec3(1.10,.99,.91),kiln);
    if((vFinish.z<.5&&vFacade.x<-.5)||abs(vFinish.z-2.)<.25){
      vec3 slate=mix(vec3(.15,.16,.31),vec3(.50,.67,.79),smoothstep(-.18,1.08,clay));
      slate+=vec3(.09,.055,.04)*kiln-.095*lap;
      colour=mix(colour,slate,.94);
    }
    colour=roofFinish(colour,clay,vUv);
    colour=mix(colour,rampAt(${c(z.clover)},clay-.08),patina);
  } else if(vKind>11.5&&(vFacade.x< -1.5||(vFinish.z<.5&&vFacade.x<-.5)||abs(vFinish.z-2.)<.25)){colour=vFacade.x< -1.5?mix(vec3(.53,.08,.15),vec3(1.,.32,.18),L):mix(vec3(.19,.19,.32),vec3(.51,.64,.76),L);} else if(vKind>11.5){colour=mix(rampAt(${c(z.soil)},L+vTone-.04),rampAt(${c(z.path)},L-.04),.24);} else if(vKind>10.5){colour=vFacade.x< -2.5?mix(vec3(.07,.235,.27),vec3(.29,.755,.66),smoothstep(-.1,1.,L+vTone)):rampAt(${c(z.plume)},L+.43+vTone);} else if(vKind>9.5){
    colour=rampAt(${c(z.clover)},L+vTone-.04);
  } else if ((vKind > 4.5 && vKind < 5.5) || vKind>8.5) {
    float r = vUv.y / ${c(ho.row)}, row = floor(r);
    float c = vUv.x / ${c(ho.width)} + mod(row, 2.0) * 0.5 + (hash21(vec2(row, 7.7)) - 0.5) * ${c(ho.jitter)};
    seed = hash21(vec2(floor(c), row) + 2.9);
    vec2 q = abs(vec2(fract(c), fract(r)) - 0.5) * 2.0;
    float edge = pow(pow(q.x, ${c(ho.round)}) + pow(q.y, ${c(ho.round)}), ${c(1/ho.round)});
    float mortar = smoothstep(${c(ho.mortar[0])}, ${c(ho.mortar[1])}, edge);
    float tone = L + vTone + ${c(ho.tone)} + (seed - 0.5) * ${c(ho.vary)} + (fract(r) - 0.5) * ${c(ho.dome)} * (1.0 - mortar) - mortar * ${c(ho.mortar[2])};
    colour = mix(rampAt(${c(z.rock)}, tone), rampAt(${c(z.rockwarm)}, tone), hash21(vec2(floor(c), row) + 9.1) * ${c(ho.warm)});
    if(vKind>8.5)colour=mix(rampAt(${c(z.plume)},tone+.062+.045*mortar),colour,.17);
  } else {
    float tone = L + vTone + boards(vUv, floor(vTone * 97.0) + vKind * 13.0, seed);
    tone -= ${c(ln.grime[1])} * (1.0 - smoothstep(-0.5, ${c(ln.grime[0])}, vUv.y));
    colour = vKind > 6.5 ? rampAt(${c(z.water)}, tone + ${c(l1)}) : rampAt(${c(z.soil)}, tone);
  }
  if(abs(vKind-8.)<.25&&abs(vFinish.z-2.)<.25)colour=mix(vec3(.19,.19,.32),vec3(.51,.64,.76),L);
  if((vKind>11.5&&vKind<12.5&&vFacade.x> -1.5)||abs(vKind-8.)<.25)colour=roofFinish(colour,L+vTone-.04,vUv);
  if(abs(vFacade.x+5.)<.25&&vFacade.z>0.)discard;
  if(abs(vFacade.x+4.)<.25){
    float spots=vnoise(vUv*vec2(.71,1.21))+vnoise(vUv*4.2)*.36;
    float moss=smoothstep(.64,.91,spots+.46*vFacade.y-.32*abs(vUv.y-.18));
    colour=mix(colour,mix(vec3(.115,.205,.115),vec3(.43,.54,.216),clamp(L,0.,1.)),moss*vFacade.y*.87);
  }
  ${dwarf?basalt:elf?moonstone:""}
  vec3 lit=fireTint(colour,L,fire);
  if(vFacade.x>0.${yun||nocturne?" && (vKind<17.01||vKind>17.49)":""}){
    vec2 toLamp=(vUv-vFacade.yz)*vec2(.29,.235);
    lit+=vec3(.57,.295,.075)*exp(-dot(toLamp,toLamp))*(.06+.94*uDusk);
  }
  if(uBuildHover>.5 && abs(vBuildPart-uBuildHover)<.25)lit=mix(lit,vec3(1.,.93,.75),.05);
  lit=mix(lit,snowOn(lit,vP,N.y,L,fire+.35*(1.-N.y)),.78+.19*smoothstep(.48,.95,N.y));
  gl_FragColor=vec4(lit,1.);
}`;function fh(t){return new kt({uniforms:{...t.uniforms,uBuildHover:{value:0},uTryLook:{value:new _t.Vector4()},uPatina:{value:0},uVillageTime:{value:new _t.Vector2()}},vertexShader:u1,fragmentShader:h1,side:we})}function mh(t,e,o){let n=[],s=new us,i=Dr(t),r=new us;r.material=fh(t);r.visible=false;s.add(i.posts.mesh,i.rails.mesh,r);const buffers=houseSurfaces(_t,r,ao),jobs=houseJobs(e,buffers,display);const picker=createHousePicker(_t,e,r.material.uniforms.uVillageTime.value),order=new WeakMap(),showRelief=createReliefPreview(_t,s,r.material);let sequence=0,editing=null,preview=null,entrances=[],shown=[],source=null;const parentOf=value=>shown.find(r=>houseKey(r)===value?.form?.support?.id);function a(){const next=resolveStoreys(n.map(p=>p===editing&&preview?preview:p.form?p:shapedRecord(p,houseShape(p),p.houseId)),e);jobs.request(next,n,!!preview)}function display(next,h,homes,records){shown=next;picker.set(records,h,shown);const ground=shown.filter(r=>!r.form.support);entrances=h.map((p,j)=>{for(const door of p.doors??[])door.home=homes[j];return p.doors??[]});let m=h.flatMap(p=>p.posts),f=h.flatMap(p=>p.rails);i.posts.write(m.length,(p,u,g,v,d)=>{let w=m[p];u.set([...w.at,w.height],p*4),g.set([w.r,0,0,w.tone],p*4),v.set([Ft.none,Ft.none,0,0],p*4),d.set([0,0,0,0],p*4)}),i.rails.write(f.length,(p,u,g,v)=>{let d=f[p];u.set([...d.from,d.r],p*4),g.set([...d.to,d.tone],p*4),v.set([0,0,0,0],p*4)}),source={models:h,homes,records,surfaces:buffers.sync(h,shown,homes)};r.visible=n.length>0,Ka(t,"sheds",h.map(p=>p.lamp).filter(lamp=>lamp[3]>0)),t.uniforms.uHouse.value.forEach((p,u)=>{let g=ground[u],v=t.uniforms.uHouseSize.value[u];if(!g)return v.set(0,0,0,0);p.set(g.x,g.z,Math.cos(g.yaw),Math.sin(g.yaw)),v.set(g.half[0]+Rt.keep.wall,g.half[1]+Rt.keep.wall,g.form?.type==="round"?1:0,0)})}let l={mesh:s,limitShrink,settle:jobs.settle,get busy(){return jobs.busy},anchor:value=>editedStorey(value,parentOf(value)),supports:value=>supported(value,parentOf(value)),inheritOrder:(next,old)=>order.set(next,order.get(old)),facadeMaterial:r.material,villageTime:r.material.uniforms.uVillageTime.value,pick:ray=>picker.hit(ray),tryLook:(index,codes)=>showRelief(source,shown,index,codes),highlight:part=>{r.material.uniforms.uBuildHover.value=part},preview(original,value){if(!editing&&!original)return;editing=original;preview=value?l.anchor(value):null;a()},get doors(){return entrances},get shown(){return shown},
  walkBatch(){return {...source,shown,mesh:source.surfaces[0]??r}},
  updateHomes:buffers.updateHomes,updateWater:buffers.updateWater,get records(){return n},stale:!1,scan:h=>n.filter(m=>h(m.x,m.z,m)),take(h,m){let f=l.scan(h,m);if(!m?.onlyHouse)f=withUpperStoreys(f,n);return l.drop(f),f},drop(h){for(let m of h){let f=n.indexOf(m);f<0||(n.splice(f,1),m.form?.support||o.unblock(m.x,m.z,m),l.stale=!0)}},give(h){for(let m of h)if(!n.includes(m)){if(!order.has(m))order.set(m,sequence++);n.push(m);if(!m.form?.support)o.block(m.x,m.z,m.foot,m);l.stale=true}if(h.length)n.sort((a,b)=>order.get(a)-order.get(b))},reset:()=>l.drop([...n]),flush(){l.stale&&(a(),l.stale=!1)}};return a(),l}var Zo={boulders:71,planting:1822160172,daisies:4132136868,rim:3435445295,beds:2439083046,drifts:2091159925,fringe:4052109517,path:83,lawn:4088092230,trees:3172};async function dh(t){let{scene:e,light:o,terrain:n,cover:s,stage:i}=t,r=ml(),a=T=>pl({terrain:n,plot:r,rnd:so(T)}),l={plants:[],discs:[]},h=[];await i("stones");let m=[zu(t,a(Zo.boulders),l.plants)],f={g:a(Zo.planting),lists:l,cores:[]},p=Du(t,f.g);await i("flowers");if(!willow){for(let[T,R,M,A]of a0)wa(f,"shrub",T,R,M,A);for(let[T,R,M]of s0)wa(f,"tuft",T,R,M);for(let[T,R,M]of r0)wa(f,"rosette",T,R,M);for(let[T,R,M]of f0)r.free(T,R,2)&&(r.keep(T,R,2),jl(f.g,l,T,R,M));let u=a(Zo.daisies);for(let[T,R,M]of h0)Zl(u,l,T,R,M,5.5);}if(!yun&&!nocturne)su({...f,g:a(Zo.rim)});let g=a(Zo.beds),v=a(Zo.drifts),d=a(Zo.fringe);if(!willow){for(let[T,R,M,A]of Ua)Il(g,l.discs,T,R,M,A);for(let[T,R,M,A,P]of p0)Er(v,l,T,R,M,A,P);Jl(d,l.plants),tu(d,l.plants),m.push(...Ou(t,a(Zo.path),l.plants));}await i("grass"),$l(a(Zo.lawn),h);if(brook||throne){let keep=0;for(const item of h)if(throne?item.root[2]>303&&(item.root[0]<170||item.root[0]>305)&&item.root[2]<345:!paved(item.root[0],item.root[2]))h[keep++]=item;h.length=keep}await i("trees");let w=a(Zo.trees),y=willow?[]:i0.map(([T,R,M])=>Sr(w,l.plants,T,R,M)),b=({root:T})=>y.every(R=>Math.hypot(T[0]-R.root[0],T[2]-R.root[2])>=R.foot),x=h.filter(b),k=l.plants.filter(b),S=l.discs.filter(({stem:T})=>b(T));for(let{root:T,foot:R}of y)r.block(T[0],T[2],R);let $=(T,...R)=>e.add(...R.map(M=>Object.assign(M,{name:T})));$("stones",m[0],p,...m.slice(1));let E={lawn:Su(o,x,largeLand?3:5,T=>$("grass",T),s.count,s),plants:Mu(o,k),discs:Eu(o,S),cores:Tu(o,r,f.cores),stones:Au(r,m),wood:ku(o,r,y),crowns:$u(o,y.flatMap(T=>T.leaves)),fires:oh(o,n,r),fences:ch(o,n,()=>E),sheds:mh(o,n,r)};return $("plants",E.plants.mesh,E.discs.mesh,E.cores.mesh,E.wood.mesh,E.crowns.mesh),$("fire",E.fires.mesh),$("fences",E.fences.mesh),$("sheds",E.sheds.mesh),$("life",...Bu(o,n,ja)),s.settle(),{plot:r,beds:E,grow:a,layer:$,counts:{lawn:x.length,plants:k.length,discs:S.length}}}var f1=3.5,p1=40,Hs={time:600,move:{mouse:8,touch:14},slack:{mouse:2,touch:10},drop:1.7};function gh({canvas:t,camera:e,terrain:o,light:n,footing:s,tap:i=()=>!1,pet:r=()=>!1}){let a=n.uniforms,l=new Nt,h=new Nt,m={slot:0,burst:0,last:null,down:null};function f(y){let b=t.getBoundingClientRect();l.set((y.clientX-b.left)/b.width*2-1,1-(y.clientY-b.top)/b.height*2,-1).unproject(e),e.getWorldDirection(h)}function p(y,block=false,pointer=false){
 if(block)return o.blocks.cast(y);
 const deck=pointer&&window.cottage?.tools.workBridge?.mode==="erase"&&o.bridges?.hit(y);
 const precise=(deck||o.sky?.lands.size||pointer&&(yun||nocturne))?o.blocks.surfaceHit(y):null;
 if(deck&&(!precise||deck.y>=precise.y-.15))return deck;
 if(precise)return Object.assign(s.hit(y.slice(0,3),y.slice(3),(precise.y-y[1])/y[4]),{ray:y});
 let origin=y.slice(0,3);if(o.blocks.elevation.peak){const ground=o.blocks.surfaceHit(y);if(ground)origin[1]-=o.blocks.elevation.at(ground.x,ground.z)}let b=s.hit(origin,y.slice(3));return o.edge(b.x,b.z)<=-2?null:(b.ray=y,b)}function u(y,block=false){return f(y),p([...l.toArray(),...h.toArray()],block,true)}function g(y){return(Hs.slack[y.pointerType]??Hs.slack.mouse)*(e.right-e.left)/e.zoom/t.getBoundingClientRect().width}function v(y){return f(y),r(l.toArray(),h.toArray(),g(y))}function d(y,b){o.water.push(y,b);let x=m.last,k=x?y-x[0]:0,S=x?b-x[1]:0,$=Math.hypot(k,S);if(x&&$<f1)return;let E=x&&$<p1,T=m.slot++%m0;a.uPush.value[T].set(y,b,a.uTime.value,E?1:.6),a.uPushDir.value[T].set(E?k/$:0,E?S/$:0),m.last=[y,b]}function w(y,b){a.uBurst.value[m.burst++%d0].set(y,b,a.uTime.value,1),o.water.drop(y,b,Hs.drop,a.uTime.value)}return t.addEventListener("pointermove",y=>{if(y.pointerType==="touch"||y.buttons)return;let b=u(y);b&&d(b.x,b.z)}),t.addEventListener("pointerleave",()=>{m.last=null,o.water.lift()}),t.addEventListener("pointerdown",y=>{m.down=[y.clientX,y.clientY,performance.now()]}),t.addEventListener("pointerup",y=>{let b=m.down;if(m.down=null,!b||performance.now()-b[2]>Hs.time||Math.hypot(y.clientX-b[0],y.clientY-b[1])>(Hs.move[y.pointerType]??Hs.move.mouse)||(f(y),i(l.toArray(),h.toArray(),g(y))))return;let x=u(y);x&&w(x.x,x.z)}),{brush:d,burst:w,locate:u,cast:p,held:v}}var Nr=Math.PI/180,m1=Math.atan2(Wa[1],Wa[0]);function vh(t){let e=t.sunDir,o=t.tune,n=()=>({turn:Math.round((Math.atan2(e.z,e.x)/Nr+360)%360),lift:Math.round(Math.asin(e.y)/Nr)}),s={sun:e.clone(),spot:[...o.spot],turn:Math.atan2(e.z,e.x)};function i(h,m){let f=h*Nr,p=m*Nr,u=m1+f-s.turn;e.set(Math.cos(p)*Math.cos(f),Math.sin(p),Math.cos(p)*Math.sin(f)),t.uniforms.uPoolAxis.value.set(Math.cos(u),Math.sin(u)),t.aimShadow()}function r(){e.copy(s.sun),t.uniforms.uPoolAxis.value.set(...Wa),t.aimShadow(),Object.assign(o,{spot:[...s.spot],size:1,power:1})}let a=t.uniforms.uPool.value;function l(h,m){o.spot=[o.spot[0]+h-a.x,o.spot[1]+m-a.y],a.x=h,a.y=m}return{tune:o,angles:n,aim:i,reset:r,moveTo:l,centre:()=>[a.x,a.y]}}var Is=[10,30],cc=84,d1=Math.PI/36,g1=.1,v1={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]},wh=t=>Math.max(0,Math.min(1,t));function yh({label:t,input:e}){let o=Q("button",{type:"button",ariaLabel:t}),n=Q("div",{className:"dial"},o),s={angle:0,share:0},i=0,r=()=>i||=(n.offsetWidth||cc)/cc;addEventListener("resize",()=>{i=0});function a(m,f){Object.assign(s,{angle:m,share:f});let p=(Is[0]+(Is[1]-Is[0])*f)*r();o.style.transform=`translate(${Math.cos(m)*p}px, ${Math.sin(m)*p}px)`}function l(m,f){a(m,f),e(m,f)}function h(m){let f=n.getBoundingClientRect(),p=m.clientX-f.left-f.width/2,u=m.clientY-f.top-f.height/2;i=f.width/cc,l(Math.atan2(u,p),wh((Math.hypot(p,u)/i-Is[0])/(Is[1]-Is[0])))}return n.addEventListener("pointerdown",m=>{n.setPointerCapture(m.pointerId),h(m)}),n.addEventListener("pointermove",m=>{n.hasPointerCapture(m.pointerId)&&h(m)}),o.addEventListener("keydown",m=>{let f=v1[m.key];f&&(m.preventDefault(),l(s.angle+f[0]*d1,wh(s.share+f[1]*g1)))}),{node:n,set:a}}var bh={near:2,far:8},w1={ArrowUp:[1,0],ArrowDown:[-1,0],ArrowRight:[0,1],ArrowLeft:[0,-1]},Bs=[75,20],y1=4,xh=Math.PI/180,Mh=t=>`${t}%`;function Eh({canvas:t,camera:e,terrain:o,light:n,rig:s,touch:i}){let r=n.sunDir,a=s.tune,{box:l}=o,h=new Nt,m=new Nt,f=Q("button",{type:"button",className:"spot",ariaLabel:"移动灯光"}),p=io({label:"大小",min:40,max:180,step:5,value:100,show:Mh,input:E=>{a.size=E/100}}),u=io({label:"亮度",min:40,max:160,step:5,value:100,show:Mh,input:E=>{a.power=E/100}}),g=yh({label:"太阳方向与高度",input:(E,T)=>s.aim((E+d())/xh+90,Bs[0]+(Bs[1]-Bs[0])*T)}),v=!1;function d(){return e.getWorldDirection(m),Math.atan2(m.z,m.x)}function w(){let[E,T]=s.centre(),R=0;for(let M=0;M<3;M++){let A=Math.max(R,0)/r.y;R=o.height(h.set(E+r.x*A,R,T+r.z*A).x,h.z)}return h.setY(R)}function y(E,T,R){let M=Math.max(T,0)/r.y;s.moveTo(Math.max(l.x0,Math.min(l.x1,E-r.x*M)),Math.max(l.z0,Math.min(l.z1,R-r.z*M)))}function b(E){v=E,f.classList.toggle("on",E)}function x(){if(!v)return;let E=w().project(e);f.style.transform=`translate(${(E.x+1)/2*t.clientWidth}px, ${(1-E.y)/2*t.clientHeight}px)`,g.set(Math.atan2(r.z,r.x)-d()-Math.PI/2,(Bs[0]-Math.asin(r.y)/xh)/(Bs[0]-Bs[1]))}function k(){s.reset(),p.set(100),u.set(100)}let S=null;f.addEventListener("pointerdown",E=>{let T=f.getBoundingClientRect();S=[E.clientX-T.left-T.width/2,E.clientY-T.top-T.height/2],f.setPointerCapture(E.pointerId)}),f.addEventListener("pointermove",E=>{let T=S&&i.locate({clientX:E.clientX-S[0],clientY:E.clientY-S[1]});T&&y(T.x,o.height(T.x,T.z),T.z)});for(let E of["pointerup","pointercancel"])f.addEventListener(E,()=>{S=null});f.addEventListener("keydown",E=>{let T=w1[E.key];if(!T)return;E.preventDefault();let R=e.getWorldDirection(h).setY(0).normalize(),M=E.shiftKey?bh.far:bh.near,[A,P]=s.centre();y(A+(R.x*T[0]-R.z*T[1])*M,0,P+(R.z*T[0]+R.x*T[1])*M)});let $=Xa(p.row,u.row,Za({label:"重置",icon:"undo",press:k}));return $.style.setProperty("--tone",`#${Ga.spark[y1]}`),t.parentNode.append(f),{slip:[g.node,$],show:b,sync:x}}var Th="cottage-island-settings",kh={backdrop:"twilight",quality:"auto",cap:60,music:.7,sound:.8,stats:!1};function x1(){try{return{...kh,...JSON.parse(localStorage.getItem(Th))}}catch{return{...kh}}}var Fs=x1(),$h=new Set,fe={get:()=>Fs,set(t){Fs={...Fs,...t};try{localStorage.setItem(Th,JSON.stringify(Fs))}catch{}$h.forEach(e=>e(Fs))},watch(t){$h.add(t),t(Fs)}};var M1=500,Sh=2e3,E1=3,k1=[["草地","grass"],["植被","plants"],["岩石","stones"],["萤火虫","life"],["阴影","shadows"],["辉光","glow"],["骨架","skeleton",!1]],Ah=t=>`${t.toFixed(1)} ms`,$1=t=>t>=1e6?`${(t/1e6).toFixed(2)}M`:t>=1e3?`${Math.round(t/1e3)}k`:`${t}`;function T1(t){let e=t.getExtension("EXT_disjoint_timer_query_webgl2"),o=[],n={time:0,count:0},s=null;function i(){for(;o.length&&t.getQueryParameter(o[0],t.QUERY_RESULT_AVAILABLE);){let h=o.shift();t.getParameter(e.GPU_DISJOINT_EXT)||(n.time+=t.getQueryParameter(h,t.QUERY_RESULT)/1e6,n.count++),t.deleteQuery(h)}}function r(){e&&(i(),!(o.length>=E1)&&(s=t.createQuery(),t.beginQuery(e.TIME_ELAPSED_EXT,s)))}function a(){s&&(t.endQuery(e.TIME_ELAPSED_EXT),o.push(s),s=null)}function l(){let h=n.count?n.time/n.count:0;return Object.assign(n,{time:0,count:0}),h}return{ready:!!e,begin:r,end:a,mean:l}}function Rh({pill:t,panel:e,renderer:o,scene:n,light:s,pipeline:i,bones:r}){let a=o.domElement,l=T1(o.getContext()),h=l.ready?"显卡":"处理器",m=R0(["帧率","帧耗时",h,"绘制次数","三角形","像素"]),f=L0(t,e),p={since:0,frames:0,busy:0,mark:0};o.info.autoReset=!1;function u(w){let y=w-p.since,{calls:b,triangles:x}=o.info.render;y>Sh&&Object.assign(p,{since:w,frames:0,busy:0}),!(y<M1||y>Sh)&&(m.set("帧率",`${Math.round(p.frames*1e3/y)}`),m.set("帧耗时",Ah(y/p.frames)),m.set(h,Ah(l.ready?l.mean():p.busy/p.frames)),m.set("绘制次数",`${b}`),m.set("三角形",$1(x)),m.set("像素",`${a.width}\xD7${a.height}`),Object.assign(p,{since:w,frames:0,busy:0}))}let g={begin(){o.info.reset(),f.open()&&(p.mark=performance.now(),l.begin())},end(){if(l.end(),!f.open())return;let w=performance.now();p.busy+=w-p.mark,p.frames++,u(w)}};function v(w,y){if(w==="skeleton")r.show(y);else if(w==="shadows")s.state.shadows=y;else if(w==="glow")i.state.glow=y;else for(let b of n.children)b.name===w&&(b.visible=y)}let d={stats:m.grid,layers:A0({options:k1,flip:v})};return{pill:t,pop:f,meter:g,parts:d}}var Ta=[["twilight","薄暮","#8e91b5","#262a48"],["plum","梅紫","#a686a2","#34203a"],["sunset","晚霞","#d0a88d","#401526"],["lagoon","浅湾","#78a1a5","#072b37"],["sky","碧空","#6891b4","#0b223e"],["mist","雾蓝","#b5bfc9","#2b343d"],["pearl","珍珠白","#efeff5","#bcbdc7"],["ink","墨色","#262a33","#0d111d"]],Sa={name:"自选颜色",start:[.62,.06,165]},Kt={light:[.9,.1],chroma:.17,size:[96,48],step:.02,far:.1},Xn={light:.445,chroma:.95,top:.88,most:.085},S1=420,A1=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2,R1=matchMedia("(prefers-reduced-motion: reduce)");function lc(t,e,o){let n=e*Math.cos(o*Math.PI/180),s=e*Math.sin(o*Math.PI/180),i=(t+.3963377774*n+.2158037573*s)**3,r=(t-.1055613458*n-.0638541728*s)**3,a=(t-.0894841775*n-1.291485548*s)**3;return[4.0767416621*i-3.3077115913*r+.2309699292*a,-1.2684380046*i+2.6097574011*r-.3413193965*a,-.0041960863*i-.7034186147*r+1.707614701*a]}function zh([t,e,o]){let n=0,s=e,i=lc(t,e,o),r=a=>a.every(l=>l>=-5e-4&&l<=1.0005);if(!r(i)){for(let a=0;a<12;a++){let l=(n+s)/2,h=lc(t,l,o);r(h)?[n,i]=[l,h]:s=l}i=lc(t,n,o)}return i.map(a=>Math.round(255*Math.min(1,Math.max(0,a<=.0031308?12.92*a:1.055*a**(1/2.4)-.055))))}var Cs=t=>"#"+zh(t).map(e=>e.toString(16).padStart(2,"0")).join("");function Hr(t){let[e,o,n]=[1,3,5].map(m=>parseInt(t.slice(m,m+2),16)/255).map(m=>m<=.04045?m/12.92:((m+.055)/1.055)**2.4),s=Math.cbrt(.4122214708*e+.5363325363*o+.0514459929*n),i=Math.cbrt(.2119034982*e+.6806995451*o+.1073969566*n),r=Math.cbrt(.0883024619*e+.2817188376*o+.6299787005*n),a=.2104542553*s+.793617785*i-.0040720468*r,l=1.9779984951*s-2.428592205*i+.4505937099*r,h=.0259040371*s+.7827717662*i-.808675766*r;return[a,Math.hypot(l,h),(Math.atan2(h,l)*180/Math.PI+360)%360]}function Lh([t,e,o],n){return n==="dusk"?{dusk:Cs([t,e,o]),day:Cs([Math.min(Xn.top,t/Xn.light),Math.min(Xn.most,e/Xn.chroma),o])}:{day:Cs([t,e,o]),dusk:Cs([t*Xn.light,Math.min(Xn.most,e*Xn.chroma),o])}}function Ph(t,e,o){let[n,s]=[t,e].map(i=>[1,3,5].map(r=>parseInt(i.slice(r,r+2),16)));return"#"+n.map((i,r)=>Math.round(i+(s[r]-i)*o).toString(16).padStart(2,"0")).join("")}function _h({name:t,own:e}){let o=Q("button",{type:"button",ariaLabel:t,className:e?"own":""},Q("i"));return o.setAttribute("aria-pressed",!1),o}function L1(t){let e=Q("canvas",{width:Kt.size[0],height:Kt.size[1]}),o=Q("i",{className:"knob"}),n=Q("div",{className:"pad",tabIndex:0,role:"slider",ariaLabel:"颜色"},e,o),s=[...Sa.start],i=null,r=io({label:"颜色",min:0,max:359,step:1,value:s[2],long:!0,show:h=>`${h}`,input:h=>{s[2]=h,a(),t(s,!1)}});r.row.classList.add("hue"),r.row.querySelector("input").addEventListener("change",()=>t(s,!0));function a(){let[h,m]=Kt.size,f=e.getContext("2d");if(i!==s[2]){let p=f.createImageData(h,m);for(let u=0;u<m;u++){let g=Kt.light[0]+(Kt.light[1]-Kt.light[0])*(u/(m-1));for(let v=0;v<h;v++){let[d,w,y]=zh([g,Kt.chroma*v/(h-1),s[2]]),b=(u*h+v)*4;p.data.set([d,w,y,255],b)}}f.putImageData(p,0,0),i=s[2]}o.style.left=`${s[1]/Kt.chroma*100}%`,o.style.top=`${(s[0]-Kt.light[0])/(Kt.light[1]-Kt.light[0])*100}%`,o.style.setProperty("--tint",Cs(s)),n.setAttribute("aria-valuetext",Cs(s)),r.row.style.setProperty("--light",s[0])}function l(h){let m=n.getBoundingClientRect(),f=Math.min(1,Math.max(0,(h.clientX-m.left)/m.width)),p=Math.min(1,Math.max(0,(h.clientY-m.top)/m.height));s=[Kt.light[0]+(Kt.light[1]-Kt.light[0])*p,Kt.chroma*f,s[2]],a(),t(s,!1)}return n.addEventListener("pointerdown",h=>{n.setPointerCapture(h.pointerId),l(h)}),n.addEventListener("pointermove",h=>{n.hasPointerCapture(h.pointerId)&&l(h)}),n.addEventListener("pointerup",()=>t(s,!0)),n.addEventListener("keydown",h=>{let m=h.shiftKey?Kt.far:Kt.step,f={ArrowLeft:[0,-1],ArrowRight:[0,1],ArrowUp:[1,0],ArrowDown:[-1,0]}[h.key];f&&(h.preventDefault(),s=[Math.min(Kt.light[0],Math.max(Kt.light[1],s[0]+f[0]*m)),Math.min(Kt.chroma,Math.max(0,s[1]+f[1]*m*Kt.chroma/.5)),s[2]],a(),t(s,!0))}),{node:Q("div",{className:"picker"},n,r.row),set(h){s=[Math.min(Kt.light[0],Math.max(Kt.light[1],h[0])),Math.min(Kt.chroma,h[1]),h[1]<.004?s[2]:Math.round(h[2])%360],r.set(s[2]),a()}}}function Dh({light:t,tint:e}){let o=fe.get().backdrop,n=typeof o=="object"&&o?{...o}:{id:Ta.some(([d])=>d===o)?o:"twilight"},s=0,i=p(n),r=()=>fe.set({backdrop:n,sky:p(n).dusk});fe.get().sky!==i.dusk&&fe.set({sky:i.dusk});let a=()=>document.body.classList.contains("dusk")?"dusk":"day",l=Ta.map(([d,w])=>[d,_h({name:w})]).concat([["own",_h({name:Sa.name,own:!0})]]),h=Q("span",{className:"value"}),m=L1((d,w)=>{n={id:"own",pick:d.map(y=>+y.toFixed(4)),mode:a()},g(p(n),!1),w&&r()}),f=Q("div",{className:"folded"},Q("div",{className:"inner"},m.node));function p(d){if(d.id==="own")return Lh(d.pick??Sa.start,d.mode??"dusk");let[,,w,y]=Ta.find(([b])=>b===d.id)??Ta[0];return{day:w,dusk:y}}function u(){let d=a(),w=n.id==="own"?p(n):n.ownSeen?p(n.ownSeen):null;for(let[y,b]of l)if(b.setAttribute("aria-pressed",y===n.id),y==="own")b.style.setProperty("--own",(w??Lh(Sa.start,"dusk"))[d]);else{let{day:x,dusk:k}=p({id:y});b.style.setProperty("--day",x),b.style.setProperty("--dusk",k)}h.textContent=v(),f.classList.toggle("open",n.id==="own"),n.id==="own"&&m.set(Hr(p(n)[d]))}function g(d,w=!0){cancelAnimationFrame(s);let y=i,b=performance.now();if(i=d,!w||R1.matches){t.backdrop(d.day,d.dusk),e();return}let x=k=>{let S=A1(Math.min(1,(k-b)/S1));t.backdrop(Ph(y.day,d.day,S),Ph(y.dusk,d.dusk,S)),S<1?s=requestAnimationFrame(x):e()};s=requestAnimationFrame(x)}let v=()=>n.id==="own"?Sa.name:Ta.find(([d])=>d===n.id)[1];for(let[d,w]of l)w.addEventListener("pointerenter",y=>{y.pointerType==="mouse"&&(h.textContent=w.ariaLabel)}),w.addEventListener("pointerleave",()=>{h.textContent=v()}),w.onclick=()=>{if(d==="own")n={...n.id==="own"?n:n.ownSeen??{id:"own",pick:Hr(p(n)[a()]),mode:a()},id:"own"};else{let y=n.id==="own"?{...n}:n.ownSeen;n={id:d,...y?{ownSeen:y}:{}}}r(),u(),g(p(n))};return addEventListener("cottage-dusk",u),g(i,!1),u(),Q("div",{className:"group backdrop"},Q("div",{className:"head"},Q("span",{className:"name",textContent:"背景"}),h),Q("div",{className:"dots spread",role:"group",ariaLabel:"背景"},...l.map(([,d])=>d)),f)}var P1=/Mac|iPhone|iPad|iPod/.test(navigator.platform),_1=[["自动","auto"],["流畅","low"],["均衡","medium"],["精致","high"]],z1=[["30",30],["60",60],["120",120],["不限",0]],D1=[["1x",1],["4x",4],["16x",16]],O1=[[["选择工具","1","to","0"],["建造房屋","S"],["窗户","J"],["旋转建筑","R"],["收起工具","Esc"]],[["撤销","Z"],["重做",...P1?["Cmd","Shift","Z"]:["Ctrl","Y"]]],[["风","W"],["回到全景","H"],["奶牛速度","F"]]],Nh=20,Hh={ink:9,gap:12},N1=90;function uc({label:t,options:e,value:o,pick:n}){let s=e.map(([i,r])=>{let a=Q("button",{type:"button"},Q("span",{textContent:i}));return a.setAttribute("aria-pressed",r===o),a.onclick=()=>{s.forEach((l,h)=>l.setAttribute("aria-pressed",e[h][1]===r)),n(r)},a});return Q("div",{className:"row"},Q("span",{className:"name",textContent:t}),Q("div",{className:"choice",role:"group",ariaLabel:t},...s))}function H1({label:t,value:e,flip:o}){let n=Q("button",{type:"button",className:"switch",ariaLabel:t},Q("i")),s=i=>n.setAttribute("aria-pressed",i);return s(e),n.onclick=()=>{let i=n.getAttribute("aria-pressed")!=="true";s(i),o(i)},Q("div",{className:"row"},Q("span",{className:"name",textContent:t}),n)}function I1(){let t=e=>e==="to"?Q("span",{className:"to",textContent:"to"}):Q("kbd",{className:"cap"},Q("span",{textContent:e}));return Q("div",{className:"keys"},...O1.map(e=>Q("div",{className:"key-group"},...e.map(([o,...n])=>Q("div",{className:"key"},Q("span",{className:"name",textContent:o}),Q("span",{className:"caps"},...n.map(t)))))))}function B1(t,e){let o=Q("div",{className:"folded",id:"settings-keys"},Q("div",{className:"inner"},e)),n=Q("button",{type:"button",className:"fold"},Q("span",{className:"name",textContent:t}),Q("i",{ariaHidden:"true"}));return n.setAttribute("aria-expanded",!1),n.setAttribute("aria-controls",o.id),n.onclick=()=>{let s=n.getAttribute("aria-expanded")!=="true";n.setAttribute("aria-expanded",s),o.classList.toggle("open",s)},[n,o]}function Ih(t){let{panel:e,pill:o,state:n,pipeline:s,light:i,fit:r,reset:a,canvas:l,tint:h}=t,m=Rh(t),f=fe.get(),p=m.pop;function u(E,T=!0){setRenderQuality(E,n,s.state,i.state);if(T){s.resetView();r()}}let g=Q("div",{className:"nerd"},m.parts.stats,m.parts.layers);g.hidden=!f.stats;let v=()=>{d.hidden=!0,w.hidden=!1},d=Q("div",{className:"sure"},Q("span",{className:"ask",textContent:"确定重置当前岛屿吗？"}),Q("div",{className:"pair"},Q("button",{type:"button",className:"soft"},Q("span",{textContent:"取消"})),Q("button",{type:"button",className:"warn"},Q("span",{textContent:"重置小岛"})))),w=Q("button",{type:"button",className:"soft wide"},Q("span",{textContent:"重置小岛"}));d.querySelector(".soft").onclick=v,d.querySelector(".warn").onclick=()=>{a(),v()},w.onclick=()=>{w.hidden=!0,d.hidden=!1,d.scrollIntoView({block:"nearest"})},d.hidden=!0;let y=uc({label:"奶牛速度",options:D1,value:n.pace,pick:E=>{n.pace=E}}),b=()=>{let E=[...y.querySelectorAll("button")];E[(E.findIndex(T=>T.getAttribute("aria-pressed")==="true")+1)%E.length].click(),dispatchEvent(new CustomEvent("cottage-pace",{detail:n.pace}))};e.classList.add("settings"),e.setAttribute("role","dialog"),e.setAttribute("aria-label","游戏设置"),e.append(Q("div",{className:"scroll"},Q("h2",{textContent:"游戏设置"}),Dh({light:i,tint:h}),Q("div",{className:"group"},uc({label:"画质",options:_1,value:f.quality,pick:E=>{u(E),fe.set({quality:E})}}),uc({label:"帧率上限",options:z1,value:f.cap,pick:E=>{n.cap=E,fe.set({cap:E})}})),Q("div",{className:"group"},io({label:"音乐",min:0,max:100,step:5,value:Math.round(f.music*100),long:!0,show:E=>`${E}%`,input:E=>fe.set({music:E/100})}).row,io({label:"音效",min:0,max:100,step:5,value:Math.round(f.sound*100),long:!0,show:E=>`${E}%`,input:E=>fe.set({sound:E/100})}).row),Q("div",{className:"group herd"},y),Q("div",{className:"group keyboard"},...B1("快捷键",I1())),Q("div",{className:"group"},H1({label:"性能数据",value:f.stats,flip:E=>{g.hidden=!E,fe.set({stats:E})}}),g),Q("div",{className:"group"},w,d)));if(willow)demoSettings(d,w,v,()=>liveIsland);let x=()=>document.querySelector(".home .badge")?.getBoundingClientRect(),k=()=>pi()?{right:innerWidth-e.offsetLeft+Nh,left:x()?x().right-Hh.ink+Hh.gap:0}:{};function S(E){E!==p.open()&&(E&&dispatchEvent(new CustomEvent("cottage-open",{detail:"settings"})),!E&&e.contains(document.activeElement)&&o.focus(),p.set(E),zn.ask("settings",E?k():{}),E||v())}addEventListener("cottage-open",E=>{E.detail!=="settings"&&S(!1)}),addEventListener("keydown",E=>{E.key==="Escape"&&S(!1),E.key.toLowerCase()==="f"&&!E.ctrlKey&&!E.metaKey&&!E.altKey&&!E.repeat&&document.body.classList.contains("has-cow")&&b()}),addEventListener("resize",()=>{p.open()&&zn.ask("settings",k())});let $=0;return new ResizeObserver(()=>{!p.open()||pi()||(clearTimeout($),$=setTimeout(()=>zn.ask("settings",k()),N1))}).observe(e),l.addEventListener("pointerdown",()=>S(!1)),n.cap=f.cap,u(f.quality,!1),{meter:m.meter,flip:()=>S(!p.open())}}var Ir=workshop?"cottage-island-workshop-v1":willow?willowKey:"cottage-island-garden";function Bh(){return openIsland(Ir,()=>workshop?workshopPlan():willow?village():[])}var C1=60,G1=1200,U1=100,j1=2e3,Fh=(t,e)=>dispatchEvent(new CustomEvent("cottage-replay",{detail:[t,e]}));function Ch({tools:t,perform:e,settle:o,redraw:n,mark:s=()=>{}}){let i=[],r=[],a=Bh(),l=null;function h(v,d,w=!1){return!w&&!v.changed()?!1:(i.push({log:v,record:d}),i.length>C1&&i.shift(),r.length=0,!0)}function m(){let v=i.pop();return v?(v.log.undo(),r.push(v),!0):!1}function f(){let v=r.pop();return v?(i.push({log:e(v.record),record:v.record}),!0):!1}function p(v){t.flush(),o(i.length>0),a.add(v),dispatchEvent(new Event("cottage-history-change"))}function u(){l=null,t.bridges.restoreBatch(false),i.length=0,r.length=0,a.clear(),o(!1)}function g(v){let d=a.entries(),w={},y=0,b=performance.now();l=w,t.bridges.restoreBatch(true),s(0,!d.length);let x=k=>{if(l!==w)return;let S=performance.now()+k;try{for(;y<d.length&&performance.now()<S;){let $=d[y++];$==="undo"?m():$==="redo"?f():h(e($),$,!0),t.level(),s(y,y===d.length)}}catch{t.bridges.restoreBatch(false);a.shelve(),Fh(d.length,d.length),v();return}if(Fh(y,d.length),y<d.length){performance.now()-b>j1&&(n(),b=performance.now()),setTimeout(()=>x(U1));return}l=null,t.bridges.restoreBatch(false),n(),o(i.length>0)};x(G1)}return{busy:()=>l!==null,count:()=>a.entries().length,commit(v,d){h(v,d)&&(a.add(d),dispatchEvent(new CustomEvent("cottage-stroke",{detail:d.tool}))),o(i.length>0)},undo:()=>!l&&m()&&p("undo"),redo:()=>!l&&f()&&p("redo"),clear:u,restore:g}}var Gh={grass:[2,14,6],flowers:[2,12,5],bush:[4,12,6],tree:[13,36,26],stone:dwarf||elf?[1,30,8]:[1,7,3.5],road:[2,8,4.5],water:[2,9,4],erase:[2,14,5],campfire:[3,12,7],fence:[6,14,9],shed:[12,22,16]},W1={bush:"大小",tree:"大小",stone:"大小",road:"宽度",water:"宽度",campfire:"大小",fence:"高度",shed:"大小"},q1=[["白色","white"],["粉色","pink"],["紫色","violet"],["黄色","yellow"]],K1=[["无",null,"bush"],["白色","white"],["粉色","pink"]],Y1=[["保留草地","grass","lawn"],["裸土","soil"]],Uh={grass:.35,flowers:.35,road:.35,water:.35,erase:.35,bush:1.4,stone:2.6,fence:.1},V1=5,fo=(t,e=V1)=>`#${Ga[t][e]}`,jh={grass:fo("lawn",6),flowers:fo("white"),bush:fo("bush",7),tree:fo("fern",6),stone:fo("rock",7),road:fo("path",6),water:fo("water",7),campfire:fo("fire",6),fence:fo("soil",6),shed:fo("violet",5)},Q1=900,X1={fence:t=>t*.15,shed:t=>(Rt.span[0]+t*Rt.span[1])/2},Z1=new Set(["grass","flowers","bush","stone","erase"]),Wh={most:32,spend:20},J1=300,Tn={auto:-1,step:45,key:"r",every:150,least:14,tip:"按住并拖动，调整门的朝向"},qh="http://www.w3.org/2000/svg";function Kh({terrain,canvas:t,camera:e,controls:o,touch:n,tools:s,settle:i,sips:r}){let a={tool:null,rockType:"ore",villagerMode:"place",fenceStyle:yun||nocturne||dwarf||elf?"stone":"wood",houseType:"square",houseAction:"build",waterMode:"pour",site:1,turn:Tn.auto,length:100,bloom:"white",grown:100,blossom:null,kind:yun||elf?"blossom":dwarf?"fir":s.kinds[0].key,leaf:s.leaves.tones[0].key,fullness:s.leaves.fullness[2],ground:"grass",size:Object.fromEntries(Object.entries(Gh).map(([L,B])=>[L,B[2]]))},l=structuredClone(a),h=new Nt,m=new Nt,f=Ch({tools:s,perform:q,settle:i,redraw:()=>{b=!0},mark:(L,B)=>r?.replay(L,B)});r?.bind(f.count);let p=L=>L.map(([B,V,ct=V,Et])=>[B,V,fo(ct,Et)]),u=Q("div",{className:"ring"}),g=document.createElementNS(qh,"svg"),v=Object.fromEntries(["yard","walls","door"].map(L=>[L,document.createElementNS(qh,"polygon")])),d=null,w=null,y=null,b=!1,x=null,k=!1,S=0,$=null,E=null;a.site=2,g.setAttribute("class","ghost"),g.style.setProperty("--no",fo("fire",6));for(let[L,B]of Object.entries(v))B.setAttribute("class",L),g.append(B);function T(L){a.turn=L,E=null}function R(L){let B=$.press,V=Math.hypot(L.clientX-B.from[0],L.clientY-B.from[1]),ct=V>=Tn.least&&n.locate(L);if(!ct)return;let Et=Math.atan2(-B.hit.ray[3],-B.hit.ray[5]),Wt=Math.atan2(ct.x-B.hit.x,ct.z-B.hit.z);B.turn=((Wt-Et)*180/Math.PI%360+360)%360,E=null}function M(){let{hit:L,turn:B}=$.press,V=a.turn;$.press=null,a.turn=x.pick.turn=B??V,G(L),a.turn=V}let A={stone:dwarf||elf?[rockPanel(a),Q("p",{className:"tip",textContent:"点地面放置，拖动铺成山脊。点岩石可叠放。"})]:[],fence:[ps({label:nocturne?"古堡围墙":yun?"院墙":dwarf?"防线":"围栏样式",options:nocturne?[["黑木栏","wood","#624452"],["月石堡墙","stone","#b4a2be"]]:yun?[["朱木栏","wood","#bc503b"],["粉墙黛瓦","stone","#e9debf"]]:elf?[["银木栏","wood","#93d9c0"],["月石拱墙","stone","#e1e1c8"]]:dwarf?[["矿区木栏","wood","#d59157"],["堡垒城墙","stone","#91aabb"]]:p([["木栅栏","wood","soil",5],["石墙","stone","rock",5]]),value:a.fenceStyle,pick:L=>{a.fenceStyle=L}}),Q("p",{className:"tip",textContent:nocturne?"拖动筑墙，石径穿墙时自动留门。":yun?"拖动画院墙，小路穿过时自动开门。":elf?"拖动绘制，石径穿过时会自动留出拱门。":dwarf?"拖动画城墙，石路穿过时自动留出拱门。":"拖动画围栏，小路穿过时生成木门架或石拱洞。"})],water:[ps({label:nocturne?"幽泉":yun?"山泉":elf?"月光泉":dwarf?"熔岩":"水笔刷",options:nocturne?[["倾注","pour","#8bcbe7"],["泉眼","spring","#4774a2"],["深潭","pond","#504275"]]:yun?[["倾注","pour","#73dfe1"],["泉眼","spring","#349bb4"],["莲花池","pond","#dc8894"]]:elf?[["倾注","pour","#62eae6"],["泉眼","spring","#32b9bd"],["月光湖","pond","#23678c"]]:dwarf?[["浇注","pour","#ff9136"],["熔岩源","spring","#ff5127"],["熔岩池","pond","#a53724"]]:p([["放水","pour","water",6],["泉眼","spring","water",5],["池塘","pond","water",2]]),value:a.waterMode,pick:L=>{a.waterMode=L}}),Q("p",{className:"tip",textContent:yun?"泉眼持续出水。在平地拖画池塘，水中会长出荷花。":elf?"倾注一次放一份水，泉眼持续出水，沿坡拖动开辟水道。":dwarf?"单次浇注、持续喷涌，或拖动画出熔岩池。":"放水一次倒一份，泉眼持续出水。沿下坡拖动可画水道。"})],grass:[io({label:dwarf||elf?"草长":"长度",min:50,max:160,step:5,value:100,show:L=>`${L}%`,input:L=>{a.length=L}}).row],flowers:[io({label:dwarf||elf?"花朵大小":"花朵大小",min:60,max:240,step:10,value:a.grown,show:L=>`${L}%`,input:L=>{a.grown=L}}).row,ps({label:dwarf||elf?"花色":"颜色",options:p(elf?[["月白","white"],["绯红","pink"],["紫藤","violet"],["日轮","yellow"]]:q1),value:a.bloom,pick:L=>{a.bloom=L,P.flowers[0].style.setProperty("--tone",fo(L))}})],bush:[ps({label:nocturne?"蔷薇":elf?"灵植":dwarf?"矿脉":"花色",options:nocturne?[["混植",null,"#ac6284"],["墨黑","white","#33273c"],["绯红","pink","#b93554"]]:elf?[["翡翠蕨",null,"#4aafa1"],["星银果","white","#acfffe"],["绯月果","pink","#ff90cd"]]:dwarf?[["冰晶",null,"#51ddec"],["紫晶","white","#b07bfd"],["琥珀","pink","#ff9838"]]:p(K1),value:a.blossom,pick:L=>{a.blossom=L}})],tree:[ps({label:elf?"树种":dwarf?"树种":"树种",options:nocturne?[["棘木","pine","#684351"],["墓园柏","fir","#35616a"],["血梅","blossom","#cb3654"]]:yun?[["迎客松","pine","#457f68"],["翠竹","fir","#75a753"],["桃花树","blossom","#ee95a5"]]:elf?[["银杉","pine","#418484"],["星松","fir","#479570"],["花树","blossom","#efb3cd"],["远古灵树","ancient","#9976cf"]]:p(s.kinds.map(({key:L,name:B,ramp:V,step:ct})=>[dwarf?({pine:"岩松",fir:"霜杉",blossom:"银冠树"})[L]||B:B,L,V,ct])),value:a.kind,pick:L=>{a.kind=L;if(elf){P.tree[0].classList.toggle("ancient",L==="ancient")}}}),ps({label:dwarf||elf?"树叶颜色":"叶色",options:p(s.leaves.tones.map(({key:L,name:B,ramp:V,step:ct})=>[nocturne?({fresh:"松青",blue:"夜蓝",golden:"赤金",violet:"绯紫"})[L]||B:yun?({fresh:"春色",blue:"天青",golden:"金秋",violet:"烟紫"})[L]||"本色":elf?({fresh:"嫩绿",blue:"冰蓝",golden:"金叶",violet:"紫藤"})[L]||"本色":B,L,V,ct])),value:a.leaf,pick:L=>{a.leaf=L}}),io({label:dwarf||elf?"茂密度":"繁茂度",min:s.leaves.fullness[0],max:s.leaves.fullness[1],step:10,value:a.fullness,show:L=>`${L}%`,input:L=>{a.fullness=L}}).row],shed:[uc({label:"操作",options:[["建造","build"],["调形","edit"],["外观","finish"],["内饰","inside"],["装饰","parts"]],value:a.houseAction,pick:L=>{a.houseAction=L;editor.clear();if(L==="parts")return houseParts.help();A.shed[2].textContent=({build:(nocturne?"点地面建古堡，点屋顶加层。邻近的空墙可连成尖拱廊。":"点地面建房，点屋顶加盖一层。")+(elf?" 点灵树树干建树屋。":""),edit:"拖动墙或屋顶调形，拖墙脚架空，点楼角旋转，Shift 拖动整栋楼。",finish:nocturne?"点墙或屋顶，搭配灰岩、夜色墙漆和尖塔屋瓦。":yun?"点墙或屋顶，换墙面、梁木配色与琉璃瓦。":elf?"点墙面或屋顶，选择月白石、银木、翡翠或星纹外观。":dwarf?"点墙面或屋顶，试装城甲、金属配色和顶盖。":"点击墙面或屋顶，为这一层搭配材质和颜色。",inside:"点击房子，进入所选楼层布置家具。"})[L]}}),uc({label:"建筑",options:[["方楼","square"],["圆塔","round"]],value:a.houseType,pick:L=>{a.houseType=L}}),Q("p",{className:"tip",textContent:(nocturne?"点地面建古堡，点屋顶加层。邻近的空墙可连成尖拱廊。":"点地面建房，点屋顶加盖一层。")+(elf?" 点灵树树干建树屋。":"")})],erase:[ps({label:dwarf||elf?"擦除至":"擦除至",options:elf?[["保留草甸","grass","#65a990"],["灵土","soil","#927576"]]:dwarf?[["保留苔草","grass","#467970"],["裸岩地","soil","#a68065"]]:p(Y1),value:a.ground,pick:L=>{a.ground=L}}),Za({label:dwarf||elf?"重新开始":"重置小岛",icon:"clear",press:H})]},P=Object.fromEntries(Object.entries(Gh).map(([L,[B,V,ct]])=>{let Et=io({label:dwarf||elf?forgeSize(W1[L]??"笔刷"):W1[L]??"笔刷",min:B,max:V,step:.5,value:ct,show:Vt=>`${Vt}`,input:Vt=>{a.size[L]=Vt,S=performance.now()},hold:Vt=>{k=Vt,S=performance.now()}}),Wt=Xa(Et.row,...A[L]??[]);return jh[L]&&Wt.style.setProperty("--tone",jh[L]),[L,[Wt]]})),C={airport:hit=>{x.airSite=s.airports.build(d,hit)},villager:hit=>{x.resident=s.villagers.click(d,hit,x.seed,a.villagerMode==="remove")},soilblock:L=>s.blocks.place(d,L),grass:(L,B)=>s.grass(d,L,B,a.length/100),flowers:(L,B)=>s.flowers(d,L.x,L.z,B,a.bloom,a.grown/100),bush:(L,B,V,ct)=>s.bush(d,L,B,a.blossom,ct),tree:(L,B)=>!s.airports.overlap(L.x,L.z,B*.5+4)&&s.tree(d,L,B,a.kind,{tone:a.leaf,fullness:a.fullness/100}),stone:(L,B,V,ct)=>!s.airports.overlap(L.x,L.z,B*.55)&&s.stone(d,L,B,ct,a.rockType),road:(L,B,V)=>s.road(d,V,[L.x,L.z],B,a.site===2),water:(L,B,V,drag)=>a.waterMode!=="pond"&&!(yun&&a.waterMode==="cascade")?s.runoff.paint(d,V,L.x,L.z,B,!drag,a.waterMode):s.pour(d,V,[L.x,L.z],B,yun&&a.waterMode==="cascade"),erase:(L,B)=>{if(elf&&x)window.cottage.releaseLeaves?.(L.x,L.z,B);if(s.airports.erase(d,L.x,L.z)||s.bridges.erase(d,L.x,L.z))return;s.runoff.erase(d,L.x,L.z,B);s.erase(d,L,B,a.ground==="soil")},campfire:(L,B)=>s.fire(d,L,B),shed:(L,B)=>{const rec=s.shed(d,L,B,a.site===2?a.turn:null,a.houseType,x?.seed??replaySeed);if(x&&rec?.form){rec.form.builtAt=Date.now();const {x:px,z,yaw,size,form}=rec;x.houseSite={x:px,z,yaw,size,form};if(elf&&rec.crownSite)x.houseSite.crownSite=rec.crownSite}},fence:(L,B,V,ct)=>s.fence(d,L,a.fenceStyle==="stone"?B:Math.min(5.2,B*.46),ct,a.fenceStyle)};a.size.villager=2.1;
a.size.airport=12;
const flightInfo=Q("p",{className:"tip"});
Object.assign(flightInfo.style,{whiteSpace:"pre-line",maxWidth:"min(280px,70vw)"});
const steerPort=Q("button",{type:"button",textContent:"第一人称驾驶"});
Object.assign(steerPort.style,{gridColumn:"1 / -1",padding:"6px 12px",fontSize:"14px",borderRadius:"10px",fontWeight:"bold",background:dwarf?"#95ddd4":"#b9dbc5",color:"#213035"});
steerPort.onclick=()=>{if(s.workBridge.available())s.airports.takeControls(e,o);};
P.airport=[Xa(flightInfo,steerPort)];s.airports.bind(flightInfo,steerPort);
const residentsMode=ps({label:nocturne?"永夜居民":yun?"仙族居民":elf?"精灵居民":dwarf?"矮人居民":"小岛居民",options:p([["放置","place","clover",5],["移走","remove","soil",4]]),
  value:a.villagerMode,pick:mode=>{a.villagerMode=mode}});
const residentsTip=Q("p",{className:"tip",textContent:(nocturne?"白天归寝，夜晚出行。点居民可对话或进入第一人称。":"点空地放人，点居民可对话或进入第一人称。")+"上限 "+villagerLimit+" 人"});
Object.assign(residentsTip.style,{whiteSpace:"normal",maxWidth:"min(255px, 68vw)"});
const storyBook=Q("button",{type:"button",id:"story-book",textContent:"岛屿故事簿"});
storyBook.onclick=()=>dispatchEvent(new Event("resident-story"));
residentsTip.textContent+="。第一人称靠近居民，按 T 交谈。";
P.villager=[Xa(residentsMode,residentsTip,storyBook)];
if(elf){const hint=Q("p",{className:"tip ancient-tip",textContent:"灵树有固定树冠。种好后切到建造，点击树干，让树屋依枝生长。"});P.tree[0].append(hint);A.tree[0].classList.add("tree-species");A.tree[0].querySelector(".dots").setAttribute("aria-label","树种");}
a.size.bridge=5;
const bridgeInfo=Q("p",{className:"tip"});
Object.assign(bridgeInfo.style,{whiteSpace:"normal",maxWidth:"min(235px,68vw)"});
P.bridge=yun?[Xa(uc({label:"桥型",options:[["玉虹桥","white"],["朱栏桥","red"],["悬索桥","rope"],["御桥","imperial"]],value:"white",pick:k=>s.bridges.style=k}),bridgeInfo)]:nocturne?[Xa(uc({label:"桥型",options:[["尖拱桥","gothic"],["王庭桥","imperial"]],value:"gothic",pick:k=>s.bridges.style=k}),bridgeInfo)]:elf?[Xa(uc({label:"桥型",options:[["白石桥","moon"],["树根桥","root"],["悬索桥","silk"]],value:"moon",pick:k=>s.bridges.style=k}),bridgeInfo)]:[Xa(bridgeInfo)];
const clearBridge=bridgeBrush(t,e,o,event=>n.locate(event),s,bridgeInfo,()=>a.tool==="bridge"&&!f.busy());
P.shed[0].style.maxWidth="min(320px, calc(100vw - 28px))";P.shed[0].classList.add("house-slip");const houseParts=partsToolbar(P.shed[0],A.shed[2]);A.shed[2].style.whiteSpace="normal";let replaySeed=null;for(const row of [residentsMode,A.water[0],A.fence[0],...(yun||nocturne?[A.tree[0]]:elf?[A.bush[0],A.tree[0]]:dwarf?[A.bush[0]]:[])]){const modes=row.querySelector(".dots");modes.className="chips";for(const button of modes.children){button.replaceChildren(Q("span",{textContent:button.ariaLabel}));}}P.window=[Xa(Q("p",{className:"tip",textContent:"点墙或斜屋顶装窗。相邻两三扇可合窗，点窗格可拆下。"}))];P.window[0].style.maxWidth="min(280px, calc(100vw - 28px))";Object.assign(P.window[0].querySelector(".tip").style,{whiteSpace:"normal",minWidth:"0",maxWidth:"100%",overflowWrap:"anywhere"});const skyUI=skyBrush(_t,t,e,o,s);P.soilblock=[skyUI.card];function G(L){if(x&&a.tool==="erase")(x.sites??=[]).push([L.x,L.z]);if(x&&a.tool==="road"&&s.houses.records.length){const hit=s.houses.pick(new _t.Ray(new _t.Vector3(...L.ray.slice(0,3)),new _t.Vector3(...L.ray.slice(3))));if(hit?.record.form&&hit.section>0)L={...L,x:hit.point[0],z:hit.point[2]};(x.roadHits??=[]).push([L.x,L.z]);}if(x&&a.tool==="water"&&(yun||a.waterMode!=="pond")&&!(yun&&a.waterMode==="cascade"))(x.flowHits??=[]).push([L.x,L.z]);if(x&&a.tool==="soilblock")(x.soilHits??=[]).push([L.x,L.z,L.raise?1:0]);let B=w??[L.x,L.z],V=!!w;w=[L.x,L.z],x&&x.stamps.push(L.ray.slice(3).every((ct,Et)=>ct===x.way[Et])?L.ray.slice(0,3):L.ray),C[a.tool](L,a.size[a.tool],B,V),x&&a.tool==="water"&&n.brush(L.x,L.z),b=!0}function q(L){
  if(L.skySite){const log=s.stroke(L.seed);s.blocks.sky.replay(log,L.skySite);return log;}if(L.airSite){const log=s.stroke(L.seed);s.airports.place(log,L.airSite);return log;}if(L.bridgeSite){const log=s.stroke(L.seed);s.bridges.place(log,L.bridgeSite);return log;}if(L.workPoint){
    const log=s.stroke(L.seed),{x,z,size,kind,tone}=L.workPoint,hit={x,z,order:true};
    if(L.tool==="tree")s.tree(log,hit,size,kind,{tone,fullness:.89});
    if(L.tool==="flowers")s.flowers(log,x,z,size,tone,1);
    if(L.tool==="bush")s.bush(log,hit,size,dwarf?tone:null);
    if(L.tool==="campfire")s.fire(log,hit,size);
    if(L.tool==="grass")s.grass(log,hit,size,1);
    return log;
  }
  if(L.resident){const log=s.stroke(L.seed);s.villagers.replay(log,L.resident);return log}if(L.houseSite){const log=s.stroke(L.seed);s.restoreHouse(log,L.houseSite,L.seed);return log;}if(L.houseEdit){const log=s.stroke(L.seed);s.editHouse(log,L.houseEdit);return log;}replaySeed=L.seed;let B=structuredClone(a);Object.assign(a,structuredClone(l),structuredClone(L.pick)),a.waterMode=L.pick.waterMode??"pond",a.houseType=L.pick.houseType??null,d=s.stroke(L.seed),w=null;try{for(const [idx,V] of L.stamps.entries()){const ray=V.length>3?V:[...V,...L.way],hit=L.soilHits?.[idx];const ct=a.tool==="soilblock"?(hit?{x:hit[0],z:hit[1],raise:!!hit[2],ray}:s.blocks.cast(ray,true)):L.sites?.[idx]?{x:L.sites[idx][0],z:L.sites[idx][1],ray,order:true}:L.roadHits?.[idx]?{x:L.roadHits[idx][0],z:L.roadHits[idx][1],ray}:L.flowHits?.[idx]?{x:L.flowHits[idx][0],z:L.flowHits[idx][1],ray}:n.cast(ray);ct&&G(ct)}return d}finally{d=null,Object.assign(a,B)}}function it(){b&&s.flush(),b=!1}function tt(){o.enabled=!0,o.touches.ONE=To.ROTATE,d=null,x=null,$=null}function I(){d&&($?.press&&M(),it(),f.commit(d,x),tt())}function K(){d.undo(),b=!0,it(),tt()}function _(L){let B=a.tool,V=a.size[B]*((dwarf||elf)&&B==="stone"&&a.rockType!=="ore"?1.22:Uh[B]),ct=$.at,Et=[L.clientX,L.clientY],Wt=performance.now(),Vt=Math.hypot(Et[0]-ct[0],Et[1]-ct[1])/(e.zoom*Math.abs(e.getWorldDirection(h).y)),qt=Z1.has(B)?Math.max(1,Math.min(Wh.most,Math.ceil(2*Vt/V))):1;$.at=Et;for(let qe=1;qe<=qt;qe++){if(qe<qt&&performance.now()-Wt>Wh.spend)continue;let is=n.locate(qe<qt?{clientX:ct[0]+(Et[0]-ct[0])*qe/qt,clientY:ct[1]+(Et[1]-ct[1])*qe/qt}:L);is&&Math.hypot(is.x-w[0],is.z-w[1])>V&&G(is)}}function O(L){s.airports.clearPreview();clearBridge();editor.clear();I(),a.tool=L,skyUI.select(L==="soilblock")}function H(){clearBridge();editor.clear();d&&tt(),s.villagers.reset(),s.runoff.reset(),s.reset(),f.clear(),r?.clear(),dispatchEvent(new CustomEvent("cottage-reset"))}function rt(){let L=h.copy(o.target).project(e),B=t.getBoundingClientRect();return[B.left+(L.x+1)/2*B.width,B.top+(1-L.y)/2*B.height]}function Z(L,B){let V=performance.now(),ct=`${L[0]},${L[1]},${a.size.shed},${B},${a.houseType}`;if(!E||E.key!==ct||V-E.at>Tn.every){let Wt=n.locate({clientX:L[0],clientY:L[1]});E={key:ct,at:V,drawn:Wt?s.sketch(Wt,a.size.shed,B,a.houseType):null}}if(!E.drawn)return!1;let Et=t.getBoundingClientRect();for(let[Wt,Vt]of Object.entries(v))Vt.setAttribute("points",E.drawn[Wt].map(qt=>{let qe=m.fromArray(qt).project(e);return`${((qe.x+1)/2*Et.width+Et.left).toFixed(1)},${((1-qe.y)/2*Et.height+Et.top).toFixed(1)}`}).join(" "));return g.classList.toggle("no",!!E.drawn.why),!0}function ot(){let L=!!a.tool,B=L&&(k||performance.now()-S<Q1),V=L&&(y??(B?rt():null));it(),o.mouseButtons.RIGHT=L?Uo.ROTATE:Uo.PAN,o.touches.TWO=L?To.DOLLY_ROTATE:To.DOLLY_PAN,t.classList.toggle("paint",L);if(editor.active||editor.hovered||a.tool==="airport"||a.tool==="window"||(a.tool==="shed"&&a.houseAction!=="build")){g.classList.remove("on");u.classList.remove("on");return;}let ct=d&&$?.press,Et=a.tool==="shed"&&(ct?Z(ct.from,ct.turn??a.turn):!!V&&!d&&Z(V,a.turn));if(g.classList.toggle("on",Et),u.classList.toggle("on",!!V&&!Et&&a.tool!=="soilblock"),!V||Et||a.tool==="soilblock")return;let Wt=a.size[a.tool],Vt=2*(X1[a.tool]?.(Wt)??Wt)*e.zoom,qt=Vt*Math.abs(e.getWorldDirection(h).y);Object.assign(u.style,{width:`${Vt}px`,height:`${qt}px`,transform:`translate(${V[0]-Vt/2}px, ${V[1]-qt/2}px)`})}const editor=bindHouseEditing(_t,{terrain,canvas:t,camera:e,controls:o,tools:s,enabled:()=>["shed","window"].includes(a.tool)&&!d&&!f.busy(),mode:()=>a.tool==="window"?"window":a.houseAction,selection:houseParts.selection,stack:hit=>{const seed=Math.floor(Math.random()*2**31),houseSite=storeySite(hit.display,hit.point,a.houseType,a.size.shed),log=s.stroke(seed);houseSite.form.builtAt=Date.now();s.restoreHouse(log,houseSite,seed);s.flush();f.commit(log,{seed,tool:"shed",houseSite})},commit:(old,next)=>{next=s.houses.anchor(next);if(old.houseId==null)next.form.key=houseKey(old);const seed=Math.floor(Math.random()*2**31),houseEdit={id:old.houseId??null,x:old.x,z:old.z,form:next.form,pose:{x:next.x,z:next.z,yaw:next.yaw}},log=s.stroke(seed);s.editHouse(log,houseEdit);s.flush();f.commit(log,{seed,tool:a.tool,houseEdit});}});s.workBridge={
  available:()=>!d&&!editor.active&&!f.busy(),
  canTalk:()=>!a.tool||(a.tool==="villager"&&a.villagerMode!=="remove"),
  get mode(){return a.tool},
  commit(record){
    if(!this.available())return null;
    if(record.houseSite?.form)record.houseSite.form.builtAt??=Date.now();
    const log=q(record);
    s.flush();
    if(!log.changed())return false;
    f.commit(log,record);
    return true;
  }
};
return t.addEventListener("pointerdown",L=>{if(a.tool==="bridge"||a.tool==="window"||(a.tool==="shed"&&a.houseAction!=="build"))return;if(d&&(L.pointerType!==$.kind||!L.isPrimary)){$.kind==="touch"&&L.pointerType==="touch"&&($.press||L.timeStamp-$.born<J1?K:I)();return}I();let B=!f.busy()&&a.tool&&L.isPrimary&&L.button===0&&(a.tool==="soilblock"||!n.held(L))&&n.locate(L,a.tool==="soilblock");if(!B)return;let V=L.pointerType;o.enabled=V==="touch",V==="touch"&&(o.touches.ONE=null),t.setPointerCapture(L.pointerId);let ct=Math.floor(Math.random()*2**31);x={seed:ct,tool:a.tool,pick:structuredClone(a),way:B.ray.slice(3),stamps:[]},d=s.stroke(ct),w=null,$={id:L.pointerId,kind:V,at:[L.clientX,L.clientY],born:L.timeStamp},a.tool==="shed"&&a.site===2?$.press={hit:{...B,ray:[...B.ray]},from:$.at,turn:null}:G(B)},{capture:!0}),t.addEventListener("pointermove",L=>{y=L.pointerType==="touch"?null:[L.clientX,L.clientY],d&&L.pointerId===$.id&&($.kind!=="touch"&&!L.buttons?I():$.press?R(L):Uh[a.tool]&&_(L));if(a.tool==="airport")s.airports.preview(!d&&!L.buttons?n.locate(L):null,e);if(a.tool==="soilblock"&&skyUI.soil)s.blocks.preview(!d&&!L.buttons?n.locate(L,true):null);let B=!d&&a.tool==="fence"&&n.locate(L);B&&s.peek(B,a.fenceStyle==="stone"?a.size.fence:Math.min(5.2,a.size.fence*.46),a.fenceStyle)}),t.addEventListener("pointerleave",()=>{y=null;s.blocks.preview(null)}),t.addEventListener("pointerup",L=>{$&&L.pointerId===$.id&&I()}),t.addEventListener("pointercancel",L=>{$&&L.pointerId===$.id&&($.press?K:I)()}),addEventListener("keydown",L=>{if(editor.active)return;let B=L.key.toLowerCase();B===Tn.key&&a.tool==="shed"&&!d&&!L.ctrlKey&&!L.metaKey&&!L.altKey&&T(a.turn<0?0:a.turn+Tn.step<360?a.turn+Tn.step:Tn.auto),!(!(L.ctrlKey||L.metaKey)||!["z","y"].includes(B)||d)&&(L.preventDefault(),B==="y"||L.shiftKey?f.redo():f.undo())}),t.parentNode.append(u,g),i(!1),f.restore(H),{slips:P,choose:O,undo:()=>{d||f.undo()},reset:H,sync:ot}}var Yh=[-2.2,1.6,-1.2,2.4,-1.8,1.2,-2.6,2,-1.4,2.2,-2,1.4],tg=1.2;import {dwarf} from '../dwarf.js';
import {crystals,gemMaterial,magma,rime,basalt} from '../forge-materials.js';
import {forgeIcon,forgeLabel,forgeSize} from '../forge-ui.js';
function hc([t,e,o],n){if(nocturne)e=nightLabel(t,e);if(yun)e=yunLabel(t,e);if(elf)e=elfLabel(t,e);if(dwarf)e=forgeLabel(t,e);let s=Q("span",{className:"art"},fs(t,"sunny"),fs(["soilblock","window","villager","bridge","airport"].includes(t)?t:`${t}-dusk`,"dim")),i=Q("button",{type:"button",id:t,className:"pebble",ariaLabel:e},s),r=Q("span",{className:"tag",ariaHidden:"true"},e);if(nocturne)nightIcon(t,s);if(yun)yunIcon(t,s);if(elf)elfIcon(t,s);if(dwarf)forgeIcon(t,s);o&&(i.setAttribute("aria-keyshortcuts",o),r.append(Q("kbd",{textContent:o})));let a=Q("div",{className:"slot"},i,r,Q("span",{className:"ground",ariaHidden:"true"}));return a.style.setProperty("--tilt",`${Yh[n%Yh.length]}deg`),a.style.setProperty("--drop",`${(n%3-1)*tg}px`),{key:t,hotkey:o,slot:a,button:i,face:s,tag:r}}var Qh=[["grass","草地","1"],["flowers","鲜花","2"],["bush","灌木","3"],["tree","树木","4"],["stone","石头","5"],["road","小路","6"],["water","水","7"],["erase","擦除","8"],["campfire","篝火","9"],["fence","围栏","0"],["bridge","木桥","M"],["airport",dwarf?"铁翼飞艇港":"飞艇港","P"],["shed","建造房屋","S"],["window","窗户","J"],["soilblock","泥土方块","B"],["villager","小岛居民","V"]],eg=[[Qh],[[["undo","撤销","Z"]],[["wind","风","W"]],[["home","回到全景","H"]]]],Gs={most:56,least:44,tray:48},Us={pebble:4,group:16},og=4,fc={reach:.29,low:.3,high:1.1},Jo={page:.7,edge:4,wait:1400,reach:76,back:700,peek:45},Br=12,ng=28,Vh={on:150,off:300},pc=t=>t.getBoundingClientRect();function Xh(t){let{state:e,light:o,controls:n,camera:s}=t,i=document.getElementById("dock"),r={},a=document.querySelector('meta[name="theme-color"]'),l=0,h=null,m=null;i.classList.add("snap"),S0("#dock, #corner, .panel, .home");for(let[I,K]of eg.entries()){let _=i.appendChild(Q("div",{className:I?"wing scene":"wing tools"}));for(let O of K){let H=O.map(rt=>hc(rt,l++));for(let rt of H)r[rt.key]=rt;_.append(Q("div",{className:"group"},...H.map(rt=>rt.slot)))}}let f=hc(["settings","游戏设置"],og);document.getElementById("corner").append(f.slot);let p=document.body.appendChild(Q("div",{className:"notch",ariaHidden:"true"})),u=i.querySelector(".tools"),g=matchMedia("(prefers-reduced-motion: reduce)");for(let I of[-1,1]){let K=Q("button",{type:"button",className:I<0?"more back":"more next",tabIndex:-1,ariaHidden:"true"},Q("i"));I<0?u.prepend(K):u.append(K),K.onclick=()=>u.scrollBy({left:I*u.clientWidth*Jo.page,behavior:g.matches?"auto":"smooth"})}u.addEventListener("scroll",()=>{h&&k(h),S()},{passive:!0}),u.addEventListener("pointerdown",()=>{fe.get().trayPeek||fe.set({trayPeek:!0})},{passive:!0});let v={left:0,right:0};function d(){let I=getComputedStyle(p);Object.assign(v,{left:parseFloat(I.paddingLeft)||0,right:parseFloat(I.paddingRight)||0});let K=parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--edge"))||16,_=innerWidth-2*K-v.left-v.right,O=Qh.length,H=O+eg[1].flat().length,rt=(Wt,Vt,qt=Gs.most)=>Math.min(qt,(_-Vt)/Wt),Z=rt(H,(O-1)*Us.pebble+3*Us.group),ot=rt(O,(O-1)*Us.pebble),L=_+K-Jo.peek,B=Math.max(1,Math.round(L/(Gs.tray+Us.pebble))),V=Math.min(Gs.most,Math.max(Gs.least,L/B-Us.pebble)),[ct,Et]=Z>=Gs.least?["row",Z]:ot>=Gs.least?["stack",ot]:["tray",V];i.dataset.mode=ct,i.style.setProperty("--pebble",`${Math.floor(Et*2)/2}px`),document.documentElement.style.setProperty("--dock",`${Math.round(innerHeight-pc(i).top)}px`)}d(),A();let w=Kh({...t,settle:I=>{r.undo.button.disabled=!I}}),b=Ih({...t,pill:f.button,panel:document.getElementById("debug-panel"),reset:w.reset,tint:A}),x=Object.fromEntries(Object.entries(w.slips).filter(([I])=>r[I]).map(([I,K])=>(r[I].face.prepend(fs("shine","shine")),[I,i.appendChild(Q("div",{className:"slip"},...K))])));function k(I){let K=x[I],_=r[I].slot.getBoundingClientRect(),O=i.getBoundingClientRect(),H=_.left+_.width/2,rt=K.offsetWidth,Z=Math.max(Br+v.left,Math.min(innerWidth-Br-v.right-rt,H-rt/2));K.style.left=`${Z-O.left}px`,K.style.transformOrigin=`${H-Z}px ${_.top+_.height/2-O.top-K.offsetTop}px`}function S(){let I=u.scrollWidth-u.clientWidth,K=i.dataset.mode==="tray"&&I>Jo.edge;i.classList.toggle("can-back",K&&u.scrollLeft>Jo.edge),i.classList.toggle("can-next",K&&u.scrollLeft<I-Jo.edge)}function $(){if(i.dataset.mode!=="tray"||g.matches||fe.get().trayPeek||u.scrollWidth-u.clientWidth<=Jo.edge)return;let I=[setTimeout(()=>u.scrollTo({left:Jo.reach,behavior:"smooth"}),Jo.wait),setTimeout(()=>{u.scrollTo({left:0,behavior:"smooth"}),fe.set({trayPeek:!0})},Jo.wait+Jo.back)];u.addEventListener("pointerdown",()=>I.forEach(clearTimeout),{once:!0,passive:!0})}function E(){for(let[I,K]of Object.entries(x)){let _=I===h,{button:O}=r[I];_&&k(I),K.classList.toggle("open",_),O.classList.toggle("on",_),O.setAttribute("aria-pressed",_)}w.choose(h in w.slips?h:null)}function T(I){h=h===I?null:I,h&&dispatchEvent(new CustomEvent("cottage-open",{detail:"tool"})),E(),h&&i.dataset.mode==="tray"&&u.contains(r[h].slot)&&r[h].slot.scrollIntoView({inline:"nearest",block:"nearest",behavior:g.matches?"auto":"smooth"})}function R(){for(let{slot:I,tag:K}of Object.values(r)){let _=I.getBoundingClientRect(),O=_.left+_.width/2,H=K.offsetWidth/2;K.style.translate=`${Math.round(Math.max(Br+v.left+H-O,0)+Math.min(innerWidth-Br-v.right-H-O,0))}px`}}function M(I){let K=h&&x[h],_=I.querySelector(".tag");if(!K||!_)return I.classList.remove("hush");let O=K.getBoundingClientRect(),H=_.getBoundingClientRect();I.classList.toggle("hush",H.left<O.right&&H.right>O.left&&H.top<O.bottom+4)}function A(){r.wind.button.classList.toggle("off",!e.wind),r.wind.button.setAttribute("aria-pressed",e.wind),document.body.classList.toggle("dusk",e.dusk);let I="#"+o.state.back.getHexString();document.body.style.background=I,document.body.style.setProperty("--shade",Math.min(fc.high,Math.max(fc.low,fc.reach/Hr(I)[0])).toFixed(2)),a?.setAttribute("content",I),R(),m!==e.dusk&&(m=e.dusk,dispatchEvent(new CustomEvent("cottage-dusk")))}let P={undo:w.undo,wind(){e.wind=!e.wind,A()},home(){e.touched=!1,n.reset(),s.zoom=e.home,s.updateProjectionMatrix()}},C={};for(let{key:I,hotkey:K,button:_}of Object.values(r)){let O=P[I]??(()=>T(I));_.onclick=H=>{if(H.detail)return O();i.classList.add("snap"),O(),pc(i),i.classList.remove("snap")},C[K.toLowerCase()]=_}let G=0,q=(I,K)=>{clearTimeout(G),G=setTimeout(()=>i.classList.toggle("warm",I),K)};i.addEventListener("pointerover",I=>{let K=I.target.closest(".slot");K&&(M(K),q(!0,Vh.on))}),i.addEventListener("focusin",I=>{let K=I.target.closest(".slot");K&&M(K)}),i.addEventListener("pointerout",I=>{I.relatedTarget?.closest?.(".pebble")||q(!1,Vh.off)}),f.button.onclick=b.flip,addEventListener("cottage-open",I=>{I.detail==="tool"||!h||(h=null,E())}),addEventListener("keydown",I=>{if(I.ctrlKey||I.metaKey||I.altKey||I.repeat)return;(I.key==="Escape"?r[h]?.button:C[I.key.toLowerCase()])?.click()}),addEventListener("resize",()=>{d(),h&&k(h),R(),S()}),E(),pc(i),i.classList.remove("snap"),document.fonts.ready.then(R),S(),addEventListener("cottage-ready",$,{once:!0});let it=()=>{w.sync()},tt=()=>innerHeight-i.getBoundingClientRect().top+ng;return{sync:it,syncSky:A,meter:b.meter,clear:tt}}var sg=2.39996,Aa={base:.029,top:.0015,taper:1.6,swell:.2,span:.03,sides:24,lean:.012,wave:.006,bury:1.5,knots:6,steps:4},to={from:.1,to:.95,count:[12,18],tall:[40,110],drift:.15,spacing:.85,whorl:[[0,8],[.5,7],[1,6]],extra:[[0,2],[.6,1],[1,0]]},se={reach:.33,profile:[[0,.92],[.12,1],[1,1]],vary:[.85,1.12],start:[[0,-4],[.5,2],[1,16]],droop:[[0,14],[.5,10],[1,6]],lift:8,jitter:4,spin:.25,wobble:5,girth:[.34,.24],tip:.12,collar:[1.1,.2],sink:.35,points:5,steps:3,extra:.6,thin:.7},Cr={from:.88,over:.025,girth:.9,tip:6e-4},Ot={step:.04,most:9,from:.06,size:[.5,.62],min:.07,max:.15,end:1.1,wide:.75,back:.2,slope:[10,18],roll:6,curl:-.14,lift:.1,fan:[26,40],drop:.1,odds:.85,skirt:[26,38],skirtFan:[12,26],skirtFrom:.65,skirtDrop:.16,centre:[.4,.75,.25],ao:[.25,.75],top:[3,4],spire:[72,82],topSize:.07},js={sun:[.45,.35,.2],hue:.04,vigour:.1,youth:[1,.3]},ag=lt([-.55,0,.56]),rg=2,Jh={kind:"fir",flex:.018,box:[.5,.56],crown:-.15,shade:{split:.14,under:1},sides:{trunk:Aa.sides,stub:10}},Ee={from:[.05,.1,.2],drift:.03,wide:.12,most:[.72,1.25],droop:[.8,1,1.3],loose:.2,least:.6,lean:[.004,.045],bend:2,wave:[.003,.02],side:[.03,1.5,.04,.25],gap:[.01,.03,.1],over:[.04,.025,.018],girth:[.88,1,1.14],fit:[1,1,1.2]},ig={wild:!1,trunk:Aa,from:to.from,reach:se.reach,droop:1,side:0,gap:0,over:Cr.over},cg={tone:"fir",fullness:.7};function Zh(t,e,o,n,s,i,r,a){let l=e.point(n),h=e.girth(l[1]),m=X(l,Y([Math.cos(s),0,Math.sin(s)],h*se.sink)),f=a.reach*o*(1-n)*co(se.profile,i)*t.range(...se.vary)*r*(1+a.side*gn(s,e.heading)),p=co(se.start,i)+t.gauss(se.jitter),u=co(se.droop,i)*t.range(.85,1.15)*a.droop,g=[m],v=s;for(let y=1;y<=se.points;y++){let b=(y-.5)/se.points;v+=t.gauss(se.wobble)*ee,g.push(X(g.at(-1),Y(sn(v,p-u*b**1.6+se.lift*Po(pt((b-.7)/.3,0,1))),f/se.points)))}let d=Lo(g,se.steps),w=h*St(se.girth[0],se.girth[1],i)*(r<1?se.thin:1);return Xo({path:d,radii:Ve(d,w,w*se.tip,se.collar[0],se.collar[1]),depth:1,fork:90-p,reach:f,u:i},[0,.5,1],null)}function lg(t,e,o){let n=t.point(Cr.from),s=X(t.point(1),[0,o*e,0]),i=[n,X(n,Y(st(s,n),.5)),s];return Xo({path:i,radii:Ve(i,t.girth(n[1])*Cr.girth,e*Cr.tip),depth:1,fork:0,tip:{at:s,dir:[0,1,0],depth:1}},[0,1],null)}function ug(t,e,o,n){let s=t.point(pt(e[1]/o,0,1)),i=[e[0]-s[0],0,e[2]-s[2]],r=Math.hypot(i[0],i[2]),a=r>.001?Qt(Y(i,1/r),ag):0;return{radial:r>.001?Y(i,1/r):[1,0,0],sun:pt(js.sun[0]*n+js.sun[1]*pt(e[1]/o,0,1)+js.sun[2]*(.5+.5*a),0,1)}}function Fr(t,e,o,n,s,i,r,a,l=t.gauss(Ot.roll)){let h=wo(lt(Ct(o,[0,1,0])),o,l*ee),{radial:m,sun:f}=a.light(e,s),p=st(X(X(e,Y(o,n*Ot.centre[0])),[0,-n*Ot.centre[1],0]),Y(m,n*Ot.centre[2]));return{base:st(e,Y(o,n*Ot.back)),along:o,side:h,length:n,width:n*Ot.wide,bone:i,centre:p,variant:rg+t.int(0,2),flip:t()<.5,seed:r,youth:a.youth,sun:f,hue:a.hue,ao:Ot.ao[0]+Ot.ao[1]*Po(s),curl:a.curl??Ot.curl}}function hg(t,e,o,n,s,i){let r=[],a=1+t.gauss(js.vigour),l=t.gauss(js.hue),h=St(.55,1.3,i.fullness)*a,m=(w,y)=>ug(n,w,s,y),f=(w,y)=>wo(w,lt(Ct(w,[0,1,0])),-y*ee);for(let w of e){let y=pt(Math.round(w.reach/(Ot.step*s)*h),3,Ot.most),b=t(),x=t()<.5?1:-1;for(let k=0;k<y;k++,x=-x){let S=pt(St(Ot.from,1,(k+.6)/y)+t.gauss(.03),Ot.from,1),{at:$,dir:E,i:T}=Cn(w.path,S),R=w.ring[T].index,M=f(E,St(Ot.slope[0],Ot.slope[1],S)),A=k===y-1?Ot.end:1,P={light:m,youth:js.youth[k===y-1?0:1],hue:l},C=pt(w.reach*t.range(...Ot.size),Ot.min*s,Ot.max*s)*A;r.push(Fr(t,$,M,C,S,R,b,P)),t()<Ot.odds*h&&r.push(Fr(t,st($,[0,Ot.drop*C,0]),wo(M,[0,1,0],x*t.range(...Ot.fan)*ee),C*.9,S,R,b,P)),S>Ot.skirtFrom&&r.push(Fr(t,st($,[0,Ot.skirtDrop*C,0]),wo(f(E,t.range(...Ot.skirt)),[0,1,0],-x*t.range(...Ot.skirtFan)*ee),C*.85,S,R,b,P))}}let p=o.path.at(-1),u=o.ring.at(-1).index,g=t.int(Ot.top[0],Ot.top[1]+1),v=t()*Ut,d=t();for(let w=0;w<g;w++){let y=sn(v+w/g*Ut,t.range(...Ot.spire)),b=Ot.topSize*s*t.range(.8,1.1);r.push(Fr(t,st(p,Y(y,b*.35)),y,b,1,u,d,{light:m,youth:1,hue:l,curl:Ot.lift}))}return r}function fg(t,e){if(e.age===void 0)return ig;let o=e.age,n=St(...Ee.lean,t()**Ee.bend);return{wild:!0,trunk:{...Aa,base:Aa.base*zt(...Ee.girth,o),lean:n,wave:St(...Ee.wave,t())},from:pt(zt(...Ee.from,o)+t.gauss(Ee.drift),.03,.28),reach:se.reach*pt(1+t.gauss(Ee.wide),...Ee.most)*zt(...Ee.fit,o),droop:Math.max(Ee.least,zt(...Ee.droop,pt(o+t.gauss(Ee.loose),0,1))),side:pt(Ee.side[0]+Ee.side[1]*n+t.gauss(Ee.side[2]),0,Ee.side[3]),gap:zt(...Ee.gap,o),over:zt(...Ee.over,o)}}function pg(t,e,o,n){let s=fg(t,n),i=xs(t,e,s.trunk),r=[i.node],a=[],l=t()*Ut,h=Math.round(St(to.count[0],to.count[1],pt((e-to.tall[0])/(to.tall[1]-to.tall[0]),0,1))),m=(to.to-s.from)/(h-1),f=k=>(k-s.from)/(to.to-s.from),p=Array.from({length:h},(k,S)=>pt(s.from+(to.to-s.from)*(S/(h-1))**to.spacing+t.gauss(to.drift*m),s.from,to.to)).sort((k,S)=>k-S);p.forEach((k,S)=>{let $=f(k),E=pt(Math.round(co(to.whorl,$)+t.gauss(.6)),3,7),T=l+S*sg;for(let M=0;M<E;M++){let A=T+M/E*Ut+t.gauss(se.spin);(!s.gap||t()>=s.gap*(1-gn(A,i.heading)))&&a.push(Zh(t,i,e,k,A,$,1,s))}if(S===h-1)return;let R=Math.max(0,Math.round(co(to.extra,$)+t.gauss(.5)));for(let M=0;M<R;M++){let A=St(k,p[S+1],t.range(.35,.65));a.push(Zh(t,i,e,A,t()*Ut,f(A),se.extra,s))}});let u=lg(i,e,s.over);r.push(...a,u);let{roots:g,foot:v}=Es(t,e,o,i),d=s.wild?Ms(Gn(e,Aa),e):v;r.push(...g);let{bones:w,tips:y}=ks(r),b=hg(t,a,u,i,e,n),x=i.point(.5);return{wood:r,bones:w,tips:y,pads:b,foot:d,flaws:0,...s.wild&&{crown:[x[0],Jh.crown*e,x[2]],box:$s(r,b)}}}function tf(t,e,o,n,s,i=cg){return Ts(t,e,o,n,s,i,pg,Jh)}var La={base:.075,top:.036,taper:1,swell:.3,span:.06,sides:22,lean:.06,wave:.06,bury:1.5,knots:5,steps:4},ke={at:[.34,.42],limbs:[5,6],spread:.22,rise:[40,62],leader:[74,84],reach:[.3,.38],girth:.78,tip:.28,joints:3,bend:[5,12],sag:3,wobble:9,steps:3,lowest:-12,highest:82},Ra={count:[4,6],at:[.2,.92],fan:[32,56],rise:[-8,10],low:[-30,-12],length:[.45,.66],girth:.62,fade:.35},mc={count:[3,4],fan:[24,46],rise:[0,18],length:[.4,.6],girth:.7},Bt={radius:[.1,.17],depth:[1.15,1,.85],twigs:.6,cards:[20,24],size:1.3,shell:.8,squash:.72,cap:-.65,room:.52,fill:[8,11],dome:[.2,1.1],rise:[-5,80],fillSize:[.11,.14],ao:[.36,.64],reach:.42,cup:.55,curl:-.04,flare:[18,38],core:.78,coreAo:.55,coreCup:.6},Ho={sun:[.45,.35,.2],short:[1.2,.85],dense:[.7,1.3],hue:.04,vigour:.1,youth:{tip:1,along:.35}},mg=lt([-.55,0,.56]),dg=4,gg=6,of={kind:"blossom",flex:.02,box:[.66,.48],crown:.64,sides:{trunk:La.sides,stub:8}},jt={fork:[.36,.38,.3],drift:.035,band:.02,mid:.38,low:1.4,loose:.2,open:[.15,.565,.85],limbs:[3.4,5.5,6.6],rise:[[54,74],[40,62],[26,46]],leader:[[80,88],[74,84],[66,80]],lead:[1.3,1.02,.94],reach:[.86,1,1.14],lean:[.02,.26],bend:2.2,wave:[.03,.12],side:[.05,1.1,.06,.4],dip:14,girth:[.86,1,1.14],clump:[1.14,1,.88],fill:[.75,1,1.25],fit:[1.4,1,.8]},vg={wild:!1,trunk:La,at:ke.at,limbs:ke.limbs,rise:ke.rise,leader:ke.leader,lead:1.02,reach:ke.reach,side:0,dip:0,clump:1,fill:Bt.fill},wg={tone:"forest",fullness:.7};function nf(t,e,o,n,s,i){let r=[e],a=o,l=n;for(let h=0;h<i;h++)h&&(l+=(t()<.5?-1:1)*t.range(...ke.bend)-ke.sag,a+=t.gauss(ke.wobble)*ee),l=pt(l,ke.lowest,ke.highest),r.push(X(r.at(-1),Y(sn(a,l),s/i)));return Lo(r,ke.steps)}var sf=(t,e)=>({at:t.at(-1),dir:lt(st(t.at(-1),t.at(-2))),depth:e});function ef(t,e,o,n,s,i,r){let{at:a,dir:l,i:h}=Cn(e.path,o),m=e.reach*t.range(...s.length)*(1-(s.fade??0)*o),f=e.radii[h]*s.girth,p=s.low?St(t.range(...s.low),t.range(...s.rise),pt(o/.7,0,1)):t.range(...s.rise),u=nf(t,a,ha(l)+n*t.range(...s.fan)*ee,fa(l)+p,m,r);return{path:u,radii:Ve(u,f,f*ke.tip),depth:i,fork:nn(st(u[1],u[0]),l),reach:m,of:e,tip:sf(u,i),at:h}}function yg(t,e,o,n){let s=e.node.path.at(-1),i=e.girth(s[1])*ke.girth,r=t.int(n.limbs[0],n.limbs[1]+1),a=t()*Ut,l=[];for(let h=0;h<r;h++){let m=h===0,f=o*t.range(...n.reach)*(m?n.lead:1),p=a+h/r*Ut+t.gauss(ke.spread),u=n.side*gn(p,e.heading),g=nf(t,s,p,t.range(...m?n.leader:n.rise)-n.dip*u,f*(1+u),ke.joints),v=Xo({path:g,radii:Ve(g,i,i*ke.tip,1.1,.2),depth:1,fork:nn(st(g[1],g[0]),[0,1,0]),reach:f,tip:sf(g,1)},[0,.5,1],null);l.push(v);let d=t.int(Ra.count[0],Ra.count[1]+1),w=t()<.5?1:-1;for(let y=0;y<d;y++,w=-w){let b=ef(t,v,St(Ra.at[0],Ra.at[1],(y+.5)/d),w,Ra,2,2);l.push(Xo(b,[0,1],v.ring[b.at]));let x=t.int(mc.count[0],mc.count[1]+1);for(let k=0;k<x;k++){let S=ef(t,b,St(.55,1,k/Math.max(1,x-1)),k%2?1:-1,mc,3,2);l.push(vr(S,b.ring.at(-1)))}}}return l}function bg(t,e,o,n,s,i,r){let a=[],l=1+t.gauss(Ho.vigour),h=t.gauss(Ho.hue),m=St(.55,1.25,s.fullness)*l,f=[],p=w=>o.reduce((y,b)=>Math.hypot(...st(b.end,w))<Math.hypot(...st(y.end,w))?b:y).index,u=(w,y,b)=>{if(f.some(([it,tt])=>Math.hypot(...st(it,w))<(tt+y)*Bt.room))return;f.push([w,y]);let x=st(w,r),k=Math.hypot(x[0],x[2]),S=pt(k/(n*Bt.reach),0,1),$=pt(.5+x[1]/(n*.5),0,1),E=pt(Ho.sun[0]*S+Ho.sun[1]*$+Ho.sun[2]*(.5+.5*(k>.001?Qt([x[0]/k,0,x[2]/k],mg):0)),0,1),T=Bt.ao[0]+Bt.ao[1]*Po(pt(.5*S+.5*$,0,1)),R=t(),M=t()*Ut,A=y*Bt.size*St(Ho.short[0],Ho.short[1],E),P=Math.max(8,Math.round(t.range(...Bt.cards)*St(Ho.dense[0],Ho.dense[1],E)*m)),C=y*Bt.core,G=t()*Ut,q=[[[0,1,0],[Math.cos(G),0,Math.sin(G)],Bt.squash],[[0,1,0],[-Math.sin(G),0,Math.cos(G)],Bt.squash],[[Math.cos(G),0,Math.sin(G)],[-Math.sin(G),0,Math.cos(G)],1]];for(let[it,tt,I]of q)a.push({base:st(w,Y(it,C*I)),along:it,side:tt,length:2*C*I,width:2*C,bone:b,centre:w,variant:gg,flip:t()<.5,seed:R,youth:Ho.youth.tip,sun:E,hue:h,ao:T*Bt.coreAo,curl:0,cup:Bt.coreCup});for(let it=0;it<P;it++){let tt=1-(1-Bt.cap)*(it+.5)/P,I=Math.sqrt(1-tt*tt),K=M+it*2.39996,_=[Math.cos(K)*I,tt,Math.sin(K)*I],O=st([0,1,0],Y(_,tt)),H=Math.hypot(...O)>.001?Y(lt(O),-1):lt(Ct(_,[1,0,0])),rt=wo(H,_,t.gauss(.35)),Z=Ct(_,rt),ot=t.range(...Bt.flare)*ee,L=lt(X(Y(rt,Math.cos(ot)),Y(_,Math.sin(ot)))),B=X(w,[_[0]*y*Bt.shell,_[1]*y*Bt.shell*Bt.squash,_[2]*y*Bt.shell]);a.push({base:st(B,Y(L,A*.45)),along:L,side:Z,length:A,width:A*.95,bone:b,centre:w,variant:dg+t.int(0,2),flip:t()<.5,seed:R,youth:Ho.youth.tip,sun:E,hue:h,ao:T,curl:Bt.curl,cup:Bt.cup,relief:1})}},g=e.filter(w=>w.tip).sort((w,y)=>w.depth-y.depth);for(let w of g)w.depth===3&&t()>Bt.twigs||u(w.tip.at,n*t.range(...Bt.radius)*Bt.depth[w.depth-1]*i.clump,w.ring.at(-1).index);let v=t.int(i.fill[0],i.fill[1]+1),d=t()*Ut;for(let w=0;w<v;w++){let y=d+w*2.39996,b=t.range(...Bt.rise)*ee,x=n*Bt.dome[0],k=X(r,[Math.cos(b)*Math.cos(y)*x,Math.sin(b)*x*Bt.dome[1],Math.cos(b)*Math.sin(y)*x]);u(k,n*t.range(...Bt.fillSize)*i.clump,p(k))}return a}function xg(t,e){if(e.age===void 0)return vg;let o=e.age,n=t.range(...ke.at),s=pt(n-jt.mid+zt(...jt.fork,o)+t.gauss(jt.drift),.24,.52),i=pt(zt(...jt.open,o)+(jt.mid-s)*jt.low+t.gauss(jt.loose),0,1),r=pt(Math.round(zt(...jt.limbs,o)+t.gauss(.6)),3,7),a=St(...jt.lean,t()**jt.bend);return{wild:!0,foot:n,trunk:{...La,base:La.base*zt(...jt.girth,o),lean:a,wave:St(...jt.wave,t())},at:[s-jt.band,s+jt.band],limbs:[r,r],rise:zt(...jt.rise,i),leader:zt(...jt.leader,o),lead:zt(...jt.lead,o),reach:ke.reach.map(l=>l*zt(...jt.reach,i)*zt(...jt.fit,o)),side:pt(jt.side[0]+jt.side[1]*a+t.gauss(jt.side[2]),0,jt.side[3]),dip:jt.dip,clump:zt(...jt.clump,o),fill:Bt.fill.map(l=>Math.round(l*zt(...jt.fill,o)))}}function Mg(t){let e=t.filter(o=>o.tip).map(o=>o.tip.at);return Y(e.reduce((o,n)=>X(o,n),[0,0,0]),1/e.length)}function Eg(t,e,o,n){let s=xg(t,n),i=xs(t,e*t.range(...s.at),s.trunk),r=[i.node,...yg(t,i,e,s)],{roots:a,foot:l}=Es(t,e,o,i),h=s.wild?Ms(Gn(e*s.foot,La),e):l;r.push(...a);let{bones:m,tips:f}=ks(r),p=s.wild?Mg(r):[0,e*of.crown,0],u=bg(t,r,m,e,n,s,p);return{wood:r,bones:m,tips:f,pads:u,foot:h,flaws:0,...s.wild&&{crown:p,box:$s(r,u)}}}function af(t,e,o,n,s,i=wg){return Ts(t,e,o,n,s,i,Eg,of)}var rf=.3,cf="pine",gc={pine:{name:"松树",ramp:"fern",tone:"forest",grow:Sr},fir:{name:"冷杉",ramp:"rim",tone:"fir",grow:tf},blossom:{name:"阔叶树",ramp:"glow",step:6,tone:"forest",scale:.72,grow:af}},lf=[{key:null,name:"自然绿",ramp:"bush"},{key:"fresh",name:"嫩绿",ramp:"spring"},{key:"blue",name:"青蓝",ramp:"water",step:6},{key:"golden",name:"金黄",ramp:"gilt"},{key:"violet",name:"紫色",ramp:"violet"}],uf=[20,100,70],dc=[13,36],hf=t=>Math.min(1,Math.max(0,(t-dc[0])/(dc[1]-dc[0])));var Pa={most:.75,lean:.3,foot:.4,least:.5};function ff(t,{beds:e,layer:o}){let{footing:n}=t;function s(a,l,h,m,f,p,kind){let u=Nu(t,l,h,m,f,p,kind),[g]=u.userData.rocks;return o("stones",u),Object.assign(g,{shown:!1,seed:f,host:p?.host??null}),a.give(e.stones,[{mesh:u,rock:g}]),g}function i(a,l,h,m,kind){let f=l.host.rock,p=Math.hypot(l.x-f.x,l.z-f.z),u=Math.min(1,f.reach*Pa.lean/(p||1)),g=f.x+(l.x-f.x)*u,v=f.z+(l.z-f.z)*u,d=Math.min(h,f.reach*Pa.most),w=n.rest(g,v,d*Pa.foot);return w.host&&w.host!==l.host?i(a,{x:g,z:v,host:w.host},h,m,kind):w.host&&d>=Pa.least?s(a,g,v,d,m,w,kind):null}function r(a,l){let h=e.stones.scan((f,p,{rock:u})=>u.host).sort((f,p)=>f.rock.y-p.rock.y),m=[];for(let f of h)f.rock.host.rock.shown||(a.take(e.stones,(p,u,g)=>g===f),m.push(f.rock));for(let f of m){let p=n.rest(f.x,f.z,f.size*Pa.foot);p.host?s(a,f.x,f.z,f.size,f.seed,p,f.kind):l(a,f.x,f.z,f.size,f.seed,f.kind)}}return{lay:s,perch:i,settle:r}}var kg=.9,$g=14,Gr={near:.18,far:.47,keep:.34,rise:2.2},Tg={},pf=(t,e)=>t.end===1===e?t.record.path:[...t.record.path].reverse(),mf=t=>!!t&&!!(t.end===1?t.record.joins?.start:t.record.joins?.end);function Ur(t,[e,o],n,s=i=>i.at){let i=null,r=n;for(let a of t){let[l,h]=s(a),m=Math.hypot(l-e,h-o);m<r&&(i=a,r=m)}return i}var Ws=t=>[t.x,t.z];function df({beds:t}){let e=new WeakMap,o=p=>p*Ft.gap*Ft.snap,n=p=>(u,g,v)=>v===p,s=(p,[u,g])=>t.fences.hint(u,g,p*Ft.post.radius*Ft.ring);function i(p,u,style){let g=t.fences,v=o(u),d=Ur(g.ends().filter(x=>(x.record.style??"wood")===style),p,v);if(d)return{end:d,at:d.at};let w=Ur(g.stands(),p,v,Ws);return w?{stand:w,at:Ws(w)}:null}function r(p,u,g,style){let v={style,raw:[u],base:null,tail:null,head:null,height:g,seed:b0(u),joined:!1},d=i(u,g,style);return d?.end?(Object.assign(v,{base:d.end,height:d.end.record.height,seed:d.end.record.seed}),p.take(t.fences,n(d.end.record))):d?.stand&&Object.assign(v,{raw:[d.at],joined:!0}),d&&s(v.height,d.at),v}function a(p,u,style="wood"){let g=i([p.x,p.z],u,style);g&&s(g.end?g.end.record.height:u,g.at)}function l(p,u){let g=t.fences,v=u.height,d=o(v),w=[u.base?.record,u.head].filter(Boolean),y=[...u.base?pf(u.base,!0):[],...u.raw],b=!1,x=null,k=!1,S=y[0],$=y[y.length-1],E=q=>Math.hypot(q[0]-S[0],q[1]-S[1]),T=x0(y)/(v*Ft.gap),R=y[Math.max(0,y.length-1-Ft.heading)],M=[$[0]-R[0],$[1]-R[1]],A=[S[0]-$[0],S[1]-$[1]],P=M[0]*A[0]+M[1]*A[1]>Ft.aim*Math.hypot(...M)*Math.hypot(...A);if(T>Ft.loop&&E($)<d||T>Ft.ring&&P&&E($)<v*Ft.gap*Ft.close)for(b=!0,s(v,S);y.length>3&&E(y[y.length-1])<d*.5;)y=y.slice(0,-1);else{x=Ur([...g.ends(w).filter(x=>(x.record.style??"wood")===u.style),...u.tail?[u.tail]:[]],$,d);let q=!x&&Ur(g.stands(w),$,d,Ws);x&&s(v,x.at),q&&E(Ws(q))>d&&(y=[...y,Ws(q)],k=!0,s(v,Ws(q)))}let C=x&&x.record!==u.tail?.record?x.record:null;x?.record!==u.tail?.record&&(u.tail&&p.give(g,[u.tail.record]),x&&p.take(g,n(x.record))),u.tail=x,x&&(y=[...y,...pf(x,!1)]),u.head&&p.take(g,n(u.head));let G={style:u.style,path:y,closed:b,height:v,seed:u.seed,joins:{start:!b&&(u.joined||mf(u.base)),end:!b&&(k||mf(x))}};g.follow(G,[u.head??u.base?.record,C].filter(Boolean),!x&&!b&&!k),p.give(g,[G]),u.head=G}function h(p,[u,g],v){let d=v*Gr.far,w=[u,g,d],y=$=>Math.hypot($.root[0]-u,$.root[2]-g),b=$=>v*Gr.keep+Math.max(0,$-v*Gr.near)*Gr.rise,x=new Set(t.discs.scan(()=>!0,[u,g,d+$g]).map($=>$.stem)),k=t.lawn.scan(($,E,T)=>T.ground>0&&!x.has(T)&&y(T)<d&&Math.hypot(...T.tip)>b(y(T)),w);if(!k.length)return;let S=new Set(k);p.take(t.lawn,($,E,T)=>S.has(T),w),p.give(t.lawn,k.map($=>{let E=b(y($))/Math.hypot(...$.tip);return{...$,tip:$.tip.map(T=>T*E),width:$.width*E**.25,grown:($.grown??1)*E}}))}function m(p,u,g,v,style="wood"){let d=[u.x,u.z],w=v?e.get(p):null;if(!w)w=r(p,d,g,style),e.set(p,w);else{let y=w.raw[w.raw.length-1];if(Math.hypot(d[0]-y[0],d[1]-y[1])<kg)return;w.raw.push(d)}l(p,w),w.head&&h(p,d,w.height)}function f(p,u,[g,v,d],w=!1){let y=t.fences,b=w?(x,k,S)=>Math.hypot(x-g,k-v)<=d&&u(x,k,S):u;for(let x of[...y.records]){if(!x.path.some(([S,$])=>Math.hypot(S-g,$-v)<d+x.height*Ft.gap))continue;let k=E0(x,b,Tg);if(k){p.take(y,n(x));for(let S of k){S.style=x.style;y.follow(S,[x])}p.give(y,k)}}}return{draw:m,cut:f,peek:a}}function vc({trail:t,water:e}){let o=new Map,n={trail:new Map,water:new Map,owner:new Map,moss:new Map},s=r=>o.get(r)??o.set(r,{gave:new Set,took:new Set}).get(r),i=(r,a,l)=>{for(let h of r)l.delete(h)||a.add(h)};return{give(r,a){r.give(a),i(a,s(r).gave,s(r).took)},take(r,a,l){let h=r.take(a,l);return i(h,s(r).took,s(r).gave),h},undo(){for(let[r,{gave:a,took:l}]of o)r.drop([...a]),r.give([...l]);t.restore(n.trail),e.restore(n);for(let[r,a]of n.moss)Ps(r.mesh,r.rock,a)},memo:n,changed:()=>n.trail.size+n.water.size+n.moss.size>0||[...o.values()].some(({gave:r,took:a})=>r.size+a.size>0)}}var Zn=Math.PI/2,Jn={seek:[5,8,2.5],wet:[[0,1],[.5,6],[1,12]],square:[0,Zn,-Zn,2*Zn],skew:[Zn/2,-Zn/2,3*Zn/2,-3*Zn/2],tree:.8,lane:8.5};function gf({beds:t,terrain:e,margin:o,trunks:n,fires:s}){let i=e.water,r=()=>t.fences.records.flatMap(d=>t.fences.laid(d).posts.filter(Boolean)),a=(d,w)=>d.corners.some(([y,b])=>hs(w,y,b,Rt.apart)||ea(w,y,b)),l=(d,w)=>Math.hypot(d.x-w.x,d.z-w.z)<d.half[0]+w.half[0]||a(d,w)||a(w,d),h=(d,[w,y],b)=>Math.abs(w)<=d.half[0]+Rt.room+b&&y>=-d.half[1]-1-b&&y<=d.half[1]+b,m=(d,w)=>i.at(d,w)<=Rt.dry&&Jn.wet.some(([y,b])=>Array.from({length:b},(x,k)=>k/b*2*Math.PI).some(x=>i.at(d+Math.cos(x)*y*Rt.dry,w+Math.sin(x)*y*Rt.dry)<0)),f=(d,[w,y],b)=>Math.abs(w)<=Jn.lane+b&&y>d.half[1]&&y<d.half[1]+Rt.porch;function p(d,w,ignore,nearby){if(e.airports?.conflict?.(d))return "airport";if(d.form){const rim=d.corners.flatMap((v,i)=>{const next=d.corners[(i+1)%d.corners.length];return [v,[(v[0]+next[0])/2,(v[1]+next[1])/2]]});if(rim.some(([x,z])=>e.edge(x,z)<o))return "edge";if([[d.x,d.z],...rim].some(([x,z])=>i.at(x,z)<1))return "water";if(w.some(v=>hs(d,v.x,v.z,v.r+.6)))return "fence";if(n(d.x,d.z,d.foot*.78))return "tree";if(s(d.x,d.z,d.foot*.85))return "fire";if(t.sheds.records.some(v=>v!==ignore&&!v.form?.support&&v.form?.type===d.form.type&&Math.hypot(d.x-v.x,d.z-v.z)<.15&&Math.abs(d.yaw-v.yaw)<.01&&["w","d","wall","roof","crown"].every(key=>Math.abs(d.form[key]-v.form[key])<.01)))return "house";if(ranges&&ridgeBlocks.some(([x,z,r])=>hs(d,x,z,r)))return "stone";if(nearby?nearby.some(({rock:v})=>hs(d,v.x,v.z,v.reach*.88)):t.stones.scan((x,z,v)=>!v.rock.host&&hs(d,x,z,v.rock.reach*.88)).length)return "stone";return null;}let y=w.map(b=>[Va(d,b.x,b.z),b.r]);return y.some(([b,x])=>h(d,b,x))?"fence":y.some(([b,x])=>f(d,b,x))?"door":[...d.corners,d.porch].some(([b,x])=>m(b,x))?"water":e.edge(d.x,d.z)<d.foot+o||!d.corners.every(([b,x])=>e.edge(b,x)>=o)?"edge":n(d.x,d.z,d.foot*Jn.tree)?"tree":s(d.x,d.z,d.foot)?"fire":t.sheds.scan((b,x,k)=>k!==ignore&&l(d,k)).length?"house":t.stones.scan((b,x,{rock:k})=>!k.host&&hs(d,b,x,k.reach)).length?"stone":null}function u(d,w,y,b,type){let[x,k,S]=Jn.seek,reach=type?na(d.x,d.z,0,w).foot+x*S+12:0,nearby=type?t.stones.scan((a,h,v)=>!v.rock.host&&Math.hypot(a-d.x,h-d.z)<=reach+v.rock.reach*1.3):null,posts=type?b.filter(p=>Math.hypot(p.x-d.x,p.z-d.z)<=reach+2*p.r):b,$=R=>{let[M,A]=[R.x+Math.sin(R.yaw)*(R.half[1]+Rt.porch),R.z+Math.cos(R.yaw)*(R.half[1]+Rt.porch)];return Math.min(99,...b.map(P=>Math.hypot(P.x-M,P.z-A)))},E=(R,M)=>y.map(A=>na(R,M,A,w)).map(A=>type?snapHouse(shapedRecord(A,initialHouseForm(A,type)),t.sheds.records):A).filter(A=>!p(A,posts,null,nearby)).sort((A,P)=>$(P)-$(A))[0]??null,T=E(d.x,d.z);for(let R=1;!T&&R<=x;R++)for(let M=0;!T&&M<R*k;M++){let A=M/(R*k)*2*Math.PI;T=E(d.x+Math.cos(A)*R*S,d.z+Math.sin(A)*R*S)}return T}function g(d,w,y,type){let b=Math.atan2(-d.ray[3],-d.ray[5]),x=r(),k=y<0?[Jn.square,Jn.skew]:[[y*Math.PI/180]];for(let $ of k){let E=u(d,w,$.map(T=>b+T),x,type);if(E)return{shed:E,why:null}}let S=na(d.x,d.z,b+k[0][0],w);if(type)S=snapHouse(shapedRecord(S,initialHouseForm(S,type)),t.sheds.records);return{shed:S,why:p(S,x)}}function v(d){let[w,y]=d.half,b=Math.cos(d.yaw),x=Math.sin(d.yaw),k=Jn.lane,S=($,E)=>{let T=d.x+$*b+E*x,R=d.z-$*x+E*b;return[T,e.height(T,R),R]};return{walls:[S(-w,-y),S(w,-y),S(w,y),S(-w,y)],door:[S(-Rt.gate.half,y),S(Rt.gate.half,y)],yard:[S(-k,y),S(-k,y+Rt.porch),S(k,y+Rt.porch),S(k,y)]}}return{find:g,lines:v,check:(d,ignore)=>p(d,r(),ignore)}}var vf=977,Rn={clumps:.3,most:70,near:1.1,full:7,bare:1,tussock:.05,moss:.2},wc={each:.08,full:.6,spread:.5},$o={edge:1,clear:.8,pick:.8,over:.5,ring:[1.05,1.3],sprigs:.8,sprig:[2.2,6]},yc=14,jr={rim:.5,foot:.5},qs={rim:9,room:3,stone:.7,reach:8},Sn={root:.3,margin:2},_a={clear:.6,thin:1.6,rim:6},An={near:13,bare:2.4,short:.35,facing:-.8},Wr={vary:.12,least:.75,most:1.25,room:.9};function Sg(t,e,o,n){let s=0;for(let i of t)if((i[0]-e)**2+(i[2]-o)**2<Rn.near**2&&++s>=n)return!0;return!1}function wf(t,e){let{beds:o,plot:n}=e,{terrain:s,cover:i,land:r}=t,{trail:a,water:l}=s,h=(D,N,F)=>(j,W)=>Math.hypot(j-D,W-N)<F,m=new Set(o.cores.scan(()=>!0).map(([,,D])=>D)),f=D=>(N,F,j)=>!m.has(j.stem.root)&&D(N,F,j),p=ff(t,e),u=df({beds:o}),g=D=>D*Math.min(Wr.most,Math.max(Wr.least,1+b.gauss(Wr.vary))),v=(D,N,F=0)=>o.sheds.records.some(j=>oa(j,D,N,F)),d=(D,N,F)=>v(D,N,F)||o.sheds.records.some(j=>Math.hypot(D-j.porch[0],N-j.porch[1])<F),w=(D,N=F=>F.root)=>o.sheds.records.length?D.filter(F=>!v(N(F)[0],N(F)[2])):D,y,b,x,k,S=null;function $(D){y=e.grow(D),b=y.rnd,x=D,k=0}$(vf);function E(D,N,F,j=N,W=!0){let U=[F[0],F[1],F[2]+yc],nt=(Tt,at,et)=>et.ground>0&&N(Tt,at,et);W&&D.take(o.lawn,nt,F);let ft=new Set(D.take(o.plants,nt,F)),wt=new Set(D.take(o.discs,(Tt,at,et)=>j(Tt,at,et)||ft.has(et.stem),U).map(Tt=>Tt.stem));wt.size&&(D.take(o.plants,(Tt,at,et)=>wt.has(et),U),D.take(o.discs,(Tt,at,et)=>wt.has(et.stem),U))}function T(D,N){D.take(o.cores,(F,j,[,,W])=>N(W)),D.take(o.discs,(F,j,{stem:W})=>N(W.root))}function R(D,N,F){let j=new Set(D.take(o.wood,N,F&&[F[0],F[1],F[2]+qs.reach]).map(({root:W})=>W));j.size&&D.take(o.crowns,(W,U,{stem:nt})=>j.has(nt.root))}let M=(D,N,F)=>o.wood.scan((j,W,U)=>Math.hypot(j-D,W-N)<F+U.foot,[D,N,F+qs.reach]).length>0;function A(D,N,F,j=!0,W=!0,U=!0,nt=!1,keepHouse=false){if(W){let ft=new Set(o.cores.scan((wt,Tt,at)=>Ui(N,F,at)).map(([,,wt])=>wt));ft.size&&T(D,wt=>ft.has(wt))}E(D,N,F,f(N),j),R(D,N,F),D.take(o.fires,N,F),!keepHouse&&D.take(o.sheds,N,F),U&&u.cut(D,N,F,nt)}let P=(D,N,F,j=null)=>o.fires.scan((W,U,nt)=>nt!==j&&Math.hypot(W-D,U-N)<F+nt.foot).length>0,C=gf({beds:o,terrain:s,margin:Sn.margin,trunks:M,fires:P});function G(D,N,F,j){a.at(N,F)<j+Sn.margin&&a.regrow(N,F,j,D.memo.trail),l.at(N,F)<j+Sn.margin&&l.regrow(N,F,j,D.memo)}let q=(D,N,F,j,W=!0,U=!0)=>A(D,h(N,F,j),[N,F,j],W,U);function it(D,N,F,j,W=!1){a.pave(N,F,j,D.memo.trail),A(D,(U,nt)=>a.at(U,nt)<-Sn.root,[(N[0]+F[0])/2,(N[1]+F[1])/2,Math.hypot(F[0]-N[0],F[1]-N[1])/2+j+Sn.margin],!0,!0,!1,W,true)}function tt(D,N,F,j,cascade=false){Math.min(s.edge(...N),s.edge(...F))<(cascade?.01:j+_a.rim)||[N,F].some(([W,U])=>d(W,U,j+Rt.dry))||(l.pour(N,F,j,D.memo),A(D,(W,U,{seed:nt=0})=>l.at(W,U)<_a.clear+_a.thin*nt*nt,[(N[0]+F[0])/2,(N[1]+F[1])/2,Math.hypot(F[0]-N[0],F[1]-N[1])/2+j+_a.clear+_a.thin],!0,!0,!1))}function I(D,N,F,j,W,kind){let U=p.lay(D,N,F,j,W,null,kind);return q(D,N,F,U.reach*$o.clear,!0,!1),U}function K(D,N,F,j=!0){N.tree&&R(D,(W,U,nt)=>nt===N.tree),q(D,N.x,N.z,F,j),D.take(o.fires,(W,U,nt)=>Math.hypot(W-N.x,U-N.z)<F+nt.size),D.take(o.stones,N.host?(W,U,nt)=>nt===N.host:(W,U,{rock:nt})=>!nt.host&&Math.hypot(W-N.x,U-N.z)<nt.reach*$o.pick),p.settle(D,I)}function _(D,N){N.rock.moss>=1||(D.memo.moss.has(N)||D.memo.moss.set(N,N.rock.moss),Ps(N.mesh,N.rock,Math.min(1,N.rock.moss+Rn.moss)))}function O(D,N,F,j){let{x:W,z:U}=N,nt=F+Rn.near,ft=[];i.mend(W,U,F),N.host&&_(D,N.host),G(D,W,U,F);let wt=o.lawn.scan(h(W,U,F),[W,U,F]).map(et=>[et,Tl(et,j,Math.hypot(et.root[0]-W,et.root[2]-U),F)]).filter(([,et])=>et),Tt=new Set(wt.map(([et])=>et));D.take(o.lawn,(et,gt,ut)=>Tt.has(ut),[W,U,F]),D.give(o.lawn,wt.map(([,et])=>et));let at=o.lawn.scan(h(W,U,nt),[W,U,nt]).map(et=>et.root);for(let et=Math.min(Rn.most,Math.ceil(Math.PI*F*F*Rn.clumps));et>0;et--){let gt=b()*6.2832,ut=Math.sqrt(b())*F,J=W+Math.cos(gt)*ut,ht=U+Math.sin(gt)*ut;if(Sg(at,J,ht,j<1?Rn.bare:Rn.full))continue;let vt=ft.length;Li(y,ft,J,ht,j,b()<Rn.tussock);for(let $t of ft.slice(vt))$t.grown=j,at.push($t.root)}D.give(o.lawn,w(ft))}function H(D,N,F,j,W,U=1){let nt=Math.PI*j*j,ft=h(N,F,j),wt=[N,F,j],Tt=[N,F,j+yc],at={plants:[],discs:[]},et=Pt=>Pt.kind===ue.flower||Pt.head,gt=Cl(N,F,j,b.int(0,1<<30)),ut=new Set(o.discs.scan((Pt,Co,Oe)=>et(Oe)&&ft(Pt,Co)&&!m.has(Oe.stem.root)&&gt(Pt,Co),wt)),J=new Set([...ut].filter(Pt=>Gl(Pt,U)).map(Pt=>Pt.stem));D.take(o.plants,(Pt,Co,Oe)=>J.has(Oe),Tt),D.take(o.discs,(Pt,Co,Oe)=>J.has(Oe.stem),Tt);let ht=new Set([...ut].filter(Pt=>Pt.head).map(Pt=>Pt.stem)),vt=o.discs.scan((Pt,Co,Oe)=>Oe.kind===ue.flower?ut.has(Oe)&&!J.has(Oe.stem):ht.has(Oe.stem),Tt).map(Pt=>[Pt,Ul(Pt,W)]).filter(([,Pt])=>Pt),$t=new Set(vt.map(([Pt])=>Pt));D.take(o.discs,(Pt,Co,Oe)=>$t.has(Oe),Tt),D.give(o.discs,vt.map(([,Pt])=>Pt));let oo=o.discs.scan(f((Pt,Co,Oe)=>et(Oe)&&ft(Pt,Co)),wt).reduce((Pt,Co)=>Pt+(Co.grown??1)**2,0),Xs=Math.min(Math.ceil(nt*wc.each/(U*U)),Math.round((nt*wc.full-oo)/(U*U)));Xs>0&&Er(y,at,N,F,Xs,j*wc.spread,W,U),D.give(o.plants,w(at.plants)),D.give(o.discs,w(at.discs,Pt=>Pt.stem.root))}function rt(D,N,F,j,W=!1){if(N.tree)return;let U=W?g(F):F,[nt,ft]=s.sink(N.x,N.z,U*jr.rim),wt=U*jr.foot,Tt=h(nt,ft,wt);if(M(nt,ft,wt)||P(nt,ft,wt)||v(nt,ft,wt)||o.stones.scan((gt,ut,{rock:J})=>J.reach>wt&&Math.hypot(gt-nt,ut-ft)<J.reach*$o.pick).length)return;G(D,nt,ft,wt),T(D,([gt,,ut])=>Tt(gt,ut)),E(D,Tt,[nt,ft,wt],f(Tt));let at=[],et=xr(y,at,nt,ft,U,j);m.add(et[0][2]),D.give(o.discs,at),D.give(o.cores,et)}function Z(D,N,F,j=cf,W){const isAncestor=elf&&j==="ancient";if(isAncestor){j="blossom";W={tone:"violet",fullness:.94};F=30}let U=N.tree,[nt,ft]=U?[U.root[0],U.root[2]]:s.sink(N.x,N.z,qs.rim),{grow:wt,tone:Tt,scale:at=1}=gc[j],et=[],gt=nocturne?nightSapling(y,nt,ft,F,j,W):yun?yunSapling(y,nt,ft,F,j,W):wt(y,et,nt,ft,F/rf*at,W&&{tone:W.tone??Tt,fullness:W.fullness,age:hf(F)}),{foot:ut}=gt,J=h(nt,ft,ut);if(isAncestor){gt.ancient=true;gt.pads=[];gt.branches.length=1;gt.leaves=[]}if(N.order&&M(nt,ft,ut+qs.room))return;if(P(nt,ft,ut)||!U&&v(nt,ft,ut)||o.stones.scan((vt,$t,{rock:oo})=>Math.hypot(vt-nt,$t-ft)<ut+oo.reach*qs.stone).length)return;G(D,nt,ft,ut),R(D,(vt,$t,oo)=>oo===U||Math.hypot(vt-nt,$t-ft)<ut+oo.foot+qs.room,[nt,ft,ut+qs.room]);let ht=new Set(o.cores.scan((vt,$t,[,oo])=>Math.hypot(vt-nt,$t-ft)<ut+oo*jr.foot).map(([,,vt])=>vt));T(D,vt=>ht.has(vt)),E(D,J,[nt,ft,ut],f(J)),D.give(o.wood,[gt]),D.give(o.crowns,gt.leaves),D.give(o.plants,et)}function ot(D,N,F,j=!1,kind){let{x:W,z:U}=N,nt=j?null:N.host,ft=j?g(F):F;if(dwarf||elf)ft=Math.min(ft,30);if(N.tree||s.edge(W,U)<$o.edge||M(W,U,ft)||P(W,U,ft)||!nt&&v(W,U,ft)||o.cores.scan((ut,J,[,ht])=>Math.hypot(ut-W,J-U)<ht,[W,U,ft+12]).length||j&&o.stones.scan((ut,J,{rock:ht})=>Math.hypot(ut-W,J-U)<(ht.reach+ft)*((dwarf||elf)&&kind&&kind!=="ore"?.51:Wr.room)).length)return;let wt=x+k++;if(nt&&(p.perch(D,N,ft,wt,kind)||nt.rock.host))return;let Tt=I(D,W,U,ft,wt,kind),at=[];D.take(o.stones,(ut,J,ht)=>ht===nt||!ht.rock.host&&ht.rock!==Tt&&ht.rock.reach<Tt.reach*$o.over&&Math.hypot(ut-W,J-U)<Tt.reach*$o.clear),p.settle(D,I);if((dwarf||elf)&&kind&&kind!=="ore")return;let et=b()*6.2832,gt=Math.round(1+ft*$o.sprigs);for(let ut=0;ut<gt;ut++){let J=et+ut/gt*6.2832+b.gauss(.3),ht=Tt.reach*b.range(...$o.ring),vt=W+Math.cos(J)*ht,$t=U+Math.sin(J)*ht;s.edge(vt,$t)<$o.edge||s.soil(vt,$t)>.3||n.solid(vt,$t,0)||dn(y,at,vt,$t,Math.max($o.sprig[0],Math.min($o.sprig[1],ft*1.3))*b.range(.8,1.1),b()<.5?z.lawn:z.rim)}D.give(o.plants,w(at))}function L(D,N,F){let[j]=o.fires.scan((at,et,gt)=>Math.hypot(at-N.x,et-N.z)<gt.foot),W=j?j.x:N.x,U=j?j.z:N.z,nt=F*de.foot;if(!j&&o.fires.records.length>=de.most||N.tree||s.edge(W,U)<nt+Sn.margin||l.at(W,U)<Math.min(nt,de.wet)||M(W,U,nt)||P(W,U,nt,j)||!j&&v(W,U,nt)||o.stones.scan((at,et,{rock:gt})=>!gt.host&&Math.hypot(at-W,et-U)<nt+gt.reach*$o.pick).length)return;j&&D.take(o.fires,(at,et,gt)=>gt===j);let ft=new Set(o.cores.scan((at,et,[,gt])=>Math.hypot(at-W,et-U)<nt+gt*jr.foot).map(([,,at])=>at));T(D,at=>ft.has(at)),E(D,h(W,U,F*de.lawn),[W,U,F*de.lawn]),E(D,h(W,U,F*de.plants),[W,U,F*de.plants],h(W,U,F*de.plants),!1);let wt=F*de.mow[1],Tt=new Set(o.discs.scan(()=>!0,[W,U,wt+yc]).map(at=>at.stem));for(let at of[o.lawn,o.plants]){let et=at.scan(h(W,U,wt),[W,U,wt]).filter(ut=>!Tt.has(ut)).map(ut=>[ut,qu(ut,Math.hypot(ut.root[0]-W,ut.root[2]-U)/F,F)]).filter(([,ut])=>ut),gt=new Set(et.map(([ut])=>ut));D.take(at,(ut,J,ht)=>gt.has(ht),[W,U,wt]),D.give(at,et.map(([,ut])=>ut))}D.give(o.fires,[Ku(t.light,s,W,U,F,j?j.born:x+k++)])}function B(D,N="room"){dispatchEvent(new CustomEvent("cottage-refuse",{detail:{x:D.x,z:D.z,why:N}}))}function V(D,N){let{x:F,z:j,foot:W}=N,U=(wt,Tt)=>oa(N,wt,Tt),nt=[F,j,W],ft=new Set(o.cores.scan((wt,Tt,at)=>Ui(U,nt,at)).map(([,,wt])=>wt));ft.size&&T(D,wt=>ft.has(wt)),E(D,U,nt,f(U)),D.give(o.sheds,[N])}function ct(D,N,F,j=null,type=null,id=null){const place=rec=>{const house=type?shapedRecord(rec,rec.form??initialHouseForm(rec,type),id):{...rec,form:houseShape(rec),houseId:id};if(elf&&type)waterside(house,s,o);V(D,house);if(elf&&house.form.bower){const top=crownFor(house);house.crownSite=top;D.give(o.sheds,[shapedRecord(na(top.x,top.z,top.yaw,top.size),top.form,"canopy:"+id)])}return house};if(elf&&type&&N.tree?.ancient){const perch=treeHome(N,F,j,type,na,shapedRecord,initialHouseForm,C,o.sheds.records);return perch?place(perch):B(N,"room")}if(N.tree)return j===null?void 0:B(N,"tree");if(j!==null){let U=C.find(N,F,j,type);return U.why?B(N,U.why):place(U.shed)}let W=Wt(N,F);return W?place(W):B(N)}function Et(D,N,F,type){if(elf&&type&&D.tree?.ancient){const rec=treeHome(D,N,F,type,na,shapedRecord,initialHouseForm,C,o.sheds.records);return rec?{why:null,door:[],yard:[],walls:rec.corners.map(([x,z])=>[x,s.blocks.surfaceHeight(x,z)+(rec.form.stilts||0),z])}:null}if(D.tree)return null;let j=C.find(D,N,F,type);if(type){let r=j.shed;if(!r.form)r=shapedRecord(r,houseShape(r,{type}));return {why:j.why,door:[],yard:[],walls:r.corners.map(([x,z])=>[x,s.blocks.surfaceHeight(x,z)+.12,z])}}return{why:j.why,...C.lines(j.shed)}}function Wt(D,N){let F=Math.atan2(-D.ray[3],-D.ray[5]),j=o.fences.records.flatMap(J=>o.fences.laid(J).posts.filter(Boolean)),W=J=>!j.some(ht=>{let[vt,$t]=Va(J,ht.x,ht.z);return Math.abs(vt)<=J.half[0]+Rt.room+ht.r&&$t>=-J.half[1]-1-ht.r&&$t<=J.half[1]+ht.r}),U=J=>!j.some(ht=>ea(J,ht.x,ht.z)),nt=J=>[...J.corners,J.porch].every(([ht,vt])=>l.at(ht,vt)>Rt.dry),ft=J=>s.edge(J.x,J.z)>=J.foot+Sn.margin&&J.corners.every(([ht,vt])=>s.edge(ht,vt)>=Sn.margin),wt=(J,ht)=>J.corners.some(([vt,$t])=>hs(ht,vt,$t,Rt.apart)||ea(ht,vt,$t)),Tt=(J,ht)=>Math.hypot(J.x-ht.x,J.z-ht.z)<J.half[0]+ht.half[0]||wt(J,ht)||wt(ht,J),at=J=>!M(J.x,J.z,J.foot*.8)&&!P(J.x,J.z,J.foot)&&!o.sheds.scan((ht,vt,$t)=>Tt(J,$t)).length&&!o.stones.scan((ht,vt,{rock:$t})=>!$t.host&&hs(J,ht,vt,$t.reach)).length,et=J=>{let[ht,vt]=[J.x+Math.sin(J.yaw)*(J.half[1]+Rt.porch),J.z+Math.cos(J.yaw)*(J.half[1]+Rt.porch)];return Math.min(99,...j.map($t=>Math.hypot($t.x-ht,$t.z-vt)))},gt=(J,ht)=>[0,Math.PI/2,-Math.PI/2,Math.PI].map(vt=>na(J,ht,F+vt,N)).filter(vt=>W(vt)&&U(vt)&&nt(vt)&&ft(vt)&&at(vt)).sort((vt,$t)=>et($t)-et(vt))[0]??null,ut=gt(D.x,D.z);for(let J=1;!ut&&J<=Rt.seek.rings;J++)for(let ht=0;!ut&&ht<J*Rt.seek.spokes;ht++){let vt=ht/(J*Rt.seek.spokes)*2*Math.PI;ut=gt(D.x+Math.cos(vt)*J*Rt.seek.step,D.z+Math.sin(vt)*J*Rt.seek.step)}return ut}function Vt(){let D=a.flush();D&&(o.sheds.stale=true,o.fences.invalidateSurface(D),l.refit(D),S=S?[Math.min(S[0],D[0]),Math.min(S[1],D[1]),Math.max(S[2],D[2]),Math.max(S[3],D[3])]:D)}function qt(){Vt();let D=l.flush(),N=S;S=null,o.sheds.flush(),Object.values(o).forEach(F=>{if(F!==o.sheds)F.flush()}),i.flush(),(N||D)&&(r.refresh({paved:N,wet:D}),s.runoff.regrade(N),s.runoff.regrade(D))}function qe(){if(willow)return;let D=vc(s),N=e.grow(Ko.seed),F=[],j=[],[W,U]=Ko.centre,nt=(at,et)=>(at-W+et-U)/(Math.hypot(at-W,et-U)*Math.SQRT2)>An.facing,ft=(at,et)=>Math.min(...Ko.strokes.map(([[gt,ut],[J,ht],vt])=>{let $t=J-gt,oo=ht-ut,Xs=Math.max(0,Math.min(1,((at-gt)*$t+(et-ut)*oo)/($t*$t+oo*oo)));return Math.hypot(at-gt-$t*Xs,et-ut-oo*Xs)-vt})),wt=([at,,et])=>{let gt=Math.min(1,Math.max(0,(ft(at,et)-An.bare)/(An.near-An.bare)));return An.short+(1-An.short)*gt*gt*(3-2*gt)};for(let[at,et,gt]of Ko.strokes)tt(D,at,et,gt);let Tt=D.take(o.lawn,(at,et)=>nt(at,et)&&ft(at,et)<An.near,[W,U,Ko.reach+An.near]);D.give(o.lawn,Tt.map(at=>{let et=wt(at.root);return{...at,tip:at.tip.map(gt=>gt*et),width:at.width*(.5+.5*et)}})),Ko.stones.forEach(([at,et,gt],ut)=>I(D,at,et,gt,Ko.seed+ut));for(let[at,et,gt]of Ko.reeds)Li(N,F,at,et,gt,!0);for(let[at,et,gt]of Ko.tufts)mr(N,j,at,et,gt);D.give(o.lawn,F),D.give(o.plants,j)}let is=()=>{s.blocks.reset(),Object.values(o).forEach(D=>D.reset()),a.reset(),l.reset(),qe(),qt()};qe(),qt();let sp=Object.entries(gc).map(([D,{name:N,ramp:F,step:j}])=>({key:D,name:N,ramp:F,step:j})),ap={tones:lf,fullness:uf};function rp(D=vf){return $(D),vc(s)}function editHouse(log,edit){const old=o.sheds.records.find(h=>edit.id!=null?h.houseId===edit.id:h.x===edit.x&&h.z===edit.z);if(!old)return;const next=shapedRecord({...old,...edit.pose},edit.form,old.houseId);o.sheds.inheritOrder(next,old);log.take(o.sheds,(_x,_z,h)=>h===old,{onlyHouse:true});if(next.form.support)log.give(o.sheds,[next]);else if(next.x!==old.x||next.z!==old.z||next.yaw!==old.yaw||next.half.some((v,i)=>v>old.half[i]))V(log,next);else log.give(o.sheds,[next]);}return{houses:o.sheds,
  planHouse(x,z,yaw,size,type){
    const base=na(x,z,yaw,size), house=shapedRecord(base,initialHouseForm(base,type));
    return C.check(house)?null:house;
  },restoreHouse:(log,site,id)=>{const rec=shapedRecord(na(site.x,site.z,site.yaw,site.size),site.form,id);if(site.form.support)log.give(o.sheds,[rec]);else V(log,rec);if(elf&&site.crownSite&&site.form.bower){const top=site.crownSite;log.give(o.sheds,[shapedRecord(na(top.x,top.z,top.yaw,top.size),top.form,"canopy:"+id)])}},fitsHouse:(next,old)=>next.form.support?o.sheds.supports(next):!C.check(next,o.sheds.records.find(r=>houseKey(r)===houseKey(old))),editHouse,runoff:s.runoff,blocks:s.blocks,stroke:rp,grass:O,flowers:H,bush:rt,tree:Z,stone:ot,fire:L,shed:ct,sketch:Et,fence:u.draw,peek:u.peek,road:it,pour:tt,erase:K,level:Vt,flush:qt,reset:is,kinds:sp,leaves:ap}}var Ag=[0,-1,0],Rg=1.4,yf=.35,bf={wood:1.5,least:.7};function xf(t,e,o){let n={x:0,y:0,z:0,host:null,tree:null},s=[0,0,0];function i(f,p,u){let g={far:u,host:null};for(let v of e)for(let d of v.scan(()=>!0)){let w=v.ball(d),y=w.rayReach??w.reach*Rg,b=w.x-f[0],x=w.y-f[1],k=w.z-f[2],S=b*p[0]+x*p[1]+k*p[2];if(b*b+x*x+k*k-S*S>y*y)continue;let $=v.ray(d,f,p);$<g.far&&Object.assign(g,{far:$,host:d})}return g}function r(f,p){s[0]=f,s[1]=500,s[2]=p;let{far:u,host:g}=i(s,Ag,500-t.height(f,p));return{y:500-u,host:g}}function a(f,p,u){let g={...r(f,p),slope:[0,0]};for(let v of[0,1]){let d=v?0:u,w=v?u:0,y=r(f+d,p+w),b=r(f-d,p-w);y.host!==g.host||b.host!==g.host||(g.slope[v]=Math.max(-yf,Math.min(yf,(y.y-b.y)/(2*u))),g.y=Math.max(g.y,(y.y+b.y)/2))}return g}function l(f,p,u,g){let v=u[0]-f[0],d=u[1]-f[1],w=u[2]-f[2],y=v*p[0]+d*p[1]+w*p[2],b=v*v+d*d+w*w-y*y;return b>g*g?1/0:y-Math.sqrt(g*g-b)}function h(f,p,u){let g=u,v=null;for(let d of o.scan(()=>!0))if(elf&&d.ancient){for(const [x,y,z,r] of d.picks??=heartwoodPicks(d.root)){const dist=l(f,p,[x,y,z],r);if(dist>0&&dist<g){g=dist;v=d}}}else if(l(f,p,d.box.centre,d.box.reach)!==1/0)for(let{path:w,radii:y}of d.branches)for(let b=0;b<w.length;b++){let x=l(f,p,w[b],Math.max(y[b]*bf.wood,bf.least));x>0&&x<g&&([g,v]=[x,d])}return v}function m(f,p,g=null){let u=0;if(g===null)for(let w=0;w<3;w++)g=(u-f[1])/p[1],u=t.height(f[0]+p[0]*g,f[2]+p[2]*g);let{far:v,host:d}=i(f,p,g);return Object.assign(n,{x:f[0]+p[0]*v,y:f[1]+p[1]*v,z:f[2]+p[2]*v,host:d,tree:h(f,p,v)})}return{top:r,rest:a,hit:m}}function $f(){let{rgba:t,width:e,height:o}=canopyPaint,n=new qo(t,e,o,jo);return n.wrapS=n.wrapT=Hc,n.magFilter=Le,n.minFilter=ls,n.anisotropy=4,n.generateMipmaps=!0,n.needsUpdate=!0,n}var kc=largeLand?2:3,Hg=.14,$c={centre:.6,blend:.45},es={wrap:.45,back:.32,tone:.16,low:.1,gain:1,cut:.42},Tc={gain:.14,shade:.35},os={graze:[.35,.8],edge:[.6,.9],gain:1.6,base:.56,span:.34},Tf={from:.55,amount:.28},Kr={scale:.045,amount:.22,band:[.45,.8]},Sf=[.42,.78],Af={forest:[z.jade,z.bush],fresh:[z.fern,z.spring],blue:[z.rim,z.jade],golden:[z.gilt,z.straw],fir:[z.rim,z.bush],violet:[z.violet,z.violet]},Rf={split:0,under:0},Lf={keep:.66,drop:.017},Sc={young:.14,sunny:.18,bud:.35},ns={knee:.6,top:.86},Ig=.15;import {sprayGeometry,sprayVertex,sprayAttributes} from "../spray-page.js";function Fg(t){return sprayGeometry(_t,t,kc,{leafRank,Af,Rf,Hg,centre:$c.centre})}function Cg(t){return new kt({alphaToCoverage:!0,uniforms:{...t.uniforms,uTuft:{value:$f()}},side:we,vertexShader:`
${sprayAttributes}
attribute float aBone;
attribute vec3 aFlutter;
uniform float uShed;
varying float vSpray;
attribute vec4 aLeaf;
attribute vec4 aRows;
varying vec4 vLeaf;
varying vec4 vRows;
varying vec2 vUv;
varying vec3 vP;
varying vec3 vN;
varying float vAo;
varying float vRelief;
varying float vHeight;
varying float vSeed;
${yt}
${Bn.replace("attribute vec3 aTip;","vec3 aTip;")}
${branchShader}
${Lr}
void main() {
  ${sprayVertex(dwarf,ts,$c.blend)}
  P.xz += pushOf(windAt(aRoot.xz), aRoot.xz + aFlutter.y * 7.0, aFlutter.y) * d * ${c(Ig)};
  // Flex the lowest sprays overhead as the resident passes underneath.
  if(!isOrthographic && !insideStructure(cameraPosition)){
    float nearTree=1.-smoothstep(3.,11.,distance(P.xz,cameraPosition.xz));
    float lift=max(0.,cameraPosition.y+7.-P.y)*.81;
    P.y+=nearTree*lift;
  }
  vP = P;
  vBough=boughReach(aRoot.xz,P);
  vN = n;
  vUv = aUv;
  vAo = aAo;
  vRelief = aRelief;
  vHeight = aHeight;
  vSeed = aFlutter.y;
  vSpray = aFlutter.z<0.?-1.:smoothstep(.88*aFlutter.z,.88*aFlutter.z+.12,uShed);
  vLeaf = aLeaf;
  vRows = aRows;
  gl_Position = projectionMatrix * viewMatrix * vec4(P, 1.0);
}`,fragmentShader:`
uniform sampler2D uTuft;
varying float vSpray;
varying vec2 vUv;
varying vec3 vP;
varying vec3 vN;
varying float vAo;
varying float vRelief;
varying float vHeight;
varying float vSeed;
varying vec4 vLeaf;
varying vec4 vRows;
${yt}
${fieldShader}
varying float vBough;
${seasonalSurface}
void main() {
  vec4 tex = texture2D(uTuft, vUv);
  float edge = clamp(fwidth(tex.a), 0.025, 0.36);
  // Remove the outer tips first, including in the shadow pass.
  if(vSpray>0. && vSpray>=1.-.84*vUv.y)discard;
  float coverage = smoothstep(${c(es.cut)} - edge * 0.5, ${c(es.cut)} + edge * 0.5, tex.a);
  if(!isOrthographic)coverage*=smoothstep(2.4,6.5,distance(cameraPosition,vP));
  if(vBough<0.||insideStructure(vP))discard;
  if (coverage <= 0.0 || (uPass > 0.5 && tex.a < ${c(es.cut)})) discard;
  if (uPass > 0.5) {
    gl_FragColor = vec4(1.0);
    return;
  }
  vec3 N = normalize(vN);
  vec3 low = normalize(vec3(uSunDir.x, 0.0, uSunDir.z));
  // Smooth the visibility, not the leaf texture. Light also passes
  // through a thin canopy, particularly along the tips of a bough.
  float day=1.-uDusk;
  float tuft=smoothstep(.03,.94,vUv.y);
  float shade=shadowSmooth(vP+N*.31+uSunDir*.43,.75);
  float scatter=day*(.10+.12*tuft)*(.6+.4*vAo);
  shade=mix(shade,1.,scatter);
  float ndl = clamp((dot(N, uSunDir) + ${c(es.wrap)}) / ${c(1+es.wrap)}, 0.0, 1.0);
  float fill=.5+.5*max(N.y,0.)+.3*max(0.,dot(N,low))-.2*max(-N.y,0.);
  fill=mix(fill,.72+.24*N.y+.11*dot(N,low),.75*day);
  float back = uSun * shade * ${c(es.back)} * pow(clamp(dot(-uView, uSunDir), 0.0, 1.0), 2.0) * (1.0 - ndl);
  float skyAO=mix(vAo,.39+.61*vAo,.42*day);
  float topLight=uSun * ndl * poolAt(vP) * shade;
  float level=${c(es.low)}+uAmb*skyAO*fill+topLight*(1.-.24*day)+back;
  level+=(tex.r-.6)*${c(es.tone)};
  level = level < ${c(ns.knee)} ? level : ${c(ns.knee)} + ${c(ns.top-ns.knee)} * (1.0 - exp(-(level - ${c(ns.knee)}) / ${c(ns.top-ns.knee)}));
  level += vRelief * (tex.g - tex.b) * ${c(Tc.gain)} * (${c(Tc.shade)} + ${c(1-Tc.shade)} * ndl * shade);
  float underside=gl_FrontFacing?0.:vRows.w;
  level=mix(level,level*mix(${c(Lf.keep)},.85,day)-${c(Lf.drop)},underside);
  // Maintain visible needles in both direct light and shade. Band-limit
  // the detail using the atlas mipmaps rather than screen-space grain.
  float needles=(tex.r-.54*tex.a)/max(.42,tex.a);
  level+=vRows.w*(.105*needles+.085*(tuft-.52)+.028*(vSeed-.5));
  level+=day*(.033+.069*vRows.w)*(1.-smoothstep(.26,.62,level));
  // Thin needles catch broad skylight even on the underside of each fan.
  float fir=step(7.,vUv.x*${c(ts)});
  float skylight=(1.-uDusk)*(1.-smoothstep(.32,.68,level));
  level+=skylight*.018;
  float sprayLight=tex.g/max(tex.a,.42)-.5;
  float ridge=1.-abs((vUv.x*8.-7.)*2.-1.);
  float tip=tuft+.23*ridge;
  level+=fir*(skylight*(.172*tip-.036)+(.18-.09*uDusk)*sprayLight+
      (.064-.035*uDusk)*(vSeed-.5)+.042*(tip-.5));
  float drift = smoothstep(${c(Kr.band[0])}, ${c(Kr.band[1])}, vnoise(vP.xz * ${c(Kr.scale)} + vSeed * 0.5));
  level += ${c(Sc.young)} * (vLeaf.x - 0.4) + ${c(Sc.sunny)} * (vLeaf.y - 0.5) + vLeaf.z;
  // Roll off the top of the foliage palette before yellow clips.
  level+=day*((drift-.5)*.036+.042*(tuft-.5)*vRelief);
  level-=day*.061*smoothstep(.59,.95,level);
  vec3 colour = mix(rampAt(vRows.x, level), rampAt(vRows.y, level), smoothstep(${c(Sf[0])} + vRows.z, ${c(Sf[1])} + vRows.z, level));
  colour = mix(colour, rampAt(vRows.y, level + 0.08), ${c(Sc.bud)} * vLeaf.x * smoothstep(0.3, 0.7, level));
  colour = mix(colour, rampAt(vRows.x, level), ${c(Kr.amount)} * drift);
  colour = mix(colour, rampAt(${c(z.gilt)}, level + 0.05), uDusk * ${c(Tf.amount)} * vLeaf.w * smoothstep(${c(Tf.from)}, 1.0, vHeight) * ndl);
  float gild = vLeaf.w * min(1.0, uDusk * uSun * ${c(os.gain)} * shade * smoothstep(${c(os.graze[0])}, ${c(os.graze[1])}, dot(N, uSunDir)) * smoothstep(${c(os.edge[0])}, ${c(os.edge[1])}, 1.0 - abs(dot(N, uView))));
  colour = mix(colour, rampAt(${c(z.gilt)}, ${c(os.base)} + ${c(os.span)} * gild + level * 0.2), gild);
  float canopyShade=(1.-smoothstep(.23,.60,level))*day;
  colour+=vec3(.044,.063,.083)*canopyShade;
  ${dwarf?rime:elf?gladeCanopy:""}
  colour=seasonalGreen(colour,vP,level,float(vSpray<0.));
  float leafShelf=clamp(.25+.58*N.y+.28*tuft,.02,1.);
  float coverLift=smoothstep(.13,.8,leafShelf)*(.52+.48*smoothstep(.13,.69,level));
  colour=mix(colour,snowOn(colour,vP,leafShelf,level,.3),coverLift);
  gl_FragColor = vec4(colour, coverage);
}`})}function Pf(t,e){return leafPages(_t,e,ao,Cg(t),Fg)}var Gg={wind:{url:"sounds/nature/wind.mp3",span:22,gain:.62},birds:{url:"sounds/nature/birds.mp3",span:86,gain:.5},night:{url:"sounds/nature/night.mp3",span:96,gain:.42},water:{url:"sounds/nature/water.mp3",span:22,gain:.55},fire:{url:"sounds/nature/fire.mp3",span:36,gain:.85}},Yr={lead:.3,fade:.5},Ln={still:.12,low:.4,tone:[900,6200],sway:.25},Vr={least:30,full:500,near:.35},za={low:.7,ebb:[.07,.171,1]},Ug=.35,jg=.002,Wg=(t,e=0,o=1)=>Math.min(o,Math.max(e,t));function qg(t,{url:e,span:o},n){let s=[0,1].map(()=>{let l=Object.assign(new Audio(e),{preload:"none",loop:!1}),h=t.createGain();return h.gain.value=0,t.createMediaElementSource(l).connect(h).connect(n),{media:l,gain:h}}),i=-1,r=!1;function a(l,h){let m=s[l],f=t.currentTime;if(m.media.currentTime=h,m.media.play().catch(()=>{}),m.gain.gain.cancelScheduledValues(f),m.gain.gain.setValueAtTime(0,f),m.gain.gain.linearRampToValueAtTime(1,f+Yr.fade),i>=0){let p=s[i];p.gain.gain.cancelScheduledValues(f),p.gain.gain.setValueAtTime(p.gain.gain.value,f),p.gain.gain.linearRampToValueAtTime(0,f+Yr.fade),setTimeout(()=>p.media.pause(),Yr.fade*1e3+80)}i=l}return{wake(){r||(r=!0,s[1].media.play().then(()=>s[1].media.pause()).catch(()=>{}),a(0,.5))},tick(){if(i<0)return;let l=s[i].media;l.paused&&!l.ended&&r&&l.play().catch(()=>{}),(l.currentTime>=.5+o-Yr.lead||l.ended)&&a(1-i,Math.max(0,l.currentTime-o))}}}function _f({ctx:t,buses:e,light:o,state:n,terrain:s,garden:i,gust:r,hear:a}){let l=Object.fromEntries(Object.entries(Gg).map(([u,g])=>{let v=t.createGain(),d=t.createStereoPanner(),w=t.createBiquadFilter();return v.gain.value=0,w.type="lowpass",w.frequency.value=12e3,w.connect(d).connect(v).connect(e.nature),[u,{spec:g,gain:v,pan:d,tone:w,loop:qg(t,g,w),level:0}]})),h=(u,g)=>u.setTargetAtTime(g,t.currentTime,Ug);function m(){let u=s.water.reach();if(!u)return null;let g=(u[0]+u[2])/2,v=(u[1]+u[3])/2,d=Math.max(0,u[2]-u[0]-16)*Math.max(0,u[3]-u[1]-16);return{...a(g,s.height(g,v),v),size:d}}function f(){let u=null;for(let g of i.beds.fires.records){let v=a(g.x,s.height(g.x,g.z),g.z);(!u||v.gain>u.gain)&&(u=v)}return u}let p={wind:()=>!0,birds:()=>!n.dusk||n.duskK<1,night:()=>!!n.dusk||n.duskK>0,water:()=>!!s.water.reach(),fire:()=>i.beds.fires.records.length>0};return{wake(){for(let[u,g]of Object.entries(l))p[u]()&&g.loop.wake()},tick(u){let g=n.duskK,v=r(u),d=o.uniforms.uWind.value,w=m(),y=f(),b={wind:Ln.still+(1-Ln.still)*d*(Ln.low+(1-Ln.low)*v),birds:(1-g)*(.8+.2*d),night:g*(za.low+(1-za.low)*(.5+.5*Math.sin(u*za.ebb[0])*Math.sin(u*za.ebb[1]+za.ebb[2]))),water:w?Wg((w.size-Vr.least)/(Vr.full-Vr.least),Vr.near,1)*w.gain:0,fire:y?y.gain:0};for(let[x,k]of Object.entries(l))k.level=b[x]*k.spec.gain,h(k.gain.gain,k.level),k.level>jg&&k.loop.wake(),k.loop.tick();h(l.wind.tone.frequency,Ln.tone[0]+(Ln.tone[1]-Ln.tone[0])*v),h(l.wind.pan.pan,Math.sin(u*.13)*Ln.sway*v),w&&h(l.water.pan.pan,w.pan),y&&h(l.fire.pan.pan,y.pan)},layers:l}}var Zr=[36,92],Ac=3,zf=38,Df=7,Kg=[{name:"meadow",root:50,scale:[0,2,4,7,9],third:2,day:3,dusk:1},{name:"hearth",root:43,scale:[0,2,4,7,9],third:2,day:3,dusk:1},{name:"ember",root:47,scale:[0,3,5,7,10],third:1,day:1,dusk:3},{name:"mist",root:40,scale:[0,3,5,7,10],third:1,day:1,dusk:3}],Of={day:[60,84],dusk:[57,78]},Yg={open:[0,.7],middle:[.3,1],close:[0,.6]},Nf={windy:[["a","a2","b","a"],["a","b","a2","b2","a"]],calm:[["a","b","a"]]},Da={day:[.82,.9],dusk:[.95,1.05],loose:.018,slow:[1.12,1.3]},ss={answer:[2.5,4.5],within:[5,9],dusk:1.2,calm:1.5,first:3,long:[[45,65],[80,120],[130,190],[170,250]]},le={soft:.45,loud:.2,day:1.2,lead:1,rest:.82,last:.94,quick:.78,bass:.42,pair:.4,send:.55,deep:.3,tone:[1800,5200],pan:.28,centre:60,arc:[.92,1,1,.94,.86]},Qr={bass:.4,pair:.5,home:.6,answer:.5},Xr={wait:1.4,roll:.19,soft:[.5,.42,.36]},po={over:.7,gap:55,clear:8,chance:.5,notes:[4,6],step:[.13,.2],soft:[.24,.14],from:[50,59]},Vg=.004,Qg=96,Xg=32,Hf=[{call:[[0,1],[1,1],[2,1],[4,3]],answer:[[4,1],[2,1],[1,1],[0,3]]},{call:[[0,1],[2,.5],[1,.5],[3,1],[2,3]],answer:[[2,1],[1,.5],[0,.5],[1,1],[0,3]]},{call:[[0,1.5],[1,.5],[0,1],[2,3]],answer:[[2,1.5],[1,.5],[2,1],[0,3]]},{call:[[0,.5],[2,.5],[4,.5],[5,1.5],[4,3]],answer:[[5,1],[4,1],[2,1],[0,3]]},{call:[[0,1],[3,1],[2,3]],answer:[[2,1],[1,1],[0,3]]},{call:[[2,1],[0,3]],answer:[[1,1],[2,1],[0,3]]},{call:[[0,.5],[1,.5],[2,1],[1,1],[3,3]],answer:[[3,.5],[2,.5],[1,1],[2,1],[0,3]]},{call:[[4,1],[3,1],[1,1],[2,3]],answer:[[0,1],[1,1],[2,1],[0,3]]},{call:[[0,1],[1,1],[3,1],[2,3]],answer:[[3,1],[2,1],[1,1],[0,3]]},{call:[[0,1.5],[2,.5],[3,1],[4,3]],answer:[[4,1.5],[3,.5],[2,1],[0,3]]},{call:[[2,1],[1,1],[2,1],[3,3]],answer:[[3,1],[1,1],[0,3]]},{call:[[0,1],[0,1],[2,1],[1,3]],answer:[[1,1],[2,1],[1,1],[0,3]]},{call:[[4,1],[2,1],[3,3]],answer:[[2,1],[1,2],[0,3]]},{call:[[0,.5],[1,.5],[2,.5],[3,.5],[2,1],[3,3]],answer:[[3,.5],[2,.5],[1,1],[0,3]]},{call:[[0,2],[2,1],[1,3]],answer:[[1,2],[2,1],[0,3]]},{call:[[3,1],[4,1],[3,1],[1,3]],answer:[[2,1],[3,1],[1,1],[0,3]]}],Rc=(t,e)=>(t%e+e)%e,as=t=>t[Math.floor(Math.random()*t.length)],Ks=([t,e])=>t+Math.random()*(e-t),rs=(t,e)=>t.root+12*Math.floor(e/5)+t.scale[Rc(e,5)],If=(t,e)=>zf+Rc(t.root+t.scale[e]-zf,12),Bf=t=>t.map(([e,o])=>[-e,o]),Ff=t=>t.map(([,e],o)=>[t[t.length-1-o][0],e]),Zg=t=>t>=Zr[0]&&t<=Zr[1]&&t%2===0;function Jg(t,e,o){let n=t.filter(i=>i!==o),s=Math.random()*n.reduce((i,r)=>i+r[e],0);return n.find(i=>(s-=i[e])<0)??n[n.length-1]}function Cf({ctx:t,buses:e,state:o,light:n,gust:s}){let i={},r=[],a=[],l=!1,h=0,m=-1/0,f=0,p=null,u=0,g=null;async function v(){let $=[];for(let E=Zr[0];E<=Zr[1];E+=2)$.push(E);await Promise.all($.map(async E=>{i[E]=await t.decodeAudioData(await(await fetch(`sounds/harp/${E}.mp3`)).arrayBuffer())})),l=!0,h=t.currentTime+ss.first}v().catch($=>console.warn("harp",$));function d($,E,T,R=le.send){let M=[0,1,-1,2,-2].map(it=>$+it).find(Zg);if(!i[M])return;let A=t.createBufferSource(),P=t.createBiquadFilter(),C=t.createGain(),G=t.createStereoPanner(),q=t.createGain();A.buffer=i[M],A.playbackRate.value=2**(($-M)/12),P.type="lowpass",P.frequency.value=le.tone[0]+(le.tone[1]-le.tone[0])*T,C.gain.value=T,G.pan.value=Math.max(-le.pan,Math.min(le.pan,($-le.centre)/40)),q.gain.value=R,A.connect(P).connect(C).connect(G),G.connect(e.music),G.connect(q).connect(e.room),A.start(E),r.push([$,+E.toFixed(2),+T.toFixed(2)]),r.length>Qg&&r.shift()}function w($,E,[T,R]){let M=$.map(([C])=>C),A=M[M.length-1],P=[];for(let C=-12;C<=24;C++)E.includes(Rc(C+A,5))&&M.every(G=>rs(g,C+G)>=T&&rs(g,C+G)<=R)&&P.push(C);return P.length?as(P):null}function y($,E,T,R,M,A,P){let C=o.duskK>.5?Of.dusk:Of.day,[G,q]=Yg[T],it=C[1]-C[0],tt=w($,E,[C[0]+it*G,C[0]+it*q])??w($,E,C)??w($,E,[C[0]-Df,C[1]+Df])??0,I=R,K=0;return $.forEach(([_,O],H)=>{let rt=$.length-1-H,Z=rt===0?Da.slow[1]:rt===1?Da.slow[0]:1,ot=(H===0?le.lead:rt===0?le.last:le.rest)*(O<1?le.quick:1);K=rs(g,tt+_),d(K,I+(Math.random()-.5)*Da.loose,A*ot),P!==null&&H===(P.at==="start"?0:$.length-1)&&d(If(g,P.degree),I+.03,A*le.bass,le.deep),rt===0&&Math.random()<Qr.pair&&rs(g,tt+_+2)<=C[1]&&d(rs(g,tt+_+2),I+.07,A*le.pair),I+=O*M*Z}),{end:I,last:K}}function b($,E,T){return[If(g,0),$-5,$+g.scale[g.third]].forEach((R,M)=>d(R,E+M*Xr.roll,T*Xr.soft[M],M===0?le.deep:le.send)),E+2*Xr.roll}function x($){let E=o.duskK>.5,T=as(Hf),R=as(Hf.filter(P=>P!==T)),M={a:as([Bf,Ff]),b:as([Bf,Ff])};g=Jg(Kg,E?"dusk":"day",g);let A={a:T,b:R,a2:{call:M.a(T.call),answer:T.answer},b2:{call:M.b(R.call),answer:R.answer}};p={form:as($?Nf.windy:Nf.calm).map(P=>A[P]),at:0,beat:Ks(E?Da.dusk:Da.day),windy:$},a.push({at:+t.currentTime.toFixed(1),mood:g.name,dusk:E,sections:p.form.length}),a.length>Xg&&a.shift()}function k($){let{form:E,beat:T,windy:R}=p,M=p.at,A=M===E.length-1,P=M===0||A?A?"close":"open":"middle",C=o.duskK>.5,G=(le.soft+le.loud*s($))*le.arc[Math.min(M,le.arc.length-1)]*(C?1:le.day),q=t.currentTime+.15,it=M===0||Math.random()<Qr.bass?{at:"start",degree:M===0?0:as([0,Ac])}:null,{end:tt,last:I}=y(E[M].call,[g.third,Ac],P,q,T,G,it),K=A||Math.random()<Qr.home;return(R||A||Math.random()<Qr.answer)&&({end:tt,last:I}=y(E[M].answer,[K?0:Ac],P,tt+Ks(ss.answer)*T,T,G*.94,K&&!A?{at:"end",degree:0}:null),A&&(tt=b(I,tt+Xr.wait*T,G))),p.at++,A?(p=null,tt+Ks(ss.long[Math.min(u++,ss.long.length-1)])*(R?1:ss.calm)):tt+Ks(ss.within)*(C?ss.dusk:1)}function S($){let E=Math.round(Ks(po.notes)),T=Ks(po.from),R=0,M=t.currentTime+.05;for(;rs(g,R)<T;)R++;for(let A=0;A<E;A++){let P=A/(E-1);d(rs(g,R+A),M,(po.soft[0]+(po.soft[1]-po.soft[0])*P)*(.7+.3*$)),M+=po.step[0]+(po.step[1]-po.step[0])*P}m=t.currentTime}return{tick($){if(!l||e.music.gain.value<Vg)return;let E=t.currentTime,T=s($),R=n.uniforms.uWind.value>.5;!p&&g&&R&&f<po.over&&T>=po.over&&E-m>po.gap&&h-E>po.clear&&Math.random()<po.chance&&S(T),f=T,!(E<h)&&(p||x(R),h=k($))},get ready(){return l},get next(){return h},get resting(){return l&&!p},trace:r,sets:a}}var Oa={music:1.6,nature:1.6,rise:2.5,glide:.25},tv={threshold:-9,knee:6,ratio:12,attack:.004,release:.2},Jr={seconds:3.4,decay:2.1,tone:2600,early:[[.019,.42],[.037,.3],[.061,.2]]},tn={home:46,near:10,roll:.45,pan:.8,edge:.7,off:.3},ti={breath:[.17,1.3,.071],swell:[.37,.11,2],floor:.45},Lc=(t,e=0,o=1)=>Math.min(o,Math.max(e,t));function ev(t){let e=Math.round(t.sampleRate*Jr.seconds),o=t.createBuffer(2,e,t.sampleRate),n=Math.exp(-2*Math.PI*Jr.tone/t.sampleRate);for(let s=0;s<2;s++){let i=o.getChannelData(s),r=0;for(let a=0;a<e;a++)r=r*n+(Math.random()*2-1)*(1-n),i[a]=r*Math.exp(-Jr.decay*a/t.sampleRate)*Math.min(1,a/(.012*t.sampleRate));for(let[a,l]of Jr.early)i[Math.round(a*t.sampleRate)+s*11]+=l*.05}return o}function Gf({camera:t,state:e,light:o,terrain:n,garden:s}){let i=new Nt,r=[],a=null,l=null;function h(u){let[g,v,d]=ti.breath,[w,y,b]=ti.swell,x=.7+.3*Math.sin(u*g+v)*Math.sin(u*d),k=.5+.5*Math.sin(u*w+Math.sin(u*y)*b);return Lc(o.uniforms.uWind.value*x*(ti.floor+(1-ti.floor)*k))}function m(u,g,v){const view=window.cottage?.tools.villagers.walk?.camera;let d=i.set(u,g,v),range=view?d.distanceTo(view.position):0;d.project(view??t);let w=t.zoom/e.home,y=view?range:tn.home/Math.max(w,.25),b=Lc((Math.max(Math.abs(d.x),Math.abs(d.y))-1)/tn.edge);return{pan:Lc(d.x*tn.pan,-tn.pan,tn.pan),gain:tn.near/(tn.near+tn.roll*Math.max(0,y-tn.near))*(1-(1-tn.off)*b)}}function f(){if(!l)return;let{music:u,sound:g}=fe.get(),v=a.currentTime;l.music.gain.setTargetAtTime(Oa.music*(u??.7),v,Oa.glide),l.nature.gain.setTargetAtTime(Oa.nature*g,v,Oa.glide)}function p(){if(!a){a=new AudioContext;let u=a.createGain(),g=a.createGain(),v=a.createGain(),d=Object.assign(a.createConvolver(),{buffer:ev(a)}),w=a.createGain(),y=a.createDynamicsCompressor();for(let[x,k]of Object.entries(tv))y[x].value=k;u.gain.setValueAtTime(0,a.currentTime),u.gain.linearRampToValueAtTime(1,a.currentTime+Oa.rise),g.gain.value=v.gain.value=0,d.connect(w).connect(g),g.connect(u),v.connect(u),u.connect(y).connect(a.destination),l={master:u,music:g,nature:v,room:d};let b={ctx:a,buses:l,camera:t,state:e,light:o,terrain:n,garden:s,gust:h,hear:m};r.push(_f(b),Cf(b)),fe.watch(f)}a.state==="suspended"&&!document.hidden&&a.resume(),r.forEach(u=>u.wake?.())}for(let u of["pointerdown","pointerup","click","touchend","keydown","keyup"])addEventListener(u,p,{passive:!0});return document.addEventListener("visibilitychange",()=>{a&&(document.hidden?a.suspend():a.resume())}),{tick(u,g){a?.state==="running"&&r.forEach(v=>v.tick(u,g))},gust:h,get ctx(){return a},get buses(){return l},get parts(){return r}}}var Pc="cottage-island-sips",ei={most:400,wait:400,version:2};function ov(){try{let t=JSON.parse(localStorage.getItem(Pc));return t?.v===ei.version&&Array.isArray(t.list)?t.list:[]}catch{return[]}}function Uf({water:t,flush:e}){let o=ov(),n=()=>0,s=0,i=()=>{try{o.length?localStorage.setItem(Pc,JSON.stringify({v:ei.version,list:o})):localStorage.removeItem(Pc)}catch{return}},r={dry:!1,bind(a){n=a},drink(a,l,h){let m=t.sip(a,l,h);if(!m)return!1;let f=n(),p=o[o.length-1];return p&&p[0]===f&&p[1]===m.id?p[2]+=m.lift:o.push([f,m.id,m.lift]),o.length>ei.most&&o.shift(),r.dry=m.dry,clearTimeout(s),s=setTimeout(i,ei.wait),e(),!0},replay(a,l){for(let[h,m,f]of o)(h===a||l&&h>a)&&t.drain(m,f)},clear(){o=[],r.dry=!1,i()}};return addEventListener("pagehide",i),r}var mo={every:700,keep:9,slow:13,fast:6,warm:6e3,hold:3e3,climb:15e3,most:24e4,stall:250,away:2e3},_c=[[1,30],[.93,38],[.84,44],[.74,48]];function jf({state:t,light:e,pipeline:o,fit:n,gl:s}){let i=s.getExtension("EXT_disjoint_timer_query_webgl2"),r=[],a=0,l=performance.now()+mo.warm,h=null,m=!1,f=mo.climb,p=0,u=0,g=!i,v=0,d=!1;function w($,E){a=$,[o.state.rayScale,e.state.gap]=_c[a],r.length=0,l=E+mo.hold}function y($){let E=[...r].sort((T,R)=>T-R)[r.length>>1];u=E,E>mo.slow&&a<_c.length-1?(p&&$-p<f*2&&(f=Math.min(mo.most,f*2)),p=0,w(a+1,$)):E<mo.fast&&a>0?(p||=$,$-p>f&&(p=$,w(a-1,$))):p=0}function b($,E){d=!!h,l=Math.max(l,$+mo.every),!(E<=mo.away)&&(r.length=0,p=0,l=Math.max(l,$+mo.hold),a&&!g&&w(0,$))}function x($){let E=$-v;if(v=$,E>mo.stall)return b($,E);g||h||$<l||document.hidden||(l=$+mo.every,h=s.createQuery(),s.beginQuery(i.TIME_ELAPSED_EXT,h),m=!0)}function k($){if(m){s.endQuery(i.TIME_ELAPSED_EXT),m=!1;return}if(!h||!s.getQueryParameter(h,s.QUERY_RESULT_AVAILABLE))return;let E=s.getParameter(i.GPU_DISJOINT_EXT),T=s.getQueryParameter(h,s.QUERY_RESULT)/1e6,R=E||d||document.hidden;s.deleteQuery(h),h=null,d=!1,!R&&(r.push(T),r.length>mo.keep&&r.shift(),r.length===mo.keep&&y($))}function S(){g=!0,a&&w(0,performance.now())}return[o.state.rayScale,e.state.gap]=_c[a],{begin:x,end:k,rest:S,level:()=>a,pace:()=>u,timed:!!i}}var Wf=nocturne?[693,469]:yun?(yunOld?[817,503]:[878,570]):capital?[675,447]:elf?[414,322]:ranges?[553,452]:throne?[493,386]:brook?[456,296]:workshop?[158,121]:willow?(classic?[345,233]:[316,214]):[232,168],qf=.94,nv=2,oi=Math.PI/180,Kf=nocturne?{az:12,el:20}:yun?(yunOld?{az:15,el:21}:{az:-16,el:20}):capital?{az:8,el:28}:elf?{az:12,el:31}:ranges?{az:21,el:38}:throne?{az:10,el:40}:brook?{az:10,el:34}:workshop?{az:24,el:33}:willow?(classic?{az:22,el:36}:{az:14,el:32}):{az:45,el:30},sv=nocturne?130:yun?(yunOld?106:127):capital?65:elf?36:ranges?52:throne?64:brook?22:workshop?15:willow?(classic?13:16):5,av=2e4;await Go.step("island");Uc.enabled=!1;var rv=document.getElementById("stage"),eo=new Jc({antialias:!1,powerPreference:"high-performance"});eo.outputColorSpace=Cc;eo.autoClear=!1;var Bo=eo.domElement;rv.appendChild(Bo);var Vf=await(await fetch("layout.json",{cache:"no-store"})).json(),We=U0(willow?{...Vf,island:shoreline()}:Vf),iv=(We.box.x0+We.box.x1)/2,cv=(We.box.z0+We.box.z1)/2,ni=new Nt(iv,sv,cv),Re=y0(We.box,eo,largeLand);const soilElevation=createSoilElevation(_t,eo.capabilities.maxTextureSize,We.water,area=>{if(area)We.runoff?.regrade(area);else We.runoff?.invalidate();if(Fo?.beds?.sheds){Fo.beds.sheds.stale=true;Fo.beds.fences.invalidateSurface()}});We.pondBridges=bridgeWater();const pruning=plantClearance(_t,We);Object.assign(Re.uniforms,seasonUniforms(_t),We.water.uniforms,soilElevation.uniforms,pruning.uniforms);var Ys=N0(eo,Re),Pn=new Ba,Vs=lu(Pn);We.runoff=createRunoff(_t,Pn,We,Re);Object.assign(Re.uniforms,Vs.uniforms,We.runoff.uniforms);document.documentElement.classList.toggle("framed",window.top!==window.self);var Gt=new Xc(-1,1,1,-1,-2e3,4e3),De=new tr(Gt,Bo),xt={touched:!1,wind:!0,dusk:!0,duskK:1,t0:performance.now(),last:performance.now(),ratio:0,iw:0,ih:0,home:1,cap:60,scale:1,trim:1,pace:1},Yf=new WeakSet,Qf=()=>sceneRatio(xt);function Xf(t,e){let o=t*oi,n=e*oi;Gt.position.copy(ni).addScaledVector(new Nt(Math.cos(n)*Math.sin(o),Math.sin(n),Math.cos(n)*Math.cos(o)),800),Gt.up.set(0,1,0),Gt.lookAt(ni)}De.target.copy(ni);De.enableDamping=!0;De.dampingFactor=.12;De.minPolarAngle=12*oi;De.maxPolarAngle=88*oi;Xf(Kf.az,Kf.el);De.update();De.saveState();function Zf(t=!1){let e=Qs.clear(),{left:o,right:n,top:s}=zn.now(),i=xt.home,skyRoom=Math.max(0,innerHeight-e-s)*(largeLand?.058:elf?.115:throne?.095:.22);Gt.left=-innerWidth/2,Gt.right=innerWidth/2,Gt.top=innerHeight/2,Gt.bottom=-innerHeight/2,Gt.setViewOffset(innerWidth,innerHeight,(n-o)/2,(e-s-skyRoom)/2,innerWidth,innerHeight),xt.home=Math.min((innerWidth-o-n)*qf/Wf[0],(innerHeight-e-s-skyRoom)*qf/Wf[1]),De.zoom0=xt.home,De.minZoom=xt.home*.5,De.maxZoom=xt.home*(largeLand?11:5),xt.touched?t&&(Gt.zoom*=xt.home/i):Gt.zoom=xt.home,Gt.updateProjectionMatrix()}function Na(){
  const ratio=Qf(),display=Math.min(window.devicePixelRatio||1,nv);
  const width=Math.max(1,Math.floor(innerWidth*ratio)),height=Math.max(1,Math.floor(innerHeight*ratio));
  Object.assign(xt,{ratio,display,iw:innerWidth,ih:innerHeight});
  if(eo.getPixelRatio()!==display)eo.setPixelRatio(display);
  if(Bo.width!==Math.floor(innerWidth*display)||Bo.height!==Math.floor(innerHeight*display))eo.setSize(innerWidth,innerHeight,false);
  Object.assign(Bo.style,{width:innerWidth+"px",height:innerHeight+"px"});
  Ys.resize(width,height);
  Ys.state.exact=Bo.width===width&&Bo.height===height;
  Zf();
}function Dc(warmDistrict=false){
 // Gather visible arrivals without reparenting them. Three only needs to
 // collect scene lights once for each warm-up phase.
 const arrivals=[];
 const consider=o=>{if(o.isMesh&&!Yf.has(o)){Yf.add(o);arrivals.push(o)}};
 Pn.traverseVisible(consider);
 for(const child of Pn.children)if(child.userData.warmResidentPass)consider(child);
 if(warmDistrict){
   // Ground, fences, and fire are empty until the preset strokes have been
   // replayed. Start linking their real materials while the CPU shapes it.
   for(const bank of Pn.children){
     if(bank.name==="fire"||bank.name==="fences")bank.traverse(consider);
     else if(!bank.name&&bank.isMesh&&!bank.visible)consider(bank);
   }
 }
 if(arrivals.length){
   eo.compile({traverseVisible(){},traverse:fn=>arrivals.forEach(fn)},Gt,Pn);
   if(warmDistrict)eo.getContext().flush();
 }
}var Zt={scene:Pn,light:Re,layout:Vf,terrain:We,renderer:eo,cover:Z0(We.box),stage:Go.step};const bridgeStone=fh(Re);
const civic=throne?mountainMaterial(fh(Re),We):elf?groveMaterial(fh(Re)):brook?brookMaterial(fh(Re)):null;
function primeFacades(){
 const paints=civic?[bridgeStone,civic]:[bridgeStone];
 const geometry=new Ht;
 const shells=paints.map(material=>new At(geometry,material));
 eo.compile({traverseVisible(){},traverse:fn=>shells.forEach(fn)},Gt,Pn);
}
if(willow)primeFacades();
else addEventListener("cottage-ready",()=>requestAnimationFrame(primeFacades),{once:true});
Zt.land=fl(Zt);Dc();var Fo=await dh(Zt);Dc(yun||nocturne);const canopyPaint=await cachedCanopy;var Jf=Pf(Re,Pn);We.blocks=createSoilBlocks(_t,Pn,We,Re,{elevation:soilElevation,land:Zt.land,garden:Fo,grass:Li,tuft:mr,rimRow:z.rim,rocks:(specs,seed)=>kn(Re,We,specs,{...Nd,seed})});We.sky=skyWorkshop(_t,We,Pn,Zt.land,bridgeStone,ao,Fo,Li);Zt.footing=xf(We,[Fo.beds.stones],Fo.beds.wood);var tp=gh({canvas:Bo,camera:Gt,terrain:We,light:Re,footing:Zt.footing,tap:(t,e,o)=>Zt.herd?.tap(t,e,o)||Vs.shake(t,e),pet:(t,e,o)=>!!Zt.herd?.over(t,e,o)}),Oc=wf(Zt,Fo),ep=[0,1];
addEventListener("cottage-architecture",()=>{Fo.beds.fences.invalidateSurface();Fo.beds.fences.flush()});
Oc.bridges=We.bridges=createBridges(_t,We,Pn,bridgeStone,Fo.beds,ao);
Oc.villagers=createVillagers(_t,Pn,Re,We,Fo.beds,Gt,Bo);
// The speech, conversation and lantern billboards may be hidden for the
// first second. Start linking while the recorded island is being replayed.
const cues=Pn.children.filter(o=>o.userData.warmResidentPass);
if(cues.length){eo.compile({traverseVisible(){},traverse:fn=>cues.forEach(fn)},Gt,Pn);for(const mesh of cues)Yf.add(mesh);}
Oc.airports=We.airports=createAirports(_t,Pn,Re,We,Fo.beds,Oc.villagers,()=>window.cottage?.climate?.minute??480);
addEventListener("cottage-replay",t=>{ep.splice(0,2,...t.detail)});await Go.step("garden");Zt.sips=Uf({water:We.water,flush:Oc.flush});var Qs=Xh({state:xt,renderer:eo,canvas:Bo,scene:Pn,camera:Gt,controls:De,terrain:We,light:Re,pipeline:Ys,touch:tp,fit:Na,tools:Oc,bones:Vs,sips:Zt.sips});await Go.count(()=>ep);Qs.sync();Zt.land.ensure();zn.bind(()=>Zf(!0));var Nc=Gf({camera:Gt,state:xt,light:Re,terrain:We,garden:Fo});function op(t,e){We.runoff.step(e);Re.uniforms.uTime.value=t,We.water.stir(t,e),Re.drift(t),Re.uniforms.uWind.value+=((xt.wind?1:0)-Re.uniforms.uWind.value)*Math.min(1,e*2),window.cottage.climate.update(),Oc.villagers.step(e,xt.dusk);if(elf){window.cottage.groveFrame?.(t,e);window.cottage.bowerFrame?.(t,e);}if(throne)window.cottage.throneFrame?.(t,e);if(yun)window.cottage.yunFrame?.(t,e);if(nocturne)window.cottage.nightFrame?.(t,e);const view=Oc.villagers.walk.camera??Gt;Re.uniforms.uPxPerUnit.value=view===Gt?Gt.zoom*xt.ratio:innerHeight*xt.ratio*view.projectionMatrix.elements[5]*.5,Qs.meter.begin(),Vs.sync(Fo.beds.wood.mesh.userData.skeleton),Jf.sync(Fo.beds.wood.mesh.userData.skeleton),Vs.step(e),Zt.land.step(t),Zt.herd?.step(t,e,xt.pace),Fo.beds.fences.step(e,Math.min(xt.pace,Zt.herd?.watch??1)),pruning.sync(Fo.beds),Ys.render(Pn,view),Qs.meter.end(),window.cottage.graphics?.frame(performance.now())}const dueFrame=frameGate(),updateBudget=frameBudget(xt,()=>{setRenderQuality("auto",xt,Ys.state,Re.state);Na()});function np(t){if(requestAnimationFrame(np),document.hidden||xt.graphicsLost)return;
if(window.cottage?.interiors?.active){
  if(!dueFrame(t,40))return;
  const elapsed=Math.min(.08,(t-xt.last)/1000);xt.last=t;
  window.cottage.climate.update();
  Oc.villagers.step(elapsed,xt.dusk,true);
  window.cottage.interiors.tick(elapsed);
  return;
}if((Qf()!==xt.ratio||xt.display!==Math.min(window.devicePixelRatio||1,nv)||innerWidth!==xt.iw||innerHeight!==xt.ih)&&Na(),!dueFrame(t,xt.cap))return;let e=Math.min(.05,(t-xt.last)/1e3);xt.last=t,updateBudget(t),Oc.villagers.walk.camera||De.update(),zc.begin(t),op((t-xt.t0)/1e3,e),zc.end(t),Nc.tick((t-xt.t0)/1e3,e),Qs.sync(),xt.ready||(xt.ready=!0,performance.mark("island-interactive"),Go.done(),dispatchEvent(new CustomEvent("cottage-ready")))}var zc=jf({state:xt,light:Re,pipeline:Ys,fit:Na,gl:eo.getContext()});Bo.addEventListener("pointerdown",()=>{xt.touched=!0});Bo.addEventListener("wheel",()=>{xt.touched=!0},{passive:!0});addEventListener("resize",Na);window.cottage={THREE:_t,renderer:eo,scene:Pn,camera:Gt,controls:De,light:Re,pipeline:Ys,state:xt,terrain:{...We,height:We.blocks.surfaceHeight,normal:We.blocks.surfaceNormal},touch:tp,dock:Qs,garden:Fo,tools:Oc,bones:Vs,foliage:Jf,sound:Nc,footing:Zt.footing,land:Zt.land,cover:Zt.cover,sips:Zt.sips,tempo:zc,counts:Fo.counts,plot:Fo.plot,herd:()=>Zt.herd,home:()=>Zt.home,view(t,e,o=1,n=0,s=0,i=1,r=3,a=1){return De.enableDamping=!1,De.target.copy(ni),Xf(t,e),Gt.zoom=xt.home*o,Gt.updateProjectionMatrix(),Gt.updateMatrixWorld(),Gt.position.addScaledVector(new Nt().setFromMatrixColumn(Gt.matrixWorld,0),n).addScaledVector(new Nt().setFromMatrixColumn(Gt.matrixWorld,1),s),Gt.updateMatrixWorld(),xt.dusk=!!i,xt.duskK=i?1:0,xt.wind=!!a,Re.uniforms.uWind.value=a?1:0,op(r,0),Bo.toDataURL("image/png")}};installGraphicsRecovery(window.cottage);window.cottage.climate=createClimate(window.cottage);installInteriors(window.cottage);installResidents(window.cottage);if(elf){installGrove(window.cottage,civic,ao,We);installBowers(window.cottage,fh(Re),ao);}if(throne)installThrone(window.cottage,civic,ao);if(brook)installBrook(window.cottage,civic,ao);if(yun)installYun(window.cottage,fh(Re),ao,We);if(nocturne)installNocturne(window.cottage,fh(Re),ao,We);worldSwitch();Na();window.cottage.graphics=installGraphics(window.cottage,Na);try{Zt.home=(await import("./cowhome-DOUT3AFR.js")).createHome({ctx:Zt,garden:Fo,view:{camera:Gt,controls:De,state:xt,sound:Nc}}),Zt.home.free&&(await Go.step("cow"),await Go.wait(()=>Zt.herd,av))}catch(t){console.error("cow",t)}await Go.step("dusk");Dc();dispatchEvent(new Event("cottage-scenery"));if(Fo.beds.sheds.shown.length)warmRoomFinishes(_t);await Go.count(()=>[eo.info.programs.filter(t=>t.isReady()).length,eo.info.programs.length]);requestAnimationFrame(np);
