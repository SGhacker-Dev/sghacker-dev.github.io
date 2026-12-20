const video=document.querySelector('.art video'),motion=document.getElementById('motion');
if(video){
 const update=()=>{motion.textContent=video.paused?'▶':'Ⅱ';motion.setAttribute('aria-label',video.paused?'회전 재생':'회전 일시정지')};
 video.onplay=video.onpause=update;
 motion.onclick=()=>video.paused?video.play():video.pause();
 update();
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)video.play().catch(update);
}
for(const img of document.querySelectorAll('article figure img')){
 const a=document.createElement('a');a.href=img.src;a.target='_blank';a.rel='noopener';a.title='원본 크기로 보기';img.replaceWith(a);a.append(img)
}
