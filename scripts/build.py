import urllib.parse, json, gzip, re, sys, collections
D=sys.argv[1]; OUT=sys.argv[2]
C=D+'/cache/'
# bands
b=json.load(open(D+'/bands/native/homo-sapiens.json'))['chrBands']
bands=collections.OrderedDict()
for x in b:
    p=x.split()
    if len(p)<8: continue
    stain=p[7]+(p[8] if len(p)>8 else '')
    bands.setdefault(p[0],[]).append([p[1]+p[2],int(p[5])-1,int(p[6]),stain])
# tissues header + top tissues
tn=[]; top={}
with gzip.open(C+'tissues/homo-sapiens-tissues.tsv.gz','rt') as f:
    for line in f:
        if line.startswith('## tissues:'):
            tn=[e.split(',')[0] for e in line.split('tissues: ')[1].strip().split(';')]; continue
        if line.startswith('#'): continue
        parts=line.rstrip('\n').split('\t'); g=parts[0]; res=[]
        for e in parts[1:]:
            v=[x if x!='' else '0' for x in e.split(';')]
            n=len(v)
            if n==15: v.insert(1,'0')
            elif n==14: v[1:1]=['0','0']
            elif n==13: v[1:1]=['0','0','0']
            res.append((float(v[3]),int(v[0])))
        res.sort(reverse=True)
        top[g]=[(i,m) for m,i in res[:3]]
# proteins -> protein coding symbols
pc=set()
with gzip.open(C+'proteins/homo-sapiens-proteins.tsv.gz','rt') as f:
    for line in f:
        if line.startswith('#'): continue
        k=line.split('\t',1)[0]
        m=re.match(r'(.+)-\d{3}$',k)
        if m: pc.add(m.group(1))
# synonyms
syn={}
with gzip.open(C+'synonyms/homo-sapiens-synonyms.tsv.gz','rt') as f:
    for line in f:
        if line.startswith('#'): continue
        p=line.rstrip('\n').split('\t'); syn[p[0]]=[s for s in p[1:] if s][:6]
# variants
li=gzip.open(C+'variants/homo-sapiens-variants.tsv.li.gz','rt').read().split('\n')
dis=None; rng={}
for l in li:
    if l.startswith('# disease_mondo_ids_and_names = '): dis=json.loads(l.split(' = ',1)[1])
    elif l and not l.startswith('#'):
        g,s,n=l.split('\t'); rng[g]=(int(s),int(n))
vb=gzip.open(C+'variants/homo-sapiens-variants.tsv.gz','rb').read()
disUsed={}; clin={}
for g,(s,n) in rng.items():
    rows=[r.split('\t') for r in vb[s:s+n].decode().split('\n') if r and not r.startswith('#')]
    cnt=collections.Counter()
    for r in rows:
        for d in r[5].split(','):
            if d!='': cnt[int(d)]+=1
    tops=[]
    for d,_ in cnt.most_common(3):
        nm=dis[d].split('|',1)
        if nm[1].lower() in ('not_provided','not_specified'): continue
        disUsed.setdefault(d,len(disUsed)); tops.append(disUsed[d])
    clin[g]=(len(rows),tops)
disList=[None]*len(disUsed)
for d,i in disUsed.items():
    mid,nm=dis[d].split('|',1); disList[i]=[mid,nm.replace('_',' ')]
# interactions (WikiPathways)
it=json.load(gzip.open(C+'interactions/homo-sapiens-interactions.json.gz'))
pw=it['pathwayNamesById']; inter={}
# genes
genes=[]; syms=set()
with gzip.open(C+'genes/homo-sapiens-genes.tsv.gz','rt') as f:
    rows=[l.rstrip('\n').split('\t') for l in f if not l.startswith('#')]
syms={r[4] for r in rows}
pwUsed={}
for g,lst in it['interactions'].items():
    if g not in syms: continue
    partners=collections.Counter(); pws=collections.Counter()
    for pid,a,bb in lst:
        pws[pid]+=1
        for s in a+bb:
            s=s.strip()
            if s and s!=g and s in syms: partners[s]+=1
    pl=[pwUsed.setdefault(p,len(pwUsed)) for p,_ in pws.most_common(3)]
    inter[g]=([p for p,_ in partners.most_common(8)],pl)
pwList=[None]*len(pwUsed)
for p,i in pwUsed.items(): pwList[i]=['WP'+p,pw.get(p,'')]
lines=[]
for r in rows:
    ch,st,ln,sid,sym,desc=r[:6]
    t=';'.join(f'{i}:{m:g}' for i,m in top.get(sym,[]))
    cv=clin.get(sym); ip=inter.get(sym)
    lines.append('\t'.join([ch,st,ln,sid,sym,urllib.parse.unquote(desc).replace('\t',' '),'1' if sym in pc else '0',t,
        str(cv[0]) if cv else '', ','.join(map(str,cv[1])) if cv else '',
        ','.join(ip[0]) if ip else '', ','.join(map(str,ip[1])) if ip else '',
        ','.join(syn.get(sym,[]))]))
open(OUT+'/genes.tsv','w').write('\n'.join(lines))
json.dump({'bands':bands,'tissues':tn,'diseases':disList,'pathways':pwList},open(OUT+'/meta.json','w'),separators=(',',':'),ensure_ascii=False)
print(len(lines),len(pc),len(clin),len(inter),len(disList),len(pwList))
