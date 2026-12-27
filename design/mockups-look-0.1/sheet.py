# לפני ואחרי באותה תמונה: python3 sheet.py <תיקיית הצילומים> <תיקיית היעד>
import sys; from PIL import Image, ImageDraw, ImageFont
import glob; src,out=sys.argv[1:]; f=ImageFont.truetype(sorted(glob.glob('/usr/share/fonts/**/DejaVuSans-Bold.ttf',recursive=True))[0],38)
for n,k in enumerate(['duelp','duop','dueld','bossd'],1):
    a,b=[Image.open(f'{src}/{k}-{x}.png').convert('RGB') for x in('now','new')]
    if k[-1]=='d': a,b=[i.resize((1800,1125),Image.LANCZOS) for i in(a,b)]
    v=k[-1]=='d'; W=a.width+(80 if v else a.width+120); H=(a.height*2+240) if v else a.height+120
    s=Image.new('RGB',(W,H),'#e9e4da'); d=ImageDraw.Draw(s)
    for i,(im,t) in enumerate([(b,'חדש'),(a,'היום')]):
        x,y=(40,40+i*(a.height+100)) if v else (40+(1-i)*(a.width+40),0)
        d.text((x+im.width/2,y+45 if v else 50),t,font=f,fill='#2a1a10',anchor='mm'); s.paste(im,(x,y+80 if v else 95))
    s.save(f'{out}/{n}-{k}.png')
