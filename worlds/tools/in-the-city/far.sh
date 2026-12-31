# far.sh <new|old> <name> <place> <save>: opens the save and shows that world of TRAPPIST-1
echo 'await page.goto("about:blank").catch(()=>{});S.log.length=0;return ""' | /tmp/play/p.sh >/dev/null
rm -rf /tmp/play/data; cp -r ${4:-/tmp/play/old3} /tmp/play/data; sh /tmp/play/serve.sh $1 >/dev/null
echo 'const o=[await S.resume()];await page.evaluate(()=>window.ohSpace.to({level:1,star:"trappist-1",place:"'$3'"}));await sleep(5000);await S.ek("Close advisor",500);await page.evaluate(()=>window.ohSpace.to({level:1,star:"trappist-1",place:"'$3'"}));await sleep(6000);await page.mouse.click(478,268);await sleep(3500);await shot("'$2'-map");o.push((await S.names()).replace(/[ |]+/," ").slice(0,420));return JSON.stringify(o)' | /tmp/play/x.sh
