const menu=document.querySelector('#menu'),links=document.querySelector('nav');
function toggle(open){menu.setAttribute('aria-expanded',open);links.classList.toggle('open',open);menu.textContent=open?'×':'☰'}
menu.onclick=()=>toggle(!links.classList.contains('open'));
links.onclick=()=>toggle(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&links.classList.contains('open')){toggle(false);menu.focus()}});
