// Dipakai bersama oleh build.py (lewat node) dan halaman, supaya hasil yang tercetak sama dengan hasil tombol Jalankan.
function jalankan(db,sql,maks=200){
const o=[];
try{for(const st of db.iterateStatements(sql)){
const kol=st.getColumnNames(),baris=[];let n=0;
while(st.step()){if(kol.length){if(n<maks)baris.push(st.get().map(v=>v instanceof Uint8Array?"x'"+[...v].map(b=>b.toString(16).padStart(2,'0')).join('')+"'":typeof v==='number'&&!Number.isInteger(v)?+v.toPrecision(15):v));n++}}
const t=st.getSQL().replace(/--[^\n]*|\/\*[\s\S]*?\*\//g,' ').trim(),kata=(t.match(/^\w+/)||[''])[0].toUpperCase();
if(kol.length)o.push({kol,baris,n});
else{const ubah=/^(INSERT|UPDATE|DELETE|REPLACE)$/.test(kata)?kata:kata==='WITH'?(t.match(/\b(INSERT|UPDATE|DELETE)\b/i)||[''])[0].toUpperCase():'';
if(ubah)o.push({pesan:ubah+': '+db.getRowsModified()+' baris'});
else if(kata&&kata!=='PRAGMA')o.push({pesan:(/^(CREATE|DROP|ALTER)$/.test(kata)?(t.match(/^\w+(\s+(TEMP|TEMPORARY|UNIQUE))?\s+\w+/i)||[kata])[0].toUpperCase().replace(/\s+/g,' '):kata)+': berhasil'})}
}}catch(e){o.push({galat:e.message})}
return o}
const aman=t=>String(t).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'})[c]);
function gambarHasil(o){
if(!o.length)return '<p class="info">Tidak ada perintah yang dijalankan.</p>';
return o.map(h=>h.galat!==undefined?`<p class="galatnya">Error: ${aman(h.galat)}</p>`:h.pesan?`<p class="info">${h.pesan}</p>`:
`<div class="scroll" tabindex="0" role="region" aria-label="Tabel hasil"><table><thead><tr>${h.kol.map((k,i)=>`<th${h.baris.length&&h.baris.every(r=>r[i]===null||typeof r[i]==='number')&&h.baris.some(r=>r[i]!==null)?' class="a"':''}>${aman(k)}</th>`).join('')}</tr></thead><tbody>${h.baris.map(r=>`<tr>${r.map(v=>v===null?'<td class="nol">NULL</td>':typeof v==='number'?`<td class="a">${v}</td>`:`<td>${aman(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="info">${h.n} baris${h.n>h.baris.length?`, ditampilkan ${h.baris.length} yang pertama`:''}</p>`).join('')}
// Cocokkan tabel terakhir. Urutan baris hanya dihitung kalau jawabannya memakai ORDER BY di tingkat terluar.
function bandingkan(punya,jawab,sqlJawab){
if(punya.some(h=>h.galat!==undefined))return {ok:false,t:'Masih ada error. Baca pesannya, perbaiki, lalu jalankan lagi.'};
const a=punya.findLast(h=>h.kol),b=jawab.findLast(h=>h.kol);
if(!a)return {ok:false,t:'Belum ada tabel yang ditampilkan. Akhiri dengan SELECT.'};
if(a.kol.length!==b.kol.length)return {ok:false,t:`Belum sama. Yang diminta punya ${b.kol.length} kolom, punyamu ${a.kol.length}.`};
if(a.n!==b.n)return {ok:false,t:`Belum sama. Yang diminta punya ${b.n} baris, punyamu ${a.n}.`};
let d=0,luar='';for(const c of sqlJawab.trim().replace(/;$/,'').split(';').pop()){if(c==='(')d++;else if(c===')')d--;else if(!d)luar+=c}
const urut=/order\s+by/i.test(luar),x=a.baris.map(r=>JSON.stringify(r)),y=b.baris.map(r=>JSON.stringify(r));
if([...x].sort().join()!==[...y].sort().join())return {ok:false,t:'Jumlah kolom dan barisnya sudah sama, tetapi isinya berbeda.'};
if(urut&&x.join()!==y.join())return {ok:false,t:'Isinya sudah benar, tetapi urutannya belum.'};
return {ok:true,t:'Benar. Hasilnya sama dengan jawaban.'}}
