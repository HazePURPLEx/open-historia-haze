echo 'await page.keyboard.press("e");const o=[["out",await S.has(/Climb in/,25)]];for(let i=0;i<4;i++){await sleep(1800);await shot("'$1'-r"+i);await S.look(357);await S.look(357);}return JSON.stringify(o)' | T=80 /tmp/play/p.sh | grep -v "^ *at"
python3 /tmp/m/sheet.py /tmp/play/$1.jpg 2 640 /tmp/play/shots/$1-r0.png /tmp/play/shots/$1-r1.png /tmp/play/shots/$1-r2.png /tmp/play/shots/$1-r3.png
