import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync,readdirSync} from 'node:fs';
import {renderPage,promotions,promoStatus,url,localImage,tel,pageHref} from '../dist/render.js';

const dist=new URL('../dist/',import.meta.url);
const read=name=>readFileSync(new URL(name,dist),'utf8');
const content=()=>JSON.parse(read('content.json'));
const pages=Object.keys(pageHref);
const htmlFiles=readdirSync(dist).filter(f=>f.endsWith('.html'));
const mapStrings=(o,fn)=>Array.isArray(o)?o.map(x=>mapStrings(x,fn)):o&&typeof o==='object'?Object.fromEntries(Object.entries(o).map(([k,v])=>[k,mapStrings(v,fn)])):fn(o);
const showAll=d=>{Object.assign(d.perks.promotions[0],{status:'published',startsAt:'',endsAt:''});d.perks.membershipStatus='published';return d};
const render=(name,d)=>Object.values(renderPage(name,d)).join('\n');

test('nội dung độc hại không thành thẻ HTML hay thuộc tính',()=>{
  const payload=`x"'><img src=x onerror=alert(1)><script>alert(1)</script>`;
  const d=showAll(mapStrings(content(),()=>payload));
  for(const html of [...pages.map(p=>render(p,d)),promotions(d)]){
    assert.ok(html.includes('&lt;script&gt;'),'nội dung phải hiện ra dưới dạng chữ');
    assert.doesNotMatch(html,/<script|<img src=x/i);
    // Bỏ hết giá trị trong ngoặc kép: phần còn lại của thẻ không được có onerror.
    for(const tag of html.match(/<[a-z][^>]*>/gi))assert.doesNotMatch(tag.replace(/"[^"]*"/g,''),/\son\w+/i);
  }
});

test('link độc hại bị vô hiệu',()=>{
  for(const bad of ['javascript:alert(1)','JaVaScript:alert(1)',' java\nscript:alert(1)','data:text/html,x','vbscript:x','//evil.example','\\\\evil.example','/\\evil.example'])
    assert.equal(url(bad),'#',bad);
  for(const good of ['menu.html','uu-dai.html#tich-la','https://example.com/','tel:0382820607','#main'])assert.equal(url(good),good);
  const d=showAll(mapStrings(content(),()=>'javascript:alert(1)'));
  for(const p of pages)assert.doesNotMatch(render(p,d),/(href|src)="\s*javascript:/i);
});

test('ảnh chỉ lấy từ assets/',()=>{
  assert.ok(localImage('assets/images/hero.webp'));
  for(const bad of ['https://evil.example/a.png','//evil.example/a.png','assets/../secret','data:image/png;base64,x','',undefined])assert.equal(localImage(bad),false,String(bad));
});

test('khuyến mãi hiện đúng theo ngày',()=>{
  const now=Date.parse('2026-06-15T00:00:00+07:00'),day=d=>d+'T00:00:00+07:00';
  const status=(s,startsAt='',endsAt='')=>promoStatus({status:s,startsAt,endsAt},now);
  assert.equal(status('published'),'published');
  assert.equal(status('published',day('2026-06-01'),day('2026-07-01')),'published');
  assert.equal(status('published',day('2026-07-01')),'hidden');
  assert.equal(status('published','',day('2026-06-01')),'hidden');
  assert.equal(status('published','01/02/2026'),'hidden');
  assert.equal(status('pending'),'pending');
  assert.equal(status('pending','',day('2026-06-01')),'hidden');
  assert.equal(status('draft'),'hidden');
});

test('số gọi chỉ còn chữ số',()=>assert.equal(tel('0382 820.607'),'tel:0382820607'));

test('trang đã build không có mã nội tuyến bị CSP chặn',()=>{
  assert.equal(htmlFiles.length,pages.length+1);
  for(const f of htmlFiles){
    const html=read(f);
    for(const [,attrs,body] of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)){
      if(attrs.includes('application/ld+json'))JSON.parse(body);
      else {assert.match(attrs,/src="\/?app\.js"/,f);assert.equal(body,'',f)}
    }
    for(const tag of html.match(/<[a-z][^>]*>/gi))assert.doesNotMatch(tag.replace(/"[^"]*"/g,''),/\s(on\w+|style)=/i,f);
    for(const tag of html.match(/<a [^>]*target="_blank"[^>]*>/g)??[])assert.match(tag,/rel="noopener noreferrer"/,f);
  }
});

test('link và file nội bộ đều tồn tại',()=>{
  for(const f of htmlFiles)for(const [,ref] of read(f).matchAll(/(?:href|src)="([^"]+)"/g)){
    if(/^(https?|tel):/.test(ref))continue;
    const [path,hash]=ref.split('#');
    const name=path===''?f:path==='/'?'index.html':path.replace(/^\//,'');
    const file=existsSync(new URL(name,dist))?name:name+'.html';
    assert.ok(existsSync(new URL(file,dist)),f+' → '+ref);
    if(hash)assert.ok(read(file).includes('id="'+hash+'"'),f+' → '+ref);
  }
});

test('security header đủ và không nới lỏng',()=>{
  const h=read('_headers');
  for(const name of ['Content-Security-Policy','Strict-Transport-Security','X-Content-Type-Options','X-Frame-Options','Referrer-Policy','Permissions-Policy'])assert.match(h,new RegExp('^  '+name+': ','m'));
  assert.match(h,/default-src 'none'/);assert.match(h,/frame-ancestors 'none'/);
  assert.doesNotMatch(h,/unsafe-|\*;|https?:/);
});

test('trang biên tập không nằm trong bản public',()=>assert.deepEqual(readdirSync(dist).filter(f=>/editor/i.test(f)),[]));
