import json
C=json.load(open('/tmp/work/audio/cuts.json'))
def m(t):
    s=0.0
    for a,b in C['cuts']:
        if t>=b: s+=b-a
        elif t>a: s+=t-a
    return (t-s)/1.05
