// Dipanggil build.py: menjalankan semua contoh SQL dengan mesin yang sama seperti di halaman.
const fs=require('fs'),path=require('path'),vm=require('vm'),d=__dirname;
const initSqlJs=require(process.argv[2]);
vm.runInThisContext(fs.readFileSync(path.join(d,'inti.js'),'utf8')+';globalThis.X={jalankan,gambarHasil,bandingkan}');
initSqlJs().then(S=>{
const a=new S.Database();a.exec(fs.readFileSync(path.join(d,'toko.sql'),'utf8'));const b=a.export();
const buka=()=>{const x=new S.Database(b);x.exec('PRAGMA foreign_keys=ON');return x};
const v=buka(),skema=X.jalankan(v,"SELECT m.name, group_concat(p.name, ', ') FROM sqlite_schema m JOIN pragma_table_info(m.name) p WHERE m.type='table' GROUP BY m.name ORDER BY m.rootpage")[0].baris;
const masuk=JSON.parse(fs.readFileSync(0,'utf8'));
const o=masuk.map(({sql:q,awal})=>{const coba=()=>{const x=buka();if(awal)x.exec(awal);const h=X.jalankan(x,q);x.close();return h},h=coba(),h2=coba();
return {html:X.gambarHasil(h),galat:h.filter(z=>z.galat!==undefined).map(z=>z.galat),tabel:h.filter(z=>z.kol).length,tetap:JSON.stringify(h)===JSON.stringify(h2),cocok:h.some(z=>z.kol)?X.bandingkan(h,h2,q).ok:null}});
process.stdout.write(JSON.stringify({versi:X.jalankan(v,'SELECT sqlite_version()')[0].baris[0][0],skema,o}))});
