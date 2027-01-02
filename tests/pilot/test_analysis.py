import importlib.util
import unittest
from pathlib import Path
spec=importlib.util.spec_from_file_location('pilot_analysis',Path(__file__).resolve().parents[2]/'scripts'/'analyze-aura-pilot.py')
mod=importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)
def event(decision='accept',reason='none'):
    return {'day':1,'decision':decision,'version':'aura-v1-focus6','freeMinutes':30,'availableMinutes':25,'energy':1,'effortMinutes':15,'effortEnergy':0,'eligible':2,'score':15,'components':{'deadline':0,'taskPriority':9,'goalPriority':6,'checkpoint':0,'shortTask':0,'focusGoal':0,'preferredGoal':0},'skipReason':reason}
def export(*events): return {'format':'aura-pilot-v1','events':list(events)}
class PilotTests(unittest.TestCase):
    def test_aggregate(self):
        r=mod.analyze({'P1':export(event(),event('skip','not_now')),'P2':export(event())})
        self.assertEqual(r['overall'],{'events':3,'accepts':2,'skips':1,'acceptance_rate':0.6667})
        self.assertEqual(r['skip_reasons'],{'not_now':1})
        self.assertEqual(r['by_participant']['P1']['events'],2)
        self.assertEqual(r['by_available_minutes']['16–30']['events'],3)
    def test_empty(self):
        self.assertIsNone(mod.analyze({'P1':export()})['overall']['acceptance_rate'])
    def test_reject_unknown_or_private_fields(self):
        e=event();e['title']='Synthetic';self.assertRaises(ValueError,mod.validate,export(e))
    def test_reject_wrong_version_and_inconsistent_score(self):
        e=event();e['version']='other';self.assertRaises(ValueError,mod.validate,export(e))
        e=event();e['score']=99;self.assertRaises(ValueError,mod.validate,export(e))
    def test_reject_invalid_context(self):
        e=event();e['effortEnergy']=2;self.assertRaises(ValueError,mod.validate,export(e))
    def test_reject_identifier(self):
        self.assertRaises(ValueError,mod.analyze,{'Student name':export()})
