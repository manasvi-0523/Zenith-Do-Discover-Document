import re
import subprocess
import time
import xml.etree.ElementTree as ET

def adb(*args):
    return subprocess.check_output(['adb',*args],text=True,timeout=25).strip()

def tree():
    adb('shell','uiautomator','dump','/sdcard/aura-pilot.xml')
    return ET.fromstring(adb('shell','cat','/sdcard/aura-pilot.xml'))

def coords(node):
    b=list(map(int,re.findall(r'\d+',node.attrib.get('bounds',''))))
    if len(b)!=4 or b[2]<=b[0] or b[3]<=b[1]:
        return None
    return ((b[0]+b[2])//2,(b[1]+b[3])//2)

size=adb('shell','wm','size')
w,h=map(int,re.findall(r'(\d+)x(\d+)',size)[-1])
def swipe(direction):
    start,end=(int(h*.80),int(h*.26)) if direction=='down' else (int(h*.26),int(h*.80))
    adb('shell','input','swipe',str(w//2),str(start),str(w//2),str(end),'350')
    time.sleep(.35)

def locate(label, contains=False, direction='down'):
    # Check current viewport, then both scroll directions. Never match disabled controls.
    for phase in (direction,'up' if direction=='down' else 'down',direction):
        for i in range(8):
            try:
                root=tree()
            except (ET.ParseError,subprocess.SubprocessError):
                time.sleep(.6)
                continue
            for node in root.iter('node'):
                texts=(node.attrib.get('text',''),node.attrib.get('content-desc',''))
                if (any(label in t for t in texts) if contains else label in texts) and node.attrib.get('enabled')!='false':
                    xy=coords(node)
                    if xy and 0<xy[0]<w and 30<xy[1]<h-40:
                        return xy
            swipe(phase)
    raise AssertionError('UI control not found: '+label)

def tap(label, contains=False, direction='down'):
    x,y=locate(label,contains,direction)
    adb('shell','input','tap',str(x),str(y))
    time.sleep(.7)

def visible(label,contains=False,direction='down'):
    locate(label,contains,direction)
    print('PASS UI:',label,flush=True)

def launch():
    adb('shell','am','start','-W','-n',component)
    time.sleep(3)

package='com.manasvi0523.zenith.cipilot'
component=adb('shell','cmd','package','resolve-activity','--brief','-a','android.intent.action.MAIN','-c','android.intent.category.LAUNCHER',package).splitlines()[-1]
assert component.startswith(package+'/'),component
launch()
tap('Agree and start 7-day pilot')
tap('CI synthetic task',direction='up')
tap('Save task effort')
visible('Task effort saved.')
tap('Free minutes',direction='up')
adb('shell','input','keyevent','KEYCODE_MOVE_END')
adb('shell','input','keyevent','KEYCODE_DEL','KEYCODE_DEL')
adb('shell','input','text','40')
adb('shell','input','keyevent','KEYCODE_BACK')
time.sleep(.6)
tap('Suggest one task')
visible('15 minutes · Low effort')
visible('current energy.',contains=True)
tap('Accept')
visible('Accepted. Your next action is CI synthetic task.')
tap('Suggest one task',direction='up')
tap('Not now')
tap('Skip')
visible('Skip recorded.')
# Restart the actual APK, reopen the native SQLite database, verify both rows via export.
adb('shell','am','force-stop',package)
launch()
tap('CI verify feedback')
visible('CI PASS: 2 persisted decisions')
print('PASS: native AURA consent, effort, availability, recommendation reasons, accept, skip and persisted feedback after restart',flush=True)
