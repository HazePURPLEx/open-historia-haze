"""Offline Phase 1B save and reopen experiment, with optional temporary patch."""
import json, pathlib, datetime, argparse, tempfile, shutil, os, subprocess
from concurrent.futures import ThreadPoolExecutor

HERE = pathlib.Path(__file__).resolve().parent
REPO = HERE.parents[2]

D=datetime.date(2016,1,1)
def day(n):return str(D+datetime.timedelta(days=n-1))
read=lambda file:json.loads(file.read_text())
def check(root,after,matrix):
 total=calls=0
 evidence={}
 for row in matrix:
  version,tag,away,*steps=row.split()
  away=int(away)
  key='qa-'+version.replace('.','')+'-'+tag
  base=root/key
  log=(base/'log').read_text().splitlines()
  assert not [x for x in log if 'Unexpected' in x or 'failed' in x or x.startswith('Error:')],key
  entries=lambda label:[json.loads(x[len(label)+1:]) for x in log if x.startswith(label+' ')]
  loads=entries('LOAD')[1:]
  commits=entries('COMMIT')[1:]
  assert entries('REOPEN') and len(loads)==len(commits)==len(steps)+1,key
  n=sum(x.startswith('MOCK jumpForward') for x in log)
  assert n==(4 if tag=='seg' else len(steps)),key
  calls+=n
  game=base/'games'/key
  storage=game/'storage'
  snaps=sorted(read(storage/'snapshots-index.json')['entries'],key=lambda x:x['round'])
  assert len(snaps)==len(steps)
  worlds=[read(storage/'snapshots'/entry['slot'])['state']['world'] for entry in snaps]+[read(game/'world.json')]
  points=[]
  d=1
  for i,(loaded,commit,w) in enumerate(zip(loads,commits,worlds)):
   if i:
    d+=int(steps[i-1])
    total+=1
    assert loaded['last']=='ai' and loaded['history']==i
   assert loaded['date']==day(d) and loaded['round']==i+1,(key,loaded)
   assert all(loaded[k]==v for k,v in commit.items() if k not in ('tx','ana')),(key,i)
   assert loaded.get('travel',[])==([day(away)] if away else [])
   ana=next((r for r in w['household']['log']['rows'] if r['name']=='Ana'),{})
   count=ana.get('times',0)
   if i and 'ana' in commit:assert (commit['ana'] or {})==ana
   if 'ana' in loaded:assert (loaded['ana'] or {})==ana
   if away in (8,12):
    assert [r['date'] for r in w['schedule']['diary']]==[day(k) for k in range(2,d+1)]
    assert [r['date'] for r in w['schedule']['diary'] if r['status']=='away']==([day(away)] if away<=d else [])
    assert loaded['nights']==[day(k) for k in [5,12,19,26] if k<=d and k!=away]
    assert count==len(loaded['nights'])
    dinner='planned' if d<=8 else 'missed' if away==8 and (after or tag!='awaysplit') else 'done'
    assert dict(loaded.get('plans',[]))=={'plan-1':'done' if d>1 else 'planned','plan-8':dinner,'plan-29':'planned'}
    if d>=8:
     visible=(d>8 and away!=8 and (after or tag!='weekly'))
     assert loaded['eighth']['items']==(['Dinner 8'] if visible else []),(key,i)
   else:
    expected=int(i>0 and (not away or (not after and tag in ('long','seg'))))
    assert count==expected,(key,count,expected)
    if count:assert ana['lastNight']==day(2) and ana['earlier']==1
   points.append([d,i+1,loaded['diary'],dict(loaded.get('plans',[])).get('plan-8'),(loaded.get('eighth') or {}).get('items'),count])
  evidence[key]=[points,loads[-1]['calendar']]
 for v in ['63','65']:
  for a,b in [('monthly','weekly'),('awayonce','awaysplit'),('long','longsplit'),('long','seg')]:
   if any('qa-'+v+'-'+tag not in evidence for tag in (a,b)):continue
   x,y=[evidence['qa-'+v+'-'+t] for t in (a,b)]
   assert sorted(x[1])==sorted(y[1]),(v,a,b,'different event dates or titles')
   if after:assert x[0][-1][2:]==y[0][-1][2:]
 print(root,len(evidence),'runs',total,'turns',calls,'mock responses, verified')
 for k,(p,c) in evidence.items():
  print(k,p[-1])
 return evidence

def run_case(row):
    version, tag, away, *steps = row.split()
    key = 'qa-' + version.replace('.', '') + '-' + tag
    folder = root / key
    folder.mkdir()
    env = dict(os.environ, OH_DATA_DIR=str(folder))
    env.pop('OH_QA_SCHEDULE', None)
    if args.candidate:
        env['OH_QA_SCHEDULE'] = str(candidate)
    commands = [['seed', version, 'base-' + version.replace('.', '')],
                ['case', version, key, away],
                *[['jump', version, key, n] for n in steps],
                ['verify', version, key]]
    with (folder / 'log').open('w', encoding='utf8') as out:
        for params in commands:
            print('STEP', *params, file=out, flush=True)
            result = subprocess.run(['node', '--import', './docs/integration/phase-1b/env.mjs',
                                     str(HERE / 'step.mjs'), *params],
                                    env=env, cwd=REPO, stdout=out, stderr=out)
            if result.returncode:
                raise RuntimeError(f'{params} failed. See {folder / "log"}')
    print('Reopened', key, flush=True)

if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Use Python with assertions enabled.')
    parser = argparse.ArgumentParser()
    parser.add_argument('--candidate', action='store_true', help='Test the patch in a temporary folder')
    parser.add_argument('--jobs', type=int, default=2)
    parser.add_argument('--version', choices=['6.3','6.5'])
    args = parser.parse_args()
    matrix = [r for r in (HERE / 'matrix.txt').read_text().splitlines()
              if not args.version or r.startswith(args.version + ' ')]
    root = pathlib.Path(tempfile.mkdtemp(prefix='phase1b-')).resolve()
    print('Test saves and logs:', root, flush=True)
    if args.candidate:
        candidate = root / 'src/runtime/schedule.js'
        candidate.parent.mkdir(parents=True)
        shutil.copyfile(REPO / 'src/runtime/schedule.js', candidate)
        subprocess.run(['git', 'apply', str(HERE / 'candidate.patch')], cwd=root, check=True)
    with ThreadPoolExecutor(max_workers=args.jobs) as pool:
        list(pool.map(run_case, matrix))
    check(root, args.candidate, matrix)
