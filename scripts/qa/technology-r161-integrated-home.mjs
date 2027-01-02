/* Technology Assembly R7.3 – integration, not a replacement for physical-device QA.
 * Historical filename and evidence location intentionally retain the CI contract.
 * No npm install: use the same Python 3 standard library already present in the
 * social-preview source step to parse actual elements (not comments or strings). */
import {spawnSync} from 'node:child_process';
const args=process.argv.slice(2);
if(args.length && (args.length!==2 || args[0]!=='--profile' || args[1]!=='native-p23-r43')) {
  console.error('Unknown Technology release profile');process.exit(1);
}
const activeProfile=args.length?args[1]:'r73-legacy';
const run=spawnSync('python3',['-c',String.raw`
from html.parser import HTMLParser
from pathlib import Path
import json,re,struct,sys,hashlib

ROOT=Path('_site')
REPORT=Path('r161-production-integration-evidence/results.json')
errors=[]; cases=[]; common={}
class Element:
    def __init__(self,tag='',attrs=(),parent=None):
        self.tag=tag; self.a=dict(attrs); self.parent=parent; self.content=[]
    def nodes(self):
        for k in self.content:
            if isinstance(k,Element):
                yield k
                yield from k.nodes()
    def text(self):
        return ''.join(k.text() if isinstance(k,Element) else k for k in self.content)
    def find(self,tag=None,cls=None,attr=None):
        return [k for k in self.nodes() if (not tag or k.tag==tag) and (not cls or cls in k.a.get('class','').split()) and (not attr or attr in k.a)]
    def direct(self,tag):
        return [k for k in self.content if isinstance(k,Element) and k.tag==tag]

class Page(HTMLParser):
    # Explicitly closed Jekyll HTML; SVG self-closing tags are honored by HTMLParser.
    void=set('area base br col embed hr img input link meta param source track wbr'.split())
    def __init__(self,source):
        super().__init__(convert_charrefs=True)
        self.doc=Element(); self.active=self.doc; self.feed(source); self.close()
    def handle_starttag(self,tag,attrs):
        child=Element(tag,attrs,self.active); self.active.content.append(child)
        if tag not in self.void:self.active=child
    def handle_endtag(self,tag):
        node=self.active
        while node.parent and node.tag!=tag:node=node.parent
        if node.parent:self.active=node.parent
    def handle_startendtag(self,tag,attrs):
        self.active.content.append(Element(tag,attrs,self.active))
    def handle_data(self,data):self.active.content.append(data)

def first(seq):return seq[0] if seq else Element()
def txt(node):return ' '.join(node.text().split())
def check(dest,scope,name,ok):
    dest[name]=bool(ok)
    if not ok:errors.append(dict(lang=scope,type=name))
def assert_file(path):
    p=ROOT/path
    check(common,'assets',path,p.is_file() and p.stat().st_size>0)
    return p.read_bytes() if p.is_file() else b''

# Keep original rollback-asset and brand checks; old scripts must not be loaded.
logo='/assets/brand/proai-logo-r341/proai-logo-r341-static-cube-320.png'
assert_file(logo.lstrip('/'))
for rev in ('1-5-1','1-6-1'):
    for ext in ('css','js'):assert_file('assets/'+ext+'/home-technology-fold-flow-r'+rev+'.'+ext)
base='assets/tech-a/'
profile=sys.argv[1]
controller='/assets/tech-a/assembly.js?v=7.1'
styles=assert_file(base+'assembly.css').decode(); script=assert_file(base+'assembly.js').decode()
if profile=='native-p23-r43':
    raw=Path('provenance/release-contracts/native-p23-r43.json').read_bytes()
    pin='8f3b2a3a80d5ec24ba9cf316a38925c99c85f0bec431cfdb5cdbb00bdc05fe15'
    check(common,'assets','native-p23-profile-digest',hashlib.sha256(raw.replace(b'\r\n',b'\n')).hexdigest()==pin)
    doc=json.loads(raw)
    check(common,'assets','native-p23-profile-identity',doc.get('release_id')=='native-p23-r43' and doc.get('approved_candidate_commit')=='0f78eeaf58c6eedfbe6ff845af16bb63eae3fa6a')
    tech=doc['technology']
    check(common,'assets','native-p23-controller-version',tech['historical_controller']==controller and tech['reviewed_controller']=='/assets/tech-a/assembly.js?v=p2-decode')
    controller=tech['reviewed_controller']
    for rel,hashes in tech['asset_hashes'].items():
        check(common,'assets','native-p23-exact '+rel,(ROOT/rel).is_file() and hashlib.sha256((ROOT/rel).read_bytes()).hexdigest() in hashes)
elif profile!='r73-legacy':
    raise ValueError('unknown Technology release profile')
assert_file(base+'relay-view.js')
glb=assert_file(base+'relay.glb')
check(common,'assets','glb2-valid-length',len(glb)>=20 and glb[:4]==b'glTF' and struct.unpack_from('<II',glb,4)==(2,len(glb)))
check(common,'assets','renderer-and-model-referenced',"import(where('relay-view.js?v=5.0'))" in script and "where('relay.glb')" in script)
check(common,'assets','reduced-motion-branch','prefers-reduced-motion' in styles and 'prefers-reduced-motion' in script and 'stillImages()' in script)
for stem in ([f'pose{i}{sz}' for i in range(5) for sz in ('','-sm')]+[f'scrub/{i:02d}' for i in range(21)]):
    name=base+stem+'.webp'; data=assert_file(name)
    check(common,'assets','WebP '+stem, len(data)>=20 and data[:4]==b'RIFF' and data[8:12]==b'WEBP' and int.from_bytes(data[4:8],'little')+8==len(data))

COPY={
  "en": {
    "h2": "The system determines the tools.",
    "lead": "ProAI Expert connects data, tasks and teams in one system. Where a decision needs human judgment, people stay in control.",
    "case": "Case study / Bilingual website",
    "stages": [
      [
        "Understand",
        "What the business needs",
        "We identify the goals, the processes to improve and the data already available.",
        "Incoming data",
        "AI tools for analysis",
        "Understand. What the business needs. We identify the goals, the processes to improve and the data already available. In the assembly: incoming data. AI tools for analysis: OpenAI, Claude, Gemini."
      ],
      [
        "Configure",
        "Rules and exceptions",
        "Routine work runs automatically. When an exception arises, the system waits for the person responsible to decide.",
        "Decision point",
        "Automation tools",
        "Configure. Rules and exceptions. Routine work runs automatically. When an exception arises, the system waits for the person responsible to decide. In the assembly: decision point. Automation tools: n8n, Make, Zapier."
      ],
      [
        "Connect",
        "Context travels with the task",
        "The next team gets the data it needs and the decisions already made.",
        "Team handoff",
        "Examples of communication channels",
        "Connect. Context travels with the task. The next team gets the data it needs and the decisions already made. In the assembly: team handoff. Examples of communication channels: Gmail (Email), Twilio (SMS / voice), Telegram (Messages)."
      ],
      [
        "Launch",
        "Verifying the outcome",
        "We check whether the intended action was completed, the status was updated and the process owner can see the outcome.",
        "End-to-end check",
        "Release tools",
        "Launch. Verifying the outcome. We check whether the intended action was completed, the status was updated and the process owner can see the outcome. In the assembly: end-to-end check. Release tools: GitHub (Versioning), Vercel (Hosting), Cloudflare (Hosting)."
      ]
    ]
  },
  "ru": {
    "h2": "Система определяет инструменты.",
    "lead": "ProAI Expert связывает данные, задачи и команды в одну систему. Там, где нужно решение человека, контроль остаётся у него.",
    "case": "Кейс / Двуязычный сайт",
    "stages": [
      [
        "Понять",
        "Что нужно бизнесу",
        "Определяем цели, какие процессы нужно улучшить и какие данные уже есть.",
        "Входные данные",
        "ИИ для анализа",
        "Понять. Что нужно бизнесу. Определяем цели, какие процессы нужно улучшить и какие данные уже есть. На схеме: входные данные. ИИ для анализа: OpenAI, Claude, Gemini."
      ],
      [
        "Настроить",
        "Правила и исключения",
        "Типовые процессы идут автоматически. В нестандартной ситуации система ждёт решения ответственного.",
        "Точка решения",
        "Инструменты автоматизации",
        "Настроить. Правила и исключения. Типовые процессы идут автоматически. В нестандартной ситуации система ждёт решения ответственного. На схеме: точка решения. Инструменты автоматизации: n8n, Make, Zapier."
      ],
      [
        "Связать",
        "Контекст переходит с задачей",
        "Следующий отдел получает необходимые данные и уже принятые решения.",
        "Передача между отделами",
        "Примеры каналов связи",
        "Связать. Контекст переходит с задачей. Следующий отдел получает необходимые данные и уже принятые решения. На схеме: передача между отделами. Примеры каналов связи: Gmail (Почта), Twilio (SMS / голос), Telegram (Уведомления)."
      ],
      [
        "Внедрить",
        "Проверяем результат",
        "Проверяем, выполнено ли нужное действие, обновился ли статус и видит ли результат ответственный.",
        "Проверка полного цикла",
        "Инструменты выпуска",
        "Внедрить. Проверяем результат. Проверяем, выполнено ли нужное действие, обновился ли статус и видит ли результат ответственный. На схеме: проверка полного цикла. Инструменты выпуска: GitHub (Версии), Vercel (Размещение), Cloudflare (Хостинг)."
      ]
    ]
  }
}
marks=[['OpenAI','Claude','Gemini'],['n8n','Make','Zapier'],['Gmail','Twilio','Telegram'],['GitHub','Vercel','Cloudflare']]
def mark_path(name):
    return ('/assets/tech-a/' if name in ('Telegram','Cloudflare') else '/assets/brand/platforms/')+name.lower()+'-mark.svg'
for group in marks:
    for name in group:assert_file(mark_path(name).lstrip('/'))
for lang,page in (('en','index.html'),('ru','ru/index.html')):
    takes={}; cases.append(dict(lang=lang,checks=takes))
    def ok(n,v):check(takes,lang,n,v)
    file=ROOT/page
    ok('compiled-homepage-present',file.is_file())
    if not file.is_file():continue
    html=file.read_text(); cases[-1]['htmlBytes']=len(html.encode())
    doc=Page(html).doc; nodes=list(doc.nodes()); v=COPY[lang]
    byid=lambda id:[n for n in nodes if n.a.get('id')==id]
    old=re.compile(r'home-technology-fold-flow-r[\d.-]+\.(css|js)(?:$|[?#])')
    css=[n for n in doc.find('link') if 'stylesheet' in n.a.get('rel','').split()]
    scripts=doc.find('script',attr='src')
    techcss=[n for n in css if n.a.get('href','').split('?')[0]=='/assets/tech-a/assembly.css']
    techjs=[n for n in scripts if n.a['src'].split('?')[0]=='/assets/tech-a/assembly.js']
    ok('one-active-stylesheet',len(techcss)==1 and techcss[0].a['href']=='/assets/tech-a/assembly.css?v=7.2')
    ok('one-deferred-controller',len(techjs)==1 and techjs[0].a['src']==controller and 'defer' in techjs[0].a)
    ok('no-obsolete-assets',not any(old.search(n.a.get('href','') or n.a.get('src','')) for n in css+scripts))
    ok('no-obsolete-markup',not doc.find(attr='data-home-tech-fold-flow') and not doc.find(attr='data-ff-panel'))
    ok('no-uncompiled-includes',not re.search(r'{[%{][^\n}]*?(?:home-technology-fold-flow|homepage-technology-assembly|include\b)',html))
    ok('original-brand-mark',any(n.a.get('src')==logo for n in doc.find('img')))
    found=byid('technology'); tech=first(found)
    ok('unique-tech-section',len(found)==1 and tech.tag=='section' and tech in doc.find('section','pa-a') and len(doc.find('section','pa-a'))==1)
    ok('one-controller-target-in-correct-language',doc.find(attr='data-a-local')==[tech] and tech.a.get('data-a-local')==lang)
    if not found:continue
    near=tech.parent.direct('section'); pos=near.index(tech) if tech in near else -1
    prev=near[pos-1] if pos>0 else Element()
    nxt=near[pos+1] if 0<=pos<len(near)-1 else Element()
    ok('previous-section-two-worlds','data-tw-r5' in prev.a and prev.a.get('id')=='two-worlds-clean-golden-r4')
    ok('next-section-financial-stream','home-fs-showcase-r14' in nxt.a.get('class','').split())
    title='home-tech-ff-title-'+lang
    ok('h2-and-labelledby',tech.a.get('aria-labelledby')==title and len(byid(title))==1 and first(tech.find('h2')) is first(byid(title)) and txt(first(byid(title)))==v['h2'])
    ok('broad-business-lead',txt(first(tech.find('p','pa-a-lead')))==v['lead'])
    articles=tech.find('article','pa-a-step'); ctls=tech.find('button',attr='data-a-go'); cues=tech.find(cls='pa-a-cue')
    mirror=tech.find('ol','pa-a-access'); lis=first(mirror).direct('li')
    ok('four-ordered-accessible-stages',len(mirror)==1 and len(lis)==4 and bool(mirror[0].a.get('aria-label')))
    ok('four-ordered-articles',[x.a.get('data-a-step') for x in articles]==['0','1','2','3'])
    ok('four-ordered-controls',[x.a.get('data-a-go') for x in ctls]==['0','1','2','3'])
    ok('four-ordered-cues',[x.a.get('data-a-cue') for x in cues]==['1','2','3','4'])
    for i,row in enumerate(v['stages']):
        stage,heading,body,cue,category,desc=row; n=i+1
        el=first(articles[i:i+1]); ctl=first(ctls[i:i+1]); cueEl=first(cues[i:i+1])
        def stageok(label,cond):ok(f'{n}-{label}',cond)
        stageok('stage-label',txt(first(el.find('p','pa-a-step-label'))).endswith(stage))
        stageok('visible-heading',txt(first(el.find('h3')))==heading)
        stageok('visible-copy',txt(first(el.find('p','pa-a-copy')))==body)
        stageok('readout-cue',txt(cueEl)==cue)
        stageok('working-labelled-button',ctl.a.get('type')=='button' and ctl.a.get('aria-label')==(f'Stage {n}: {stage}' if lang=='en' else f'Этап {n}: {stage}') and txt(first(ctl.find('b')))==stage)
        stageok('accessible-complete-transcript',txt(first(lis[i:i+1]))==desc)
        group=first(el.find('div','pa-a-marks')); items=first(group.find('ul')).direct('li')
        stageok('tool-category',txt(first(group.direct('p')))==category)
        stageok('three-brands-and-their-assets',len(items)==3 and all(txt(first(item.find('span',attr='translate')))==brand and first(item.find('img')).a.get('src')==mark_path(brand) for item,brand in zip(items,marks[i])))
        fallback='/assets/tech-a/pose'+str(n)+'.webp?v=7'; modest=fallback.replace('.webp','-sm.webp')
        stageok('reduced-motion-source',first(el.find('img',attr='data-a-src')).a.get('data-a-src')==fallback)
        fallbackImg=first(first(el.find('noscript')).find('img'))
        stageok('no-js-source',fallbackImg.a.get('src')==fallback and modest+' 600w' in fallbackImg.a.get('srcset',''))
    poster=first(tech.find('img','pa-a-poster'))
    ok('initial-poster',poster.a.get('src')=='/assets/tech-a/pose0.webp?v=7' and '/assets/tech-a/pose0-sm.webp?v=7 600w' in poster.a.get('srcset',''))
    # R05.3: the owner chose a direct, title-led handoff; the same case CTA belongs in the proof itself.
    nextId='fs-showcase-r14-title-'+lang
    ok('no-duplicate-case-teaser',not tech.find(cls='pa-a-exit') and not any(a.a.get('href')=='#'+nextId for a in tech.find('a')))
    casePath=('https://proai-expert.com/ru/' if lang=='ru' else 'https://proai-expert.com/')+'case-studies/financial-stream/'
    target=first(byid(nextId)); ctas=[a for a in nxt.find('a') if a.a.get('href')==casePath]
    ok('case-heading-and-one-real-link',len(byid(nextId))==1 and target.tag=='h2' and txt(target)=='Financial Stream' and target in list(nxt.nodes()) and len(ctas)==1 and bool(txt(ctas[0])))

REPORT.parent.mkdir(parents=True,exist_ok=True)
result=dict(version='R7.3',pass_=not errors,common=common,cases=cases,errors=errors)
result['pass']=result.pop('pass_')
REPORT.write_text(json.dumps(result,ensure_ascii=False,indent=2))
print('TECH_R73_COMPILED_HOMEPAGE '+json.dumps(dict(version='R7.3',languages=len(cases),assertions=len(common)+sum(len(c['checks']) for c in cases),errors=errors),ensure_ascii=False))
sys.exit(int(bool(errors)))
`,activeProfile],{stdio:'inherit'});
if(run.error)console.error(run.error.message);
process.exitCode=run.status??1;
