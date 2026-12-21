"""Offline paired 6.5 captures. Run from any directory with Python 3 and Node 24."""
import argparse
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
from concurrent.futures import ThreadPoolExecutor

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
STEP = 'docs/integration/phase-1b/step.mjs'
ENV = './docs/integration/phase-1b/env.mjs'
PROBE = './docs/integration/skip-prompt-1a/probe.mjs'
# label, seed directory, game, advance in days
CASES = [
    ('day', 'fresh', 'base-65', 1),
    ('week', 'fresh', 'base-65', 7),
    ('month', 'fresh', 'base-65', 28),
    ('year', 'fresh', 'base-65', 365),
    ('split', 'segmented', 'base-65-seg', 365),
    ('travel', 'trip', 'paris', 28),
    ('gift', 'fresh', 'base-65', 7),
    ('july', 'summer', 'base-65', 28),
]

def step(folder, kind, game='base-65', arg='', arm=None):
    cmd = ['node', '--import', PROBE if arm else ENV, STEP, kind, '6.5', game, str(arg)]
    log = folder / (kind + '.log')
    env = dict(os.environ, OH_DATA_DIR=str(folder), OH_PROBE=arm or '',
               OH_GIFT='1' if folder.name.startswith('gift-') else '0')
    with log.open('w', encoding='utf-8') as stream:
        result = subprocess.run(cmd, cwd=ROOT, env=env, stdout=stream, stderr=stream)
    if result.returncode:
        raise RuntimeError(f'{kind} failed, see {log}')
    if kind == 'verify' and 'REOPEN ' not in log.read_text(encoding='utf-8'):
        raise RuntimeError(f'Reopen missing in {log}')

def run(root, jobs):
    fresh = root / 'fresh'
    fresh.mkdir()
    step(fresh, 'seed')
    def pair(case):
        label, seed, game, days = case
        if label == 'split':
            (root / seed).mkdir()
            step(root / seed, 'seed', game)
        if label in ('travel', 'july'):
            shutil.copytree(fresh, root / seed)
            if label == 'travel':
                step(root / seed, 'case', game, 8)
            else:
                step(root / seed, 'jump', game, 182)
        for arm in ('control', 'compact'):
            folder = root / f'{label}-{arm}'
            shutil.copytree(root / seed, folder)
            step(folder, 'jump', game, days, arm)
            step(folder, 'verify', game)
            print('Reopened', label, arm, flush=True)
    with ThreadPoolExecutor(max_workers=jobs) as pool:
        list(pool.map(pair, CASES))

if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--jobs', type=int, default=2)
    parser.add_argument('--audit', type=Path, help='Recheck a completed temporary directory')
    args = parser.parse_args()
    root = args.audit or Path(tempfile.mkdtemp(prefix='phase1b-skip-1a-'))
    print('Temporary saves and captures', root, flush=True)
    if not args.audit:
        run(root, args.jobs)
    subprocess.run(['node', '--import', ENV, str(HERE / 'audit.mjs'), str(root.resolve())],
                   cwd=ROOT, check=True)
