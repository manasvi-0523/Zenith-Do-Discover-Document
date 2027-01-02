#!/usr/bin/env python3
"""Analyze explicitly shared pilot exports locally. Do not put participant data in Git."""
import argparse
import collections
import json
from pathlib import Path

VERSION='aura-v1-focus6'
KEYS={'day','decision','version','freeMinutes','availableMinutes','energy','effortMinutes','effortEnergy','eligible','score','components','skipReason'}
COMPONENTS={'deadline','taskPriority','goalPriority','checkpoint','shortTask','focusGoal','preferredGoal'}
REASONS={'none','wrong_task','too_long','too_tiring','not_now','other'}

def number(v,lo,hi):
    return type(v) is int and lo<=v<=hi

def validate(data):
    if type(data) is not dict or set(data)!={'format','events'} or data['format']!='aura-pilot-v1' or type(data['events']) is not list:
        raise ValueError('Not a supported pilot export')
    if len(data['events'])>10000:
        raise ValueError('Too many events')
    for e in data['events']:
        if type(e) is not dict or set(e)!=KEYS or e['version']!=VERSION or e['decision'] not in ('accept','skip') or e['skipReason'] not in REASONS:
            raise ValueError('Unexpected event schema or engine version')
        if not all(number(e[k],lo,hi) for k,lo,hi in [('day',1,7),('freeMinutes',1,720),('availableMinutes',1,720),('energy',0,2),('effortMinutes',1,180),('effortEnergy',0,2),('eligible',1,100000),('score',0,100)]):
            raise ValueError('Invalid numeric event')
        c=e['components']
        if type(c) is not dict or set(c)!=COMPONENTS or not all(number(v,0,100) for v in c.values()) or sum(c.values())!=e['score']:
            raise ValueError('Invalid scoring breakdown')
        if (c['deadline'] not in (0,3,6,9) or c['taskPriority'] not in (3,6,9) or c['goalPriority']!=6 or any(c[k]!=0 for k in ('checkpoint','shortTask','focusGoal','preferredGoal'))):
            raise ValueError('Unexpected frozen mobile scoring components')
        if not e['effortMinutes']<=e['availableMinutes']<=e['freeMinutes'] or e['effortEnergy']>e['energy'] or (e['decision']=='accept' and e['skipReason']!='none'):
            raise ValueError('Inconsistent event')
    return data['events']

def counts(events):
    total=len(events); accepted=sum(e['decision']=='accept' for e in events)
    return {'events':total,'accepts':accepted,'skips':total-accepted,'acceptance_rate':round(accepted/total,4) if total else None}

def analyze(participants):
    if not 1<=len(participants)<=5 or any(p not in {'P1','P2','P3','P4','P5'} for p in participants):
        raise ValueError('Use one to five anonymous participant labels P1–P5')
    rows=[e for data in participants.values() for e in validate(data)]
    groups={p:{**counts(data['events']),'days_with_decisions':sorted({e['day'] for e in data['events']})} for p,data in participants.items()}
    reasons=collections.Counter(e['skipReason'] for e in rows if e['decision']=='skip')
    def group(key,values):
        return {str(v):counts([e for e in rows if e[key]==v]) for v in values}
    return {'engine':VERSION,'participants_with_exports':len(participants),'participants_with_decisions':sum(v['events']>0 for v in groups.values()),'overall':counts(rows),'by_participant':groups,'by_day':group('day',range(1,8)),'by_energy':group('energy',range(3)),'by_available_minutes':{label:counts([e for e in rows if lo<=e['availableMinutes']<=hi]) for label,lo,hi in [('1–15',1,15),('16–30',16,30),('31–60',31,60),('61+',61,720)]},'by_deadline_points':{str(v):counts([e for e in rows if e['components']['deadline']==v]) for v in (0,3,6,9)},'by_task_priority_points':{str(v):counts([e for e in rows if e['components']['taskPriority']==v]) for v in (3,6,9)},'skip_reasons':dict(sorted(reasons.items())),'limitations':['Exports do not establish enrollment or completion; record these separately with consent.','Repeated decisions are not independent participants.','Five students is exploratory, not causal evidence.','Winner-only telemetry cannot replay alternatives or identify a unique best weight.','Mobile goal focus and preferred-goal bonuses are inactive.','No automatic weight changes.']}

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('exports',nargs='+',help='P1=/local/path.json, etc. Use one final export per consenting participant.')
    a=p.parse_args()
    participants={}
    try:
        for entry in a.exports:
            label,sep,path=entry.partition('=')
            if not sep or label in participants or label not in {'P1','P2','P3','P4','P5'}:
                raise ValueError('Invalid or duplicate participant label')
            f=Path(path)
            if f.stat().st_size>2_000_000: raise ValueError('Export too large')
            participants[label]=json.loads(f.read_text(encoding='utf-8'))
        print(json.dumps(analyze(participants),indent=2,ensure_ascii=False))
    except (ValueError,OSError,TypeError,KeyError):
        p.exit(2,'Invalid or unreadable pilot export; no analysis generated.\n')

if __name__=='__main__': main()
