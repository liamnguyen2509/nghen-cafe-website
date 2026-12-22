'use strict';
const $=s=>document.querySelector(s);
const STORAGE='nghen-content-draft';
const titles={brand:'Thương hiệu và liên hệ',navigation:'Menu điều hướng',home:'Trang chủ',values:'Tầm nhìn, sứ mệnh và giá trị',story:'NGHEN kể',ganh:'Chuyện bên gánh',menu:'Menu đồ uống',stores:'Cửa hàng',perks:'Ưu đãi & Tích lá',join:'Đồng hành'};
const names={name:'Tên',descriptor:'Dòng chữ dưới logo',hotline:'Hotline',footerTitle:'Thông điệp chân trang',tiktok:'Link TikTok',facebook:'Link Facebook',label:'Nhãn',href:'Đường dẫn',heroTitle:'Tiêu đề chính',heroSubtitle:'Tiêu đề phụ',heroDescription:'Mô tả chính',heroImage:'Ảnh chính',storyLabel:'Nhãn câu chuyện',storyTitle:'Tiêu đề câu chuyện',storyDescription:'Mô tả câu chuyện',storyImage:'Ảnh câu chuyện',miniTimeline:'Mốc thời gian ngắn',year:'Năm',ganhTitle:'Tiêu đề bàn gánh',ganhDescription:'Mô tả bàn gánh',ganhImage:'Ảnh bàn gánh',menuTitle:'Tiêu đề menu',storesTitle:'Tiêu đề cửa hàng',title:'Tiêu đề',description:'Mô tả',image:'Ảnh',vision:'Tầm nhìn',visionShort:'Tầm nhìn ngắn',mission:'Sứ mệnh',principles:'Giá trị cốt lõi',subtitle:'Tiêu đề phụ',reasonsTitle:'Tiêu đề lý do trở về',reasons:'Lý do trở về',timelineTitle:'Tiêu đề hành trình',timeline:'Các mốc hành trình',date:'Ngày',gallery:'Bộ ảnh hành trình',youngTitle:'Tiêu đề người trẻ',youngDescription:'Mô tả người trẻ',youngImage:'Ảnh người trẻ',detailTitle:'Tiêu đề câu chuyện',detailDescription:'Nội dung câu chuyện',detailImage:'Ảnh minh hoạ',teamTitle:'Tiêu đề đội ngũ',teamDescription:'Nội dung đội ngũ',teamImage:'Ảnh đội ngũ',featured:'Món nổi bật',category:'Nhóm món',categories:'Nhóm thực đơn',items:'Danh sách',note:'Ghi chú',address:'Địa chỉ',mapQuery:'Địa chỉ tìm trên bản đồ',hours:'Giờ mở cửa',contactTitle:'Tiêu đề liên hệ',contactDescription:'Mô tả liên hệ'};
Object.assign(names,{perksTitle:'Tiêu đề ưu đãi trang chủ',perksDescription:'Mô tả ưu đãi trang chủ',longStory:'Bản kể dài người sáng lập',lead:'Lời mở đầu',paragraphs:'Các đoạn trong bài viết',imageCaption:'Chú thích hình ảnh',quote:'Thông điệp nổi bật',signature:'Dòng ký tên / nguồn câu chuyện',slug:'Mã chi nhánh (không dấu, không khoảng trắng)',openingDate:'Ngày khai trương',storySubtitle:'Thông điệp riêng chi nhánh',storyParagraphs:'Các đoạn kể chuyện chi nhánh',storyLine:'Lời hẹn của chi nhánh',promotionsTitle:'Tiêu đề chương trình ưu đãi',promotionsDescription:'Giới thiệu ưu đãi',emptyPromotions:'Nội dung khi chưa có chương trình',promotions:'Danh sách chương trình khuyến mãi',offer:'Nội dung ưu đãi',schedule:'Lịch áp dụng',scope:'Chi nhánh / phạm vi',conditions:'Điều kiện áp dụng',status:'Trạng thái chương trình',startsAt:'Bắt đầu (ISO, có +07:00)',endsAt:'Kết thúc (ISO, có +07:00)',membershipLabel:'Nhãn thành viên',membershipTitle:'Tiêu đề tích lá',membershipDescription:'Giới thiệu tích lá',membershipImage:'Ảnh thành viên',membershipUrl:'Link đăng ký thành viên',membershipCta:'Tên nút đăng ký',membershipStatus:'Hiện mức tích và đổi lá',earnTitle:'Tiêu đề cách tích lá',earnValue:'Tỷ lệ tích lá',earnDescription:'Điều kiện tích lá',rewardsTitle:'Tiêu đề đổi lá',rewards:'Phần quà',points:'Số lá',gift:'Quà tặng',stepsTitle:'Tiêu đề hướng dẫn',steps:'Các bước tích lá',membershipNote:'Lưu ý quyền lợi thành viên'});
let original,current;
const clone=x=>JSON.parse(JSON.stringify(x));
function status(s){$('#status').textContent=s}
function save(){try{localStorage.setItem(STORAGE,JSON.stringify(current));status('Đã lưu bản nháp trên thiết bị')}catch(e){status('Không lưu được bản nháp. Hãy xuất file để giữ thay đổi.')}}
function el(tag,cls,text){let e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e}
const groupName=(key)=>names[key]||titles[key]||key;
function blank(v){if(Array.isArray(v))return [];if(v&&typeof v==='object')return Object.fromEntries(Object.entries(v).map(([k,x])=>[k,blank(x)]));return ''}
function get(path,obj=current){return path.reduce((x,k)=>x?.[k],obj)}
function set(path,v){get(path.slice(0,-1))[path.at(-1)]=v;save()}
const ISO_DATE=/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?(Z|[+-]\d{2}:\d{2})$/;
function dateError(promo,key){
 const v=promo?.[key];if(!v)return '';
 if(!ISO_DATE.test(v)||Number.isNaN(Date.parse(v)))return 'Ngày chưa đúng dạng. VD: 2027-01-01T00:00:00+07:00';
 if(key==='endsAt'&&promo.startsAt&&Date.parse(v)<=Date.parse(promo.startsAt))return 'Ngày kết thúc phải sau ngày bắt đầu.';
 return '';
}
function checkDates(){document.querySelectorAll('.date-error').forEach(x=>x.check())}
const dateProblems=()=>(current.perks?.promotions||[]).filter(p=>dateError(p,'startsAt')||dateError(p,'endsAt')).length;
function field(v,path,key){
 if(Array.isArray(v)){
  const g=el('div','edit-group'),h=el('h3','',groupName(key)),a=el('div','edit-array');
  g.append(h,a);
  v.forEach((item,i)=>{const row=el('div','array-row');const f=render(item,[...path,i],key+' '+(i+1));const remove=el('button','array-remove','Xóa');remove.type='button';remove.onclick=()=>{if(confirm('Xóa mục này?')){v.splice(i,1);save();renderAll()}};row.append(f,remove);a.append(row)});
  const sample=v[0]??get(path,original)?.[0]??'';
  const add=el('button','array-add','+ Thêm mục');add.type='button';add.onclick=()=>{const item=blank(sample);if(key==='promotions'&&item&&typeof item==='object')item.status='draft';v.push(item);save();renderAll()};a.append(add);return g;
 }
 if(v&&typeof v==='object'){const group=el('div','edit-group');group.append(el('h3','',groupName(key)),render(v,path,key));return group;}
 const long=String(v).length>70||String(v).includes('\n')||/description|mission|vision|subtitle|paragraphs|conditions|note/i.test(key);
 const wrap=el('label','edit-field'+(long?' long':''));
 wrap.append(el('span','',groupName(key)));
 const options=key==='status'?[['pending','Đang cập nhật lịch (chưa xác nhận)'],['published','Công bố (theo ngày bắt đầu/kết thúc)'],['draft','Bản nháp (ẩn khỏi website)']]:key==='membershipStatus'?[['preview','Hiện mức tích lá với ghi chú chính sách'],['published','Hiện mức tích lá đã xác nhận'],['hidden','Ẩn số lá, chỉ giới thiệu đăng ký']]:null;
 const input=el(options?'select':long?'textarea':'input');
 if(options){options.forEach(([val,label])=>{const option=el('option','',label);option.value=val;input.append(option)})}
 input.setAttribute('aria-label',groupName(key));input.value=v??'';if(!options){if(long)input.rows=String(v).length>230?6:3;else input.type='text'}
 if(key==='startsAt'||key==='endsAt')input.placeholder='VD: 2027-01-01T00:00:00+07:00';
 const image=/image$|^gallery/i.test(key)||/\.(webp|jpg|png|jpeg|avif)(\?|$)/i.test(v);
 if(image){const preview=el('img');preview.alt='Xem trước ảnh';preview.loading='lazy';const hint=el('span','image-error');const show=()=>{const ok=/^assets\/(?!.*\.\.)[\w./-]+$/.test(input.value);preview.hidden=!ok;if(ok)preview.src=input.value;else preview.removeAttribute('src');hint.textContent=ok?'':'Ảnh phải nằm trong assets/images/, tên file không dấu và không có khoảng trắng.'};show();wrap.append(preview,hint);input.onchange=show}
 input.oninput=()=>{set(path,input.value);checkDates()};wrap.append(input);
 if(key==='startsAt'||key==='endsAt'){
  const error=el('span','date-error');error.setAttribute('role','alert');
  error.check=()=>{const text=dateError(get(path.slice(0,-1)),key);if(error.textContent!==text)error.textContent=text;input.setAttribute('aria-invalid',String(!!text))};
  error.check();wrap.append(error);
 }
 return wrap;
}
function render(v,path,key){
 if(!v||typeof v!=='object'||Array.isArray(v))return field(v,path,key);
 const box=el('div','editor-fields');
 Object.entries(v).forEach(([k,x])=>box.append(field(x,[...path,k],k)));return box;
}
function renderAll(){
 const form=$('#editor-form');const opened=[...form.querySelectorAll('details[open]')].map(x=>x.dataset.key);form.replaceChildren();
 Object.entries(current).forEach(([k,v])=>{const details=el('details');details.dataset.key=k;details.open=opened.length?opened.includes(k):k==='home';details.append(el('summary','',titles[k]||k));details.append(render(v,[k],k));form.append(details)});
}
function mergeDraft(base,raw){
 if(Array.isArray(base))return Array.isArray(raw)?raw.map((v,i)=>mergeDraft(base[i]??base[0],v)):base;
 if(base&&typeof base==='object')return Object.fromEntries(Object.entries(base).map(([k,v])=>[k,mergeDraft(v,raw?.[k])]));
 return typeof raw===typeof base?raw:base;
}
function migrate(raw){const updated=mergeDraft(original,raw);if(!raw.perks&&!updated.navigation.some(x=>x.href==='uu-dai.html'))updated.navigation.splice(3,0,{label:'Ưu đãi & Tích lá',href:'uu-dai.html'});return updated}
function valid(candidate,model){
 if(typeof model==='string')return typeof candidate==='string';
 if(Array.isArray(model))return Array.isArray(candidate)&&candidate.every(x=>model.length?valid(x,model[0]):true);
 if(model&&typeof model==='object')return candidate&&typeof candidate==='object'&&!Array.isArray(candidate)&&Object.keys(model).every(k=>valid(candidate[k],model[k]));
 return typeof candidate===typeof model;
}
(async()=>{
 try{original=await fetch('content.json',{cache:'no-cache'}).then(r=>r.json());current=clone(original);const draft=localStorage.getItem(STORAGE);if(draft){try{const parsed=JSON.parse(draft);current=valid(parsed,original)?parsed:migrate(parsed)}catch{}}renderAll();status(draft?'Đã tải bản nháp':'Nội dung hiện hành');
 $('#preview').onclick=()=>{save();window.open('index.html?draft=1','_blank','noopener')};
 $('#export').onclick=()=>{const blob=new Blob([JSON.stringify(current,null,2)+'\n'],{type:'application/json;charset=utf-8'});const u=URL.createObjectURL(blob);const a=el('a');a.href=u;a.download='content.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1500);const bad=dateProblems();status(bad?'Đã xuất, nhưng '+bad+' chương trình có ngày sai':'Đã xuất content.json')};
 $('#reset').onclick=()=>{if(confirm('Khôi phục nội dung từ file đã triển khai? Bản nháp sẽ bị xóa.')){current=clone(original);localStorage.removeItem(STORAGE);renderAll();status('Đã khôi phục nội dung gốc')}};
 $('#import').onchange=async e=>{try{const file=e.target.files[0];if(!file)return;const obj=JSON.parse(await file.text());if(!obj||typeof obj!=='object'||!obj.brand||!obj.home)throw Error('Cấu trúc JSON không phù hợp.');current=valid(obj,original)?obj:migrate(obj);save();renderAll();status('Đã nhập nội dung mới')}catch(e){status(e.message||'Không thể đọc tệp')}finally{$('#import').value=''}};
 }catch(e){status('Không tải được nội dung. Hãy thử tải lại trang.');console.error(e)}
})();
