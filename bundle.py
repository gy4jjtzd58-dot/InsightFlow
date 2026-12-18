from pathlib import Path
p=Path(__file__).resolve().parent
def read(n):return (p/n).read_text('utf8')
js='\n'.join(read(s+'.js') for s in ['analysis','planner','workbench','vectors','encoder','studio','checks','decision','themes','semantic','batch','deepseek','prd63','quality64']).replace('__DOUBAO__',read('doubao.json')).replace('__PUBLIC__',read('public.json')).replace('__HISTORY__',read('history.json'))
h=read('ui.html').replace('/* IMPORT */',read('import.js')).replace('/* METHODS */',js).replace('/* STUDIO */',read('studio.css')+read('decision.css')+read('themes.css')+read('dawn-native.css')+read('dawn.css')+read('semantic.css')).replace('<!-- STUDIO -->',read('studio.html')+read('decision.html')+read('themes.html')+read('semantic.html'))
dawn='if (typeof document.addEventListener === "function") {\n'+read('dawn-native.js')+'\n'+read('dawn.js')+'\n}'
h=h.replace('/* DAWN */',dawn)
(p/'InsightFlow-Dawn.html').write_text(h,'utf8')

(p/'index.html').write_text(h,'utf8')
