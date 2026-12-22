// Tạo HTML tĩnh, sitemap.xml, robots.txt và 404.html trong dist/ từ dist/content.json và site.config.json.
// Chạy: node build.mjs   (Node 22 trở lên, không cần cài thư viện)
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {renderPage,esc,tel,localImage} from './dist/render.js';

const root=new URL('./',import.meta.url);
const read=p=>JSON.parse(readFileSync(new URL(p,root),'utf8'));
const write=(name,text)=>writeFileSync(new URL('dist/'+name,root),text);
const site=read('site.config.json'),data=read('dist/content.json');
// Dừng sớm nếu ảnh sai đường dẫn, thay vì đưa ảnh hỏng lên website.
const badImages=[];
(function check(value,path){
  if(Array.isArray(value))value.forEach((v,i)=>check(v,path+'['+i+']'));
  else if(value&&typeof value==='object')Object.entries(value).forEach(([k,v])=>check(v,path?path+'.'+k:k));
  else if(/(image|gallery\[\d+\])$/i.test(path)&&!(localImage(value)&&existsSync(new URL('dist/'+value,root))))badImages.push(path+' = "'+value+'"');
})(data,'');
if(badImages.length){console.error('Ảnh trong content.json phải là file có sẵn trong dist/assets/:\n- '+badImages.join('\n- '));process.exit(1)}

const base=site.siteUrl.replace(/\/+$/,'');
const cleanPath=file=>file==='index.html'?'/':'/'+file.replace(/\.html$/,'');

// Hosting phục vụ /menu thay cho /menu.html, nên link trong trang trỏ thẳng tới địa chỉ gọn để khỏi chuyển hướng.
const cleanLinks=html=>html.replace(/href="([\w-]+\.html)(#[^"]*)?"/g,(_,file,hash='')=>'href="'+cleanPath(file)+hash+'"');
const rootAssets=html=>html.replace(/(src|href)="(assets\/|style\.css|app\.js)/g,'$1="/$2');

function openingHours(store){
  const m=/^\s*(\d{1,2}:\d{2})\s*[–—-]\s*(\d{1,2}:\d{2})\s*$/.exec(store.hours);
  if(!m){console.warn('Bỏ qua giờ mở cửa trong dữ liệu Google, không đọc được: '+store.name+' "'+store.hours+'"');return {}}
  return {openingHoursSpecification:{'@type':'OpeningHoursSpecification',dayOfWeek:['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],opens:m[1].padStart(5,'0'),closes:m[2].padStart(5,'0')}};
}
const phone=tel(data.brand.hotline).slice(4).replace(/^0/,'+84');
const org={'@type':'Organization','@id':base+'/#organization',name:site.siteName,alternateName:'NGHEN',url:base+'/',logo:base+'/assets/icon-512.png',telephone:phone};
const stores=data.stores.items.map(s=>({
  '@type':'CafeOrCoffeeShop','@id':base+'/cua-hang#'+s.slug,name:s.name,url:base+'/cua-hang#'+s.slug,telephone:phone,
  address:{'@type':'PostalAddress',streetAddress:s.address.replace(new RegExp(',\\s*'+site.locality+'.*$'),''),addressLocality:site.locality,addressCountry:site.country},
  ...openingHours(s),
  hasMap:'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(s.mapQuery),
  hasMenu:base+'/menu',parentOrganization:{'@id':org['@id']}
}));
function structuredData(name,p){
  const graph=[org];
  if(name==='home')graph.push({'@type':'WebSite','@id':base+'/#website',name:site.siteName,url:base+'/',inLanguage:'vi',publisher:{'@id':org['@id']}});
  else graph.push({'@type':'BreadcrumbList',itemListElement:[[site.pages.home.breadcrumb,'/'],[p.breadcrumb,cleanPath(p.file)]].map(([label,path],i)=>({'@type':'ListItem',position:i+1,name:label,item:base+path}))});
  if(name==='home'||name==='stores')graph.push(...stores);
  return JSON.stringify({'@context':'https://schema.org','@graph':graph}).replace(/</g,'\\u003c');
}
function documentHtml(name,{title,description,meta}){
  const html=renderPage(name,data);
  return `<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${meta}
<meta name="theme-color" content="#f7ecd7">
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="assets/apple-touch-icon.png">
<link rel="preload" as="font" type="font/woff" crossorigin href="assets/fonts/Fraunces_700Bold.woff">
<link rel="stylesheet" href="style.css">
<script defer src="app.js"></script>
</head>
<body data-page="${name}"><a href="#main" class="skip">Bỏ qua đến nội dung</a><header id="header">${cleanLinks(html.header)}</header>
<main id="main" tabindex="-1">${cleanLinks(html.main)}</main>
<footer id="footer">${cleanLinks(html.footer)}</footer></body>
</html>
`;
}

for(const [name,p] of Object.entries(site.pages)){
  const url=base+cleanPath(p.file),share='assets/share/'+p.file.replace('.html','.jpg');
  if(!existsSync(new URL('dist/'+share,root)))throw Error('Thiếu ảnh chia sẻ dist/'+share);
  const og={'og:type':'website','og:locale':'vi_VN','og:site_name':site.siteName,'og:title':p.title,'og:description':p.description,'og:url':url,'og:image':base+'/'+share,'og:image:width':'1200','og:image:height':'630','og:image:alt':p.title};
  const meta=[`<link rel="canonical" href="${esc(url)}">`,
    ...Object.entries(og).map(([k,v])=>`<meta property="${k}" content="${esc(v)}">`),
    '<meta name="twitter:card" content="summary_large_image">',
    `<script type="application/ld+json">${structuredData(name,p)}</script>`].join('\n');
  write(p.file,documentHtml(name,{...p,meta}));
}
// Trang 404 có thể mở ở địa chỉ nhiều cấp nên mọi đường dẫn phải bắt đầu từ gốc.
write('404.html',rootAssets(documentHtml('notfound',{title:'Không tìm thấy trang | '+site.siteName,description:'Trang bạn tìm không còn hoặc đã đổi địa chỉ.',meta:'<meta name="robots" content="noindex">'})));
write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+Object.values(site.pages).map(p=>'  <url><loc>'+esc(base+cleanPath(p.file))+'</loc></url>').join('\n')+'\n</urlset>\n');
write('robots.txt','User-agent: *\nAllow: /\n\nSitemap: '+base+'/sitemap.xml\n');
console.log('Đã tạo '+Object.keys(site.pages).length+' trang, 404.html, sitemap.xml, robots.txt cho '+base);
