"""Read an exported debug log locally. Emit numeric aggregates only."""
from collections import Counter
from itertools import chain
import json
import math
import re
from statistics import median
import sys


def number(x):
    return type(x) in (int, float) and 0 <= x < 1e12 and math.isfinite(x)


def metadata(line):
    try:
        data = json.loads(line)
        return data if isinstance(data, dict) else {}
    except (ValueError, RecursionError):
        return {}


def summary(lines):
    stats = Counter()
    times, old, current = [], [], []
    previous = ''
    # Diagnostic messages occupy one line, their metadata the next.
    for line in chain(lines, ['']):
        header, previous = previous, line[:500].strip()
        if not header.startswith('['):
            continue
        if '[turn] Time skip phases:' in header:
            data = metadata(line)
            phases = data.get('phases')
            if not isinstance(phases, list):
                continue
            writing = [x.get('ms') for x in phases if isinstance(x, dict) and x.get('phase') == 'writing']
            total = data.get('totalMs')
            if len(writing) == 1 and number(writing[0]) and number(total) and 0 < total >= writing[0]:
                times.append(total)
                stats['writingMs'] += writing[0]
                stats['multipleRequests'] += int(number(data.get('requests')) and data['requests'] > 1)
        elif '[turn] Time skip AI attempt timing.' in header:
            data = metadata(line)
            if number(data.get('elapsedMs')):
                current.append(data)
        elif '[ai-call] task "jumpForward":' in header:
            match = re.search(r' answered in (\d+(?:\.\d+)?)s\.', header)
            if match:
                elapsed = round(float(match[1])*1000, 3)
                if number(elapsed):
                    old.append(dict(metadata(line), elapsedMs=elapsed))
            elif 'request to ' in header:
                stats['requestsLogged'] += 1
                stats['reasoningFlagFalse'] += int(metadata(line).get('reasoning') is False)
            elif 'cancel' in header.lower():
                stats['cancelled'] += 1
        elif re.search(r'\[ai\] Task "jumpForward" attempt \d+ REJECTED:', header):
            stats['rejected'] += 1
            stats['unparseable'] += int('no complete parseable JSON' in header)
        elif '[ai] Bounded timeline consequence correction' in header:
            stats['correctionReports'] += 1
        elif '[ai] Task "jumpForward" accepted payload.' in header:
            data = metadata(line)
            events = data.get('events')
            if not isinstance(events, list):
                continue
            stats['acceptedPayloads'] += 1
            stats['payloadChars'] += len(json.dumps(data, ensure_ascii=False, separators=(',', ':')))
            for e in events:
                if isinstance(e, dict) and isinstance(e.get('description'), str):
                    stats['events'] += 1
                    stats['descriptionChars'] += len(e['description'])
                    if e.get('importance') == 'minor':
                        stats['minorEvents'] += 1
                        stats['minorChars'] += len(e['description'])
    stats['phaseReports'] = len(times)
    if times:
        stats.update(totalMs=sum(times), medianMs=median(times), maxMs=max(times))
        stats['writingPercent'] = round(100*stats['writingMs']/sum(times), 2)
    # These two streams can describe the same calls. Never sum them together.
    stats['timedAttempts'] = len(current)
    stats['legacyAnswers'] = len(old)
    calls = current or old
    if calls:
        stats['medianCallMs'] = median(a['elapsedMs'] for a in calls)
        for field in ('promptTokens', 'outputTokens', 'thinkingTokens'):
            values = [a[field] for a in calls if number(a.get(field))]
            stats[field+'Samples'] = len(values)
            if values:
                stats[field+'Median'] = median(values)
        paired = [(a['firstByteMs'], a['elapsedMs']) for a in calls
                  if number(a.get('firstByteMs')) and a['firstByteMs'] <= a['elapsedMs']]
        stats['firstByteSamples'] = len(paired)
        if paired:
            stats['medianFirstByteMs'] = median(x for x, _ in paired)
            stats['medianAfterFirstByteMs'] = median(y-x for x, y in paired)
            stats['afterFirstByteMs'] = sum(y-x for x, y in paired)
            stats['pairedElapsedMs'] = sum(y for _, y in paired)
    return dict(stats)


if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit('Usage: python3 timing.py LOG_FILE')
    try:
        with open(sys.argv[1], encoding='utf-8-sig', errors='replace') as source:
            print(json.dumps(summary(source), indent=2, sort_keys=True))
    except (OSError, ValueError, RecursionError, OverflowError):
        sys.exit('Could not read log. Check the file and format.')
