# Crop boxes in 1677x1146 "view" coordinates of each spread (converted to native 1207x825).
import json, os, sys
from PIL import Image
S = 1207/1677
B = {
 "findpex/main":(4,(120,290,740,730)),
 "findpex/detail":(4,(880,55,1135,365)),
 "e-pex/main":(5,(150,440,760,800)),
 "e-pex/detail":(5,(880,55,1135,250)),
 "airpex/main":(6,(220,360,620,950)),
 "airpex/accessories":(6,(880,560,1677,1000)),
 "e-style-e-flex/main":(7,(0,0,1677,1146)),
 "e-xtreme/main":(8,(130,320,720,1000)),
 "e-connect/main":(9,(200,240,780,960)),
 "e-connect-s/main":(10,(390,260,760,950)),
 "e-connect-s-plus/main":(11,(280,270,560,920)),
 "e-value/main":(12,(375,260,560,1000)),
 "e-value-e/main":(13,(360,255,500,1040)),
 "ultra-x/main":(14,(480,400,830,1080)),
 "surfyone/main":(15,(100,240,820,740)),
 "ultramint/main":(16,(40,270,720,1060)),
 "ultramint/handpieces":(17,(0,0,838,840)),
 "puntas-ultrasonicas/main":(18,(50,90,600,800)),
 "fast-pack-pro/family":(19,(880,90,1600,1000)),
 "fast-pack-pro/main":(20,(380,180,800,980)),
 "fast-fill/main":(21,(880,52,1092,1062)),
 "fast-fill/family":(19,(880,90,1600,1000)),
 "space-pack/family":(23,(980,130,1580,870)),
 "space-pack/main":(24,(880,52,1092,1062)),
 "space-fill/main":(25,(880,52,1092,1062)),
 "space-fill/family":(26,(210,70,630,790)),
 "conos-gutapercha/main":(27,(170,230,520,570)),
 "puntas-papel/main":(27,(1040,200,1440,540)),
 "curingpen/main":(28,(390,170,700,1100)),
 "curingpen-e/main":(29,(420,190,700,1000)),
 "curingpen-x/main":(30,(378,270,560,990)),
 "hyperlight/main":(31,(120,330,640,760)),
 "hyperlight/side":(32,(190,330,770,840)),
 "hyperlight-g/main":(33,(170,320,700,900)),
 "hyperlight-m/main":(34,(80,380,700,850)),
 "hyperlight-m/side":(35,(100,290,700,790)),
 "nanopix/main":(36,(40,240,838,1100)),
 "nanopix/ip68":(37,(100,440,700,900)),
 "nanopix-e-1-3/main":(38,(230,230,720,900)),
 "nanopix-m/main":(39,(240,300,838,1050)),
 "nanopix-m/sizes":(40,(90,110,760,640)),
 "helios-500/main":(41,(0,250,740,1000)),
 "helios-500/views":(42,(150,110,700,1146)),
 "helios-500/top":(43,(0,180,800,1146)),
 "helios-680/main":(44,(20,330,838,960)),
 "helios-680/front":(45,(430,80,800,1060)),
 "acuvision-x/main":(46,(170,230,790,1080)),
 "acuvision-x/front":(50,(90,0,725,960)),
 "acuvision-x/head":(46,(1350,560,1620,1050)),
 "acuvision-x/optics":(47,(50,50,320,515)),
 "acuvision-x/overview":(49,(50,50,800,1065)),
 "acuvision-x/mounting":(49,(878,50,1630,1065)),
 "brilliance/main":(51,(100,350,800,1050)),
 "brilliance-bp/main":(52,(170,300,840,740)),
 "brilliance-48-pro/main":(53,(0,370,838,915)),
 "softouch/main":(54,(200,220,780,820)),
 "wireless-z-plus/main":(55,(100,430,838,1030)),
 "motorsurg/main":(56,(40,240,810,760)),
 "motorsurg/set":(57,(60,340,800,960)),
 "e-flow/main":(58,(60,280,790,1000)),
 "motorturbo-e-asp1/main":(59,(60,250,830,1146)),
 "motorturbo-e-asp1/e-asp1":(60,(130,90,700,1146)),
 "space-pack/scene":(24,(150,260,780,1080)),
 "fast-fill/scene":(21,(330,160,830,1100)),
 "e-sanit/main":(61,(100,330,750,830)),
 "brand/gamma":(3,(0,0,1677,1146)),
 "brand/cover":(1,(838,0,1677,1146)),
 "brand/index":(2,(0,0,1677,1146)),
}
out = sys.argv[1]
man = {}
for key,(pg,(x0,y0,x1,y1)) in B.items():
    im = Image.open(f'/home/claude/work/pages/{pg:02d}.jpg').convert('RGB')
    box = tuple(round(v*S) for v in (x0,y0,x1,y1))
    box = (max(0,box[0]),max(0,box[1]),min(im.width,box[2]),min(im.height,box[3]))
    c = im.crop(box)
    d = os.path.join(out, os.path.dirname(key)); os.makedirs(d, exist_ok=True)
    c.save(os.path.join(out, key+'.webp'), 'WEBP', quality=88, method=6)
    man[key] = {"pdfPage":pg,"box":[round(box[0]/im.width,4),round(box[1]/im.height,4),round(box[2]/im.width,4),round(box[3]/im.height,4)],"w":c.width,"h":c.height}
json.dump(man, open(os.path.join(out,'manifest.json'),'w'), indent=1)
print(len(man))
