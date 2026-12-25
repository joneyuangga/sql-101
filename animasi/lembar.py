import sys,glob
from PIL import Image
n=sys.argv[1]; N=sys.argv[2:]
im=Image.new('RGB',(6*324,len(N)*2*244),'white')
for r,k in enumerate(N):
    F=sorted(glob.glob(f'out/seq-{k}/*.png'))
    for c in range(12):
        i=round((c+.5)*(len(F)-1)/12); im.paste(Image.open(F[i]).convert('RGB').resize((320,240),Image.LANCZOS),((c%6)*324,(r*2+c//6)*244))
im.save(f'out/{n}.png')
