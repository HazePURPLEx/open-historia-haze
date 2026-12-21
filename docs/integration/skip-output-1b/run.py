"""Compare synthetic replies using the real skip, commit and reopen paths."""
from concurrent.futures import ThreadPoolExecutor
import json
import os
from pathlib import Path
import shutil
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[3]
DRIVER = 'docs/integration/phase-1b/step.mjs'
BASE = 'base-65'


def step(folder, mode, game=BASE, arg=0, style='full'):
    preload = 'skip-output-1b/probe' if mode == 'jump' else 'phase-1b/env'
    command = ['node', '--import', './docs/integration/'+preload+'.mjs',
               DRIVER, mode, '6.5', game, str(arg)]
    result = subprocess.run(command, cwd=ROOT, encoding='utf-8',
                            env=dict(os.environ, OH_DATA_DIR=str(folder), PROBE=style),
                            stdout=subprocess.PIPE, stderr=subprocess.STDOUT, timeout=180)
    if result.returncode or 'Unexpected' in result.stdout:
        raise RuntimeError(result.stdout[-2000:])
    return {s.split(' ', 1)[0]: json.loads(s.split(' ', 1)[1])
            for s in result.stdout.splitlines() if s.startswith(('MEASURE ', 'REOPEN '))}


def check(folder, game, days, style):
    metrics = step(folder, 'jump', game, days, style)['MEASURE']
    opened = step(folder, 'verify', game)['REOPEN']
    assert opened['round'] == 2 and opened['diary'] == days
    if days == 28:
        assert opened['eighth']['where'] == 'Paris'
        assert opened['plans'] == [['plan-1', 'done'], ['plan-8', 'missed'], ['plan-29', 'planned']]
        assert len(opened['nights']) == 4
    base = folder / 'games' / game
    state = {key: json.loads((base / (key+'.json')).read_text(encoding='utf-8'))
             for key in ['game', 'world', 'storage/actions', 'storage/chat',
                         'storage/advisor', 'storage/events']}
    assert 'Rejected token' not in json.dumps(state)
    world = state['world']
    items = [x for x in world['character']['possessions'] if x['name'] == 'Brass workshop key']
    assert len(items) == 1 and items[0]['quantity'] == 1
    for change in world['recordChanges']:
        del change['at'], change['id']
    events = state['storage/events']
    assert len(events) == opened['events'] == {1: 5, 7: 6, 28: 12}[days]
    for event in events:
        del event['createdAt']
    assert len(metrics['cores']) == len(metrics['events'])
    for expected, core in zip(metrics['events'], metrics['cores']):
        [saved] = [e for e in events if e['title'] == expected['title']]
        for key in ('date', 'life', 'playerRelated', 'description', 'importance'):
            assert saved.get(key) == expected[key], (key, saved.get(key), expected[key])
        assert saved['description'].endswith(core)
        if saved['importance'] == 'major':
            assert len(saved['description'].split('\n\n')) == 5
        elif saved['life'] != 'world':
            assert len(saved['description'].split('\n\n')) == (2 if style == 'full' else 1)
            saved['description'] = core
    return state, {k: metrics[k] for k in ('requests', 'mix', 'chars', 'bytes', 'promptDelta')} | {
        'saved': len(events), 'days': days, 'style': style}


def run():
    if not __debug__:
        raise RuntimeError('Run without -O so checks are enabled.')
    with tempfile.TemporaryDirectory(prefix='phase1b-output-') as temp:
        root = Path(temp)
        step(root/'seed', 'seed')
        shutil.copytree(root/'seed', root/'away')
        step(root/'away', 'case', 'paris', 8)

        def trial(pair):
            days, style = pair
            folder = root / (str(days)+style)
            shutil.copytree(root/('away' if days == 28 else 'seed'), folder)
            return check(folder, 'paris' if days == 28 else BASE, days, style)

        cases = [(d, s) for d in (1, 7, 28) for s in ('full', 'short')] + [(7, 'retry')]
        with ThreadPoolExecutor(3) as pool:
            outcomes = dict(zip(cases, pool.map(trial, cases)))
        for days, style in cases:
            state, stats = outcomes[days, style]
            reference, control = outcomes[days, 'full']
            assert state == reference, (days, style, [k for k in state if state[k] != reference[k]])
            assert stats['mix'] == control['mix']
            if style != 'full':
                assert stats['chars'] < control['chars']
            print(json.dumps(stats))


if __name__ == '__main__':
    run()
