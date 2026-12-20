(()=>{
 const viewer=document.getElementById('zoom'),picture=viewer.querySelector('img');
 for(const album of document.querySelectorAll('.album')){
  const controls=album.querySelectorAll('.switches button'),slides=album.querySelectorAll('.shot');
  controls.forEach((button,i)=>button.onclick=()=>{
   controls.forEach((b,j)=>{b.setAttribute('aria-pressed',String(i===j));slides[j].hidden=i!==j})
  });
  slides.forEach(slide=>slide.querySelector('button').onclick=()=>{
   const img=slide.querySelector('img');
   picture.parentElement.replaceChildren(picture,...Array.from(slide.querySelectorAll('.pin'),p=>p.cloneNode(true)));
   picture.src=img.src;picture.alt=img.alt;
   viewer.querySelector('strong').textContent=img.alt;
   viewer.showModal();picture.parentElement.parentElement.scrollTo(0,0);
  })
 }
 viewer.onclick=e=>{if(e.target===viewer)viewer.close()};
 picture.onclick=()=>picture.classList.toggle('full');
 viewer.onclose=()=>picture.classList.remove('full')
})();

;(()=>{
 const rail=document.querySelector('.guide-rail');
 if(!rail)return;
 const toggle=rail.querySelector('.topic-toggle'),items=[...rail.querySelectorAll('.jump > a[href^="#"]')];
 const sections=items.map(a=>document.getElementById(a.hash.slice(1)));
 const sublinks=items.map(a=>a.nextElementSibling?.matches('.subtopics')
   ? [...a.nextElementSibling.querySelectorAll('a')].map(link=>[link,document.getElementById(link.hash.slice(1))]) : []);
 let previous=-1,activeSub=null;
 function track(){
  const line=parseFloat(getComputedStyle(sections[0]).scrollMarginTop)+24;
  let index=0;
  sections.forEach((s,i)=>{if(s.getBoundingClientRect().top<=line)index=i});
  if(scrollY+innerHeight>=document.documentElement.scrollHeight-2)index=items.length-1;
  let sub=sublinks[index][0]?.[0] || null;
  for(const [a,topic] of sublinks[index])if(topic.getBoundingClientRect().top<=line)sub=a;
  if(previous===index && activeSub===sub)return;
  if(previous!==index){
   items[previous]?.removeAttribute('aria-current');
   items[index].setAttribute('aria-current','location');
   previous=index;
  }
  activeSub?.removeAttribute('aria-current');
  activeSub=sub;
  toggle.textContent='목차　·　'+(activeSub||items[index]).textContent;
  activeSub?.setAttribute('aria-current','location');
  const list=items[index].parentElement,box=list.getBoundingClientRect(),link=items[index].getBoundingClientRect();
  const end=activeSub?.getBoundingClientRect().bottom ?? link.bottom;
  if(link.top<box.top)list.scrollTop+=link.top-box.top;
  else if(end>box.bottom)list.scrollTop+=end-box.bottom;
 }
 const close=()=>toggle.setAttribute('aria-expanded','false');
 toggle.onclick=()=>toggle.setAttribute('aria-expanded',String(toggle.getAttribute('aria-expanded')!=='true'));
 document.addEventListener('click',e=>{if(!toggle.contains(e.target))close()});
 rail.addEventListener('keydown',e=>{if(e.key==='Escape'){close();toggle.focus()}});
 rail.addEventListener('focusout',e=>{if(!rail.contains(e.relatedTarget))close()});
 rail.classList.add('ready');
 addEventListener('scroll',track,{passive:true});
 addEventListener('resize',track);
 new ResizeObserver(track).observe(document.querySelector('.guide-body'));
 track();
})();

