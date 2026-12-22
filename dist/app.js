'use strict';
// HTML đã được build.mjs tạo sẵn. File này chỉ thêm tương tác, cập nhật khuyến mãi theo ngày và xem bản nháp.
const $ = (s, parent=document) => parent.querySelector(s);
const page = document.body.dataset.page;
const draftMode = new URLSearchParams(location.search).get('draft')==='1';
const loadRender = () => import('./render.js');
const loadContent = () => fetch('/content.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('Không tải được nội dung');return r.json()});

function initHeader(){
  const toggle=$('.menu-toggle'), nav=$('#mobile-nav');
  const close=()=>{toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','Mở menu');nav.inert=true;document.body.classList.remove('nav-open')};
  toggle.onclick=()=>{if(toggle.getAttribute('aria-expanded')==='true')close();else {toggle.setAttribute('aria-expanded','true');toggle.setAttribute('aria-label','Đóng menu');nav.inert=false;document.body.classList.add('nav-open')}};
  document.addEventListener('keydown',e=>{if(e.key==='Escape')close()}); nav.addEventListener('click',e=>{if(e.target.closest('a'))close()});
  window.addEventListener('resize',()=>{if(innerWidth>1050)close()});
}
function initFilters(){
  const filters=document.querySelectorAll('.filter');
  filters.forEach(b=>b.addEventListener('click',()=>{
    filters.forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',x===b)});
    document.querySelectorAll('.category').forEach(x=>x.hidden=b.dataset.filter!=='all'&&x.dataset.category!==b.dataset.filter);
  }));
}
function initAnimations(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window))return;
  const items=[...document.querySelectorAll('.reveal')];
  // Phần đang nằm trong màn hình đã hiện sẵn, không ẩn đi rồi hiện lại.
  items.filter(el=>{const r=el.getBoundingClientRect();return r.top<innerHeight&&r.bottom>0}).forEach(el=>el.classList.add('visible'));
  document.documentElement.classList.add('motion');
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target)}}),{threshold:.1,rootMargin:'0px 0px -20px 0px'});
  items.filter(el=>!el.classList.contains('visible')).forEach(el=>observer.observe(el));
}
function scrollToHash(){
  if(!location.hash)return;
  let id=location.hash.slice(1);try{id=decodeURIComponent(id)}catch{}
  document.getElementById(id)?.scrollIntoView({block:'start',behavior:'instant'});
}
function mergeDraft(base,raw){
  if(Array.isArray(base))return Array.isArray(raw)?raw.map((v,i)=>mergeDraft(base[i]??base[0],v)):base;
  if(base&&typeof base==='object')return Object.fromEntries(Object.entries(base).map(([k,v])=>[k,mergeDraft(v,raw?.[k])]));
  return typeof raw===typeof base?raw:base;
}
async function showDraft(){
  const [{renderPage},content]=await Promise.all([loadRender(),loadContent()]);
  let d=content;
  const saved=localStorage.getItem('nghen-content-draft');
  if(saved){try{const raw=JSON.parse(saved);d=mergeDraft(d,raw);if(!raw.perks&&!d.navigation.some(x=>x.href==='uu-dai.html'))d.navigation.splice(3,0,{label:'Ưu đãi & Tích lá',href:'uu-dai.html'})}catch(e){console.warn(e)}}
  const html=renderPage(page,d,{draft:true});
  $('#header').innerHTML=html.header;$('#main').innerHTML=html.main;$('#footer').innerHTML=html.footer;
  const bar=document.createElement('div');bar.className='draft-bar';bar.innerHTML='Đang xem bản nháp trên thiết bị này · <a href="editor.html">Quay lại chỉnh sửa</a>';document.body.prepend(bar);
}
// Chương trình có ngày bắt đầu/kết thúc phải đúng theo thời điểm khách xem, không theo lúc build.
async function refreshPromotions(){
  const [{promotions},content]=await Promise.all([loadRender(),loadContent()]);
  const section=$('#khuyen-mai'),fresh=document.createElement('div');fresh.innerHTML=promotions(content);
  if(section&&section.textContent!==fresh.textContent)section.replaceChildren(...fresh.childNodes);
}
async function init(){
  try{
    if(draftMode)await showDraft();
    else if(page==='perks')await refreshPromotions();
  }catch(e){console.error(e)}
  initHeader();initFilters();scrollToHash();initAnimations();
}
init();
