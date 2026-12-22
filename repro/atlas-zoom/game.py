from playwright.sync_api import sync_playwright
import sys,time
ARGS=["--no-sandbox","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-certificate-errors","--host-resolver-rules=MAP s3.amazonaws.com:443 127.0.0.1:5443, MAP tiles.openfreemap.org:443 127.0.0.1:5443","--no-proxy-server"]
with sync_playwright() as p:
    c=p.chromium.launch_persistent_context('/tmp/profa',executable_path='/usr/bin/google-chrome',args=ARGS,viewport={'width':1280,'height':640} if len(sys.argv)<2 else {'width':1880,'height':900})
    c.add_init_script("try{localStorage.setItem('oh:living-atlas:red','1')}catch{}")
    g=c.new_page(); g.on("pageerror",lambda e:print("PAGEERR",str(e)[:200]))
    g.goto('http://localhost:3131/'); g.wait_for_timeout(6000)
    def tap(t):
        try: g.get_by_text(t,exact=True).first.click(timeout=4000); g.wait_for_timeout(1500); print("tap",t)
        except Exception as e: print("no",t)
    tap("No, thanks"); tap("English"); tap("Continue"); g.wait_for_timeout(5000); g.mouse.click(940,450); g.wait_for_timeout(12000); g.keyboard.press("Escape"); g.wait_for_timeout(2500); g.screenshot(path='/tmp/jank/g1.png');  g.get_by_text("Resume",exact=True).first.click(force=True,timeout=9000); g.wait_for_timeout(35000); g.screenshot(path='/tmp/jank/g2.png')
    try: g.get_by_text("Not now",exact=True).first.click(timeout=6000)
    except Exception: pass
    g.wait_for_timeout(2500)
    g.evaluate("""()=>{const el=document.querySelector('.maplibregl-map');if(!el)return 'no map';let n=el;while(n){const k=Object.keys(n).find(k=>k.startsWith('__reactFiber'));if(k){let f=n[k];for(let d=0;f&&d<40;d++,f=f.return){for(let h=f.memoizedState;h&&typeof h==='object'&&'next' in h;h=h.next){const v=h.memoizedState;for(const c of [v,v?.current,v?.map,v?.current?.map]){const m=c?.getMap?.()??c;if(m?.style&&m?.easeTo&&m?.getZoom){window.map=m;return 'map z'+m.getZoom()+' '+Object.entries(m.style.tileManagers||m.style.sourceCaches||{}).map(([a,b])=>a+':'+b._source.type+':'+b._inViewTiles.getAllIds().length+'/'+b._outOfViewCache.max).join(' ')}}}}}n=n.parentElement}return 'map not found'}""")
    import json,base64
    NAME=sys.argv[1]
    print("drawn under or in the Atlas:",g.evaluate("map.getLayersOrder().filter(id=>map.getLayer(id).type!=='symbol'&&!map.getLayer(id).isHidden(map.getZoom())).slice(0,26).map(id=>id+':'+(map.getLayer(id).source||'')).join(' ')"))
    g.evaluate("""()=>{const W=240,H=120,cv=new OffscreenCanvas(W,H),cx=cv.getContext('2d',{willReadFrequently:true});const grab=()=>{cx.drawImage(map.getCanvas(),0,0,W,H);return cx.getImageData(0,0,W,H).data};
     window.settled=()=>new Promise(r=>{let n=0;const f=()=>{map.off('render',f);r()};const go=()=>{map.triggerRepaint();map.once('render',()=>{if((map.areTilesLoaded()&&!map.isMoving())||++n>120){map.on('render',f);map.triggerRepaint()}else setTimeout(go,60)})};go()});
     const lack=()=>Object.entries(map.style.tileManagers||map.style.sourceCaches).map(([k,m])=>[k,m._inViewTiles.getAllTiles().filter(t=>t.state==='loading').length]).filter(x=>x[1]);
     window.frames=[];window.play=async steps=>{const t0=performance.now();let last=-1;const f=()=>{const t=performance.now()-t0;if(!window.rec||t-last<130)return;last=t;frames.push({t,z:map.getZoom(),c:map.getCenter().toArray(),px:grab().slice(),lack:lack()})};map.on('render',f);const tick=setInterval(()=>map.triggerRepaint(),100);
      for(const [c,z,ms,stay] of steps){{window.rec=stay>1800;map.easeTo({around:c,zoom:z,duration:ms,easing:x=>x})};await new Promise(r=>setTimeout(r,ms+stay))}clearInterval(tick);map.off('render',f);return frames.length};
     window.judge=async()=>{const out=[];const keep=px=>{const c=new OffscreenCanvas(W,H);c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(px),W,H),0,0);return c};const sheet=document.createElement('canvas');sheet.width=W*8;sheet.height=H*16;const sx=sheet.getContext('2d');let n=0,lt=-999;window.sheet=sheet;
      for(const f of frames){map.jumpTo({center:f.c,zoom:f.z});await settled();const a=f.px,b=grab();let bad=0;for(let i=0;i<a.length;i+=4)if(Math.hypot(a[i]-b[i],a[i+1]-b[i+1],a[i+2]-b[i+2])>45)bad++;const q=Math.round(100*bad/(W*H));if(f.t-lt>200&&n<64){lt=f.t;const x=(n%8)*W,y=Math.floor(n/8)*2*H;sx.drawImage(keep(a),x,y);sx.drawImage(keep(b),x,y+H);sx.fillStyle='red';sx.font='12px sans-serif';sx.fillText((f.t/1000).toFixed(1)+' z'+f.z.toFixed(1)+' '+q+'%',x+60,y+40);n++}out.push([+(f.t/1000).toFixed(2),+f.z.toFixed(1),q,f.lack])}return out}}""")
    L=[-.1,51.5];M=[40,42]; g.set_default_timeout(400000)
    g.evaluate("([c,z])=>{map.jumpTo({center:c,zoom:z});return settled()}",[M,2.7]); g.wait_for_timeout(3000); g.screenshot(path=f'/tmp/jank/{NAME}-g.png')
    steps=[[L,14,14000,1500],[L,2.7,1800,2000],[L,14,6000,1000],[L,2.7,1800,2000]]
    n=g.evaluate("s=>play(s)",steps); r=g.evaluate("judge()"); json.dump(r,open(f'/tmp/jank/{NAME}.json','w')); open(f"/tmp/jank/{NAME}-sheet.png","wb").write(base64.b64decode(g.evaluate("sheet.toDataURL()").split(",")[1]))
    w=0;q4=0
    for i,(t,z,q,_) in enumerate(r[:-1]): dt=r[i+1][0]-t; w+=q*dt/100; q4+=dt if q>=25 else 0
    print(NAME,"frames",n,"| screens wrong x s",round(w,2),"| s with quarter+ wrong",round(q4,2),"| worst",max(x[2] for x in r))
    for t,z,q,l in r:
        if q>=20: print(t,z,q,l)
    c.close()
