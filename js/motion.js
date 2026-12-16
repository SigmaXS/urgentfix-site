const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const up=document.querySelector('#up');
function syncUp(){
 up.hidden=scrollY<innerHeight || !!document.activeElement.closest('form');
 up.setAttribute('aria-label',document.documentElement.lang==='ro'?'Sus':'Наверх');
}
up.onclick=()=>window.scrollTo({top:0,behavior:reduced.matches?'instant':'smooth'});
for(const event of ['scroll','resize','focusin','focusout'])window.addEventListener(event,syncUp,{passive:true});
syncUp();
document.querySelectorAll('.lang-btn').forEach(btn=>btn.addEventListener('click',()=>{
 if(!reduced.matches && !btn.classList.contains('active')){
  document.querySelectorAll('[data-i18n]').forEach(el=>{
   const rect=el.getBoundingClientRect();
   if(rect.bottom>0&&rect.top<innerHeight)el.animate([{opacity:.45},{opacity:1}],{duration:300});
  });
 }
}));
const observer=new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries)if(isIntersecting){
  target.classList.add('in-view');
  setTimeout(()=>target.style.transitionDelay='0s',850);
  observer.unobserve(target);
 }
},{threshold:.04});
window.addEventListener('DOMContentLoaded',()=>{document.querySelectorAll('#reviews-grid>div').forEach((el,i)=>{
 el.classList.remove('in-view');
 el.style.transitionDelay=(i*85)+'ms';
 observer.observe(el);
});
document.querySelectorAll('.group[data-animate],.service-panel>div').forEach(el=>observer.observe(el));
});if(reduced.matches)document.querySelectorAll('video').forEach(v=>{v.autoplay=false;v.pause();v.controls=true});
