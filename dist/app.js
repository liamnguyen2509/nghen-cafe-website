'use strict';
const $ = (s, parent=document) => parent.querySelector(s);
const esc = (v='') => String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const multiline = v => esc(v).replace(/\n/g,'<br>');
const url = (v='') => {
  let s=String(v).trim();
  if (/^(https?:\/\/|tel:|#|(?:assets\/|\.\/)|[\w-]+\.html(?:[?#].*)?$)/i.test(s)) return esc(s);
  return '#';
};
const pic = (src, alt, kind='', eager=false) => '<div class="photo '+kind+'"><img '+(eager?'fetchpriority="high"':'loading="lazy"')+' decoding="async" src="'+url(src)+'" alt="'+esc(alt)+'"></div>';
const link = (text,href,type='textlink',target='') => '<a class="'+type+'" href="'+url(href)+'" '+(target?'target="_blank" rel="noopener noreferrer"':'')+'>'+esc(text)+'</a>';
const title = (text,tag='h2',cls='')=>'<'+tag+' class="'+cls+'">'+multiline(text)+'</'+tag+'>';
const para = (text,cls='')=>'<p class="'+cls+'">'+esc(text)+'</p>';
const label = text=>para(text,'eyebrow');
const tel = v => 'tel:'+String(v??'').replace(/[^\d+]/g,'');
const page = document.body.dataset.page;
const draftMode = new URLSearchParams(location.search).get('draft')==='1';
const pageHref = {home:'index.html',story:'nghen-ke.html',ganh:'chuyen-ben-ganh.html',menu:'menu.html',stores:'cua-hang.html',perks:'uu-dai.html',join:'dong-hanh.html'};
let data;
function draftHref(href){if(!draftMode||!/^([\w-]+\.html)(#.*)?$/.test(href))return href;const [path,hash]=href.split('#');return path+'?draft=1'+(hash?'#'+hash:'')}
function brand(b){return '<a class="brand" href="'+draftHref('index.html')+'" aria-label="NGHEN - Trang chủ"><span class="wordmark">'+esc(b.name)+'</span><span class="descriptor">'+esc(b.descriptor)+'</span></a>'}
function header(d){
  const links=d.navigation.map(n=>'<a '+(pageHref[page]===n.href?'aria-current="page"':'')+' href="'+url(draftHref(n.href))+'">'+esc(n.label)+'</a>').join('');
  $('#header').innerHTML='<div class="header-inner">'+brand(d.brand)+'<nav class="desktop-nav" aria-label="Điều hướng chính">'+links+'</nav>'+link('Ghé quán',draftHref('cua-hang.html'),'btn primary desktop-cta')+'<button type="button" aria-label="Mở menu" aria-expanded="false" class="menu-toggle" aria-controls="mobile-nav"><span></span><span></span><span></span></button></div><nav class="mobile-nav" id="mobile-nav" aria-label="Điều hướng trên điện thoại" inert>'+link('Trang chủ',draftHref('index.html'),'mobile-home')+links+link('Ghé quán',draftHref('cua-hang.html'),'btn primary')+'</nav>';
  const toggle=$('.menu-toggle'), nav=$('#mobile-nav');
  const close=()=>{toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','Mở menu');nav.inert=true;document.body.classList.remove('nav-open')};
  toggle.onclick=()=>{if(toggle.getAttribute('aria-expanded')==='true')close();else {toggle.setAttribute('aria-expanded','true');toggle.setAttribute('aria-label','Đóng menu');nav.inert=false;document.body.classList.add('nav-open')}};
  document.addEventListener('keydown',e=>{if(e.key==='Escape')close()}); nav.addEventListener('click',e=>{if(e.target.closest('a'))close()});
  window.addEventListener('resize',()=>{if(innerWidth>1050)close()});
}
function footer(d){
  $('#footer').innerHTML='<div class="footer-inner"><div class="footer-slogan">'+title(d.brand.footerTitle,'p','farewell')+'<span class="swoosh"></span></div><div class="footer-brand">'+brand(d.brand)+'</div><nav aria-label="Điều hướng chân trang">'+d.navigation.map(n=>link(n.label,draftHref(n.href),'footer-link')).join('')+'</nav><div class="footer-contact"><small>Hotline</small><a class="phone" href="'+url(tel(d.brand.hotline))+'">'+esc(d.brand.hotline)+'</a>'+link('TikTok',d.brand.tiktok,'footer-link',true)+link('Facebook',d.brand.facebook,'footer-link',true)+'</div></div>';
}
function hero({text,image,labelText='',subtitle='',description='',buttons='',className='',alt=''}) {
 return '<section class="hero '+className+'"><div class="hero-copy"><div class="hero-copy-inner">'+(labelText?label(labelText):'')+title(text,'h1')+(subtitle?para(subtitle,'hero-subtitle'):'')+(description?para(description,'hero-description'):'')+buttons+'</div></div>'+pic(image,alt||text,'hero-photo arc-left',true)+'</section>';
}
function strip(v,home=false){
 return '<section class="values-strip '+(home?'olive':'rust')+' reveal"><div class="values-icon">'+pic(v.image,'Biểu tượng cánh cửa mở về quê hương','door-art')+'</div><div class="values-copy">'+title(v.title)+(home?'':para(v.description))+'</div>'+(home?'<div class="values-side"><h3>Tầm nhìn</h3>'+para(v.visionShort)+'<h3>Sứ mệnh</h3>'+para(v.mission)+'</div>':'')+'</section>';
}
function miniTimeline(items){return '<ol class="mini-timeline">'+items.map(x=>'<li><strong>'+esc(x.year)+'</strong><span>'+esc(x.label)+'</span></li>').join('')+'</ol>'}
function tiles(items,cls='',tag='h3') {return '<div class="cards '+cls+'">'+items.map(x=>'<article class="feature-card reveal">'+pic(x.image,x.name||x.title,'card-photo')+title(x.title||x.name,tag)+(x.description?para(x.description):'')+'</article>').join('')+'</div>'}
function mapLink(s,cls='textlink'){return link('Chỉ đường','https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(s.mapQuery),cls,true)}
function storeCard(s,compact=false){
 const href=draftHref('cua-hang.html#'+(s.slug||''));
 return '<article class="store-card '+(compact?'compact':'')+' reveal">'+pic(s.image,s.name,'store-photo')+'<div class="store-copy">'+title(s.name,'h3')+para(s.storyTitle||'','store-tagline')+'<p class="address"><span aria-hidden="true">⌖</span> '+esc(s.address)+'</p><div class="store-links">'+link('Đọc câu chuyện',href)+mapLink(s)+'</div></div></article>';
}
function perksTeaser(d){
 const o=d.perks;
 return '<section class="home-perks section-pad reveal"><div class="home-perks-intro">'+title(d.home.perksTitle)+para(d.home.perksDescription)+'</div><div class="perks-teaser-grid"><a class="perks-teaser-card" href="'+draftHref('uu-dai.html#khuyen-mai')+'">'+pic(o.image,'Những ly trà dành cho cuộc hẹn','teaser-photo')+'<div class="teaser-copy"><h3>Chương trình ưu đãi</h3><p>Khám phá những chương trình tại quán.</p><span class="textlink">Xem ưu đãi</span></div></a><a class="perks-teaser-card leaf-teaser" href="'+draftHref('uu-dai.html#tich-la')+'">'+pic(o.membershipImage,'Trà và cà phê cùng những chiếc lá','teaser-photo')+'<div class="teaser-copy"><h3>Tích lá thành viên</h3><p>Tích từng lá, gom từng niềm vui.</p><span class="textlink">Khám phá tích lá</span></div></a></div></section>';
}
function longStory(o){
 const a=o.longStory;
 return '<article class="founder-story section-pad reveal" id="hanh-trinh" aria-labelledby="founder-title"><div class="editorial-aside">'+label(a.label)+'<h2 id="founder-title">'+multiline(a.title)+'</h2>'+para(a.lead,'article-lead')+pic(a.image,a.imageCaption,'founder-photo')+para(a.imageCaption,'photo-caption')+'</div><div class="article-text">'+a.paragraphs.map((p,i)=>para(p,i===0?'article-opening':'')).join('')+'<blockquote class="article-quote">'+esc(a.quote)+'</blockquote>'+para(a.signature,'article-signature')+'</div></article>';
}
function storeProfile(s){
 return '<article class="store-profile reveal" id="'+esc(s.slug)+'"><figure>'+pic(s.image,s.name+' – hình ảnh minh họa','branch-photo')+'<figcaption>'+esc(s.imageCaption)+'</figcaption></figure><div class="branch-copy">'+label(s.name+' · '+s.openingDate)+title(s.storyTitle)+para(s.storySubtitle,'branch-subtitle')+'<div class="branch-paragraphs">'+s.storyParagraphs.map(p=>para(p)).join('')+'</div><div class="branch-quote">'+esc(s.storyLine)+'</div><div class="branch-details"><p><strong>Địa chỉ</strong> '+esc(s.address)+'</p><p><strong>Giờ mở cửa</strong> '+esc(s.hours)+'</p></div><div class="actions">'+mapLink(s,'btn primary')+link('Ghé xem menu',draftHref('menu.html'),'btn outline')+'</div></div></article>';
}
function promoStatus(p,now=Date.now()){
 if(p.status!=='pending'&&p.status!=='published')return 'hidden';
 const start=p.startsAt?Date.parse(p.startsAt):-Infinity,end=p.endsAt?Date.parse(p.endsAt):Infinity;
 if(p.status==='pending')return now>=end?'hidden':'pending';
 if(Number.isNaN(start)||Number.isNaN(end)||end<=start||now<start||now>=end)return 'hidden';
 return 'published';
}
function promoCard(p){
 const status=promoStatus(p);if(status==='hidden')return '';
 return '<article class="promo-card reveal">'+pic(p.image,p.title,'promo-photo')+'<div class="promo-copy">'+label(status==='published'?p.schedule||'Chương trình tại quán':'Đang cập nhật lịch áp dụng')+title(p.title,'h3')+'<strong class="promo-offer">'+esc(p.offer)+'</strong>'+para(p.description)+'<div class="promo-details">'+(p.schedule?para(p.schedule):'')+(p.scope?para(p.scope):'')+'</div><p class="promo-conditions">'+esc(p.conditions)+'</p></div></article>';
}
function perks(d){
 const o=d.perks,showRewards=o.membershipStatus!=='hidden';
 const promos=o.promotions.map(p=>promoCard(p)).filter(Boolean);
 return hero({text:o.title,labelText:o.label,subtitle:o.subtitle,description:o.description,image:o.image,className:'perks-hero',alt:'Hai ly trà trong cuộc hẹn tại quán',buttons:'<div class="actions">'+link('Xem ưu đãi','#khuyen-mai','btn primary')+link('Tích lá thành viên','#tich-la','btn outline')+'</div>'})+
 '<section class="promotions-section section-pad reveal" id="khuyen-mai">'+title(o.promotionsTitle)+para(o.promotionsDescription,'section-description')+(promos.length?'<div class="promo-grid">'+promos.join('')+'</div>':'<div class="empty-promos">'+para(o.emptyPromotions)+link('Gọi tụi mình',tel(d.brand.hotline),'textlink')+'</div>')+'</section>'+
 '<section class="membership-section" id="tich-la"><div class="membership-hero reveal">'+pic(o.membershipImage,'Trà và cà phê cùng những chiếc lá thân tình','member-photo')+'<div class="member-copy">'+label(o.membershipLabel)+title(o.membershipTitle)+para(o.membershipDescription)+link(o.membershipCta,o.membershipUrl,'btn light',true)+'</div></div><div class="member-content section-pad reveal">'+(showRewards?'<div class="reward-layout"><article class="earn-card"><p class="eyebrow">'+esc(o.earnTitle)+'</p><strong>'+esc(o.earnValue)+'</strong>'+para(o.earnDescription)+'</article><div class="rewards"><h2>'+esc(o.rewardsTitle)+'</h2><div class="reward-grid">'+o.rewards.map(r=>'<article class="reward-card"><strong>'+esc(r.points)+'</strong><h3>'+esc(r.gift)+'</h3>'+para(r.description)+'</article>').join('')+'</div></div></div>'+para(o.membershipNote,'membership-note'):'')+'<div class="member-steps"><h2>'+esc(o.stepsTitle)+'</h2><div class="step-grid">'+o.steps.map((x,i)=>'<article><span class="step-icon" aria-hidden="true">'+(i+1)+'</span><h3>'+esc(x.title)+'</h3>'+para(x.description)+'</article>').join('')+'</div></div><div class="member-cta">'+link(o.membershipCta,o.membershipUrl,'btn primary',true)+link('Hỏi tụi mình',tel(d.brand.hotline),'btn outline')+'</div></div></section>';
}
function home(d){
 const o=d.home;
 return hero({text:o.heroTitle,image:o.heroImage,subtitle:o.heroSubtitle,description:o.heroDescription,buttons:'<div class="actions">'+link('NGHEN kể',draftHref('nghen-ke.html'),'btn primary')+link('Tìm cửa hàng',draftHref('cua-hang.html'),'btn outline')+'</div>',className:'home-hero',alt:'Bạn bè trò chuyện quanh bàn gánh tại quán trà'})+
 '<section class="split home-story reveal">'+pic(o.storyImage,'Pha cà phê phin bằng tay','arc-right')+'<div class="split-copy">'+label(o.storyLabel)+title(o.storyTitle)+para(o.storyDescription)+miniTimeline(o.miniTimeline)+link('Đọc trọn hành trình',draftHref('nghen-ke.html#hanh-trinh'))+'</div></section>'+
 strip(d.values,true)+
 '<section class="split home-ganh reveal">'+pic(o.ganhImage,'Bàn gánh bằng mây tre với hai ly nước và hoa','arc-right')+'<div class="split-copy">'+label('Chuyện bên gánh')+title(o.ganhTitle)+para(o.ganhDescription)+link('Khám phá bàn gánh',draftHref('chuyen-ben-ganh.html'))+'</div></section>'+
 '<section class="home-menu section-pad reveal"><div class="section-heading"><div></div>'+link('Xem menu',draftHref('menu.html'))+'</div><div class="menu-layout">'+title(o.menuTitle,'h2')+'<div class="home-drinks">'+d.menu.featured.map(x=>'<a class="drink-card" href="'+draftHref('menu.html')+'">'+pic(x.image,x.name,'drink-photo')+'<h3>'+esc(x.name)+'</h3></a>').join('')+'</div></div></section>'+
 perksTeaser(d)+
 '<section class="home-stores section-pad reveal"><div class="store-title">'+title(o.storesTitle)+'</div><div class="home-store-grid">'+d.stores.items.map(x=>storeCard(x,true)).join('')+'</div></section>';
}
function story(d){
 const o=d.story,v=d.values;
 return hero({text:o.title,labelText:o.label,subtitle:o.subtitle,description:o.description,image:o.image,className:'story-hero',alt:'Đường ven biển Tuy Hòa trong nắng chiều',buttons:'<div class="actions">'+link('Đọc câu chuyện','#hanh-trinh','btn primary')+'</div>'})+
 longStory(o)+
 '<section class="section-pad reasons reveal">'+title(o.reasonsTitle,'h2','olive-text')+tiles(o.reasons,'reason-grid')+'</section>'+
 '<section class="section-pad story-timeline reveal">'+title(o.timelineTitle)+'<ol class="timeline">'+o.timeline.map(t=>'<li><strong>'+esc(t.date)+'</strong><span>'+esc(t.title)+'</span></li>').join('')+'</ol><div class="gallery">'+o.gallery.map((s,i)=>pic(s,['Pha cà phê','Đường phố quê nhà','Những phút giây thân tình'][i]||'Hành trình NGHEN','gallery-photo')).join('')+'</div></section>'+
 strip(v)+
 '<section class="values-detail section-pad reveal"><div class="value-columns"><article><h2>Tầm nhìn</h2>'+para(v.vision)+'</article><article><h2>Sứ mệnh</h2>'+para(v.mission)+'</article></div><div class="principles">'+v.principles.map(x=>'<span>'+esc(x)+'</span>').join('<i aria-hidden="true">·</i>')+'</div></section>'+
 '<section class="split people reveal">'+pic(o.youngImage,'Người trẻ phục vụ đồ uống','arc-right')+'<div class="split-copy">'+title(o.youngTitle)+para(o.youngDescription)+link('Chuyện bên gánh',draftHref('chuyen-ben-ganh.html'))+'</div></section>';
}
function ganh(d){
 const o=d.ganh;
 return hero({text:o.title,labelText:o.label,subtitle:o.subtitle,description:o.description,image:o.image,buttons:'<div class="actions">'+link('Ghé ngồi gánh',draftHref('cua-hang.html'),'btn primary')+'</div>',alt:'Bàn gánh quen thuộc của NGHEN'})+
 '<section class="split section-pad editorial reveal">'+pic(o.detailImage,'Bạn bè cùng nhau trò chuyện','arc-right')+'<div class="split-copy">'+title(o.detailTitle)+para(o.detailDescription)+'</div></section>'+
 strip(d.values,true)+
 '<section class="split section-pad editorial reveal">'+pic(o.teamImage,'Nhân viên trẻ chuẩn bị đồ uống','arc-right')+'<div class="split-copy">'+title(o.teamTitle)+para(o.teamDescription)+link('Đồng hành cùng NGHEN',draftHref('dong-hanh.html'))+'</div></section>';
}
function menu(d){
 const o=d.menu;
 return '<section class="menu-page section-pad"><div class="intro reveal">'+title(o.title,'h1')+'<div>'+para(o.subtitle,'hero-subtitle')+para(o.description)+'</div></div>'+tiles(o.featured,'large-cards','h2')+'<section class="menu-list reveal"><div class="section-heading"><h2>Khám phá menu</h2></div><div class="filters" role="group" aria-label="Lọc theo nhóm món"><button class="filter active" data-filter="all" aria-pressed="true">Tất cả</button>'+o.categories.map((x,i)=>'<button class="filter" data-filter="'+i+'" aria-pressed="false">'+esc(x.name)+'</button>').join('')+'</div><div class="category-grid">'+o.categories.map((x,i)=>'<article class="category" data-category="'+i+'">'+title(x.name,'h3')+'<ul>'+x.items.map(y=>'<li>'+esc(y)+'</li>').join('')+'</ul></article>').join('')+'</div>'+para(o.note,'menu-note')+'</section></section>';
}
function stores(d){
 const o=d.stores;
 return '<section class="stores-page section-pad"><div class="intro reveal">'+title(o.title,'h1')+'<div>'+para(o.subtitle,'hero-subtitle')+para(o.description)+'</div></div><div class="branch-nav">'+o.items.map(x=>link(x.name,'#'+x.slug,'btn outline')).join('')+'</div><div class="branch-list">'+o.items.map(x=>storeProfile(x)).join('')+'</div><div class="visit-band reveal">'+title('Ghé chơi nghen!')+'<div>'+para('Tụi mình luôn mong được đón bạn.')+link('Gọi '+d.brand.hotline,tel(d.brand.hotline),'btn light')+'</div></div></section>';
}
function join(d){
 const o=d.join;
 return hero({text:o.title,labelText:o.label,subtitle:o.subtitle,description:o.description,image:o.image,buttons:'<div class="actions">'+link('Liên hệ NGHEN',tel(d.brand.hotline),'btn primary')+'</div>',alt:'Những người trẻ chuẩn bị đồ uống tại quán'})+
 '<section class="section-pad join-contact reveal">'+title(o.contactTitle)+para(o.contactDescription)+link('Gọi '+d.brand.hotline,tel(d.brand.hotline),'btn primary')+'</section>'+strip(d.values,true);
}
function initAnimations(){
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(!reduce && 'IntersectionObserver' in window){
   document.documentElement.classList.add('motion');
   const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target)}}),{threshold:.1,rootMargin:'0px 0px -20px 0px'});
   document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));
 }
 requestAnimationFrame(()=>document.body.classList.add('ready'));
}
function mergeDraft(base,raw){
 if(Array.isArray(base))return Array.isArray(raw)?raw.map((v,i)=>mergeDraft(base[i]??base[0],v)):base;
 if(base&&typeof base==='object')return Object.fromEntries(Object.entries(base).map(([k,v])=>[k,mergeDraft(v,raw?.[k])]));
 return typeof raw===typeof base?raw:base;
}
function scrollToHash(){
 if(!location.hash)return;
 let id=location.hash.slice(1);try{id=decodeURIComponent(id)}catch{}
 const el=document.getElementById(id);
 if(el){el.classList.add('visible');requestAnimationFrame(()=>el.scrollIntoView({block:'start',behavior:'instant'}))}
}
async function init(){
 try {
   let d=await fetch('content.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('Không tải được nội dung');return r.json()});
   if(draftMode){try {const saved=localStorage.getItem('nghen-content-draft');if(saved){const raw=JSON.parse(saved);d=mergeDraft(d,raw);if(!raw.perks&&!d.navigation.some(x=>x.href==='uu-dai.html'))d.navigation.splice(3,0,{label:'Ưu đãi & Tích lá',href:'uu-dai.html'})}}catch(e){console.warn(e)}}
   data=d;header(d);
   $('#main').innerHTML=({home,story,ganh,menu,perks,stores,join}[page]||home)(d);
   footer(d);initAnimations();
   scrollToHash();
   if(draftMode){
     const bar=document.createElement('div');bar.className='draft-bar';bar.innerHTML='Đang xem bản nháp trên thiết bị này · <a href="editor.html">Quay lại chỉnh sửa</a>';document.body.prepend(bar);
     document.querySelectorAll('a[href$=".html"]').forEach(a=>{if(a.getAttribute('href')!=='editor.html')a.href=draftHref(a.getAttribute('href'))})
   }
   document.querySelectorAll('.filter').forEach(b=>b.addEventListener('click',()=>{
     document.querySelectorAll('.filter').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',x===b)});
     document.querySelectorAll('.category').forEach(x=>x.hidden=b.dataset.filter!=='all'&&x.dataset.category!==b.dataset.filter);
   }));
 }catch(e){$('#main').innerHTML='<section class="section-pad"><h1>Chưa tải được nội dung.</h1><p>Vui lòng thử tải lại trang.</p><button class="btn primary" onclick="location.reload()">Tải lại</button></section>';console.error(e)}
}
init();
