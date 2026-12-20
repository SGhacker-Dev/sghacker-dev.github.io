const menu=document.querySelector('#menu'),links=document.querySelector('nav');
function toggle(open){menu.setAttribute('aria-expanded',open);links.classList.toggle('open',open);menu.textContent=open?'×':'☰'}
menu.onclick=()=>toggle(!links.classList.contains('open'));
links.onclick=()=>toggle(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&links.classList.contains('open')){toggle(false);menu.focus()}});

const homeHeader=document.querySelector('.ocean header');
if(homeHeader){
 const tintHeader=()=>homeHeader.classList.toggle('scrolled',scrollY>12);
 window.addEventListener('scroll',tintHeader,{passive:true});
 tintHeader();
 homeHeader.querySelector('.main-link').addEventListener('click',()=>toggle(false));
}
