# go.sh <old|new> <save folder> <name> [lng lat]: opens that save in that build and stands in the ship
echo 'await page.goto("about:blank").catch(()=>{});S.log.length=0;return ""' | /tmp/play/p.sh >/dev/null
kill $(cat /tmp/play/server.pid) 2>/dev/null; rm -rf /tmp/play/data; cp -r $2 /tmp/play/data
[ -n "$5" ] && python3 -c "
import json,sys
p='/tmp/play/data/games/alex-carter-fate-1-2-testing-mode/world.json';w=json.load(open(p));w['hisSpace']['age']['pilot']['at'].update(lng=$4,lat=$5,turn=${6:-40});json.dump(w,open(p,'w'))"
sh /tmp/play/serve.sh $1 >/dev/null
echo 'const o=[await S.resume()];await page.evaluate(()=>window.ohSpace.to({level:1,star:"sun"}));await sleep(1200);await S.moon();await sleep(3000);if(!/ Fly /.test(await S.names())){await page.mouse.click(480-120,270);await sleep(1500);}if(!/ Fly /.test(await S.names())){await shot("nofly");return "no Fly: "+await S.names();}o.push(await S.hk());await S.gaps();for(let i=0;i<5;i++){const r=await S.ek("Fly",50);if(!/^NO/.test(r)){o.push(r);break;}if(i===4)o.push(r);await S.moon();await sleep(2000);}await page.setViewportSize({width:640,height:360});if(/^NO/.test(o.at(-1)))return JSON.stringify(o);o.push(["stands",await S.has(/Get out/,70)],await S.gap());await S.ek("Close advisor",500);await sleep(1200);await shot("'$3'-1");o.push(await S.hk());return JSON.stringify(o)' | T=118 /tmp/play/p.sh | grep -v "^ *at"
