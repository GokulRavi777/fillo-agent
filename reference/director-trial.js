// base: tiny MLP pretrained on simulated students; personal layer: 6 numbers on top, trained per student on own history
let s=7;const R=()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const N=()=>Math.sqrt(-2*Math.log(R()+1e-12))*Math.cos(6.283185*R()),S=x=>1/(1+Math.exp(-x));
const T=60;
function student(){const g=.5*N();return{k:[0,1,2,3].map(()=>g+.9*N()),h:.8+.5*N(),l:.015*R()}}
function run(st){const o=[];const n=[0,0,0,0];for(let t=0;t<T;t++){const a=Math.floor(R()*4),d=N()*.8,h=Math.floor(R()*3)/2;
 const p=S(st.k[a]+st.l*n[a]*4-d+st.h*h);n[a]++;o.push({x:[+(a==0),+(a==1),+(a==2),+(a==3),d,h],y:+(R()<p),p})}return o}
const I=6,H=16;let W=[...Array(H)].map(()=>[...Array(I+1)].map(()=>N()*.4)),V=[...Array(H+1)].map(()=>N()*.2);
function f(x){const z=W.map(w=>Math.tanh(w[I]+x.reduce((q,v,i)=>q+v*w[i],0)));return{z,o:V[H]+z.reduce((q,v,i)=>q+v*V[i],0)}}
const train=[...Array(2000)].map(()=>run(student())).flat();
for(let e=0;e<2;e++){const lr=.03/(1+e);for(let i=0;i<train.length;i++){const r=train[Math.floor(R()*train.length)],{z,o}=f(r.x),g=S(o)-r.y;for(let j=0;j<H;j++){const gz=g*V[j]*(1-z[j]**2);V[j]-=lr*g*z[j];for(let k=0;k<I;k++)W[j][k]-=lr*gz*r.x[k];W[j][I]-=lr*gz}V[H]-=lr*g}}
const phi=x=>[x[0],x[1],x[2],x[3],x[5],1],dot=(a,b)=>a.reduce((q,v,i)=>q+v*b[i],0);
function fit(hist,useBase,prior){let w=Array(6).fill(0);if(!hist.length)return w;for(let it=0;it<120;it++){const g=w.map(v=>v*prior);for(const r of hist){const e=S((useBase?r.b:-r.x[4])+dot(w,r.f))-r.y;r.f.forEach((v,i)=>g[i]+=e*v)}w=w.map((v,i)=>v-g[i]/(prior+.25*hist.length*2+.5))}return w}

// Director picks among 12 candidate gaps (4 seats x 3 help levels, random difficulty). Goal: chance of success near 0.7
const B=[5,10,20,40,60],pol=['random','starter','personal'],M={};for(const k of pol)M[k]=B.map(()=>[0,0]);
for(let q=0;q<400;q++){const st=student();for(const k of pol){const hist=[],n=[0,0,0,0];for(let t=0;t<T;t++){
 const w=k=='personal'?fit(hist,true,1.2):null;const C=[];for(let a=0;a<4;a++)for(let h=0;h<3;h++){const x=[+(a==0),+(a==1),+(a==2),+(a==3),N()*.8,h/2],b=f(x).o,fx=phi(x);C.push({x,a,b,f:fx,e:S(b+(w?dot(w,fx):0))})}
 const c=k=='random'?C[Math.floor(R()*12)]:C.reduce((m,v)=>Math.abs(v.e-.7)<Math.abs(m.e-.7)?v:m);
 const p=S(st.k[c.a]+st.l*n[c.a]*4-c.x[4]+st.h*c.x[5]);n[c.a]++;hist.push({x:c.x,b:c.b,f:c.f,y:+(R()<p)});
 const i=B.findIndex(b=>t<b);M[k][i][0]+=+(p>=.55&&p<=.85);M[k][i][1]++}}}
for(const k of pol)console.log(k.padEnd(9),M[k].map(m=>(100*m[0]/m[1]).toFixed(1)).join(' | '));
