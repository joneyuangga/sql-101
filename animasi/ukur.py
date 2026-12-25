from PIL import Image, ImageChops, ImageStat
import glob,sys
for n in sys.argv[1:] or ('compiler','vec','tanya','iterator','mutex'):
    F=[Image.open(f).convert('L') for f in sorted(glob.glob(f'out/seq-{n}/*.png'))]
    d=[ImageStat.Stat(ImageChops.difference(a,b)).mean[0] for a,b in zip(F,F[1:]+F[:1])]
    # lompatan: perubahan jauh lebih besar daripada kedua tetangganya
    pop=[i+1 for i in range(1,len(d)-1) if d[i]>1.2 and d[i]>2.6*max(d[i-1],d[i+1],.05)]
    diam=m=0
    for x in d: diam=diam+1 if x<.004 else 0; m=max(m,diam)
    print(n,len(F),'bingkai | sambungan',round(d[-1],3),'| puncak',round(max(d),2),'di',d.index(max(d))+1,'| pop',pop,'| diam terpanjang',m)
