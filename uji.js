// Uji tiap kontrol di tiap bab: titik klik tidak tertutup, dan klik menghasilkan efek
globalThis.ujiSemua=async(efek,pilih)=>{
const q=(s,e=document)=>e.querySelector(s),qa=(s,e=document)=>[...e.querySelectorAll(s)],sl=ms=>new Promise(r=>setTimeout(r,ms));
document.documentElement.style.scrollBehavior='auto';
const gaya=document.createElement('style');gaya.textContent='*,*::before,*::after,::details-content{transition:none!important;animation:none!important}';
const g2=document.createElement('style');g2.textContent='::details-content{transition:none!important}*{transition:none!important}';document.head.append(gaya,g2);
const tampak=e=>e.checkVisibility({visibilityProperty:true,opacityProperty:false})&&e.getClientRects().length;
const R={lebar:innerWidth,diuji:0,jenis:{},tertutup:[],mati:[]};
const nama=(e,s)=>s+' › '+(e.id||e.className||e.tagName)+' "'+(e.getAttribute('aria-label')||e.textContent).trim().slice(0,24)+'"';
const kena=(e,s)=>{e.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
const r=e.getClientRects()[0],p=[[.5,.5],[.08,.2],[.92,.2],[.08,.8],[.92,.8]],luput=p.filter(([x,y])=>{const t=document.elementFromPoint(r.left+r.width*x,r.top+r.height*y);return !t||!(e===t||e.contains(t))});
R.diuji++;const j=e.matches('.salin')?'salin':e.matches('.coba')?'jalankan':e.matches('.ubah,.ulang')?'ubah':e.matches('textarea')?'editor':e.closest('.cepat')?'tabel cepat':e.closest('.kuis')?'kuis':e.matches('summary')?'jawaban':e.closest('.antar')?'pindah bab':e.closest('nav')?'daftar bab':e.closest('.video')?'video':e.closest('.alat')?'peraga':'tautan/lain';R.jenis[j]=(R.jenis[j]||0)+1;
if(luput.length)R.tertutup.push(nama(e,s)+' '+luput.length+'/5')};
const hp=getComputedStyle(q('#buka')).display!=='none';
for(const s of qa('main>section')){if(pilih&&!pilih(s.id))continue;location.hash='#'+s.id;await sl(50);
if(s.hidden){R.mati.push('bab tidak terbuka '+s.id);continue}
for(const d of qa('details',s))d.open=false;
for(const x of qa('summary',s)){kena(x,s.id);x.click();if(!x.parentNode.open)R.mati.push(nama(x,s.id))}
await sl(20);
for(const e of qa('a[href],button,input,textarea,video',s).filter(tampak))kena(e,s.id);
if(s===q('main>section'))for(const e of qa('header a,header button').filter(tampak))kena(e,'beranda');
if(efek){for(const b of qa('.kuis button',s)){b.click();if(b.getAttribute('aria-expanded')!=='true'||!tampak(b.nextElementSibling))R.mati.push(nama(b,s.id))}
for(const b of qa('.salin',s)){b.click();const t=performance.now();while(b.textContent==='Salin'&&performance.now()-t<1500)await sl(10);if(b.textContent==='Salin')R.mati.push(nama(b,s.id))}
const selesai=async b=>{const t=performance.now();do await sl(4);while(b.getAttribute('aria-busy')==='true'&&performance.now()-t<25000)};
// Contoh: hasil tombol Jalankan harus persis sama dengan hasil dari build
for(const k of qa('figure.sql:not(.tulis,.papan)',s)){const b=q('.coba',k);if(!b)continue;const lama=q('.isian',k).innerHTML,u=q('.ubah',k);b.click();await selesai(b);R.contoh=(R.contoh||0)+1;
if(!/^(Hasil, baru|Pesan error)/.test(q('.hasil b',k).textContent)||q('.isian',k).innerHTML!==lama)R.mati.push('hasil berbeda '+nama(b,s.id));
u.click();const a=q('textarea',k);if(!a||!tampak(a))R.mati.push(nama(u,s.id));else{a.value='SELECT 41+1 AS x;';b.click();await selesai(b);if(!/42/.test(q('.isian',k).textContent))R.mati.push('ubah tidak berpengaruh '+s.id)}
u.click();if(q('textarea',k)||!tampak(q('pre',k))||q('.isian',k).innerHTML!==lama)R.mati.push('batal ubah '+s.id)}
// Latihan: jawaban resmi harus dinilai benar, query lain harus dinilai belum
for(const k of qa('.tulis',s)){const b=q('.coba',k),a=q('textarea',k);R.latihan=(R.latihan||0)+1;b.click();await selesai(b);if(!/Belum ada query/.test(q('.hasil b',k).textContent))R.mati.push('kosong '+s.id);
a.value='SELECT 1;';b.click();await selesai(b);if(q('.nilai',k).classList.contains('ya'))R.mati.push('salah dinilai benar '+s.id);
a.value=q(`#${k.id}~details:not(.skema) pre`).textContent;b.click();await selesai(b);if(!q('.nilai',k).classList.contains('ya'))R.mati.push('jawaban dinilai salah '+s.id+': '+q('.nilai',k).textContent);
a.value='';q('.hasil',k).hidden=true}
for(const k of qa('.papan',s)){const b=q('.coba',k),a=q('textarea',k),isi=()=>q('.isian',k).textContent;
for(const c of qa('.cepat button',s)){c.click();await selesai(b);if(!/baris/.test(isi()))R.mati.push(nama(c,s.id))}
a.value='DELETE FROM pegawai;';b.click();await selesai(b);a.value='SELECT COUNT(*) FROM pegawai;';b.click();await selesai(b);if(!/\)0/.test(isi()))R.mati.push('papan tidak menyimpan');
q('.ulang',k).click();await selesai(b);b.click();await selesai(b);if(!/\)5/.test(isi()))R.mati.push('kembalikan data gagal');a.value=''}
for(const a of qa('.antar a',s)){a.click();await sl(20);if(location.hash!==a.hash||q(a.hash).hidden)R.mati.push(nama(a,s.id));location.hash='#'+s.id;await sl(20)}}}
for(const s of qa('main>section')){location.hash='#'+s.id;await sl(15);const w=document.documentElement.scrollWidth;if(w>innerWidth)R.mati.push(s.id+' melebar '+w)}
if(hp)q('#buka').click();await sl(30);
for(const g of qa('.grup>button')){if(g.getAttribute('aria-expanded')!=='true')g.click()}
await sl(30);
for(const e of qa('nav a,nav button,nav input').filter(tampak))kena(e,'daftar');
if(efek)for(const c of qa('.cek')){const a=c.getAttribute('aria-pressed');c.click();if(c.getAttribute('aria-pressed')===a)R.mati.push(nama(c,'daftar'));c.click()}
if(efek)for(const a of qa('.brs a')){if(hp&&q('#buka').getAttribute('aria-expanded')!=='true')q('#buka').click();a.click();await sl(20);if(location.hash!==a.hash||q(a.hash).hidden)R.mati.push(nama(a,'daftar'))}
gaya.remove();g2.remove();R.tertutup=R.tertutup.slice(0,25);R.mati=R.mati.slice(0,25);return R};
