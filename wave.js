// Draw the light trails once at display resolution. Animation only composites layers.
const c=document.querySelector('canvas'),btn=document.querySelector('#motion'),ctx=c.getContext('2d');
let W,H,sky,sea,stars,frame,elapsed=0,last=0,running=!matchMedia('(prefers-reduced-motion: reduce)').matches;
function surface(){let v=document.createElement('canvas');v.width=W;v.height=H;return v}
function shine(g,x,y,r,color){
 let a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,color);a.addColorStop(1,'transparent');g.fillStyle=a;g.fillRect(x-r,y-r,2*r,2*r)
}
function star(g,x,y,s){
 g.save();g.translate(x,y);g.scale(s,s);g.globalCompositeOperation='lighter';
 shine(g,0,0,105,'#fc9b3240');shine(g,0,0,34,'#ffc768c0');
 for(let i=0;i<4;i++){g.rotate(Math.PI/2);g.fillStyle='#ffe4a6';g.beginPath();g.moveTo(-7,0);g.quadraticCurveTo(-1,-5,0,i%2?53:36);g.quadraticCurveTo(1,-5,7,0);g.fill()}
 shine(g,0,0,15,'white');g.restore()
}
function build(){
 let d=Math.min(devicePixelRatio,1.7); W=c.width=Math.floor(c.clientWidth*d);H=c.height=Math.floor(c.clientHeight*d);
 let seed=333;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 sky=surface();sea=surface();stars=[];let g=sky.getContext('2d');g.globalCompositeOperation='lighter';
 for(let i=0;i<1900;i++){let x=rand()*W,y=rand()*H,r=rand()**5*d*1.5+.25;g.fillStyle='rgba(175,218,255,'+rand()*.7+')';g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();if(r>1.45*d)stars.push([x,y,r])}
 const mobile=c.clientWidth<780;let sx=W*(mobile?.78:.746),sy=H*(mobile?.5:.266);
 for(let j=0;j<4;j++){g.save();g.translate(sx,sy);g.rotate(-.32+j*.09);g.strokeStyle='#97dfff27';g.lineWidth=d*.7;g.beginPath();g.ellipse(0,0,H*(.39+j*.14),H*(.16+j*.092),0,.1,5.05);g.stroke();g.restore()}
 star(g,sx,sy,d*(mobile?.71:1));for(let i=0;i<12;i++)star(g,rand()*W,rand()*H,.08+rand()*.15);
 g=sea.getContext('2d');g.globalCompositeOperation='lighter';
 for(let layer=0;layer<4;layer++){
 for(let j=0;j<86;j++){
 const t=j/85,shift=layer*.054+t*.07;
 const y=u=>{let crest=Math.exp(-(((u-.73-shift+.06)/.145)**2));return H*((mobile?.85:.73)+.095*layer+t*.18+Math.sin(11*u+layer*1.7+t*2)*.091-(mobile?.23:.38)*crest*(1-t*.5)+Math.sin(26*u+t*4+layer)*.029)};
 const colors=['60,119,255','27,176,255','46,114,255','62,116,230'],col=colors[layer];
 g.lineWidth=d*(j%11===0?1.2:.55);g.strokeStyle='rgba('+col+','+(.06+.31*(1-t)**5)+')';g.beginPath();
 for(let x=0;x<W+4;x+=3)g.lineTo(x,y(x/W));g.stroke();
 for(let k=0;k<220;k++){let x=rand()*W,yy=y(x/W)+(rand()-.55)*H*.15*rand()**3;let size=d*(rand()**6*1.65+.3);g.fillStyle='rgba('+(rand()>.94?'255,183,96':col)+','+rand()*(1-t*.8)+')';g.fillRect(x,yy,size,size)}
 }}
 render()
}
function render(){
 ctx.clearRect(0,0,W,H);ctx.drawImage(sky,0,0);
 for(let [x,y,r] of stars)shine(ctx,x,y,r*6,'rgba(153,219,255,'+(.35+.32*Math.sin(x+elapsed*.001))+')');
 let dx=W*.025,dy=H*.034;ctx.drawImage(sea,dx*(Math.sin(elapsed*.00042)-1),dy*(Math.sin(elapsed*.00075)-1),W+dx*2,H+dy*2)
}
function tick(now){if(now-last>40){elapsed+=Math.min(80,now-last);last=now;render()}frame=requestAnimationFrame(tick)}
function update(){cancelAnimationFrame(frame);btn.textContent=running?'Ⅱ':'▶';btn.setAttribute('aria-label',running?'배경 움직임 멈추기':'배경 움직임 재생');if(running&&!document.hidden)frame=requestAnimationFrame(tick)}
btn.onclick=()=>{running=!running;update()};document.addEventListener('visibilitychange',update);new ResizeObserver(build).observe(c);update()
