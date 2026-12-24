import {readFileSync,writeFileSync} from 'node:fs';
const root=new URL('../Comparison/',import.meta.url);
const file=name=>new URL(name,root);
const worldNames={willow:'柳湾',throne:'烬铁王座'};
const read=name=>JSON.parse(readFileSync(file(name+'.json'),'utf8').replace(/^\uFEFF/,''));
let html=`<!doctype html><html lang="zh"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>两座岛 · 移植实测</title>
<style>body{margin:0;padding:3vw 4vw;background:#161b23;color:#fff8ed;font:16px/1.6 system-ui,"Microsoft YaHei",sans-serif}main{max-width:1580px;margin:auto}h1,h2{margin-bottom:0;font-weight:650;letter-spacing:.04em}h1{font-size:clamp(24px,3vw,44px)}h2{margin:32px 0 9px}p,small{color:#b8c2cb}span{color:#f2c880}section{display:grid;grid-template-columns:1fr 1fr;gap:1vw}article{background:#232b37;border-radius:12px;overflow:hidden}h3{padding:4px 18px;margin:10px 0;font-size:16px}img{display:block;width:100%}table{width:100%;padding:10px 18px;text-align:right;font-variant-numeric:tabular-nums}td:first-child,th:first-child{text-align:left}th{font-size:14px;color:#bacada;font-weight:500}td{padding:2px 0;font-size:17px}footer{margin-top:25px;color:#c1cdd0}@media(max-width:840px){section{grid-template-columns:1fr;gap:16px}}</style><main><span>FIREFLY　 /　 NATIVE PORT</span><h1>同一座岛，两种渲染</h1>
<p>RTX 4070 Laptop · 春季晴天 10:14 · 截图可点击查看原图。静止和旋转各采样 10 秒，旋转速度每秒 18°。</p>`;
for(const [key,title] of Object.entries(worldNames)){
  html+='<h2>'+title+'</h2><section>';
  for(const [platform,name] of [['Three.js · WebGL','three-'+key+'-native'],['Unity · URP','unity-'+key]]){
    let x=read(name);
    console.log(key,platform,x.gpu,x.width,x.height,x.still.fps,x.orbit.fps,x.orbit.p95ms,x.still.viewHeight);
    html+=`<article><h3>${platform}　<small>${x.width} × ${x.height}</small></h3><a href="${name}.png"><img src="${name}.png" alt="${title} ${platform}"></a><table><tr><th>镜头</th><th>平均帧率</th><th>P95 帧时间</th></tr>`;
    for(let [state,label] of [['still','静止'],['orbit','旋转']]){
      html+=`<tr><td>${label}</td><td>${x[state].fps.toFixed(1)} FPS</td><td>${x[state].p95ms.toFixed(2)} ms</td></tr>`;
    }
    html+='</table></article>';
  }
  html+='</section>';
}
writeFileSync(file('index.html'),html+`<footer>测试记录两套程序各自的帧间隔。P95 越低，较慢的帧通常越短。两边使用同一份布局和相机参数，Unity 重建了模型、材质与光照，功能和渲染负载还有差异。结果仅代表这两个版本，无法单独衡量引擎性能。</footer></main></html>`);
