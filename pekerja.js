// Bagian akhir mesin.js. Berjalan di Web Worker, atau langsung di halaman kalau Worker tidak tersedia.
(()=>{
let mulai,papan;
const siap=()=>mulai??=initSqlJs().then(S=>{const d=new S.Database();d.exec(TOKO);const b=d.export();d.close();
return()=>{const x=new S.Database(b);x.exec('PRAGMA foreign_keys=ON');return x}});
const layani=async p=>{const baru=await siap();
if(p.ulang){papan?.close();papan=null}
if(p.sql===undefined)return {};
const segar=()=>{const x=baru();if(p.awal)x.exec(p.awal);return x},db=p.simpan?papan??=baru():segar(),t=performance.now(),hasil=jalankan(db,p.sql),ms=performance.now()-t;
if(!p.simpan)db.close();
let nilai;if(p.jawab){const d=segar();nilai=bandingkan(hasil,jalankan(d,p.jawab),p.jawab);d.close()}
return {hasil,ms,nilai}};
if(typeof WorkerGlobalScope!=='undefined'&&self instanceof WorkerGlobalScope){
self.onmessage=async e=>{try{postMessage({no:e.data.no,...await layani(e.data)})}catch(x){postMessage({no:e.data.no,rusak:String(x&&x.message||x)})}};
siap().then(()=>postMessage({siap:1}),x=>postMessage({rusak:String(x)}));
}else globalThis.layaniSQL=layani;
})();
