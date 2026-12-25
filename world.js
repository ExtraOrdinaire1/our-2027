/* The 3D world on the first page: the year as one small land, five places along a walking trail.
   Written for this board, no library. Nothing personal is in this file: captions, steps and
   kilometres arrive from the page. Units are metres; +z is towards the viewer. */
window.World=(()=>{
const TAU=Math.PI*2,clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,v)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v)};
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const h2=(x,y)=>{let n=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return mix(mix(h2(i,j),h2(i+1,j),u),mix(h2(i,j+1),h2(i+1,j+1),u),v)};
const fbm=(x,y)=>vn(x,y)*.55+vn(x*2.1+7,y*2.1+3)*.3+vn(x*4.3+1,y*4.3+9)*.15;
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));

/* ---------- matrices, column by column ---------- */
const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o};
const persp=(fy,as,n,f,sx,sy)=>{const t=1/Math.tan(fy/2);return new Float32Array([t/as,0,0,0,0,t,0,0,-sx,-sy,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0])};
const ortho=(l,r,b,t,n,f)=>new Float32Array([2/(r-l),0,0,0,0,2/(t-b),0,0,0,0,-2/(f-n),0,-(r+l)/(r-l),-(t+b)/(t-b),-(f+n)/(f-n),1]);
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nor=a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]};
const look=(e,t)=>{const z=nor(sub(e,t)),x=nor(cross([0,1,0],z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1])};
const trs=(x,y,z,ry=0,rx=0,rz=0,s=1)=>{const a=Math.cos(ry),b=Math.sin(ry),c=Math.cos(rx),d=Math.sin(rx),e=Math.cos(rz),f=Math.sin(rz);
  return new Float32Array([(a*e+b*d*f)*s,c*f*s,(-b*e+a*d*f)*s,0,(-a*f+b*d*e)*s,c*e*s,(b*f+a*d*e)*s,0,b*c*s,-d*s,a*c*s,0,x,y,z,1])};
const pt=(m,p)=>{const w=m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15];return[0,1,2].map(i=>(m[i]*p[0]+m[4+i]*p[1]+m[8+i]*p[2]+m[12+i])/w).concat(w)};

/* ---------- modelling kit: every shape is triangles with a colour, a night glow and a wind weight ---------- */
const ICO=(()=>{const t=(1+Math.sqrt(5))/2,v=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map(nor),
  f=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]].map(a=>a.map(i=>v[i]));
  const up=l=>l.flatMap(([a,b,c])=>{const m=(p,q)=>nor([p[0]+q[0],p[1]+q[1],p[2]+q[2]]),x=m(a,b),y=m(b,c),z=m(c,a);return[[a,x,z],[x,b,y],[z,y,c],[x,y,z]]});const g=up(f);return[f,g,up(g)]})();
const kit=()=>{
  let A=[1,0,0,0,1,0,0,0,1],t=[0,0,0],K=A,c=[255,255,255,0],w=[0,0],wf=null;const st=[],F=[],C=[];
  const push=(x,y,z,a,b,d,k=1)=>{F.push(A[0]*x+A[1]*y+A[2]*z+t[0],A[3]*x+A[4]*y+A[5]*z+t[1],A[6]*x+A[7]*y+A[8]*z+t[2]);
    const n=nor([K[0]*a+K[1]*b+K[2]*d,K[3]*a+K[4]*b+K[5]*d,K[6]*a+K[7]*b+K[8]*d]);F.push(n[0],n[1],n[2],wf?wf(x,y,z):w[0],w[1]);C.push(clamp(c[0]*k,0,255),clamp(c[1]*k,0,255),clamp(c[2]*k,0,255),c[3])};
  const B={F,C,get n(){return F.length/8},
    c(h,g=0,k=1){const x=hex(h);c=[x[0]*k,x[1]*k,x[2]*k,g*255];return B},rgb(x,g=0){c=[x[0],x[1],x[2],g*255];return B},wind(a=0,b=0){wf=typeof a==='function'?a:null;w=[wf?0:a,b];return B},
    at(x,y,z,fn,{ry=0,rx=0,rz=0,s=1}={}){st.push([A,t,K]);const m=trs(0,0,0,ry,rx,rz),q=Array.isArray(s)?s:[s,s,s],R=[m[0]*q[0],m[4]*q[1],m[8]*q[2],m[1]*q[0],m[5]*q[1],m[9]*q[2],m[2]*q[0],m[6]*q[1],m[10]*q[2]],P=A,o=[];
      for(let i=0;i<3;i++)for(let j=0;j<3;j++)o[i*3+j]=P[i*3]*R[j]+P[i*3+1]*R[3+j]+P[i*3+2]*R[6+j];
      t=[P[0]*x+P[1]*y+P[2]*z+t[0],P[3]*x+P[4]*y+P[5]*z+t[1],P[6]*x+P[7]*y+P[8]*z+t[2]];A=o;
      K=[o[4]*o[8]-o[5]*o[7],o[5]*o[6]-o[3]*o[8],o[3]*o[7]-o[4]*o[6],o[2]*o[7]-o[1]*o[8],o[0]*o[8]-o[2]*o[6],o[1]*o[6]-o[0]*o[7],o[1]*o[5]-o[2]*o[4],o[2]*o[3]-o[0]*o[5],o[0]*o[4]-o[1]*o[3]];
      fn();[A,t,K]=st.pop();return B},
    tri(a,b,d,k=1){const n=cross(sub(b,a),sub(d,a));push(...a,...n,k);push(...b,...n,k);push(...d,...n,k);return B},
    smooth(a,b,d,na,nb,nd,k=1){push(...a,...na,k);push(...b,...nb,k);push(...d,...nd,k);return B},
    /* world-space triangle with its own normals and colours */
    raw(P,N,Q){for(let i=0;i<3;i++){F.push(...P[i],...N[i],0,0);C.push(clamp(Q[i][0],0,255),clamp(Q[i][1],0,255),clamp(Q[i][2],0,255),0)}return B},
    quad(a,b,d,e,k=1){return B.tri(a,b,d,k).tri(a,d,e,k)},
    /* a box standing on y=0; the top can be narrower */
    box(W,H,D,tw=1,td=tw){const x=W/2,z=D/2,X=x*tw,Z=z*td,a=[-x,0,z],b=[x,0,z],d=[x,0,-z],e=[-x,0,-z],f=[-X,H,Z],g=[X,H,Z],h=[X,H,-Z],i=[-X,H,-Z];
      return B.quad(a,b,g,f).quad(b,d,h,g).quad(d,e,i,h).quad(e,a,f,i).quad(f,g,h,i).quad(e,d,b,a)},
    /* a turned shape: profile of [radius,height] */
    lathe(P,s=12,cap=1){for(let i=0;i<P.length-1;i++){const[r,y]=P[i],[R,Y]=P[i+1],l=Math.hypot(Y-y,R-r)||1,e=(Y-y)/l,u=(r-R)/l;
        for(let j=0;j<s;j++){const a=j/s*TAU,b=(j+1)/s*TAU,q=Math.sin(a),k=Math.cos(a),m=Math.sin(b),o=Math.cos(b),n0=[q*e,u,k*e],n1=[m*e,u,o*e];
          if(r>0)B.smooth([r*q,y,r*k],[r*m,y,r*o],[R*m,Y,R*o],n0,n1,n1);if(R>0)B.smooth([r*q,y,r*k],[R*m,Y,R*o],[R*q,Y,R*k],n0,n1,n0)}}
      if(cap)for(const[[r,y],d]of[[P[0],-1],[P[P.length-1],1]])if(r>.001)for(let j=0;j<s;j++){const a=j/s*TAU,b=(j+1)/s*TAU,p=[r*Math.sin(a),y,r*Math.cos(a)],q=[r*Math.sin(b),y,r*Math.cos(b)];d>0?B.smooth([0,y,0],p,q,[0,1,0],[0,1,0],[0,1,0]):B.smooth([0,y,0],q,p,[0,-1,0],[0,-1,0],[0,-1,0])}
      return B},
    ball(r,s=10){const m=Math.max(4,Math.round(s*.6)),p=(i,j)=>{const a=i/m*Math.PI,b=j/s*TAU;return[Math.sin(a)*Math.sin(b),Math.cos(a),Math.sin(a)*Math.cos(b)]},e=v=>[v[0]*r,v[1]*r,v[2]*r];
      for(let i=0;i<m;i++)for(let j=0;j<s;j++){const a=p(i,j),b=p(i+1,j),d=p(i+1,j+1),f=p(i,j+1);if(i<m-1)B.smooth(e(a),e(b),e(d),a,b,d);if(i)B.smooth(e(a),e(d),e(f),a,d,f)}return B},
    /* a faceted lump for leaves, rocks, flowers and clouds */
    lump(r,d=1,j=.16,seed=1){for(const f of ICO[d]){const v=f.map(p=>{const k=r*(1+j*(h2(Math.round(p[0]*50+seed*17),Math.round(p[1]*50+p[2]*90))-.5)*2);return[p[0]*k,p[1]*k,p[2]*k]});B.tri(v[0],v[1],v[2],.9+.16*h2(seed*31+Math.round(v[0][0]*99),Math.round(v[1][1]*99))+.05*v[0][1]/r)}return B},
    tube(P,r,s=6){const R=typeof r==='function'?r:()=>r,n=P.length,ring=P.map((p,i)=>{const d=nor(sub(P[Math.min(n-1,i+1)],P[Math.max(0,i-1)])),u=nor(cross(Math.abs(d[1])>.95?[1,0,0]:[0,1,0],d)),v=cross(d,u);
        return[...Array(s)].map((_,j)=>{const a=j/s*TAU,q=[0,1,2].map(k=>u[k]*Math.cos(a)+v[k]*Math.sin(a)),e=R(i/(n-1));return[[p[0]+q[0]*e,p[1]+q[1]*e,p[2]+q[2]*e],q]})});
      for(let i=0;i<n-1;i++)for(let j=0;j<s;j++){const a=ring[i][j],b=ring[i][(j+1)%s],d=ring[i+1][(j+1)%s],e=ring[i+1][j];B.smooth(a[0],b[0],d[0],a[1],b[1],d[1]);B.smooth(a[0],d[0],e[0],a[1],d[1],e[1])}return B},
    cap(a,b,r,s=8){B.tube([a,b],r,s);B.at(...a,()=>B.ball(r,s));return B.at(...b,()=>B.ball(r,s))}};
  return B};

/* ---------- people: 1.8 m, facing +z ---------- */
const SKIN='#bd8058',HAIR='#24121a';
const leg=(b,o)=>{b.c(o.leg||'#26324a').cap([0,0,0],[0,-.58,0],.088);b.c(o.shoe||'#3b241c').at(0,-.68,.05,()=>b.ball(.1,8),{s:[.95,.62,1.5]})};
const arm=(b,o)=>{b.c(o.sleeve||o.top).cap([0,0,0],[0,-.3,.02],.078);b.c(SKIN).cap([0,-.32,.02],[0,-.47,.05],.056);b.at(0,-.51,.06,()=>b.ball(.066,7))};
const torso=(b,o)=>{
  if(o.dress){b.c(o.dress).lathe([[.37,.03],[.33,.28],[.25,.62],[.185,.9]],14);if(o.hem)b.c(o.hem).lathe([[.378,.03],[.366,.13]],14,0)}
  else if(o.long)b.c(o.top).at(0,0,0,()=>b.lathe([[.27,.5],[.24,.72],[.2,.9]],12),{s:[1,1,.8]});
  b.c(o.top).at(0,0,0,()=>b.lathe([[.18,.68],[.21,.86],[.2,1.02],[.225,1.16],[.15,1.27],[.075,1.31]],12),{s:[1,1,.8]});
  if(o.vest)b.c(o.vest).at(0,0,0,()=>b.lathe([[.215,.74],[.222,.9],[.214,1.04],[.236,1.16],[.17,1.262]],12,0),{s:[1.02,1,.84]});
  if(o.belt)b.c(o.belt).at(0,.82,0,()=>b.lathe([[.218,0],[.222,.1]],12,0),{s:[1.02,1,.84]});
  if(o.sash)b.c(o.sash).tube([[-.17,.86,.13],[-.05,1,.19],[.1,1.16,.17],[.17,1.27,.03],[.16,1.13,-.15],[.13,.72,-.23]],.062,6);
  if(o.garland)for(let i=0;i<15;i++){const a=i/15*TAU,y=1.14-.2*Math.cos(a),x=.2*Math.sin(a);b.c(i%3?o.garland:'#ffc02e').at(x*1.05,y,.12+.09*Math.cos(a)*.7+(y<1.1?.05:0),()=>b.lump(.052,0,.1,i))}
  if(o.lanyard){b.c('#ffbf2e').tube([[-.11,1.24,.1],[0,.97,.2],[.11,1.24,.1]],.014,4);b.c('#ffffff',.2).at(0,.82,.2,()=>b.box(.15,.18,.02))}
  b.c(SKIN).at(0,1.27,0,()=>b.lathe([[.072,0],[.07,.1]],8,0));
  b.at(0,1.545,0,()=>b.ball(.262,14),{s:[.96,1.04,.96]});
  const h=o.hair||HAIR;b.c(h).at(0,1.6,-.045,()=>b.ball(.272,14),{s:[1,1,.98]});
  if(o.bun)b.at(0,1.62,-.32,()=>b.ball(.125,8));
  if(o.flat)b.at(0,1.34,-.17,()=>b.ball(.24,10),{s:[1,1.42,.55]});
  if(o.pony)b.tube([[0,1.68,-.28],[0,1.62,-.45],[0,1.4,-.52],[0,1.22,-.47]],t=>.085*(1-t*.75),7);
  if(o.topi){b.c(o.topi).at(0,1.7,-.02,()=>{b.lathe([[.262,0],[.245,.12],[.17,.215]],14);for(let i=0;i<14;i++){const a=i/14*TAU;b.c(i%2?'#fff3d6':'#1f5f57').at(Math.sin(a)*.258,.06,Math.cos(a)*.258,()=>b.lump(.026,0,0),{s:[1,1.5,1]})}},{rz:-.09,rx:-.08})}
  for(const s of[-1,1]){b.c('#1d1013').at(s*.088,1.535,.236,()=>b.ball(.026,6));b.c('#e08a72').at(s*.145,1.475,.2,()=>b.ball(.03,6),{s:[1,.6,.5]})}
  b.c('#7a2f2a').tube([[-.05,1.452,.236],[0,1.437,.243],[.05,1.452,.236]],.0095,4);
  if(o.tika)b.c('#d3122e').at(0,1.63,.232,()=>b.ball(.026,6));
  if(o.pack){b.c('#ffbf2e').at(0,.86,-.27,()=>b.box(.32,.4,.2,.86));b.c('#e89a12').at(0,.9,-.39,()=>b.box(.2,.17,.06))}
  if(o.shawl)b.c(o.shawl).at(0,0,0,()=>b.lathe([[.27,.86],[.26,1.05],[.2,1.24]],12,0),{s:[1,1,.86]})};
const ARM=[.235,1.19],LEG=[.105,.74];
/* still figure; arm and leg angles are [forward, outward] */
const person=(b,x,y,z,o,ry=0,s=1.25)=>b.at(x,y,z,()=>{torso(b,o);const L=o.aL||[0,.13],R=o.aR||[0,.13],p=o.legs||[0,0];
  b.at(-ARM[0],ARM[1],0,()=>arm(b,o),{rx:-L[0],rz:-L[1]});b.at(ARM[0],ARM[1],0,()=>arm(b,o),{rx:-R[0],rz:R[1]});
  if(!o.dress)for(const i of[0,1])b.at((i?1:-1)*LEG[0],LEG[1],0,()=>leg(b,o),{rx:-p[i]})},{ry,s});

const G='#0a6fb8',U='#c2185b';
const WHO={
  groom:{top:'#f7ead2',long:1,leg:'#f7ead2',shoe:'#7a4a22',topi:'#c42a55',belt:'#d9a53a',garland:'#4f9e3d',tika:1},
  bride:{dress:'#c8102e',hem:'#ffbf2e',top:'#c8102e',sash:'#ffbf2e',garland:'#4f9e3d',tika:1,bun:1},
  runG:{top:G,leg:'#22304a',shoe:'#ffffff'},runU:{top:U,leg:'#3a1230',shoe:'#ffffff',pony:1},
  walkG:{top:G,leg:'#27344c',topi:'#d6336c',pack:1},walkU:{top:U,long:1,leg:'#5a1230',pack:1,pony:1},
  workG:{top:G,leg:'#22304a'},workU:{top:U,long:1,leg:'#33223a',lanyard:1,flat:1},
  prG:{top:G,leg:'#33291f'},prU:{dress:U,top:U,flat:1,hem:'#ffd27a'},
  homeG:{top:G,leg:'#26324a'},homeU:{dress:U,top:U,flat:1,sash:'#ffbf2e'},
  dadA:{top:'#5b4a86',vest:'#3d3160',leg:'#453b52',hair:'#cfc7cb',topi:'#b8324f'},momA:{dress:'#e07a1f',hem:'#ffd98a',top:'#e07a1f',sash:'#ffe2a0',hair:'#a99ea4',bun:1,tika:1},
  dadB:{top:'#7d4a28',vest:'#55301a',leg:'#3f3028',hair:'#d8d1d4',topi:'#1f7a68'},momB:{dress:'#1f8a5f',hem:'#ffd98a',top:'#1f8a5f',sash:'#c9f0c4',hair:'#b6abb0',bun:1,tika:1}};

/* ---------- plants ---------- */
const PAL={cherry:['#ff8fb6','#ffb3cc','#f26a9b','#ffd0de'],maple:['#e2402f','#f0702a','#f7a12f','#c92b35'],green:['#4f9a4b','#6fb257','#3f8450','#86c063'],gold:['#f0a22f','#e67a26','#f7c04a']};
const tree=(b,x,y,z,s,pal,seed)=>b.at(x,y,z,()=>{const R=rng(seed),P=PAL[pal];b.wind().c(pal==='cherry'?'#5f3730':'#6a4530').tube([[0,-.2,0],[.06,.7,0],[-.02,1.5,.03]],t=>.2-.08*t,7);
    for(let i=0;i<3;i++){const a=i/3*TAU+R();b.tube([[0,1.15,0],[Math.sin(a)*.45,1.75,Math.cos(a)*.4],[Math.sin(a)*.85,2.15,Math.cos(a)*.7]],t=>.1-.05*t,5)}
    b.wind(.035,1);for(let i=0;i<9;i++){const a=i*2.4,r=i?.45+R()*.62:0,h=i?1.95+R()*1.05:3;b.c(P[(i+seed)%P.length],0,.95+R()*.12).at(Math.sin(a)*r,h,Math.cos(a)*r,()=>b.lump(.62+R()*.24,1,.2,i+seed))}b.wind()},{s,ry:seed});
const pine=(b,x,y,z,s,snow,seed)=>b.at(x,y,z,()=>{b.wind().c('#5a3b2a').lathe([[.12,-.2],[.1,.6]],6,0);b.wind(.018,1);
    for(let i=0;i<4;i++){const r=.95-i*.2,h=.45+i*.62;b.c(snow?'#3d6e63':'#2f6650',0,1+i*.06).lathe([[r,h],[.0,h+1.05-i*.08]],8);if(snow)b.c('#f6f9ff').lathe([[r*.8,h+.24],[0,h+1.1-i*.08]],8,0)}b.wind()},{s,ry:seed});
const bush=(b,x,y,z,s,f,seed)=>b.at(x,y,z,()=>{const R=rng(seed);for(let i=0;i<4;i++)b.c(PAL.green[i],0,.8).at((R()-.5)*.8,.25+R()*.15,(R()-.5)*.6,()=>b.lump(.38,1,.2,i+seed));
    for(let i=0;i<13;i++){const a=R()*TAU,e=R()*1.2;b.c(f[i%f.length]).at(Math.sin(a)*.55*Math.cos(e*.6),.35+Math.sin(e)*.38,Math.cos(a)*.5*Math.cos(e*.6),()=>b.lump(.1,0,.2,i))}},{s});
const rock=(b,x,y,z,s,c,seed)=>b.c(c).at(x,y,z,()=>b.lump(.5,1,.3,seed),{s:[s,s*.65,s*.9],ry:seed});
const banana=(b,x,y,z,s)=>b.at(x,y,z,()=>{b.c('#8aa84e').tube([[0,0,0],[.04,1.1,0],[0,1.9,.04]],t=>.11-.03*t,7);b.wind(.05,1);
    for(let i=0;i<7;i++){const a=i/7*TAU+.4;b.at(0,1.85,0,()=>{for(let k=0;k<6;k++){const q=t=>[Math.sin(t*Math.PI)*.17+.015,Math.sin(t*2.1)*.62-t*t*.35,t*1.25],m=q(k/6),n=q((k+1)/6);b.c(i%2?'#5fae48':'#78c25a',0,.9+k*.03);
          for(const s2 of[-1,1]){const p=[s2*m[0],m[1]-.05,m[2]],r=[s2*n[0],n[1]-.05,n[2]],o=[0,m[1],m[2]],e=[0,n[1],n[2]];b.quad(o,p,r,e);b.quad(o,e,r,p)}}},{ry:a})}b.wind()},{s});
const flowerStem=(b,x,y,z,c,k)=>{b.wind(.03,1).c('#5c9a45').tri([x-.02,y,z],[x+.02,y,z],[x,y+.22*k,z]);b.c(c).at(x,y+.23*k,z,()=>b.lump(.062*k,0,.1,3));b.wind()};
const marigold=(b,P,r=.1)=>P.forEach((p,i)=>b.c(i%2?'#ffb51f':'#f7741a').at(...p,()=>b.lump(r,0,.16,i)));
const swag=(a,b,d,n)=>[...Array(n+1)].map((_,i)=>{const t=i/n;return[mix(a[0],b[0],t),mix(a[1],b[1],t)-d*4*t*(1-t),mix(a[2],b[2],t)]});
/* curved roof with lifted corners */
const pagoda=(b,w,d,H,tw,td,col,trim)=>{const n=8,m=6,P=(sd,i,j)=>{const u=i/n*2-1,t=j/m,W=mix(w,tw,t)/2,Dp=mix(d,td,t)/2,y=H*Math.pow(t,1.45)+.3*Math.pow(1-t,3)*Math.pow(Math.abs(u),4);return sd===0?[u*W,y,Dp]:sd===1?[W,y,-u*Dp]:sd===2?[-u*W,y,-Dp]:[-W,y,u*Dp]};
  for(let s=0;s<4;s++){for(let j=0;j<m;j++)for(let i=0;i<n;i++){b.c(col,0,i%2?.88:1.06);b.quad(P(s,i,j),P(s,i+1,j),P(s,i+1,j+1),P(s,i,j+1));b.c(col,0,.45);if(!j)b.quad(P(s,i+1,0),P(s,i,0),[P(s,i,0)[0]*.7,.02,P(s,i,0)[2]*.7],[P(s,i+1,0)[0]*.7,.02,P(s,i+1,0)[2]*.7])}
    b.c(trim,.12).tube([...Array(n+1)].map((_,i)=>P(s,i,0)),.055,5)}};
const pinnacle=(b,y)=>b.c('#ffc02e',.18).at(0,y,0,()=>b.lathe([[.3,0],[.22,.1],[.12,.16],[.24,.34],[.2,.46],[.07,.56],[.1,.64],[.0,.95]],10));

/* ---------- the land: one layout for wide screens, one for phones ---------- */
const LAY={
  wide:{S:[[-23,0],[-11.5,.6],[0,-.4],[11.5,.6],[23,0]],x:[-52,52],z:[-18,27],lake:[1.5,13.2,10.5,4.4],
    trail:[[-40,7],[-32,5.4],[-27,4.7],[-22.5,4.9],[-17,5.6],[-11.5,5.3],[-5.7,4.5],[0,4.6],[5.7,5.4],[11.5,5.4],[17,4.8],[21,5],[24.4,4.7]],
    peaks:[[-50,-44,9.5,17],[-38,-40,12.4,15],[-35.9,-41,11.9,12],[-26,-46,10,17],[-16,-42,11.6,14],[-6,-47,7.5,15],[5,-50,5,16],[17,-48,6.6,16],[29,-46,8.4,15],[41,-47,7.4,16],[52,-44,9,17]],mz:[-64,-17],mx:[-66,66],sun:[-.62,.6,.55]},
  tall:{S:[-4.5,4.5,-4.5,4.5,-4.5].map((x,i)=>[x,(i-4)*8.4]),x:[-22,22],z:[-42,28],lake:[6.6,-18.1,5.8,2.3],
    /* down the page in switchbacks, turning at each edge */
    trail:[[-15,-28.6],[-9,-29],...[0,1,2,3].flatMap(i=>{const s=i%2?-1:1,z=(i-4)*8.4+4.5;return[[-4.5*s,z],[3*s,z+.1],[8.1*s,z+.7],[9.5*s,z+3.9],[8.2*s,z+7.5]]}),[4.5-9,4.5]],
    peaks:[[-17,-60,9,12],[-9.5,-62,8.2,11],[3.2,-58,11.8,10],[4.8,-58.8,11.2,8],[-3,-64,8.8,11],[12.5,-61,10.8,12],[22,-62,10,13]],mz:[-76,-41],mx:[-34,34],my:-9.5,sun:[-.55,.66,.5]}};
const curve=P=>{const o=[];for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)];for(let k=0;k<16;k++){const t=k/16,u=t*t,v=u*t;o.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*u+(3*b[j]-a[j]-3*c[j]+d[j])*v)))}}o.push(P[P.length-1]);return o};
const LEAFP=[[50,2],[58,18],[68,13],[64,36],[76,24],[79,31],[92,29],[87,42],[94,47],[72,65],[74,73],[52,70],[52,96],[48,96],[48,70],[26,73],[28,65],[6,47],[13,42],[8,29],[21,31],[24,24],[36,36],[32,13],[42,18]];
const BIO=[['#bcb95c','#8c9f48'],['#97cf68','#68ad52'],['#86c08c','#5a9f76'],['#e6a94c','#c67a34'],['#f7f9ff','#dbe5f5']];

const build=kind=>{
  const L=LAY[kind],tall=kind==='tall',S=L.S,b=kit(),R=rng(7),T=curve(L.trail),parts={},dots=[],lampAt=[];
  /* trail, measured along its length */
  const len=[0];for(let i=1;i<T.length;i++)len.push(len[i-1]+Math.hypot(T[i][0]-T[i-1][0],T[i][1]-T[i-1][1]));
  const dT=(x,z)=>{let m=1e9;for(let i=0;i<T.length;i+=2){const d=(T[i][0]-x)**2+(T[i][1]-z)**2;if(d<m)m=d}return Math.sqrt(m)};
  const pad=(x,z)=>{let w=0;for(const[a,c]of S)w=Math.max(w,1-ss(4,6.4,Math.hypot(x-a,(z-c)*1.12)));return w};
  const lake=(x,z)=>{const[a,c,p,q]=L.lake,d=Math.hypot((x-a)/p,(z-c)/q)+(fbm(x*.3,z*.3+20)-.5)*.35;return(1-ss(.82,1.08,d))*(1-pad(x,z))};
  const base=tall?z=>{let h=0;for(let i=0;i<4;i++)h+=1.05*(1-ss(S[i][1]+5.3,S[i][1]+6.7,z));return h-ss(-38.5,-43,z)*2.6-ss(8,18,z)*1.2}:z=>ss(-5,-17,z)*2.7-ss(8,24,z)*1.4;
  const waterY=base(L.lake[1])-.32;
  const H=(x,z)=>{const p=pad(x,z),t=1-ss(.9,2.4,dT(x,z)),k=lake(x,z);const h=base(z)+(fbm(x*.17+3,z*.17+5)-.5)*(tall?1.1:1.9)*(1-p)*(1-t*.75);return mix(h,waterY-.75,k)};
  const padY=S.map(([x,z])=>H(x,z)+.02);
  const bio=(x,z)=>{const n=(fbm(x*.35+40,z*.35)-.5)*5,w=S.map(([a,c])=>{const d=tall?Math.hypot((x-a)*.18,(z-c-1+n*.35)*1.15):Math.hypot(x-a+n,(z-c)*.22);return Math.exp(-d*d/(tall?13:18))+1e-9}),s=w.reduce((a,c)=>a+c);return w.map(v=>v/s)};
  const shadeAt=[];const ao=(x,z,r,s=.5)=>shadeAt.push([x,z,r,s]);
  const site=(i,fn)=>b.at(S[i][0],padY[i],S[i][1],fn);

  /* ---- 1: the wedding, a mandap below the Himalaya ---- */
  site(0,()=>{
    ao(S[0][0],S[0][1],3.6,.45);
    b.c('#b5533c').box(6,.22,4.7,.985);b.at(0,.22,0,()=>b.c('#e2a63f').box(5.7,.2,4.4,.985));b.at(0,.42,.1,()=>b.c('#b3143f').box(3.4,.03,3.6));b.at(0,.44,.1,()=>b.c('#ffbf2e').box(3.05,.015,3.25));b.at(0,.45,.1,()=>b.c('#c31a4b').box(2.85,.015,3.05));
    b.c('#c9573f').at(0,0,2.55,()=>b.box(2.2,.2,.7));
    for(const x of[-2.25,2.25])for(const z of[-1.65,1.65]){b.c('#8c1038').at(x,.42,z,()=>b.lathe([[.17,0],[.17,.14],[.1,.2],[.1,3.12],[.17,3.2],[.17,3.3]],10));
      marigold(b,[...Array(z>0?24:12)].map((_,i,a)=>{const t=i/a.length;return[x+Math.sin(t*17)*.16,.62+t*2.8,z+Math.cos(t*17)*.16]}),.095)}
    b.c('#ffc02e',.1);for(const z of[-1.65,1.65])b.at(0,3.58,z,()=>b.box(4.8,.16,.16));for(const x of[-2.25,2.25])b.at(x,3.58,0,()=>b.box(.16,.16,3.4));
    b.at(0,3.72,0,()=>pagoda(b,6.2,5,1.15,2.3,1.8,'#c4174f','#ffc02e'));b.at(0,4.85,0,()=>{b.c('#8c1038').box(1.9,.5,1.5);for(const x of[-.55,0,.55])b.c('#ffd96b',.9).at(x,.1,.76,()=>b.box(.3,.3,.02))});
    b.at(0,5.3,0,()=>pagoda(b,3.2,2.7,1.05,.35,.3,'#d11f59','#ffc02e'));pinnacle(b,6.25);
    for(const[a,c]of[[-2.2,0],[0,2.2]])marigold(b,swag([a,3.52,1.75],[c,3.52,1.75],.42,17),.1);for(const x of[-2.35,2.35])marigold(b,swag([x,3.52,1.6],[x,3.52,-1.6],.42,14),.1);
    for(let i=0;i<9;i++){const x=-1.9+i*.475;marigold(b,[...Array(3+(i%3))].map((_,k)=>[x,3.42-k*.17,-1.6]),.085)}
    /* the sacred fire */
    b.at(0,.45,1.05,()=>{b.c('#9c4326').box(.95,.2,.8,.9);b.at(0,.2,0,()=>b.c('#b95a33').box(.74,.12,.6,.9));b.c('#4a2a1a').cap([-.22,.36,.1],[.22,.42,-.1],.05,6).cap([.22,.36,.12],[-.2,.44,-.06],.05,6)});
    dots.push([0,[0,.86,1.05],0,[.95,1]]);dots.push([0,[.08,.74,1.12],0,[.6,1]]);dots.push([0,[-.1,.76,1],0,[.6,1]]);for(let i=0;i<14;i++)dots.push([6,[0,.9,1.05],0]);
    person(b,-.82,.46,.1,{...WHO.bride,aL:[.35,.1],aR:[.5,-.12]},.28);person(b,.82,.46,.1,{...WHO.groom,aL:[.5,-.12],aR:[.35,.1]},-.28);
    for(const x of[-1.75,1.75]){b.c('#d99a2b',.05).at(x,.42,1.5,()=>b.lathe([[.1,0],[.2,.12],[.2,.24],[.1,.36],[.15,.42]],10));for(let i=0;i<5;i++){const a=i/5*TAU;b.c('#4f9e3d').at(x+Math.sin(a)*.1,.95,1.5+Math.cos(a)*.1,()=>b.lump(.1,0,.1,i),{s:[.6,1.5,.6]})}b.c('#e8c08a').at(x,1.05,1.5,()=>b.lump(.12,1,.05,2))}
    banana(b,-3.35,0,1.35,.95);banana(b,3.35,0,1.35,.95);banana(b,-3.1,0,-1.9,1.1);banana(b,3.1,0,-1.9,1.1);
    for(let i=0;i<46;i++){const a=R()*TAU,r=2.2+R()*2;b.c(['#ff7a1f','#ffbf2e','#ff5d93'][i%3]).at(Math.sin(a)*r,.03,1.2+Math.cos(a)*r*.62+.9,()=>b.lump(.06,0,.2,i),{s:[1,.4,1]})}
    /* prayer flags out to two poles */
    const pole=(x,z,h)=>b.c('#7a4a2b').at(x,0,z,()=>b.lathe([[.06,0],[.045,h]],6)),flags=(p,q,d,n)=>{const P=swag(p,q,d,n);b.wind().c('#f3e4cf').tube(P,.014,4);P.forEach((v,i)=>{if(!i||i===n)return;const u=nor(sub(P[i+1],P[i-1]));b.wind((x,y)=>(v[1]-y)*.3,2);const e=['#2f7fd0','#ffffff','#e23b46','#3fa45b','#ffc83a'][i%5],w=.17,h=.42,a=[v[0]-u[0]*w,v[1]-u[1]*w,v[2]-u[2]*w],c=[v[0]+u[0]*w,v[1]+u[1]*w,v[2]+u[2]*w],d2=[c[0],c[1]-h,c[2]],f=[a[0],a[1]-h,a[2]];b.c(e,.08);b.quad(f,d2,c,a)});b.wind()};
    pole(-4.3,-1.2,4.6);pole(4.3,-1.4,4.4);flags([-.3,6.6,0],[-4.3,4.5,-1.2],.55,11);flags([.3,6.6,0],[4.3,4.3,-1.4],.55,11);
    bush(b,-4,0,.4,.85,['#e0355a','#ff6b86','#f04a70'],3);bush(b,4.05,0,.2,.8,['#e0355a','#ff6b86','#f04a70'],5);
  });

  /* ---- 2: strong and well fed, a spring meadow with a running track ---- */
  site(1,()=>{
    ao(S[1][0]-.2,S[1][1]-.6,1.9,.4);
    const ring=(r0,r1,c,y)=>{for(let i=0;i<56;i++){const p=(k,r)=>{const a=k/56*TAU;return[Math.sin(a)*3.55*r,y,Math.cos(a)*2.45*r]};b.c(c,0,i%2?.985:1);b.quad(p(i,r1),p(i+1,r1),p(i+1,r0),p(i,r0))}};ring(.72,1.04,'#d96f4e',.04);ring(.875,.89,'#fff4e6',.055);
    tree(b,-.25,0,-.55,tall?1.3:1.62,'cherry',4);for(let i=0;i<26;i++)dots.push([1,[-.25,.1,-.4],i,[4.6,4.3]]);
    /* the breakfast table */
    b.at(1.05,0,.55,()=>{b.c('#a86a3c').at(0,.55,0,()=>b.box(1.35,.09,.85));for(const x of[-.55,.55])for(const z of[-.3,.3])b.at(x,0,z,()=>b.box(.09,.56,.09));
      b.c('#ffffff').at(-.25,.64,.05,()=>b.lathe([[.12,0],[.33,.05]],14));for(const[x,z]of[[-.35,.1],[-.13,.02]]){b.c('#fffaf0').at(x,.69,z,()=>b.ball(.13,9),{s:[1,.22,1]});b.c('#ffae00').at(x,.72,z,()=>b.ball(.06,8),{s:[1,.7,1]})}
      b.c('#f6fbff').at(.3,.64,-.1,()=>b.lathe([[.075,0],[.085,.27]],10));b.c('#b86a30').at(.38,.64,.2,()=>b.lathe([[.09,0],[.17,.12]],10));b.c('#f2b53a').at(.38,.75,.2,()=>b.ball(.14,8),{s:[1,.35,1]})},{s:1.15,ry:-.25});
    /* weights and a mat */
    b.at(-1.6,0,.85,()=>{b.c('#8a3f9e').at(0,.02,0,()=>b.box(1.5,.04,.62));b.c('#30343d').cap([-.36,.2,.02],[.36,.2,.02],.035,6);for(const x of[-.34,.34])for(const k of[0,1])b.c(k?'#454b57':'#ffbf2e').at(x+(k-.5)*.12*Math.sign(x),.2,.02,()=>b.lathe([[k?.2:.16,-.05],[k?.2:.16,.05]],12),{rz:Math.PI/2})},{ry:.3});
    for(const x of[-2.5,-2.15])b.at(x+.1,0,1.4+(x+2.5),()=>{b.c('#d3364f').at(0,.17,0,()=>b.ball(.17,9));b.c('#30343d').tube([[-.09,.28,0],[-.09,.42,0],[.09,.42,0],[.09,.28,0]],.03,5)});
  });

  /* ---- 3: new jobs, the city by the lake ---- */
  site(2,()=>{
    ao(S[2][0]-.4,S[2][1]-1.8,3.6,.4);
    b.c('#d9d3cc').at(0,-.1,-.2,()=>b.box(7.8,.17,6,.98));for(let i=0;i<7;i++)b.c('#c6beb8').at(-3.3+i*1.1,.07,.9,()=>b.box(.05,.015,3.5));
    const block=(x,z,w,h,d,c,seed,cap)=>b.at(x,.06,z,()=>{const q=rng(seed);b.c(c).box(w,h,d);b.c(cap||c,0,1.22).at(0,h,0,()=>b.box(w*.9,.12,d*.9));const nx=Math.max(2,Math.round(w/.42)),ny=Math.round(h/.5);
      const pane=(u,y,s)=>{const lit=q()<.62;b.c(lit?'#ffd976':'#6f8fb4',lit?.95:.1);const e=.13,f=.3;if(!s)b.quad([u-e,y,d/2+.012],[u+e,y,d/2+.012],[u+e,y+f,d/2+.012],[u-e,y+f,d/2+.012]);else b.quad([s*(w/2+.012),y,u+e*s],[s*(w/2+.012),y,u-e*s],[s*(w/2+.012),y+f,u-e*s],[s*(w/2+.012),y+f,u+e*s])};
      for(let j=0;j<ny;j++){for(let i=0;i<nx;i++)pane((i+.5)/nx*w-w/2,.22+j*.5,0);for(const s of[-1,1])for(let i=0;i<2;i++)pane((i+.5)/2*d-d/2,.22+j*.5,s)}});
    block(-3.35,-1.7,1.15,2.7,1.2,'#4d74b0',1);block(-1.05,-2.3,1.3,4.7,1.2,'#5b86c4',2);block(.35,-1.9,1.15,3.4,1.1,'#e08a63',3);block(1.65,-2.4,1.25,5.4,1.25,'#3f639f',4);block(2.95,-1.8,1.2,3.1,1.2,'#7a9fd4',5);block(-2.9,-3,1,3.6,.9,'#8fb0dc',6);block(.4,-3.1,1.1,4.1,.8,'#a9c1e4',7);block(3.3,-3,1,4.2,.9,'#5b86c4',8);
    /* the tall tower */
    b.c('#eef1f5').at(-2.05,.05,-1.55,()=>{b.lathe([[.34,0],[.2,1.4],[.13,5.1]],10);b.c('#c9d2de').lathe([[.13,4.9],[.5,5.12],[.56,5.3],[.5,5.46],[.18,5.6]],14);b.c('#ffd976',.9).lathe([[.555,5.24],[.562,5.34]],14,0);b.c('#eef1f5').lathe([[.12,5.6],[.1,6.2],[.2,6.26],[.2,6.38],[.06,6.46],[.02,7.7]],8)});dots.push([0,[-2.05,7.78,-1.55],2,[.5,1,1]]);
    /* one desk, two jobs */
    b.at(0,.07,1.15,()=>{b.c('#9c5c34').at(0,.86,0,()=>b.box(2.5,.1,.95));for(const x of[-1.1,1.1])b.at(x,0,0,()=>b.box(.1,.87,.8));
      b.c('#1a2436').at(0,.96,-.15,()=>b.lathe([[.25,0],[.05,.05],[.05,.28]],8));b.at(0,1.2,-.15,()=>{b.c('#1a2436').box(1.7,1.05,.1);b.c('#123a5e',.55).at(0,.06,.056,()=>b.box(1.56,.92,.004));
        const bar=(x,y,w,c)=>b.c(c,1).at(x,y,.066,()=>b.box(w,.06,.004));bar(-.28,.76,.5,'#ffffff');bar(.2,.62,.66,'#7fd0ff');bar(.05,.48,.8,'#ffffff');bar(-.12,.34,.44,'#ffbf2e');bar(.25,.2,.6,'#8fe0a8');b.c('#ffbf2e',1).at(-.62,.7,.066,()=>{b.quad([0,.02,0],[.05,0,0],[.17,.1,0],[.1,.1,0]);b.quad([.1,.1,0],[.17,.1,0],[.05,.2,0],[0,.18,0])})});
      b.c('#e9edf2').at(-.05,.96,.28,()=>b.box(.8,.03,.25));b.c('#ffffff').at(.85,.96,.2,()=>b.lathe([[.07,0],[.08,.17]],9));b.c('#4f9a4b').at(-.98,.96,.1,()=>{b.lump(.2,1,.2,3)})});
    parts.workG=[2,[-1.75,.07,1.3],WHO.workG,.35];person(b,1.8,.07,1.35,{...WHO.workU,aL:[.5,-.2],aR:[.55,-.15]},-.3);
    for(const x of[-3.4,3.45]){b.c('#c9875a').at(x,.07,1.9,()=>b.lathe([[.22,0],[.3,.34]],9));b.c('#5aa24f').at(x,.62,1.9,()=>b.lump(.38,1,.2,5))}
  });

  /* ---- 4: Canadian PR, autumn under the maple flag ---- */
  site(3,()=>{
    ao(S[3][0]-2.3,S[3][1]-1,1.8,.4);ao(S[3][0]+3,S[3][1]-1.8,1.5,.4);ao(S[3][0]+.2,S[3][1]+.6,1.5,.3);
    {const k=tall?.84:1;tree(b,-2.6,0,-1,1.6*k,'maple',2);tree(b,3.2,0,-1.9,1.35*k,'gold',7);tree(b,.2,0,-2.7,1.2*k,'maple',5)};for(let i=0;i<24;i++)dots.push([2,[i%2?-2.4:2.6,.1,-.6],i,[4.6,4.2]]);
    b.c('#e7e2dc').at(1,0,-.35,()=>b.lathe([[.5,0],[.46,.16],[.3,.2],[.3,.34]],12));b.c('#f4f1f2').at(1,.3,-.35,()=>b.lathe([[.065,0],[.05,5.6]],8));b.c('#ffc02e',.2).at(1,5.98,-.35,()=>b.ball(.13,9));
    b.at(1.05,4.1,-.35,()=>{const W=3,Hh=1.6,nx=18,ny=6;b.wind(x=>x*.13,2);for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const u=i/nx,x=u*W,X=(i+1)/nx*W,y=j/ny*Hh,Y=(j+1)/ny*Hh;b.c(u<.249||u>.749?'#e0182f':'#ffffff',.1);b.quad([x,y,0],[X,y,0],[X,Y,0],[x,Y,0])}
      b.c('#e0182f',.1);for(const s of[1,-1])LEAFP.forEach((p,i)=>{const q=LEAFP[(i+1)%LEAFP.length],v=a=>[W/2+(a[0]-50)*.0128,Hh/2-(a[1]-50)*.0128,s*.02],o=[W/2,Hh/2,s*.02];s>0?b.tri(o,v(q),v(p)):b.tri(o,v(p),v(q))});b.wind()});
    person(b,-.75,0,1.05,{...WHO.prU,aL:[.15,.12],aR:[.95,-.18]},.12);parts.prG=[3,[.35,0,1.05],WHO.prG,-.12];
    b.at(-.18,1.42,1.62,()=>{b.c('#ffffff',.12).box(.52,.66,.02);b.c('#d8172f',.1).at(0,.43,.014,()=>b.box(.2,.13,.004));b.c('#9aa3b2');for(const y of[.12,.2,.28])b.at(0,y,.014,()=>b.box(.36,.03,.004))},{rx:-.35,ry:.05});
    /* two suitcases, unpacked for good */
    for(const[x,z,c,r]of[[1.75,1.2,'#0f7f8f',.3],[2.35,1,'#ffb024',-.2]])b.at(x,0,z,()=>{b.c(c).at(0,.08,0,()=>b.box(.62,.85,.3,.96));for(const y of[.28,.62])b.c('#ffffff',0,.85).at(0,y,0,()=>b.box(.64,.05,.32));b.c('#33363d').tube([[-.12,.92,0],[-.12,1.12,0],[.12,1.12,0],[.12,.92,0]],.025,5);for(const k of[-.22,.22])b.at(k,.05,.05,()=>b.ball(.06,6))},{ry:r});
    for(let i=0;i<70;i++){const a=R()*TAU,r=1+R()*3.2;b.c(PAL.maple[i%4]).at(Math.sin(a)*r-(i%2)*1.1,.04,Math.cos(a)*r*.7,()=>b.lump(.09,0,.3,i),{s:[1,.35,1]})}
    for(const[x,z,s]of[[-3.3,1.2,.6],[3.5,.4,.5]])for(let i=0;i<9;i++)b.c(PAL.maple[i%4]).at(x+(R()-.5)*s,.1+R()*.16,z+(R()-.5)*s,()=>b.lump(.2,0,.3,i))
  });

  /* ---- 5: home, both families, first snow ---- */
  site(4,()=>{
    ao(S[4][0],S[4][1]-1.6,3.2,.35);
    b.at(0,0,-1.65,()=>{const w=4.6,d=3,h=2.4;b.c('#8d5a48').box(w+.3,.2,d+.3);b.c('#f4d2a2').at(0,.2,0,()=>b.box(w,h,d));
      const y=h+.2,k=1.75,o=.42,W=w/2+o,D2=d/2+.4;for(const s of[1,-1])s>0?b.tri([-w/2,y,d/2],[w/2,y,d/2],[0,y+k*w/2/(W)*1.0,d/2]):b.tri([w/2,y,-d/2],[-w/2,y,-d/2],[0,y+k*w/2/W,-d/2]);
      const e=y-.32,top=y+k;b.c('#b3323a');for(const s of[1,-1]){const a=[s*W,e,D2],c=[s*W,e,-D2],f=[0,top,-D2],g=[0,top,D2];s>0?b.quad(a,c,f,g):b.quad(c,a,g,f);b.c('#8c2530');s>0?b.quad(c,a,g,f):b.quad(a,c,f,g);b.c('#b3323a')}
      /* snow lying on the roof */
      b.c('#fbfcff');for(const s of[1,-1]){const q=.2,x=s*(W-.12),p=(X,Y,Z)=>[X,Y,Z],a=p(x,e+.06,D2+.02),c=p(x,e+.06,-D2-.02),A=p(x,e+.06+q,D2-.04),C2=p(x,e+.06+q,-D2+.04),f=p(0,top+q+.05,-D2),g=p(0,top+q+.05,D2),g0=p(0,top+.02,D2+.02);if(s>0){b.quad(A,C2,f,g).quad(a,c,C2,A).quad(g0,a,A,g)}else{b.quad(C2,A,g,f).quad(c,a,A,C2).quad(a,g0,g,A)}}
      b.c('#9a4a3c').at(1.25,y+.5,-.5,()=>b.box(.55,1.75,.55));b.c('#fbfcff').at(1.25,y+2.25,-.5,()=>b.box(.62,.14,.62,.8));for(let i=0;i<9;i++)dots.push([4,[1.25,y+2.4,-2.15],i]);
      const win=(x,yy)=>b.at(x,yy,d/2,()=>{b.c('#ffffff').at(0,-.06,.02,()=>b.box(.98,1.02,.05));b.c('#ffd35e',1).at(0,0,.05,()=>b.box(.82,.88,.02));b.c('#ffffff').at(0,.41,.065,()=>b.box(.82,.05,.02)).at(0,0,.065,()=>b.box(.05,.88,.02));b.c('#fbfcff').at(0,-.12,.1,()=>b.box(1.1,.1,.2))});win(-1.45,1.05);win(1.45,1.05);
      b.c('#ffd35e',1).at(0,y+.5,d/2+.01,()=>b.lathe([[.3,-.02],[.3,.02]],14),{rx:Math.PI/2});
      b.c('#7a1038').at(0,.2,d/2,()=>b.box(.92,1.75,.08));b.c('#ffc02e',.2).at(.3,1,d/2+.07,()=>b.ball(.05,6));marigold(b,swag([-.6,2.12,d/2+.12],[.6,2.12,d/2+.12],.22,9),.075);
      const col=['#ffbf2e','#ff5d93','#6fd3ff','#8fe08a'];for(const s of[1,-1])for(let i=0;i<=8;i++){const t=i/8;b.c(col[(i+(s>0?2:0))%4],1).at(s*W*t,mix(top,e,t)-.06,D2+.06,()=>b.ball(.07,6))}});
    for(const[x,z,s,q]of[[-3.7,-2.2,1.25,1],[3.75,-1.9,1.35,2],[-3.95,.1,.8,3]])pine(b,x,0,z,s,1,q);
    b.at(3.45,0,.75,()=>{b.c('#ffffff').at(0,.36,0,()=>b.ball(.42,12)).at(0,.93,0,()=>b.ball(.3,12)).at(0,1.36,0,()=>b.ball(.22,12));b.c('#ff8a1f').at(0,1.36,.2,()=>b.lathe([[.045,0],[0,.24]],6),{rx:Math.PI/2});b.c('#1d1013');for(const x of[-.08,.08])b.at(x,1.43,.19,()=>b.ball(.025,5));b.c('#c42a55').at(0,1.52,0,()=>b.lathe([[.21,0],[.19,.12],[.12,.2]],10));b.tube([[-.2,1.16,.1],[0,1.12,.26],[.2,1.16,.1]],.05,6)});
    for(let i=0;i<5;i++)b.c('#cfc2bd').at((i%2-.5)*.25,.03,.35+i*.62,()=>b.lathe([[.36,0],[.33,.05]],9));
    person(b,-2.35,.02,.75,{...WHO.dadA,aR:[.2,.35]},.22,1.18);person(b,-1.5,.02,.95,{...WHO.momA,aL:[.2,.2],aR:[.45,.1]},.12,1.13);person(b,-.52,.02,1.15,{...WHO.homeU,aL:[.15,.4],aR:[.1,.2]},.05);parts.homeG=[4,[.5,.02,1.15],WHO.homeG,-.05];person(b,1.5,.02,.95,{...WHO.momB,aL:[.45,.1],aR:[.2,.2]},-.12,1.13);person(b,2.35,.02,.75,{...WHO.dadB,aL:[.2,.35]},-.22,1.18);
    for(let i=0;i<46;i++)dots.push([3,[0,0,0],i,[11,7]]);for(let k=0;k<5;k++)for(let i=0;i<72;i++)dots.push([5,[[-3,2.6,.4,-1.6,3.6][k],[7.6,8.4,9.6,6.9,7.2][k],-3.5],i,[k]])
  });

  /* ---- lamps: one for every step of the plan ---- */
  const lampSpot=(i,k,n)=>{const m=Math.min(n,12),row=Math.floor(k/12),c=row?Math.min(n-12*row,12):m,j=k%12,w=Math.min(8,c*.72),x=S[i][0]+(c>1?(j/(c-1)-.5)*w:0)+(row%2?.3:0),z=S[i][1]+3.12+row*.5-.22*((x-S[i][0])/4)**2;return[x,H(x,z),z]};

  /* ---- countryside ---- */
  const free=(x,z,r)=>dT(x,z)>1+r&&S.every(([a,c])=>Math.hypot(x-a,(z-c)*1.1)>4.7+r*.6)&&lake(x,z)<.02&&(tall?!S.some(([a,c])=>Math.abs(z-c)<2.6&&(a<0?x>.4&&x<10:x<-.4&&x>-10)&&r>.3):!(z>6&&S.some(([a])=>Math.abs(x-a)<4.6)&&r>.3));
  const [x0,x1]=tall?[-15,15]:[-42,42],[z0,z1]=tall?[-39,8]:[-16,9];
  const spread=(n,r,f)=>{for(let i=0,q=0;i<n&&q<n*12;q++){const x=mix(x0,x1,R()),z=mix(z0,z1,R());if(!free(x,z,r))continue;const w=bio(x,z);let k=0,u=R();while(k<4&&(u-=w[k])>0)k++;if(f(x,H(x,z),z,k,i)!==false)i++}};
  spread(tall?46:120,1,(x,y,z,k,i)=>{if(tall?(dT(x,z+2.4)<2.2&&R()<.8)||(z>1&&x<4.5):z>-2.6)return false;const s=.8+R()*.55;ao(x,z,.9*s,.4);k===0?R()<.55?bush(b,x,y,z,s*.9,['#e0355a','#ff6b86','#f04a70'],i):pine(b,x,y-.1,z,s*1.1,0,i):k===1?R()<.4?tree(b,x,y,z,s*.85,'cherry',i):tree(b,x,y,z,s*.85,'green',i):k===2?tree(b,x,y,z,s*.85,'green',i):k===3?tree(b,x,y,z,s*.95,R()<.6?'maple':'gold',i):pine(b,x,y-.1,z,s*1.25,1,i)});
  spread(tall?26:46,.3,(x,y,z,k,i)=>{ao(x,z,.6,.3);rock(b,x,y+.05,z,.5+R()*.7,k===4?'#e9eefb':k===0?'#a88a86':'#9a9490',i)});
  spread(tall?300:520,0,(x,y,z,k,i)=>{if(k===4)return false;flowerStem(b,x,y,z,[['#ff6b86','#ffd23e','#ffffff'],['#ffffff','#ffd23e','#ff8fb6','#b98af0'],['#ffffff','#7fb4ff','#ffd23e'],['#ffcf4a','#ff8a3a','#fff0d0']][k][i%3],1+R()*.5)});
  spread(tall?900:1700,0,(x,y,z,k,i)=>{if(k===4)return false;const c=[['#a2ad50','#c6c466'],['#7cc156','#a6dc78'],['#6fae78','#98cf96'],['#d8923c','#f2bd62']][k][i%2],h=.17+R()*.17;b.wind(.05,1).c(c);for(const d of[-.07,0,.07])b.tri([x+d-.03,y-.02,z],[x+d+.03,y-.02,z],[x+d*2.2,y+h,z+d]);b.wind()});

  /* ---- ground ---- */
  {const st=tall?.42:.5,nx=Math.round((L.x[1]-L.x[0])/st),nz=Math.round((L.z[1]-L.z[0])/st),g=[];
    const lt=BIO.map(a=>a.map(hex));
    for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=L.x[0]+i*st,z=L.z[0]+j*st,y=H(x,z),w=bio(x,z),n=clamp(fbm(x*.9,z*.9)*1.5-.25),c=[0,0,0];for(let k=0;k<5;k++)for(let q=0;q<3;q++)c[q]+=w[k]*mix(lt[k][1][q],lt[k][0][q],n);g.push([x,y,z,c])}
    const at=(i,j)=>g[clamp(j,0,nz)*(nx+1)+clamp(i,0,nx)];
    for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const v=at(i,j),a=at(i-1,j),c=at(i+1,j),d=at(i,j-1),e=at(i,j+1);v.n=nor([-(c[1]-a[1])/(2*st),1,-(e[1]-d[1])/(2*st)]);let k=1;for(const[x,z,r,s]of shadeAt){const q=Math.hypot(v[0]-x,v[2]-z)/r;if(q<1)k*=1-s*(1-q*q)*(1-q*q)}
      const steep=ss(.93,.72,v.n[1]);const wet=ss(waterY+.45,waterY+.05,v[1])*(lake(v[0],v[2])>0||Math.hypot((v[0]-L.lake[0])/L.lake[2],(v[2]-L.lake[1])/L.lake[3])<1.35?1:0);v.c=v[3].map((q,m)=>mix(mix(q,[150,104,78][m]*(v[3][2]>200?1.5:1),steep*.55),[232,208,160][m],wet)*k)}
    for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=at(i,j+1),c=at(i+1,j+1),d=at(i+1,j),e=at(i,j);for(const[p,q,r]of[[a,c,d],[a,d,e]]){const F=[p,q,r];b.raw(F.map(v=>[v[0],v[1],v[2]]),F.map(v=>v.n),F.map(v=>v.c))}}}
  /* the walking trail, a pale ribbon with stones */
  {const w=.55,P=T.map((p,i)=>{const a=T[Math.max(0,i-1)],c=T[Math.min(T.length-1,i+1)],d=nor([c[0]-a[0],0,c[1]-a[1]]);const e=(k,u)=>{const x=p[0]-d[2]*k,z=p[1]+d[0]*k;return[x,H(x,z)+u,z]};return[e(-w,.03),e(-w*.4,.085),e(w*.4,.085),e(w,.03)]});
    for(let i=0;i<P.length-1;i++)for(let k=0;k<3;k++){b.c(k===1?'#ffe7bb':'#f2cf95',0,i%2?1:.98);b.quad(P[i][k],P[i+1][k],P[i+1][k+1],P[i][k+1])}
    for(let i=2;i<P.length-1;i+=2)for(const k of[0,3])if(h2(i,k)<.7){const p=P[i][k];b.c('#cdbfb4').at(p[0]+(k?.1:-.1)*0,p[1],p[2],()=>b.lump(.13+.07*h2(k,i),0,.3,i))}}

  /* ---- mountains ---- */
  {const near=b.n,[a,c]=L.mx,[e,f]=L.mz,st=tall?1.35:1.75,nx=Math.round((c-a)/st),nz=Math.round((f-e)/st),snowline=tall?4.6:4.3,top=(x,z)=>{let h=0;for(const[X,Z,q,r]of L.peaks){const d=Math.hypot(x-X,(z-Z)*1.05)/r;if(d<1)h=Math.max(h,q*Math.pow(1-d,1.12)*(1+.12*Math.sin(Math.atan2(z-Z,x-X)*5+X)))}return h+(fbm(x*.33,z*.33)-.5)*(1.1+h*.2)+(L.my??base(f)-1.2)-ss(e+16,e,z)*2};
    const g=[];for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=a+i*st+(h2(i,j)-.5)*st*.6,z=e+j*st+(h2(j,i+99)-.5)*st*.6;g.push([x,top(x,z),z])}
    const col=(p,q,r)=>{const m=[0,1,2].map(k=>(p[k]+q[k]+r[k])/3),n=nor(cross(sub(q,p),sub(r,p))),rel=m[1]-(L.my??base(f)),west=tall?1:1-ss(-6,14,m[0]+(h2(p[0]*3,q[2]*3)-.5)*14);const s=rel+(fbm(m[0]*.5,m[2]*.5)-.5)*3.2-(1-n[1])*1.6;const rock=west>.5?['#b48ab0','#9a6f9c','#c39cb8']:['#7f95ba','#6a80a8','#93a8c8'],hill=west>.5?['#8fa066','#7d9560']:['#5f8f7a','#7fa07a'];
      return s>snowline?['#ffffff','#f4f2ff'][h2(p[0]*9,q[2]*9)<.5?0:1]:rel>1.7?rock[Math.floor(h2(p[0]*7,r[2]*7)*3)]:hill[h2(p[0]*5,r[2]*5)<.5?0:1]};
    for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const p=g[(j+1)*(nx+1)+i],q=g[(j+1)*(nx+1)+i+1],r=g[j*(nx+1)+i+1],s=g[j*(nx+1)+i];b.c(col(p,q,r)).tri(p,q,r);b.c(col(p,r,s)).tri(p,r,s)}
    for(let i=0,q=0;i<(tall?70:260)&&q<6000;q++){const x=mix(a*.9,c*.9,R()),z=mix(e+8,f-.5,R()),y=top(x,z),r=y-(L.my??base(f));if(r>2.4||r<.1)continue;i++;const w=tall||x<2,s=.7+R()*.6;b.at(x,y-.15,z,()=>{for(const k of[0,1])b.c(w?'#5f8a62':'#4f8577',0,.92+k*.12+R()*.08).lathe([[.62-k*.17,.15+k*.6],[0,1.35+k*.6]],5,0)},{s:s*1.25,ry:i})}
    parts.near=near}
  const statics=b.n;

  /* ---- things that move, each with its own range ---- */
  const range=fn=>{const a=b.n;fn();return[a,b.n-a]};
  const doll=o=>({body:range(()=>torso(b,o)),arm:range(()=>arm(b,o)),leg:range(()=>leg(b,o))});
  const dolls={runG:doll(WHO.runG),runU:doll(WHO.runU),walkG:doll(WHO.walkG),walkU:doll(WHO.walkU)};for(const k of['workG','prG','homeG'])dolls[k]=doll(WHO[k]);
  const cloud=range(()=>{for(let i=0;i<8;i++)b.c('#ffffff',.14).at((i-3.5)*.92,(i%2)*.42+(i===3||i===4?.35:0),Math.cos(i*2.3)*.4,()=>b.ball(1.12-Math.abs(i-3.5)*.17,14),{s:[1.1,.8,.9]})});
  const boat=range(()=>{b.c('#c43a4a').at(0,-.05,0,()=>b.box(1.5,.32,.55,1.18,1.1));b.c('#7a4a2b').at(.05,.25,0,()=>b.lathe([[.035,0],[.025,1.9]],6));b.c('#ffffff',.08);for(const s of[.01,-.01])s>0?b.tri([.1,.45,s],[.85,.45,s],[.1,2.05,s]).tri([-.62,.45,s],[0,.45,s],[0,1.8,s]):b.tri([.85,.45,s],[.1,.45,s],[.1,2.05,s]).tri([0,.45,s],[-.62,.45,s],[0,1.8,s])});
  const bird=range(()=>{b.c('#4a3550').wind(x=>Math.abs(x)*.55,3);for(const s of[-1,1]){const p=[0,0,.12],q=[0,0,-.12],r=[s*.55,.05,-.12];b.tri(p,s>0?r:q,s>0?q:r);b.tri(p,s>0?q:r,s>0?r:q)}b.wind()});
  const plane=range(()=>{b.c('#ffffff',.05).at(0,0,0,()=>b.lathe([[0,-1.5],[.2,-1.1],[.24,.7],[.16,1.25],[0,1.5]],10),{rz:-Math.PI/2});b.c('#d8e2f0').at(.1,-.05,0,()=>b.box(.55,.05,3.1,.6,1));b.c('#d8172f').at(-1.28,.1,0,()=>b.box(.4,.75,.06,.55,1));b.c('#d8e2f0').at(-1.3,.1,0,()=>b.box(.3,.04,1.1,.7,1))});
  return{kind,L,S,b,T,len,H,padY,dots,parts,dolls,cloud,boat,bird,plane,statics,lampSpot,waterY,lake}};

/* ---------- light through the day ---------- */
const srgb=h=>hex(h).map(v=>v/255);
const LIGHT={
  dawn:{a:srgb('#ff9fb4'),b:srgb('#ffcfc6'),c:srgb('#fff0dd'),sc:srgb('#ffd257'),sun:[3.1,2.55,2.05],sky:[.78,.74,.98],gnd:[.62,.46,.42],glow:.35,star:0,ss:1},
  day:{a:srgb('#5fb4ec'),b:srgb('#b5def3'),c:srgb('#fdf4e3'),sc:srgb('#ffe27a'),sun:[3.2,2.9,2.4],sky:[.7,.82,1.02],gnd:[.55,.5,.42],glow:.25,star:0,ss:1},
  gold:{a:srgb('#8c5a9c'),b:srgb('#ff9a6b'),c:srgb('#ffdc9c'),sc:srgb('#ffc24a'),sun:[3.5,2.05,1.15],sky:[.66,.56,.86],gnd:[.6,.38,.3],glow:.9,star:.1,ss:1},
  night:{a:srgb('#150a33'),b:srgb('#35195c'),c:srgb('#7a3f7a'),sc:srgb('#fff1cf'),sun:[.5,.6,1.02],sky:[.24,.235,.52],gnd:[.17,.11,.22],glow:1.9,star:1,ss:.8}};
const blend=(a,b,t)=>{const o={};for(const k in a)o[k]=Array.isArray(a[k])?a[k].map((v,i)=>mix(v,b[k][i],t)):mix(a[k],b[k],t);return o};

/* ---------- shaders ---------- */
const SWAY=`uniform float uT;vec3 sway(vec3 p,vec2 w){if(w.y>2.5)p.y+=sin(uT*7.)*w.x;else if(w.y>1.5){float f=sin(p.x*2.1+p.y*1.1-uT*4.2)+.45*sin(p.x*4.3-uT*6.7);p.z+=f*w.x;p.y+=f*w.x*.18;}else if(w.y>.5){p.x+=sin(uT*1.4+p.x*.6+p.z*.8)*w.x;p.z+=cos(uT*1.1+p.x*.7)*w.x*.6;}return p;}`;
const VS=`#version 300 es
layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec2 w;layout(location=3)in vec4 c;uniform mat4 uM,uV,uL;uniform highp vec3 uD;out vec3 P,N;out vec4 C;out vec3 S;${SWAY}
void main(){vec4 q=uM*vec4(sway(p,w),1.);P=q.xyz;N=mat3(uM)*n;C=vec4(pow(c.rgb,vec3(2.2)),c.a);vec3 m=normalize(N);vec4 s=uL*vec4(P+m*(dot(m,uD)<0.?-.07:.07),1.);S=s.xyz*.5+.5;gl_Position=uV*q;}`;
const FS=`#version 300 es
precision highp float;precision highp sampler2DShadow;in vec3 P,N;in vec4 C;in vec3 S;uniform vec3 uE,uD,uSun,uSky,uGnd,uFog,uH;uniform float uGlow,uTx;uniform vec4 uPt[6];uniform sampler2DShadow uSh;out vec4 o;
float shade(){if(S.x<.005||S.x>.995||S.y<.005||S.y>.995)return 1.;float a=0.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)a+=texture(uSh,vec3(S.xy+vec2(i,j)*uTx*1.25,S.z-.0006));return a/9.;}
void main(){vec3 V=uE-P;float d=length(V);V/=d;vec3 n=normalize(N);if(dot(n,V)<-.05)n=-n;
  float l=dot(n,uD),k=clamp(l*.88+.12,0.,1.)*mix(1.,shade(),smoothstep(-.1,.15,l));
  vec3 a=mix(uGnd,uSky,n.y*.5+.5),L=uSun*k+a;for(int i=0;i<6;i++){vec3 q=uPt[i].xyz-P;float r=dot(q,q);L+=vec3(1.,.56,.22)*uPt[i].w*(.45+.55*max(dot(n,q/sqrt(r+.01)),0.))/(1.+r*.34);}
  float rim=pow(1.-max(dot(n,V),0.),3.)*.22;vec3 c=C.rgb*(L*.34+rim*a)+C.rgb*C.a*uGlow;
  c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));
  float f=smoothstep(uH.x+6.,uH.x+105.,d)*.62+smoothstep(uH.z,uH.z-26.,P.z)*exp(-max(P.y-uH.y,0.)*.24)*(uH.z<-30.?.34:.6);o=vec4(mix(c,uFog,clamp(f,0.,.93)),1.);}`;
const DVS=`#version 300 es
layout(location=0)in vec3 p;layout(location=2)in vec2 w;uniform mat4 uM,uL;${SWAY}
void main(){gl_Position=uL*uM*vec4(sway(p,w),1.);}`,DFS=`#version 300 es
precision highp float;void main(){}`;
const QVS=`#version 300 es
uniform vec4 uW;out vec2 q;void main(){vec2 a=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;gl_Position=vec4(a*2.-1.,1.,1.);q=uW.xy+a*uW.zw;}`;
const SFS=`#version 300 es
precision highp float;in vec2 q;uniform vec3 uA,uB,uC,uSc;uniform vec4 uSn;uniform float uHy,uStar,uAsp,uT;out vec4 o;
float h(vec2 p){uvec2 q=uvec2(ivec2(p))*uvec2(1597334673u,3812015801u);uint n=(q.x^q.y)*1597334673u;n^=n>>15;return float(n)*(1./4294967295.);}float v(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){float y=clamp((q.y-uHy)/max(1.-uHy,.05),0.,1.);vec3 c=mix(uC,uB,smoothstep(0.,.42,y));c=mix(c,uA,smoothstep(.3,1.05,y));
  vec2 d=(q-uSn.xy)*vec2(uAsp,1.);float r=length(d);c+=uSc*(.24*exp(-r*r/(uSn.z*uSn.z*5.))+.1*exp(-r/(uSn.z*4.)))*mix(1.,.45,uStar);c=mix(c,uSc,smoothstep(uSn.z*1.03,uSn.z*.97,r)*uSn.w);
  vec2 e=vec2(q.x*uAsp,q.y);float n=v(e*vec2(3.,9.)+vec2(uT*.02,0.))*.6+v(e*vec2(7.,20.)+vec2(uT*.03,4.))*.4;c=mix(c,mix(vec3(1.),uB,.35),smoothstep(.56,.85,n)*.35*(1.-uStar*.85));
  if(uStar>.02){vec2 g=e*42.,i=floor(g);float s=h(i);if(s>.93){vec2 u=fract(g)-.5-(vec2(h(i+3.),h(i+7.))-.5)*.6;c+=vec3(1.,.95,.9)*uStar*smoothstep(.13,.0,length(u))*(.55+.45*sin(uT*2.+s*300.))*smoothstep(.1,.4,y);}
    float x=q.x*uAsp,w=v(vec2(x*2.2+uT*.05,1.))*.5+v(vec2(x*5.-uT*.04,7.))*.25,b=y-.18-w*.42;float a=smoothstep(0.,.03,b)*exp(-b*5.5)*(.6+.4*v(vec2(x*26.+uT*.3,2.)))*smoothstep(.35,1.,q.x);c+=vec3(.16,.85,.55)*a*uStar*.42+vec3(.55,.2,.75)*a*b*uStar*1.1;}
  o=vec4(c+(h(q*937.)-.5)/170.,1.);}`;
const WVS=`#version 300 es
layout(location=0)in vec3 p;uniform mat4 uV;out vec3 P;void main(){P=p;gl_Position=uV*vec4(p,1.);}`;
const WFS=`#version 300 es
precision highp float;in vec3 P;uniform vec3 uE,uD,uSun,uA,uB,uFog;uniform float uT,uGlow;out vec4 o;
void main(){vec3 V=normalize(uE-P);vec2 a=vec2(cos(P.x*3.1+P.z*1.7+uT*1.1)+.6*cos(P.x*6.3-P.z*4.1-uT*1.7),cos(P.z*5.2-P.x*1.3+uT*1.3)+.6*cos(P.z*9.1+P.x*3.7+uT*2.1))*.055;vec3 n=normalize(vec3(a.x,1.,a.y));
  float f=.18+.82*pow(1.-max(dot(n,V),0.),3.);vec3 r=reflect(-V,n);vec3 sky=mix(uB,uA,clamp(r.y*1.1,0.,1.));float day=clamp(uSun.g*.36,.16,1.);vec3 c=mix(vec3(.03,.42,.62)*day+uA*.1,sky,f);
  c+=pow(max(dot(r,uD),0.),90.)*clamp(uSun*.35,0.,1.);c+=vec3(1.,.75,.35)*uGlow*.045*smoothstep(.02,.09,a.x)*smoothstep(3.,-3.,P.x-5.);o=vec4(mix(c,uFog,.08),1.);}`;
const PVS=`#version 300 es
layout(location=0)in vec4 a;layout(location=1)in vec4 b;layout(location=2)in vec2 e;uniform mat4 uV;uniform float uT,uPx,uGlow;uniform vec3 uHome;out vec4 C;out vec3 K;
float h(float x){return fract(sin(x*127.1)*43758.5);}
void main(){float k=a.w;vec3 p=a.xyz;float s=.1,al=1.,add=0.,rot=0.;vec3 c=vec3(1.);
  if(k<.5){float g=smoothstep(0.,.7,uT-b.z),j=.9+.1*sin(uT*11.+b.x*60.)+.07*sin(uT*17.+b.x*31.);g*=1.+1.6*exp(-pow((uT-b.z-.5)*3.,2.));p.y+=.03*sin(uT*9.+b.x*50.);s=b.y*g*j*(1.+.25*min(uGlow,2.));c=vec3(1.,.56,.17);add=1.;}
  else if(k<3.5&&k>2.5){float f=fract(b.y+uT*(.045+.035*b.x));p=uHome+vec3((b.x-.5)*e.x+sin(uT*.6+b.z*30.)*.5,(1.-f)*e.y+.1,(b.z-.35)*7.);s=.09+.07*b.w;al=smoothstep(0.,.1,f)*smoothstep(1.,.92,f);}
  else if(k<2.5){float f=fract(b.y+uT*(.06+.05*b.x));p+=vec3((b.x-.5)*e.x+sin(uT*.9+b.z*30.)*.45,(1.-f)*e.y,(b.z-.5)*e.x*.8);s=k<1.5?.15:.2;c=k<1.5?mix(vec3(1.,.62,.77),vec3(1.,.82,.88),b.w):b.w<.4?vec3(.89,.24,.18):b.w<.7?vec3(.95,.45,.16):vec3(.98,.68,.2);c*=mix(1.,.62,clamp(uGlow*.4,0.,1.));al=smoothstep(0.,.12,f)*smoothstep(1.,.93,f);rot=uT*(1.+b.x*2.)+b.z*6.;}
  else if(k<4.5){float f=fract(b.x*.2+b.y+uT*.13);p+=vec3(f*f*1.5+sin(uT+f*6.)*.1,f*2.6,0.);s=.35+f*.95;c=vec3(.95,.93,.97)*mix(1.,.55,clamp(uGlow*.4,0.,1.));al=.34*smoothstep(0.,.15,f)*(1.-f);}
  else if(k<5.5){float n=e.x,P=4.6,u=uT/P+n*.217+.13,t=fract(u)*P,id=floor(u)*5.+n,z=b.x*6.2832,q=b.y*2.-1.,r=2.1*(.75+.4*h(id))*(1.-exp(-t*2.7))*(.82+.18*b.w),m=sqrt(1.-q*q);p+=vec3(cos(z)*m,q,sin(z)*m)*r+vec3((h(id+2.)-.5)*1.6,(h(id+4.)-.5)*1.2,0.);p.y-=.24*t*t;
    float H=h(id+9.);c=H<.25?vec3(1.,.74,.2):H<.5?vec3(1.,.36,.58):H<.75?vec3(.42,.83,1.):vec3(.6,1.,.55);c=mix(c,vec3(1.),exp(-t*5.));s=.34*(1.-t/2.7);al=smoothstep(.7,1.7,uGlow)*smoothstep(2.6,.9,t)*step(t,2.6)*(.8+.2*sin(uT*30.+b.w*90.));add=1.;}
  else{float f=fract(b.y+uT*(.5+.4*b.x));p+=vec3((b.x-.5)*.5*f+sin(uT*3.+b.z*20.)*.08,f*1.7,(b.z-.5)*.4);s=.055*(1.-f);c=vec3(1.,.6,.2);add=1.;al=1.-f;}
  gl_Position=uV*vec4(p,1.);gl_PointSize=max(s*uPx/gl_Position.w,al>0.?1.2:0.);C=vec4(c,al);K=vec3(k,add,rot);}`;
const PFS=`#version 300 es
precision highp float;in vec4 C;in vec3 K;uniform float uGlow;out vec4 o;void main(){vec2 u=gl_PointCoord*2.-1.;float r=length(u),a;vec3 c=C.rgb;
  if(K.x<.5){vec2 f=u*vec2(3.4,2.3)+vec2(0.,.12);f.x*=1.+max(-f.y,0.)*.9;float core=smoothstep(1.,.35,length(f));a=exp(-r*r*4.5)*(.2+.2*min(uGlow,2.))*smoothstep(1.,.75,r)+core;c=mix(c,vec3(1.,.93,.66),core);}
  else if(K.x<2.5){float s=sin(K.z),q=cos(K.z);u=mat2(q,s,-s,q)*u;a=K.x<1.5?smoothstep(1.,.85,length(u*vec2(1.,1.9))):smoothstep(1.,.85,abs(u.x)*1.1+abs(u.y)+.25*sin(atan(u.y,u.x)*5.));}
  else a=smoothstep(1.,K.x<3.5?.4:0.,r);
  a*=C.a;if(a<.004)discard;o=vec4(c*a,a*(1.-K.y));}`;

/* ---------- the running world ---------- */
const mount=(cv,opt={})=>{
  const gl=cv.getContext('webgl2',{antialias:true,alpha:false,stencil:false});if(!gl)return null;
  const prog=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);gl.attachShader(p,h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(h))}
    gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)&&!gl.isContextLost())throw Error(gl.getProgramInfoLog(p));const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i).name;u[a.replace('[0]','')]=gl.getUniformLocation(p,a)}return{p,u}};
  let P;try{P={main:prog(VS,FS),dep:prog(DVS,DFS),sky:prog(QVS,SFS),water:prog(WVS,WFS),dots:prog(PVS,PFS)}}catch(e){opt.fail?.(e);return null}
  const SH=2048,sh=gl.createTexture(),fb=gl.createFramebuffer();gl.bindTexture(gl.TEXTURE_2D,sh);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,SH,SH);
  for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,k,v);
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,sh,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  /* pack: position 3 floats, wind 2 floats, normal 4 bytes, colour 4 bytes */
  const meshOf=b=>{const n=b.n,buf=new ArrayBuffer(n*28),f=new Float32Array(buf),s=new Int8Array(buf),u=new Uint8Array(buf),F=b.F,C=b.C;for(let i=0;i<n;i++){const q=i*7,r=i*8;f[q]=F[r];f[q+1]=F[r+1];f[q+2]=F[r+2];f[q+3]=F[r+6];f[q+4]=F[r+7];for(let k=0;k<3;k++)s[i*28+20+k]=Math.round(F[r+3+k]*127);for(let k=0;k<4;k++)u[i*28+24+k]=C[i*4+k]}
    const v=gl.createVertexArray(),B=gl.createBuffer();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,B);gl.bufferData(gl.ARRAY_BUFFER,buf,gl.STATIC_DRAW);for(const[l,c,t,o,m]of[[0,3,gl.FLOAT,0,false],[2,2,gl.FLOAT,12,false],[1,3,gl.BYTE,20,true],[3,4,gl.UNSIGNED_BYTE,24,true]]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,c,t,m,28,o)}gl.bindVertexArray(null);return{v,B,n}};
  const dotsOf=(D,R)=>{const f=new Float32Array(D.length*10);D.forEach((d,i)=>{const[k,p,j,e=[0,0]]=d;f.set([...p,k,R(),R(),R(),R(),e[0],e[1]],i*10);if(k===0)f.set([R(),e[0],e[2]??-9,1,0,0],i*10+4)});
    const v=gl.createVertexArray(),B=gl.createBuffer();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,B);gl.bufferData(gl.ARRAY_BUFFER,f,gl.STATIC_DRAW);for(const[l,c,o]of[[0,4,0],[1,4,16],[2,2,32]]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,c,gl.FLOAT,false,40,o)}gl.bindVertexArray(null);return{v,B,n:D.length}};
  const lands={},drop=m=>{if(m){gl.deleteVertexArray(m.v);gl.deleteBuffer(m.B)}};
  const land=kind=>{if(lands[kind])return lands[kind];const l=build(kind),R=rng(3);l.mesh=meshOf(l.b);l.b=null;
    l.puffs=dotsOf(l.dots.map(([k,p,i,e])=>{let s=0;if(k===0||k===6)s=i;else if(k===1)s=1;else if(k===2)s=3;else if(k>2)s=4;const o=l.S[s];return[k,[p[0]+o[0],p[1]+l.padY[s],p[2]+o[1]],i,e]}),R);
    const[a,c,p,q]=l.L.lake,w=new Float32Array(48*9);for(let i=0;i<48;i++){const u=i/48*TAU,v=(i+1)/48*TAU;w.set([a,l.waterY,c,a+Math.sin(u)*p*1.35,l.waterY,c+Math.cos(u)*q*1.35,a+Math.sin(v)*p*1.35,l.waterY,c+Math.cos(v)*q*1.35],i*9)}
    const v=gl.createVertexArray(),B=gl.createBuffer();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,B);gl.bufferData(gl.ARRAY_BUFFER,w,gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);gl.bindVertexArray(null);l.water={v,n:144};
    const near=(x,z)=>{let m=1e9,k=0;l.T.forEach((t,i)=>{const d=(t[0]-x)**2+(t[1]-z)**2;if(d<m){m=d;k=i}});return l.len[k]};
    l.from=kind==='tall'?near(-8.5,-29):near(-25.4,4.7);l.to=kind==='tall'?near(-4.6,4.5):near(23.6,4.8);l.at=l.S.map(([x,z],i)=>(near(x+(kind==='tall'?(i%2?3.5:-3.5):-4.1),z+4.6)-l.from)/(l.to-l.from));l.mid=l.S.map(([x,z])=>near(x,z+4.6));
    lamps(l);return lands[kind]=l};
  /* lamps are rebuilt whenever a step is ticked or added */
  let D={lamps:[[],[],[],[],[]],walk:0},lit={},first=1,T0=performance.now(),time=0;
  const lamps=l=>{drop(l.lm);drop(l.fl);const b=kit(),F=[],R=rng(11);D.lamps.forEach((a,i)=>a.forEach(([id,on],k)=>{const p=l.lampSpot(i,k,a.length);b.at(p[0],p[1],p[2],()=>{b.c('#b5532c').lathe([[.1,0],[.2,.07],[.225,.14],[.19,.145]],12);b.c(on?'#ffcf6a':'#6b2f1a',on?.8:0).at(0,.1,0,()=>b.lathe([[.18,0],[.18,.012]],12));b.c('#fff3dc').at(0,.15,.1,()=>b.ball(.03,5))});if(on)F.push([0,[p[0],p[1]+.33,p[2]+.08],0,[1.05,1,lit[id]??-9]])}));
    l.lm=b.n?meshOf(b):null;l.fl=F.length?dotsOf(F,R):null};

  /* ---- camera ---- */
  let W=1,Hh=1,dpr=1,kind='wide',pose=null,goal=null,mode='all',focus=-1,inset=[0,0,0,0],tw=null,LT=LIGHT.dawn,lt=null,base=LIGHT.dawn,ptr=[0,0],pp=[0,0],wk=0,wkT=null,play=null,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const free=([l,t,r,b])=>({fx:Math.max(.2,1-l-r),fy:Math.max(.2,1-t-b),sx:l-r,sy:b-t});
  const poseAll=(l,as)=>{const tall=l.kind==='tall',f=tall?.34:.37,w=tall?Math.max(20.8,38.5*as):Math.max(57,27*as);return{t:tall?[0,1.6,-17]:[0,2.4,-1.5],d:w/2/(Math.tan(f/2)*as),yaw:0,pitch:tall?.62:.235,f,sx:0,sy:tall?-.13:-.2,n:9}};
  const poseAt=(l,i,as,ins,o={})=>{const F=free(ins),f=.5,k=Math.tan(f/2)*2,w=o.w||9.8,h=o.h||(i===2?8:i?7.2:8),d=Math.max(w/(k*as*F.fx),h/(k*F.fy));return{t:[l.S[i][0],l.padY[i]+(i===2?3.1:i?2.55:2.95),l.S[i][1]+.3],d,yaw:o.yaw??[.16,-.2,.14,-.16,.12][i],pitch:l.kind==='tall'?.3:o.pitch??.17,f,sx:F.sx,sy:F.sy,n:l.kind==='tall'?Math.max(1,d-8.6):d*.12}};
  const lerpPose=(a,b,t)=>({t:a.t.map((v,i)=>mix(v,b.t[i],t)),d:Math.exp(mix(Math.log(a.d),Math.log(b.d),t)),yaw:mix(a.yaw,b.yaw,t),pitch:mix(a.pitch,b.pitch,t),f:mix(a.f,b.f,t),sx:mix(a.sx,b.sx,t),sy:mix(a.sy,b.sy,t),n:mix(a.n,b.n,t)});
  const want=()=>{const l=land(kind),as=W/Hh;if(mode==='all'){const p=poseAll(l,as);if(!play)return p;const F=free(inset);return{...p,d:p.d/Math.min(F.fx,F.fy)*.97,sx:F.sx,sy:F.sy+p.sy*F.fy}}return poseAt(l,focus,as,inset,play?{pitch:.15,w:9.4}:{})};
  const go=(sec=1.5)=>{goal=want();if(!pose||still||sec<=0){pose=goal;tw=null}else tw={a:pose,t:0,s:sec};wake()};
  const matrices=(o,as,sway)=>{const y=o.yaw+(sway?(mode==='all'?pp[0]*.035:Math.sin(time*.23)*.05+pp[0]*.12):0),p=o.pitch+(sway?pp[1]*.02:0),e=[o.t[0]+Math.sin(y)*Math.cos(p)*o.d,o.t[1]+Math.sin(p)*o.d,o.t[2]+Math.cos(y)*Math.cos(p)*o.d];return{e,V:mul(persp(o.f,as,Math.max(.5,o.n),o.d+140,o.sx,o.sy),look(e,o.t)),k:1/Math.tan(o.f/2)}};

  /* ---- one frame ---- */
  const I=trs(0,0,0);
  const movers=(l,draw)=>{const t=time,S=l.S,Y=l.padY,mv=still?0:1;
    const doll=(d,M,a,sw,arms)=>{draw(d.body,M);const s=[-1,1];for(const i of[0,1]){const q=arms?.[i]||[-sw*s[i],.12];draw(d.arm,mul(M,trs(s[i]*ARM[0],ARM[1],0,0,-q[0],s[i]*q[1])));if(d.leg)draw(d.leg,mul(M,trs(s[i]*LEG[0],LEG[1],0,0,-sw*s[i])))}};
    /* runners */
    [['runG',0],['runU',.5]].forEach(([k,o])=>{const a=t*.42*mv+o+.5,x=S[1][0]+Math.sin(a)*3.12,z=S[1][1]+Math.cos(a)*2.16,w=Math.sin(t*8.5+o*5),h=Math.atan2(Math.cos(a)*3.12,-Math.sin(a)*2.16);doll(l.dolls[k],trs(x,Y[1]+.05+Math.abs(Math.cos(t*8.5+o*5))*.1*mv,z,h,.14,0,1.22),0,w*.95)});
    /* walkers: how far along the trail the two of you are */
    const f=clamp(wk);let s=mix(l.from,l.to,f);if(focus>=0&&!play&&Math.abs(s-l.mid[focus])<4.1)s=l.mid[focus]-(focus===4?4.6:4.3);const step=wkT?Math.sin(t*7.5)*.6:0;[['walkG',.62],['walkU',-.62]].forEach(([k,o])=>{const q=along(l,s+o);doll(l.dolls[k],trs(q.x,l.H(q.x,q.z)+.09+(wkT?Math.abs(Math.cos(t*7.5))*.06:0),q.z,wkT?q.r:q.r*.45,0,0,1.25),0,wkT?step*(o>0?1:-1):.05)});
    /* three people wave */
    for(const k of['workG','prG','homeG']){const[i,p,,r]=l.parts[k],w=Math.sin(t*3.4+i)*.28*mv;doll(l.dolls[k],trs(S[i][0]+p[0],Y[i]+p[1],S[i][1]+p[2],r,0,0,1.25),0,0,k==='prG'?[[.95,-.15],[.1,2.65+w]]:k==='homeG'?[[.1,2.6-w],[.1,2.6+w]]:[[.1,2.65+w],[.5,.1]])}
    const[a,c,p]=l.L.lake,u=t*.07;draw(l.boat,trs(a+Math.sin(u)*p*.42,l.waterY+.08+Math.sin(t*1.3)*.03,c+(l.kind==='tall'?0:2.3)+Math.cos(u*1.3)*.6,Math.cos(u)>0?0:Math.PI,0,Math.sin(t*1.1)*.05,1.05));
    const T2=l.kind==='tall',C=T2?[[-10,2.5,-50,.8],[11,4.4,-52,.9],[0,1.2,-47,.5]]:[[-5,12.6,-27,1.2],[14,10,-28,1.4],[27,13,-29,1.1],[40,11.3,-26,1.6]];C.forEach(([x,y,z,k],i)=>draw(l.cloud,trs(x+Math.sin(t*.05+i*2)*2.4,y+base0(l),z,0,0,0,k),1));
    for(let i=0;i<6;i++){const q=t*.16+i*.33,x=(T2?1:-13)+Math.sin(q)*(T2?6:15)+i*.4,z=(T2?-40:-15)+Math.cos(q)*4;draw(l.bird,trs(x,(T2?6.5:10)+Math.sin(i*3+t*.3)*.7,z,Math.atan2(Math.cos(q)*15,-Math.sin(q)*4),0,0,T2?.8:1.15),1)}
    const g=(t*.022+.35)%1.6;if(g<1){const w=T2?17:46;draw(l.plane,trs(mix(-w,w,g),(T2?4.6:15.5)+g*(T2?1.2:2),T2?-46:-20,.0,0,.06,T2?.8:1.15),1)}};
  const base0=l=>l.kind==='tall'?-3:0;
  const along=(l,s)=>{let i=1;while(i<l.len.length-1&&l.len[i]<s)i++;const a=l.T[i-1],b=l.T[i],k=clamp((s-l.len[i-1])/(l.len[i]-l.len[i-1]||1));return{x:mix(a[0],b[0],k),z:mix(a[1],b[1],k),r:Math.atan2(b[0]-a[0],b[1]-a[1])}};
  const paint=(l,o,w,h,sway=1,tile)=>{
    const as=w/h,m=matrices(o,as,sway),full=m.V;if(tile){const[x,y,a,b]=tile;m.V=mul(new Float32Array([1/a,0,0,0,0,1/b,0,0,0,0,1,0,(1-2*x-a)/a,(1-2*y-b)/b,0,1]),m.V)}const d=nor(l.L.sun),A=LT,g=A.glow;gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);
    /* shadows follow what the camera sees */
    const r=Math.min(l.kind==='tall'?27:33,o.d*Math.tan(o.f/2)*Math.max(as,.9)*1.25+2),c=[o.t[0],o.t[1],o.t[2]-(mode==='all'&&l.kind==='tall'?0:1)],e=[c[0]+d[0]*60,c[1]+d[1]*60,c[2]+d[2]*60],lv=look(e,c),q=2*r/SH,off=pt(lv,[0,0,0]),L=mul(ortho(-r+off[0]%q,r+off[0]%q,-r+off[1]%q,r+off[1]%q,1,130),lv);
    const all=(U)=>{const u=U.u;gl.useProgram(U.p);gl.uniform1f(u.uT,still?1:time);gl.uniformMatrix4fv(u.uL,false,L);gl.uniformMatrix4fv(u.uM,false,I)};
    gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,SH,SH);gl.clear(gl.DEPTH_BUFFER_BIT);all(P.dep);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,3);gl.bindVertexArray(l.mesh.v);gl.drawArrays(gl.TRIANGLES,0,l.parts.near);movers(l,(R,M,far)=>{if(far)return;gl.uniformMatrix4fv(P.dep.u.uM,false,M);gl.drawArrays(gl.TRIANGLES,R[0],R[1])});gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);
    const hz=pt(full,[o.t[0],base0(l),l.L.mz[0]]),tallView=as<1;
    gl.depthMask(false);gl.useProgram(P.sky.p);{const u=P.sky.u;gl.uniform3fv(u.uA,A.a);gl.uniform3fv(u.uB,A.b);gl.uniform3fv(u.uC,A.c);gl.uniform3fv(u.uSc,A.sc);gl.uniform4f(u.uSn,opt.sun?.[0]??(tallView?.85:.52),opt.sun?.[1]??(tallView?.89:.83),tallView?.032:.062,1);gl.uniform1f(u.uHy,clamp(hz[1]*.5+.5-(tallView?.1:0),0,.92));gl.uniform1f(u.uStar,A.star);gl.uniform1f(u.uAsp,as);gl.uniform4f(u.uW,...(tile||[0,0,1,1]));gl.uniform1f(u.uT,time)}gl.bindVertexArray(null);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthMask(true);
    all(P.main);{const u=P.main.u;gl.uniformMatrix4fv(u.uV,false,m.V);gl.uniform3fv(u.uE,m.e);gl.uniform3fv(u.uD,d);gl.uniform3fv(u.uSun,A.sun);gl.uniform3fv(u.uSky,A.sky);gl.uniform3fv(u.uGnd,A.gnd);gl.uniform3fv(u.uFog,A.c);gl.uniform3f(u.uH,o.d,base0(l),l.kind==='tall'?-39:-13);gl.uniform1f(u.uGlow,g);gl.uniform1f(u.uTx,1/SH);
      const pts=[];l.S.forEach(([x,z],i)=>{const a=D.lamps[i],k=a.length?a.filter(v=>v[1]).length/a.length:0;pts.push(x,l.padY[i]+1.3,z+(i?3:1.3),g*((i===0?1.5:.22)+k*1.35))});pts.push(l.S[4][0],l.padY[4]+2,l.S[4][1]+.6,g*.9);gl.uniform4fv(u.uPt,pts);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,sh);gl.uniform1i(u.uSh,0);
      gl.bindVertexArray(l.mesh.v);gl.drawArrays(gl.TRIANGLES,0,l.statics);movers(l,(R,M)=>{gl.uniformMatrix4fv(u.uM,false,M);gl.drawArrays(gl.TRIANGLES,R[0],R[1])});
      if(l.lm){gl.uniformMatrix4fv(u.uM,false,I);gl.bindVertexArray(l.lm.v);gl.drawArrays(gl.TRIANGLES,0,l.lm.n)}}
    gl.useProgram(P.water.p);{const u=P.water.u;gl.uniformMatrix4fv(u.uV,false,m.V);gl.uniform3fv(u.uE,m.e);gl.uniform3fv(u.uD,d);gl.uniform3fv(u.uSun,A.sun);gl.uniform3fv(u.uA,A.a);gl.uniform3fv(u.uB,A.b);gl.uniform3fv(u.uFog,A.c);gl.uniform1f(u.uT,still?1:time);gl.uniform1f(u.uGlow,g);gl.bindVertexArray(l.water.v);gl.drawArrays(gl.TRIANGLES,0,l.water.n)}
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.useProgram(P.dots.p);{const u=P.dots.u;gl.uniformMatrix4fv(u.uV,false,m.V);gl.uniform1f(u.uT,still?3.1:time);gl.uniform1f(u.uPx,h*.5*m.k);gl.uniform1f(u.uGlow,g);gl.uniform3f(u.uHome,l.S[4][0],l.padY[4],l.S[4][1]);for(const x of[l.puffs,l.fl])if(x){gl.bindVertexArray(x.v);gl.drawArrays(gl.POINTS,0,x.n)}}
    gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(null);return m};

  /* ---- clock ---- */
  let raf=0,seen=true,lost=false,prev=0,slow=0,cap=2;
  const wake=()=>{if(!raf&&seen&&!lost&&!document.hidden)raf=requestAnimationFrame(tick)};
  const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
  const tick=now=>{raf=0;if(lost)return;const busy=tw||lt||wkT||play||mode!=='all'||Math.abs(ptr[0]-pp[0])+Math.abs(ptr[1]-pp[1])>.01;const dt=now-prev;if(!busy&&dt<31&&!first){raf=requestAnimationFrame(tick);return}
    const s=Math.min(.1,dt/1000);prev=now;time=(now-T0)/1000;const l=land(kind);if(!pose)pose=want();
    if(busy&&dt<400){slow=slow*.95+dt*.05;if(slow>42&&cap>1){cap=Math.max(1,cap-.25);slow=20;size()}}
    if(tw){tw.t+=s/tw.s;pose=lerpPose(tw.a,goal,ease(clamp(tw.t)));if(tw.t>=1)tw=null}
    if(lt){lt.t+=s/lt.s;LT=blend(lt.a,lt.b,ease(clamp(lt.t)));if(lt.t>=1)lt=null}
    if(wkT){wkT.t+=s/wkT.s;wk=mix(wkT.a,wkT.b,ease(clamp(wkT.t)));if(wkT.t>=1)wkT=null}
    pp=pp.map((v,i)=>v+(ptr[i]-v)*Math.min(1,s*3));if(play)playing(s);
    const m=paint(l,pose,cv.width,cv.height,!still);opt.frame?.(p=>{const q=pt(m.V,p);return[(q[0]*.5+.5)*W,(.5-q[1]*.5)*Hh,q[3]]},l,{mode,focus,moving:!!tw});if(first){first=0;opt.ready?.()}
    if(!still||busy)wake()};
  const size=()=>{const r=cv.getBoundingClientRect(),w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;W=w;Hh=h;dpr=Math.min(devicePixelRatio||1,cap);const a=Math.round(w*dpr),b=Math.round(h*dpr);if(cv.width!==a||cv.height!==b){cv.width=a;cv.height=b}const k=w<700&&h>w*.8?'tall':'wide';if(k!==kind||!pose){kind=k;pose=null}goal=want();if(!tw)pose=goal;wake()};
  const ro=new ResizeObserver(size);ro.observe(cv);new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;if(seen){prev=performance.now()-16;wake()}}).observe(cv);document.addEventListener('visibilitychange',()=>{prev=performance.now()-16;wake()});
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;opt.lost?.()});
  cv.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){const r=cv.getBoundingClientRect();ptr=[((e.clientX-r.left)/r.width-.5)*2,((e.clientY-r.top)/r.height-.5)*2]}});cv.addEventListener('pointerleave',()=>ptr=[0,0]);
  const sky=(k,s=1.6)=>{const b=LIGHT[k];if(still||s<=0||first){LT=b;lt=null}else lt={a:LT,b,t:0,s};wake()};
  const walkTo=(f,s)=>{if(still||s<=0){wk=f;wkT=null}else if(Math.abs(f-wk)>.0005)wkT={a:wk,b:f,t:0,s};wake()};

  /* ---- play our year: five stops, from dawn to a night of fireworks at home ---- */
  const FLY=2.6,STAY=4.2,SKY=['dawn','day','day','gold','night'];
  const stop=i=>{play.i=i;play.t=0;if(i<5){focus=i;mode='near';go(i?FLY:3.4);sky(SKY[i],FLY);walkTo(land(kind).at[i],i?FLY+.4:2.4);play.say(i)}else{mode='all';focus=-1;go(3.4);walkTo(1,3);play.say(5)}};
  const playing=s=>{play.t+=s;if(play.t>(play.i<5?FLY+STAY:7.5)){if(play.i<5)stop(play.i+1);else{const d=play.done;halt();d()}}};
  const halt=()=>{play=null;sky(base===LIGHT.night?'night':'dawn',1.2);walkTo(clamp(D.walk),1.4)};

  size();
  return{gl,size,get playing(){return!!play},get mode(){return mode},get focus(){return focus},
    set(d){const was=new Map(D.lamps.flat().map(([i,o])=>[i,o])),had=was.size>0,n=D.lamps;D={...D,...d};if(d.lamps&&JSON.stringify(n)!==JSON.stringify(d.lamps)){for(const[i,o]of d.lamps.flat())if(o&&had&&was.has(i)&&!was.get(i))lit[i]=time+.05;else if(!o)delete lit[i];for(const k in lands)lamps(lands[k])}if(d.walk!=null&&!play)walkTo(clamp(d.walk),first?0:2.2);wake()},
    theme(night){const k=night?'night':'dawn';if(LIGHT[k]!==base){base=LIGHT[k];if(!play)sky(k,first?0:.8)}},
    look(i,ins,s){inset=ins||[0,0,0,0];focus=i;mode=i<0?'all':'near';go(s)},
    play(say,done,ins){inset=ins||[0,0,0,0];wk=0;wkT=null;play={i:0,t:0,say,done};stop(0)},skip(d){if(play)stop(clamp(play.i+d,0,5))},
    end(){if(play)halt()},
    pick(x,y){const l=land(kind),m=matrices(pose,W/Hh,0);let b=-1,k=1e9;l.S.forEach(([a,c],i)=>{const p=pt(m.V,[a,l.padY[i]+1.8,c]),q=pt(m.V,[a+4.6,l.padY[i]+1.8,c]),X=(p[0]*.5+.5)*W,Y=(.5-p[1]*.5)*Hh,r=Math.abs((q[0]*.5+.5)*W-X),d=Math.hypot(X-x,Y-y);if(d<r*1.05&&d<k){k=d;b=i}});return b},
    /* a still picture at any size, for wallpapers and prints */
    shot(w,h,k,night,o={}){const keep=[cv.width,cv.height,LT,mode,time,wk,focus],l=land(k),N=Math.ceil(Math.max(w,h)/1500),c=document.createElement('canvas'),x=c.getContext('2d');c.width=w;c.height=h;
      LT=LIGHT[night?'night':'dawn'];mode='all';focus=-1;time=o.time??41.3;wk=clamp(D.walk);const p={...poseAll(l,w/h),...o.pose};p.d*=o.zoom||1;const tw2=Math.ceil(w/N),th=Math.ceil(h/N);cv.width=tw2;cv.height=th;
      for(let j=0;j<N;j++)for(let i=0;i<N;i++){paint(l,p,w,h,0,[i*tw2/w,1-(j+1)*th/h,tw2/w,th/h]);x.drawImage(cv,i*tw2,j*th)}
      const m=matrices(p,w/h,0);[cv.width,cv.height,LT,mode,time,wk,focus]=keep;T0=performance.now()-time*1000;prev=performance.now();wake();return{c,at:q=>{const z=pt(m.V,q);return[(z[0]*.5+.5)*w,(.5-z[1]*.5)*h]},l}},
    label:(l,i)=>l.kind==='tall'?[l.S[i][0]<0?5.1:-5.1,l.padY[i]+.4,l.S[i][1]-(i===2?.9:.5)]:[l.S[i][0],l.H(l.S[i][0],l.S[i][1]+10.6),l.S[i][1]+10.6],
    stats:()=>({kind,tris:Object.fromEntries(Object.entries(lands).map(([k,l])=>[k,l.mesh.n/3])),w:cv.width,h:cv.height,cap,slow:+slow.toFixed(1),lost}),land,wake}};
return{mount}})();
