"""Create local annotation projects and compare frozen predictions against reviewed labels."""
import json, sys, random, re
from pathlib import Path
from collections import defaultdict

def load(path):
    data=json.loads(Path(path).read_text(encoding='utf-8-sig'))
    return data['rows'] if isinstance(data,dict) else data

def dump(path,data):
    path.write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf8')

def split(rows,out):
    groups=defaultdict(list)
    seen=set()
    for x in rows:
        key=re.sub(r'\s+','',x['text'].casefold())
        if not key or key in seen:continue
        seen.add(key)
        groups[x['score'],len(key)>15,x['topic']=='其他'].append(x)
    rng=random.Random(601)
    for a in groups.values():rng.shuffle(a)
    pool=[]
    while len(pool)<300 and groups:
        for k in list(groups):
            pool.append(groups[k].pop())
            if not groups[k]:del groups[k]
            if len(pool)==300:break
    if len(pool)!=300:raise ValueError('需要至少 300 条不同正文')
    out.mkdir(exist_ok=True,parents=True)
    for n,label in enumerate(['dev','test']):
        chosen=[]
        for i,x in enumerate(pool[n::2],1):
            chosen.append(dict(id=i,originalId=x['id'],text=x['text'],score=x['score'],topic=x['topic'],mood=x['mood'],product=x.get('product',''),version=x.get('version',''),day=x.get('day','')))
        dump(out/(label+'.json'),dict(name=label,rows=chosen,drafts={},skip=0))
        print(label,len(chosen),'negative',sum(x['mood']=='负面' for x in chosen),'other',sum(x['topic']=='其他' for x in chosen))
    # A shareable index contains no text, user identifiers or model predictions.
    dump(out/'split6.json',{k:[x['originalId'] for x in load(out/(k+'.json'))] for k in ['dev','test']})

def prediction(x):
    if x.get('pending6'):return x['pending6']
    if x.get('fail6') or x.get('cache6'):raise ValueError('请先处理暂存与失败项')
    if 'sem6' in x:return x['sem6']
    pts=[] if x['topic']=='其他' else [dict(topic=x['topic'],mood=x['mood'],intent='',quote=x['text'])]
    return dict(type='具体反馈' if pts else '未分类',mood=x['mood'],points=pts)

def compare(gold,rows):
    if len(rows)!=len(gold) or not rows:raise ValueError('样本数不匹配')
    errors=[]
    tp=fp=fn=valid=mood=neg=hit=good=leak=quotes=matched=0
    for g,x in zip(gold,rows):
        if (g['text'],g['id'])!=(x['text'],x['id']):raise ValueError('编号或正文不匹配')
        a,b=prediction(g),prediction(x)
        if a.get('source')!='人工':raise ValueError('金标准必须逐条人工确认')
        if b.get('source')=='人工':raise ValueError('预测中含人工标签，请使用独立预测副本')
        valid+=((a['type'] in ['具体反馈','主题缺口'])==(b['type'] in ['具体反馈','主题缺口']))
        mood+=a['mood']==b['mood']
        u,v=({p['topic'] for p in r['points']} for r in (a,b))
        tp+=len(u&v);fp+=len(v-u);fn+=len(u-v)
        h,j=({p['topic'] for p in r['points'] if p['mood']=='负面'} for r in (a,b))
        neg+=len(h);hit+=len(h&j)
        if a['type']=='泛好评':
            good+=1;leak+=any(p['mood']=='负面' or p['intent']=='功能建议' for p in b['points'])
        for p in b['points']:
            quotes+=1;matched+=bool(p['quote'] and p['quote'] in x['text'])
        if a['mood']!=b['mood'] or u!=v or h!=j or a['type']!=b['type']:errors.append(x['id'])
    def rate(n,d):return round(n/d,4) if d else None
    return dict(n=len(rows),model_predictions=sum(bool(x.get('pending6') or x.get('sem6')) for x in rows),specific_accuracy=rate(valid,len(rows)),sentiment_accuracy=rate(mood,len(rows)),topic_micro_f1=rate(2*tp,2*tp+fp+fn),negative_topic_recall=rate(hit,neg),generic_praise_leak=rate(leak,good),quote_match=rate(matched,quotes),review_ids=errors)

if __name__=='__main__':
    if sys.argv[1]=='split':split(load(sys.argv[2]),Path(sys.argv[3]))
    elif sys.argv[1]=='compare':
        for f in sys.argv[3:]:print(f,compare(load(sys.argv[2]),load(f)))
    else:raise SystemExit('split project.json output_dir | compare gold.json baseline.json model.json ...')
