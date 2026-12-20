(()=>{
const sky=document.querySelector('.hero canvas,.dome canvas'),ctx=sky.getContext('2d'),
 sea=!!sky.closest('.hero'),motion=document.getElementById('motion'),reduce=matchMedia('(prefers-reduced-motion:reduce)');
let playing=!reduce.matches, visible=true, raf, clock=0,last=0,w,h;
const tau=Math.PI*2,{sin,cos}=Math;
function light(x,y,r,color){
 const g=ctx.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,color);g.addColorStop(1,'transparent');
 ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)
}
function dot(x,y,r){ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill()}
const points=Array.from({length:380},()=>[Math.random(),Math.random(),Math.random(),Math.random()]);
function ocean(t){
 const compact=w<=780,H=compact?h*.67:h,W=compact?H*2.199:w;
 ctx.save();ctx.translate((w-W)*.73,h-H);
 ctx.globalCompositeOperation='lighter';
 for(const [x,y,p,k] of points){
  if(y<.42){
   ctx.globalAlpha=(.52+.46*sin(2*t+23*p))*k;
   light(x*W,y*H,2+4*p,'#a6d6ff91');ctx.fillStyle='#fff4dc';dot(x*W,y*H,.9)
  }
  // Droplets leaving the crest follow a ballistic path with drag.
  let age=(k+t*(.45+p*.45))%1;
  let u=.47+x*.55,crest=.759-.54/(1+Math.exp(-16*(u-.616)));
  let px=W*(u-.045*age*(1+p)),py=H*(crest+.05*sin(30*u)-(.26+y*.34)*age+.61*age*age);
  ctx.globalAlpha=sin(age*Math.PI)*(.32+.55*p);ctx.fillStyle=x>.42?'#ffe6bc':'#bfeaff';dot(px,py,.28+k*1.14)
 }
 ctx.globalAlpha=.52+.26*sin(t*1.9);light(W*.746,H*.17,W*.055,'#ffb63e91');
 // Trace the moving foam along a breaking wave. Wind pushes spray towards shore.
 for(let j=0;j<26;j++){
  const age=(t*.24+j/26)%1;
  const drift=age*.045,weight=sin(age*Math.PI);
  ctx.lineWidth=.6+weight*.7;
  for(let k=0;k<78;k++){
   const u=.39+k*.008;
   let y=.749-.53/(1+Math.exp(-17*(u-.619)))+.021*cos(21*u)+.012*sin(35*u+age*3);
   const z=sin(60*u-6*t+j*.7)*cos(u*44+t*2);
   if(z<.05)continue;
   ctx.globalAlpha=z*weight*.43;ctx.strokeStyle=k>45?'#ffdea2':'#9bd6ff';
   const x=(u-drift+.011*sin(j*22))*W;
   y=(y-.028*weight+.066*age*age+.032*sin(j*32))*H;
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+W*.008,y-H*(.003+.003*z));ctx.stroke()
  }
 }
 // Travelling capillary waves sweep the foreground. Reflected light follows the surface slope.
 for(let i=0;i<68;i++){
  const v=i/68,z=.763+.241*v,amp=H*(.002+.009*v);
  let prev=0;
  for(let j=0;j<=180;j++){
   const x=j/180,phase=25*x-60*v-2*t;
   const y=H*z+amp*(sin(phase)+.52*cos(48*x+19*v-2.6*t)+.4*sin(x*14+t))+H*.025*sin(10*x+t*.55+v*6);
   const glint=Math.max(0,sin(phase+.7)*cos(x*75+18*v-t*2.4))**4;
   if(j&&glint>.08){
    ctx.globalAlpha=glint*(.35+.2*v);
    ctx.strokeStyle=x>.57&&x<.89?'#ffc06a':'#5199ca';ctx.lineWidth=.5+v*1.6;
    ctx.beginPath();ctx.moveTo((j-1)*W/180,prev);ctx.lineTo(x*W,y);ctx.stroke()
   }
   prev=y
  }
 }
 ctx.restore()
}
function instrument(t){
 ctx.save();ctx.translate(w/2,h*.4);ctx.globalCompositeOperation='lighter';
 const scale=h/640;
 ctx.scale(scale,scale);
 for(let i=0;i<2;i++){
  ctx.save();ctx.rotate(i?.28:-.32);ctx.scale(1,i?.39:.64);ctx.rotate(t*(i?-.14:.095));
  const R=i?450:350;
  ctx.strokeStyle='#f5b04d77';ctx.lineWidth=1.4;ctx.beginPath();ctx.arc(0,0,R,0,tau);ctx.stroke();
  for(let j=0;j<144;j++){
   ctx.rotate(tau/144);ctx.fillStyle=j%12?'#ffcc7866':'#fca632ec';
   ctx.fillRect(R+3,-.7,j%12?5:13,1.4);
   if(j%36===0){
    light(R,0,30,'#ea8721cc');
    let brass=ctx.createRadialGradient(R-4,-4,.4,R,0,11);brass.addColorStop(0,'#fffcea');brass.addColorStop(.35,'#d49842');brass.addColorStop(.9,'#351704');brass.addColorStop(1,'#ecaa54');ctx.fillStyle=brass;dot(R,0,11)
   }
  }ctx.restore()
 }
 ctx.globalAlpha=.55+.25*sin(2*t);light(0,4,94,'#065bff99');light(0,-98,58,'#ffb755bd');
 ctx.restore()
 for(const [x,y,a,b] of points.slice(0,93)){
  const k=(y+t*.045)%1;
  ctx.fillStyle='rgba(255,184,79,'+sin(k*Math.PI)*a+')';dot(x*w+sin(t+b*40)*10,(1-k)*h,b*1.4)
 }
}
function paint(){if(!w||!h)return;ctx.clearRect(0,0,w,h);(sea?ocean:instrument)(clock/1000)}
function tick(now){if(now-last>32){clock+=Math.min(80,now-last);last=now;paint()}raf=requestAnimationFrame(tick)}
function sync(){
 cancelAnimationFrame(raf);if(visible&&playing&&!document.hidden)raf=requestAnimationFrame(tick);
 document.body.classList.toggle('paused',!playing);
 if(sea)motion.textContent=playing?'Ⅱ':'▶';
 motion.setAttribute('aria-label',playing?'배경 움직임 멈추기':'배경 움직임 재생')
}
new ResizeObserver(()=>{w=sky.clientWidth;h=sky.clientHeight;const d=Math.min(1.5,devicePixelRatio);sky.width=w*d;sky.height=h*d;ctx.setTransform(d,0,0,d,0,0);paint()}).observe(sky);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(sky);
motion.onclick=()=>{playing=!playing;sync()};document.addEventListener('visibilitychange',sync);sync();
for(const item of document.querySelectorAll('.card,.gate')){
 item.onpointermove=e=>{
  const b=item.getBoundingClientRect(),x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height;
  for(const [k,v] of Object.entries({x:x*100+'%',y:y*100+'%',rx:(.5-y)*8+'deg',ry:(x-.5)*8+'deg'}))item.style.setProperty('--'+k,v)
 }
}
const root=document.documentElement;
document.querySelector('.card.pado-cube')?.addEventListener('click',e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||reduce.matches||!playing)return;
 e.preventDefault();if(root.classList.contains('leaving'))return;
 const dest=e.currentTarget.href;root.classList.add('leaving');setTimeout(()=>location.assign(dest+'?starlight'),640)
});
window.addEventListener('pageshow',()=>root.classList.remove('leaving'));
setTimeout(()=>root.classList.remove('arrival'),950);

})();

