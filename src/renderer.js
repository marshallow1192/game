import {W,H,S,OX,OY,T} from './mesh.js'
import {PETS, catArt} from './pets.js'
export function renderer(canvas,{nodes,triangles},pointers) {
const ctx=canvas.getContext('2d'),texture=document.createElement('canvas');
texture.width=texture.height=T;
const tex=texture.getContext('2d',{willReadFrequently:true});
let ratio=1,alpha=null,version=0,ready=false;
async function loadPet(key) {
  const v=++version, img=new Image();
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(catArt(PETS[key]));
  await img.decode();
  if(v!==version) return false;
  tex.clearRect(0,0,T,T);
  tex.drawImage(img,0,0,T,T);
  alpha=tex.getImageData(0,0,T,T).data;
  ready=true;
  return true;
}
function hit({u,v}) {
  return ready && alpha[(Math.floor(v)*T+Math.floor(u))*4+3]>24;
}
function resize(){const r=canvas.getBoundingClientRect();ratio=Math.max(.1,Math.min(devicePixelRatio||1,1.75)*r.width/W);canvas.width=Math.round(W*ratio);canvas.height=Math.round(H*ratio);}
function drawTriangle(a,b,c){const x0=a.x+a.dx,y0=a.y+a.dy,x1=b.x+b.dx,y1=b.y+b.dy,x2=c.x+c.dx,y2=c.y+c.dy;
const du1=b.u-a.u,dv1=b.v-a.v,du2=c.u-a.u,dv2=c.v-a.v,det=du1*dv2-du2*dv1;

const A=((x1-x0)*dv2-(x2-x0)*dv1)/det,B=((y1-y0)*dv2-(y2-y0)*dv1)/det,C=(du1*(x2-x0)-du2*(x1-x0))/det,D=(du1*(y2-y0)-du2*(y1-y0))/det;

const cx=(x0+x1+x2)/3,cy=(y0+y1+y2)/3;

function edge(x,y){const d=Math.hypot(x-cx,y-cy)||1;
return[x+(x-cx)*.5/d,y+(y-cy)*.5/d];
}
ctx.save();
ctx.beginPath();
ctx.moveTo(...edge(x0,y0));
ctx.lineTo(...edge(x1,y1));
ctx.lineTo(...edge(x2,y2));
ctx.closePath();
ctx.clip();
ctx.transform(A,B,C,D,x0-A*a.u-C*a.v,y0-B*a.u-D*a.v);
ctx.drawImage(texture,0,0);
ctx.restore();
}
function render(motion,showMesh){ctx.setTransform(ratio,0,0,ratio,0,0);
ctx.clearRect(0,0,W,H);
ctx.fillStyle='#34453218';
ctx.beginPath();
ctx.ellipse(W/2,455,155,18,0,0,Math.PI*2);
ctx.fill();

if(ready){if(motion<.12&&!pointers.size)ctx.drawImage(texture,OX,OY,S,S);
else for(const [a,b,c] of triangles)drawTriangle(nodes[a],nodes[b],nodes[c]);
}
if(showMesh){ctx.strokeStyle='#397c6966';
ctx.lineWidth=.7;
ctx.beginPath();
for(const t of triangles){const [a,b,c]=t.map(i=>nodes[i]);
ctx.moveTo(a.x+a.dx,a.y+a.dy);
ctx.lineTo(b.x+b.dx,b.y+b.dy);
ctx.lineTo(c.x+c.dx,c.y+c.dy);
ctx.closePath();
}ctx.stroke();
}
for(const f of pointers.values()){ctx.strokeStyle='#ffffffdd';
ctx.lineWidth=2;
ctx.beginPath();
ctx.arc(f.x,f.y,13,0,Math.PI*2);
ctx.stroke();
}}
return {render,resize,loadPet,hit};
}
