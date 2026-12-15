import sys,csv,re,hashlib,collections,random,json,math,datetime
from pathlib import Path
base=Path(__file__).resolve().parent
src=Path(sys.argv[1]) if len(sys.argv)>1 else Path.home()/'Downloads'/'chatgpt_reviews.csv'
digest=hashlib.sha256(src.read_bytes()).hexdigest()
raw=list(csv.DictReader(src.open(encoding='utf-8-sig',newline='')))
seen=set()
items=[]
for i,r in enumerate(raw,1):
 t=re.sub(r'\s+',' ',r['review'].strip()).casefold()
 if not t or t in seen:continue
 seen.add(t)
 items.append((i,r['date'][:10],int(r['rating']),(r['title']+' '+t).casefold()))
# Domains defined before the held-out records were annotated. Document-level multi-label weak supervision.
patterns=[
('设备兼容与横屏','界面体验',r'ipad|tablet|landscape|horizontal|rotation|rotate|compatib|ios 1[4567]|older ios|device support|横屏|平板'),
('登录与验证','账号与付费',r'log[ -]?(?:in|ging|ged)|sign[ -]?(?:in|up)|verif|phone number|authenticat|access my account|captcha|can.t register|登录|验证'),
('崩溃与卡顿','速度与稳定性',r'crash|freez|frozen|lagg|lag\b|unresponsive|gets stuck|keeps closing|black screen|white screen|卡顿|闪退'),
('电量与发热','速度与稳定性',r'overheat|heat(?:ing|s|ed)? up|battery|drain|gets? hot|phone hot|power consumption|发热|耗电'),
('订阅与退款','账号与付费',r'refund|subscri|bill(?:ing|ed)|payment|purchase|charged|paid|paying|\$20|cancel my|money back|订阅|扣费'),
('回答可信度','回答质量',r'inaccur|accuracy|hallucinat|misinform|wrong|incorrect|outdated|false|unreliable|makes? up|made up|lies\b|lying|\b2021\b|not accurate|错误|不准'),
('语音体验','语音交互',r'voice|speech|speak|dictat|audio|microphone|whisper|read aloud|talk to|语音'),
('对话历史与同步','记忆与历史',r'histor|sync|previous (chat|conversation)|past chat|old chat|saved chat|lost (all|my)|disappear|save (my|the) (chat|conversation)|记录|同步'),
('文字输入与复制','界面体验',r'copy|pasting|paste|keyboard|select text|typing|textbox|text box|enter key|输入|复制'),
('文档和图片','文件处理',r'image|picture|upload|photo|attachment|pdf|文件|图片'),
('响应延迟','速度与稳定性',r'slow|speed|loading|takes? (too|forever|a long)|timed? ?out|wait (a|too)|延迟|太慢'),
('隐私与删除','账号与付费',r'privacy|delete|deletion|data collection|personal data|隐私|删除')]
queries=['iPad landscape mode','cannot sign in','app keeps freezing','phone gets hot','subscription refund','wrong answers','speech recognition','missing previous conversations','copy text','upload a picture','slow response','delete my data']
regs=[re.compile(p) for _,_,p in patterns]
def match(t):return [j for j,p in enumerate(regs) if p.search(t)]
def tokens(s):return re.findall(r"[a-z0-9]+",s)
def rank(data,q,method):
 bag=[collections.Counter(tokens(x[3])) for x in data]
 N=len(bag);av=sum(sum(d.values()) for d in bag)/N
 weights={w:math.log(1+(N-sum(w in doc for doc in bag)+.5)/(sum(w in doc for doc in bag)+.5)) for w in set(tokens(q))}
 df=collections.Counter(w for d in bag for w in d)
 def vector(d):
  v={w:(1+math.log(f))*(math.log((N+1)/(df[w]+1))+1) for w,f in d.items()}
  size=math.sqrt(sum(x*x for x in v.values())) or 1
  return {w:x/size for w,x in v.items()}
 query=vector(collections.Counter(tokens(q)))
 tags=set(match(q))
 out=[]
 for (i,_,_,t),d in zip(data,bag):
  val=0
  for w,idf in weights.items():
   f=d[w];val+=idf*f*2.2/(f+1.2*(.25+.75*sum(d.values())/av))
  if method=='tfidf':
   val=sum(x*query.get(w,0) for w,x in vector(d).items())
  if method=='hybrid':
   val+=8*len(tags.intersection(match(t)))
  if val>0:out.append((val,i))
 return [i for _,i in sorted(out,key=lambda x:(-x[0],x[1]))[:3]]
held=random.Random(479).sample([r for r in items if r[0]>310 and r[2]<=3 and re.search('[a-z]{3}',r[3])],60)
if __name__=='__main__':
 print(digest,len(raw),len(items))
 if '--label' in sys.argv:
  for i,_,_,t in held:print(i,t[:180])
  sys.exit()
 labels=json.loads((base/'labels.json').read_text('utf-8'))
 assert set(map(int,labels))==set(x[0] for x in held)
 scores=[]
 for j,q in enumerate(queries):
  gold=[i for i,*_ in held if j in labels[str(i)]]
  scores.append(dict(q=q,topic=patterns[j][0],gold=gold,tfidf=rank(held,q,'tfidf'),bm25=rank(held,q,'bm25'),hybrid=rank(held,q,'hybrid')))
 rows=[[i,d,s,match(t)] for i,d,s,t in items]
 output={'source':'https://github.com/SaloniJhalani/ChatGPT-Reviews-Sentiment-Analysis/blob/main/data/chatgpt_reviews.csv','sha256':digest,'total':len(raw),'topics':[list(p[:2]) for p in patterns],'held':[x[0] for x in held],'data':rows,'scores':scores}
 (base/'history.json').write_text(json.dumps(output,ensure_ascii=False,separators=(',',':')),encoding='utf8')
 print(collections.Counter(x[2] for x in rows))
 for j,(name,_,_) in enumerate(patterns):
  a=[s for _,_,s,ids in rows if j in ids];print(name,len(a),sum(x<=2 for x in a))
 print('unmatched',sum(not x[3] for x in rows))
 for s in scores:print(s)

