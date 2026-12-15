import {clamp} from './mesh.js'
export function simulate(nodes, pointers, settings, dt){const r=48+settings.radius*112,k=38+(1-settings.soft)*95,damp=6+(1-settings.bounce)*15;
let motion=0;

for(const n of nodes){let tx=0,ty=0;
for(const f of pointers.values()){const x=n.x-f.ax,y=n.y-f.ay,w=Math.exp(-(x*x+y*y)/(r*r*.68)),pull=.25+settings.soft*.85,press=.12+settings.soft*.30;
tx+=w*(clamp(f.x-f.ax,-145,145)*pull-x*press);
ty+=w*(clamp(f.y-f.ay,-145,145)*pull-y*press);
}
tx=clamp(tx,-80,80);
ty=clamp(ty,-80,80);
n.vx+=(k*(tx-n.dx)-damp*n.vx)*dt;
n.vy+=(k*(ty-n.dy)-damp*n.vy)*dt;
n.dx+=n.vx*dt;
n.dy+=n.vy*dt;
motion=Math.max(motion,Math.abs(n.dx),Math.abs(n.dy),Math.abs(n.vx)*.1,Math.abs(n.vy)*.1);
}
return motion;
}
