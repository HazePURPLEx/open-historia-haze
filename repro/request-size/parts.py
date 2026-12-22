# parts.py <captured request.json or prompt.txt>...: how many characters each [Section] takes, biggest first.
import json, re, sys
for path in sys.argv[1:]:
    raw = open(path).read()
    if path.endswith('.json'):
        body = json.loads(raw); s = body['system']; text = s if isinstance(s, str) else ''.join(b['text'] for b in s)
    else: text = raw
    at = [(m.start(), m.group(1)) for m in re.finditer(r'(?m)^(\[[A-Z][^\]\n]{3,120}\])', text)]
    size = {}
    for (a, k), (b, _) in zip([(0, '(start)')] + at, at + [(len(text), '')]): size[k] = size.get(k, 0) + b - a
    print(f'{path}: {len(text)} characters, {len(size)} sections')
    for k, n in sorted(size.items(), key=lambda x: -x[1])[:14]: print(f'  {n:6d}  {k[:90]}')
    named = text.find('[The Rules on What He Has Just Brought Up')
    if named >= 0:
        end = re.compile(r'(?m)^\[[A-Z]').search(text, named + 5).start()
        print('  rules sent as "just brought up":', ', '.join(re.findall(r'(?m)^(\d\.\d [^\n]{3,40})$', text[named:end])))
