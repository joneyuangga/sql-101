"""Jalankan semua contoh di materi-*.md, lalu susun index.html dan mesin.js. Keluar dengan kode 1 kalau ada masalah."""
import re, html, subprocess, pathlib, sys, json, tempfile, sqlite3
R=pathlib.Path(__file__).resolve().parent
src='\n'.join(f.read_text() for f in sorted(R.glob('materi-*.md')))
masalah=[]
KW=set('''add all alter and as asc begin between by cascade case check collate column commit constraint create cross default delete desc distinct drop else end escape except exists explain fail filter following foreign from full glob group having if in index inner insert instead intersect into is join key left like limit natural not null offset on or order outer over partition plan pragma preceding primary query recursive references rename replace restrict returning right rollback row rows savepoint select set strict table temp then to transaction trigger union unique unbounded current update using values view virtual when where window with without true false integer text real blob after before for each do nothing conflict'''.split())
TOK=re.compile(r'''(?P<c>--[^\n]*)|(?P<s>'(?:''|[^'])*')|(?P<t>"[^"]*")|(?P<n>\b\d+(?:\.\d+)?\b)|(?P<w>[A-Za-z_]\w*)|(?P<x>.|\n)''')
def warna(k):
    o=[]
    for m in TOK.finditer(k):
        g,t=m.lastgroup,html.escape(m[0],quote=False)
        if g=='w':
            w=m[0]; fungsi=k[m.end():m.end()+1]=='('
            g='k' if w.lower() in KW and not(fungsi and w.lower() in('replace','glob','like')) else 't' if fungsi else None
        o.append(f'<i class={g}>{t}</i>' if g and g!='x' else t)
    return ''.join(o)
IKON='<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M4 2.6v8.8a.6.6 0 0 0 .92.5l6.6-4.4a.6.6 0 0 0 0-1L4.92 2.1A.6.6 0 0 0 4 2.6z"/></svg>'
JALAN=f'<button type="button" class="coba">{IKON}<span>Jalankan</span></button>'
def blok(k,cls='sql',judul='SQL',coba=False,warnai=True):
    alat=('<button type="button" class="ubah">Ubah</button>' if coba else '')+'<button type="button" class="salin">Salin</button>'+(JALAN if coba else '')
    return f'<figure class="{cls}"><figcaption><span>{judul}</span>{alat}</figcaption><pre tabindex="0"><code>{warna(k) if warnai else html.escape(k,quote=False)}</code></pre>'
def hasil(isi,j='Hasil',c='hasil'): return f'<div class="{c}"><b>{j}</b><div class="isian">{isi}</div></div>'
def teks(t): return f'<pre tabindex="0">{html.escape(t.rstrip(),quote=False)}</pre>'

# 1. Semua contoh SQL dijalankan sekaligus oleh mesin yang sama dengan mesin di halaman
pagar_semua=[(a.strip(),b) for a,b in re.findall(r'^```(.+)\n([\s\S]*?)\n```$',src,re.M)]
def ada_sql(a): return a in('sql','sql +','sql =') or a.startswith('gagal ')
# 'sql +' melanjutkan kotak '+' sebelumnya di bab yang sama; 'sql =' memakainya tanpa ikut menyambung
sqlnya=[]
for bagian in re.split(r'^## ',src,flags=re.M):
    awal=''
    for a,b in re.findall(r'^```(.+)\n([\s\S]*?)\n```$',bagian,re.M):
        a=a.strip()
        if ada_sql(a): sqlnya.append({'sql':b,'awal':awal if a in('sql +','sql =') else ''})
        if a=='sql +': awal+=b+'\n'
p=subprocess.run(['node',str(R/'uji-sql.js'),str(R/'pustaka/sql-asm.js')],input=json.dumps(sqlnya),capture_output=True,text=True)
if p.returncode: sys.exit('Mesin SQL gagal:\n'+p.stderr)
uji=json.loads(p.stdout); jawab=iter(uji['o']); VERSI=uji['versi']
SKEMA='<details class="skema"><summary>Nama tabel dan kolom</summary><div class="scroll"><table><tbody>'+''.join(f'<tr><td><code>{t}</code></td><td>{html.escape(k)}</td></tr>' for t,k in uji['skema'])+'</tbody></table></div></details>'

# 2. Contoh terminal dan Python dijalankan sungguhan di folder sementara
def toko(d):
    db=pathlib.Path(d)/'toko.db'; c=sqlite3.connect(db); c.executescript((R/'toko.sql').read_text()); c.close()
def cli(k):
    with tempfile.TemporaryDirectory() as d:
        if not k.startswith('.read'): toko(d)
        else: (pathlib.Path(d)/'toko.sql').write_text((R/'toko.sql').read_text())
        baris=k.split('\n')
        masuk='.headers on\n.mode box\n'+''.join(f'{b}\n.print <<{i}>>\n' for i,b in enumerate(baris))
        q=subprocess.run(['sqlite3','toko.db'],cwd=d,input=masuk,capture_output=True,text=True)
        if q.returncode or q.stderr: masalah.append(('cli',k,q.stderr))
        o=[]; sisa=q.stdout
        for i,b in enumerate(baris):
            isi,_,sisa=sisa.partition(f'<<{i}>>\n'); o.append(f'sqlite> {b}\n{isi}'.rstrip())
        return '<figure class="sh">'+hasil(teks('\n'.join(o)),'Terminal')+'</figure>'
def py(k):
    with tempfile.TemporaryDirectory() as d:
        toko(d); q=subprocess.run([sys.executable,'-I','-c',k],cwd=d,capture_output=True,text=True)
        if q.returncode: masalah.append(('py',k[:80],q.stderr))
        return blok(k,'sh','Python',warnai=False)+hasil(teks(q.stdout))+'</figure>'
n_uji=0
def pagar(jenis,k):
    global n_uji
    if ada_sql(jenis):
        n_uji+=1; h=next(jawab)
        if not h['tetap']: masalah.append(('hasil berubah-ubah',k))
        if jenis.startswith('sql'):
            if h['galat']: masalah.append(('sql',k,*h['galat']))
            return blok(k,{'sql +':'sql sambung','sql =':'sql pakai'}.get(jenis,'sql'),coba=True)+hasil(h['html'])+'</figure>'
        if len(h['galat'])!=1 or jenis[6:] not in h['galat'][0]: masalah.append((jenis,k,*h['galat']))
        return blok(k,'sql galat','SQL, sengaja salah',True)+hasil(h['html'],'Pesan error','hasil err')+'</figure>'
    if jenis in('cli','py'): n_uji+=1; return (cli if jenis=='cli' else py)(k)
    if jenis=='sh': return blok(k,'sh','Terminal',warnai=False)+'</figure>'
    if jenis=='text': return f'<figure class="sh"><pre tabindex="0"><code>{html.escape(k)}</code></pre></figure>'
    masalah.append(('jenis blok tidak dikenal',jenis)); return ''
siap=iter([pagar(a,b) for a,b in pagar_semua])

def editor(ket,rows=4): return f'<textarea rows="{rows}" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="{ket}" placeholder="SELECT ..."></textarea>'
def papan():
    t=''.join(f'<button type="button" data-t="{a}">{a}</button>' for a,_ in uji['skema'])
    return f'<figure class="sql papan"><figcaption><span>Papan latihan</span><button type="button" class="ulang">Kembalikan data</button>{JALAN}</figcaption>{editor("Query untuk papan latihan",5)}<div class="hasil" aria-live="polite" hidden><b></b><div class="isian"></div></div></figure><p class="cepat"><span>Lihat isi tabel:</span>{t}</p>'
def inl(t):
    simpan=[]
    def c(m): simpan.append('<code>'+html.escape(m[1],quote=False)+'</code>'); return f'\0{len(simpan)-1}\0'
    t=re.sub(r'`([^`]+)`',c,t); t=html.escape(t,quote=False)
    t=re.sub(r'\[([^\]]+)\]\((https?:[^)]+)\)',r'<a href="\2" target="_blank" rel="noopener">\1</a>',t)
    t=re.sub(r'\[([^\]]+)\]\((#[a-z0-9-]+)\)',r'<a href="\2">\1</a>',t)
    t=re.sub(r'\*\*(.+?)\*\*',r'<strong>\1</strong>',t); t=re.sub(r'\*(.+?)\*',r'<em>\1</em>',t)
    return re.sub('\0(\\d+)\0',lambda m:simpan[int(m[1])],t)
L=src.split('\n'); i=0; O=[]; nav=[]; buka=False; iq=0; n_kuis=n_lat=0
while i<len(L):
    b=L[i]
    if b.startswith('```'):
        i+=1
        while L[i]!='```': i+=1
        O.append(next(siap)); iq+=1
    elif b.startswith('@@VIDEO '):
        n,ar,ket=[x.strip() for x in b[8:].split('|',2)]
        for e in('mp4','jpg'):
            if not (R/f'video/{n}.{e}').exists(): masalah.append(('video',n,e))
        O.append(f'<figure class="video"><video src="video/{n}.mp4" poster="video/{n}.jpg" width="960" height="720" muted loop playsinline preload="none" aria-label="{html.escape(ar)}"></video><div class="pemutar"><button type="button" aria-label="Putar animasi"><svg class="i-putar" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5z"/></svg><svg class="i-jeda" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg></button><input type="range" id="geser-{n}" min="0" max="1000" value="0" aria-label="Geser posisi animasi"></div><figcaption>{inl(ket)}</figcaption></figure>')
    elif b=='@@PAPAN@@': O.append(papan())
    elif b=='@@SKEMA@@': O.append(SKEMA)
    elif b=='@@TOKO@@': O.append('<details><summary>Lihat isi toko.sql</summary>'+blok((R/'toko.sql').read_text().rstrip(),'sql','toko.sql')+'</figure></details>')
    elif b.startswith('# '):
        if buka: O.append('</section>'); buka=False
        O.append(f'<p class="bagian">{b[2:]}</p>'); nav.append((None,b[2:]))
    elif b.startswith('## '):
        if buka: O.append('</section>')
        id_,j=[x.strip() for x in b[3:].split('|',1)]; nav.append((id_,j)); buka=True
        O.append(f'<section id="{id_}"><h2>{inl(j)}</h2>')
    elif b.startswith('### '): O.append(f'<h3>{inl(b[4:])}</h3>')
    elif b.startswith('?> ') or b.startswith('?- '):
        n_lat+=1; O.append(f'<div class="latihan"><b>Latihan</b><p>{inl(b[3:])}</p></div>')
        if b[1]=='>':
            # Jawabannya blok pertama setelah soal ini; harus SQL dan harus menampilkan tabel
            if pagar_semua[iq][0] not in('sql','sql =') or not uji['o'][sum(ada_sql(a) for a,_ in pagar_semua[:iq])]['cocok']: masalah.append(('latihan tanpa jawaban yang bisa dicek',b))
            O.append(f'<figure class="sql tulis{" pakai" if pagar_semua[iq][0]=="sql =" else ""}"><figcaption><span>Tulis query-mu</span>{JALAN}</figcaption>{editor("Jawabanmu")}<div class="hasil" aria-live="polite" hidden><p class="nilai"></p><b></b><div class="isian"></div></div></figure>{SKEMA}')
    elif b.startswith(':: '):
        O.append(f'<div class="kotak"><b>{inl(b[3:])}</b><ul>'); i+=1
        while i<len(L) and L[i].startswith('- '): O.append(f'<li>{inl(L[i][2:])}</li>'); i+=1
        O.append('</ul></div>'); i-=1
    elif b.startswith('?? '):
        O.append(f'<div class="kuis"><b>Cek pemahaman</b><p>{inl(b[3:])}</p>'); i+=1; benar=0; n_kuis+=1
        while i<len(L) and re.match(r'\([x ]\) ',L[i]):
            m,(j,u)=L[i][1],L[i][4:].rsplit(' | ',1); benar+=m=='x'
            O.append(f'<button type="button" data-ok="{int(m=="x")}" aria-expanded="false"><span>{inl(j)}</span></button><p class="balas" hidden>{inl(u)}</p>'); i+=1
        O.append('</div>'); i-=1
        if benar!=1: masalah.append(('kuis',b))
    elif b.startswith('<'): O.append(b)
    elif b.startswith('- '):
        O.append('<ul>')
        while i<len(L) and L[i].startswith('- '): O.append(f'<li>{inl(L[i][2:])}</li>'); i+=1
        O.append('</ul>'); i-=1
    elif b.startswith('|'):
        br=[]
        while i<len(L) and L[i].startswith('|'): br.append([c.strip().replace('\\|','|') for c in re.split(r'(?<!\\)\|',L[i].strip('|'))]); i+=1
        i-=1
        if len({len(r) for r in br})>1: masalah.append(('tabel tidak rata',br[0]))
        O.append('<div class="scroll"><table><thead><tr>'+''.join(f'<th>{inl(c)}</th>' for c in br[0])+'</tr></thead><tbody>'+''.join('<tr>'+''.join(f'<td>{inl(c)}</td>' for c in r)+'</tr>' for r in br[2:])+'</tbody></table></div>')
    elif b.strip():
        p=[b]
        while i+1<len(L) and L[i+1].strip() and not re.match(r'[-#|<]|```|\?[>-] |\?\? |:: |@@',L[i+1]): i+=1; p.append(L[i])
        O.append(f'<p>{inl(" ".join(p))}</p>')
    i+=1
if buka: O.append('</section>')
bab=[x for x in nav if x[0]]; k=0
for q,x in enumerate(O):
    if x!='</section>': continue
    t=''
    if k: t+=f'<a href="#{bab[k-1][0]}"><small>Sebelumnya</small>{html.escape(bab[k-1][1])}</a>'
    if k+1<len(bab): t+=f'<a class="maju-bab" href="#{bab[k+1][0]}"><small>Selesai, lanjut ke</small>{html.escape(bab[k+1][1])}</a>'
    else: t+='<button type="button" class="maju-bab tamat"><small>Bagian terakhir</small><span>Tandai selesai</span></button>'
    O[q]=f'<div class="antar">{t}</div></section>'; k+=1
isi='\n'.join(O); ids={x[0] for x in bab}
for h in re.findall(r'href="#([^"]+)"',isi):
    if h not in ids: masalah.append(('tautan ke bab yang tidak ada',h))
if '—' in src: masalah.append(('em dash',src.count('—')))
for m in masalah: print('MASALAH',*m,sep='\n  ')
print(f'SQLite {VERSI} | {n_uji} contoh dijalankan, {len(masalah)} masalah | {len(bab)} bagian, {n_kuis} kuis, {n_lat} latihan, {src.count("@@VIDEO ")} animasi')
if masalah and '--paksa' not in sys.argv: sys.exit(1)
nv=''
for a,j in nav:
    if not a: nv+=('</div></div></div>' if nv else '')+f'<div class="grup"><button type="button" aria-expanded="false">{j}<span></span></button><div class="lipat"><div>'; continue
    m=re.match(r'Bab (\d+)\. (.*)',j); no,nm=(m[1],m[2]) if m else ('',j)
    nv+=f'<div class="brs"><a href="#{a}" data-j="{html.escape(j)}"><i>{no}</i>{html.escape(nm)}</a><button type="button" class="cek" data-id="{a}" aria-pressed="false" aria-label="Tandai selesai: {html.escape(j)}"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8.25"/><path d="M6.4 10.3l2.5 2.5 4.8-5.2"/></svg></button></div>'
nv+='</div></div></div>'
inti=(R/'inti.js').read_text()
gambar=inti[inti.index('const aman='):inti.index('// Cocokkan')]
def tulis(n,t): (R/n).write_text(t); print(n,(R/n).stat().st_size)
tulis('index.html',(R/'template.html').read_text().replace('@@NAV@@',nv).replace('@@ISI@@',isi).replace('/*@@INTI@@*/',gambar).replace('@@VERSI@@',VERSI))
tulis('mesin.js','/* Berisi sql.js (https://github.com/sql-js/sql.js) dan SQLite (domain publik).\n\n'+(R/'pustaka/LICENSE').read_text().strip()+'\n*/\n(()=>{var exports,module,define;\n'+(R/'pustaka/sql-asm.js').read_text()+'\nglobalThis.initSqlJs=initSqlJs})();\n'+inti+'const TOKO='+json.dumps((R/'toko.sql').read_text())+';\n'+(R/'pekerja.js').read_text())
