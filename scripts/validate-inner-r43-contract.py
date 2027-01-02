#!/usr/bin/env python3
"""Versioned, fail-closed standalone R43 / Branding inner-only validation.
This profile is explicit. R42's original inline route validator is unmodified
and is still the default for historical releases. Expected values do not come
from the build being validated.
"""
from collections import Counter
from pathlib import Path
from urllib.parse import urljoin, urlsplit
import gzip
import hashlib
import json
import re
import struct

PROFILE_SHA = 'b830304e588a9a2fe08171578e8444a18a615b290b936a42860bb6f72eda9ccb'
PROFILE_PATH = Path(__file__).resolve().parents[1] / 'provenance/release-contracts/r43-branding-inner-only.json'
ROUTES = ('/ai-systems/', '/ru/ai-systems/')
ORIGIN = 'https://proai-expert.com'
R43_CSS = '/assets/ai-systems-r43/systems.css?v=p22'
R43_JS = '/assets/ai-systems-r43/systems.js?v=p22'
MENU_CSS = '/assets/websites-branding-r94/wb-r9/three-worlds-menu.css?v=p22'

def digest(data):
    return hashlib.sha256(data).hexdigest()

def route_file(root, route):
    return Path(root) / route.strip('/') / 'index.html'

def load_profile():
    data = PROFILE_PATH.read_bytes()
    if digest(data.replace(b'\r\n', b'\n')) != PROFILE_SHA:
        raise ValueError('R43 immutable profile digest mismatch')
    p = json.loads(data)
    if (p.get('schema'), p.get('release_id'), p.get('approved_candidate_commit'), p.get('legacy_base_commit')) != (
        'proai.release.contract.v1', 'r43-branding-inner-only', '0f78eeaf58c6eedfbe6ff845af16bb63eae3fa6a', '08999eebbd04cc9e4a90c8026e89a62f1b20f59e'):
        raise ValueError('R43 profile provenance/identity differs')
    if set(p['ai']['route_hashes']) != set(ROUTES) or set(p['ai']['rendered_route_hashes']) != set(ROUTES):
        raise ValueError('R43 must cover exactly both locale routes')
    expected_branding = {"/websites-branding/", "/ru/websites-branding/"}
    if set(p["branding"]["route_hashes"]) != expected_branding or set(p["branding"]["rendered_route_hashes"]) != expected_branding or len(p["branding"]["asset_hashes"]) != 43:
        raise ValueError("Branding explicit inner-only route/asset scope differs")
    return p


def profile():
    return load_profile()["ai"]


def pinned(root, rel, expected):
    path = Path(root) / rel
    return path.is_file() and digest(path.read_bytes()) in expected

def validate_source(root, legacy_asset_hashes, legacy_source_hashes):
    """Source checks extend (rather than replace) the inherited R42 assets."""
    p = profile()
    errors = []
    if p['r42_source_sha256'] != {'en':legacy_source_hashes[ROUTES[0]], 'ru':legacy_source_hashes[ROUTES[1]]}:
        errors.append('R43 historical R42 source provenance pins changed')
    for route, expected in p['route_hashes'].items():
        if not pinned(root, route_file(Path(), route), expected):
            errors.append(f'{route}: source differs from exact approved R43 inner-only')
    errors.extend(validate_assets(root, legacy_asset_hashes, p))
    return errors

def orbit_count(data):
    pos = count = 0
    while pos < len(data):
        if pos+4>len(data): raise ValueError('truncated orbit length')
        length, = struct.unpack_from('<I',data,pos)
        pos += 4
        if not 12 <= length <= 150000 or pos+length > len(data):
            raise ValueError('invalid/truncated orbit frame')
        frame=data[pos:pos+length]
        if frame[:4] != b'RIFF' or frame[8:12] != b'WEBP':
            raise ValueError('orbit frame is not a WebP')
        pos += length
        count += 1
    return count

def validate_assets(root, legacy_asset_hashes, p):
    errors=[]
    # These are R42's actual asset hashes, not a reconstructed/new manifest.
    for r,h in legacy_asset_hashes.items():
        if not pinned(root,r,[h]):
            errors.append(f'R43 inherited R42 asset missing or changed: {r}')
    for r,h in p['asset_hashes'].items():
        if not pinned(root,r,h):
            errors.append(f'R43 externalized asset missing or changed: {r}')
    try:
        counts=[orbit_count((Path(root)/f'assets/ai-systems-r40/orbit-{i}.bin').read_bytes()) for i in range(12)]
        if counts != [48]*12 or sum(counts)!=576: raise ValueError(f'orbit frames: {counts}')
        if (p['orbit_parts'],p['orbit_frames_per_part'],p['gate_frames'])!=(12,48,282): raise ValueError('historic frame count contract differs')
        spec=json.loads((Path(root)/'assets/ai-systems-r43/gate.json').read_bytes())
        canonical=json.dumps(spec,sort_keys=True,separators=(',',':'),ensure_ascii=False).encode()
        if digest(canonical)!=p['gate_spec_canonical_sha256'] or len(spec['frames'])!=282 or spec['fps']!=24:
            raise ValueError('282-frame original gate specification, timing or model differs')
        # Actual complete gate JSON is structurally identical to both former R42 specs;
        # decompressed protected scene GLBs/studio and original WebP bytes are preserved.
        for r,h in p['gate_uncompressed_sha256'].items():
            dec=gzip.decompress((Path(root)/r).read_bytes())
            if digest(dec)!=h: raise ValueError('original compressed payload differs: '+r)
            if 'gate-' in r:
                if dec[:4]!=b'glTF' or struct.unpack_from('<II',dec,4)!=(2,len(dec)):
                    raise ValueError('invalid original scene GLB: '+r)
            else:
                studio=json.loads(dec)
                if not isinstance(studio,dict) or 'core' not in studio:
                    raise ValueError('original studio library structure differs')
        for r,h in p['legacy_media_sha256'].items():
            if not pinned(root,r,[h]): raise ValueError('original R42 media bytes differ: '+r)
        js=(Path(root)/'assets/ai-systems-r43/systems.js').read_text(encoding='utf8')
        for marker in (
            'const assetRoot=new URL(\'.\',document.currentScript.src)',
            'const filmBase39="/assets/ai-systems-r40/orbit-"',
            'frames.length!==48','%576','resource(\'gate.json\',\'low\')',
            "unpack('gate-'+tr('ru','en')+'.bin',true)", "unpack('studio.bin')",
            "prefers-reduced-motion: reduce", "canvas.addEventListener('webglcontextlost'",
            'new URL(name,assetRoot)'
        ):
            if marker not in js: raise ValueError('reviewed R43 runtime contract missing: '+marker)
    except (OSError, ValueError, KeyError, TypeError, struct.error) as exc:
        errors.append(f'R43 protected graphics/runtime validation: {exc}')
    return errors

def validate_rendered(route, html, site_root, parser_cls, legacy_asset_hashes, legacy_styles):
    if route not in ROUTES:
        return [f'{route}: outside approved R43 route scope']
    p=profile()
    root=Path(site_root)
    errors=[]
    if not pinned(root,route_file(Path(),route),p['rendered_route_hashes'][route]):
        errors.append(f'{route}: generated HTML differs from approved R43 after canonical metadata normalization')
    if route_file(root,route).read_text(encoding='utf8') != html:
        errors.append(f'{route}: supplied HTML differs from actual rendered route')
    parsed=parser_cls(); parsed.feed(html)
    lang='ru' if route.startswith('/ru/') else 'en'
    prefix='/ru/' if lang=='ru' else '/'
    peer='/ai-systems/' if lang=='ru' else '/ru/ai-systems/'
    other='en' if lang=='ru' else 'ru'
    absolute=ORIGIN+route
    ids=Counter(a['id'] for _,a in parsed.tags if 'id' in a)
    tags=lambda name:[a for t,a in parsed.tags if t==name]
    tag_id=lambda name,key:[a for a in tags(name) if a.get('id')==key]
    scopes=('core','scope','context','team','cases','run','control','network','proof','rollout','answers','start','end')
    canvases=('cube3','pack','water','model','city','result')
    checks={
        'unique real ids':bool(ids) and all(n==1 for n in ids.values()),
        'approved standalone mast':len(tags('header'))==1 and tags('header')[0].get('class')=='mast',
        'approved standalone footer':len(tags('footer'))==1 and bool(tag_id('footer','end')),
        'footer components':{'directory','signature-type','r33-mark','site-row','wordmark','profiles','copyright','language'}<=parsed.footer_classes,
        'main and skip link':len(tags('main'))==1 and bool(tag_id('main','main-content')) and any(a.get('href')=='#main-content' and a.get('class')=='r33-skip' for a in parsed.anchors),
        'single H1':len(tags('h1'))==1,
        'scene ids and order':all(ids[x]==1 for x in scopes) and [a.get('id') for _,a in parsed.tags if a.get('id') in scopes]==list(scopes),
        'canvas ids':all(len(tag_id('canvas',x))==1 for x in canvases),
        'menu and close controls':all(len(tag_id('button',x))==1 for x in ('menu','close')) and tag_id('button','menu')[0].get('aria-controls')=='nav' and len(tag_id('dialog','nav'))==1,
        'menu chapters':any(a.get('class')=='chapters-nav' for a in tags('details')),
        'locale':len(tags('html'))==1 and tags('html')[0].get('lang')==lang,
        'canonical':[a.get('href') for a in tags('link') if a.get('rel')=='canonical']==[absolute],
        'hreflang':{(a.get('hreflang'),a.get('href')) for a in tags('link') if a.get('rel')=='alternate'}=={('en',ORIGIN+ROUTES[0]),('ru',ORIGIN+ROUTES[1]),('x-default',ORIGIN+ROUTES[0])} and sum(a.get('rel')=='alternate' for a in tags('link'))==3,
        'indexable':[a.get('content') for a in tags('meta') if a.get('name')=='robots']==['index,follow'],
        'approved scoped external styles':[a.get('href') for a in tags('link') if a.get('rel')=='stylesheet']==[R43_CSS,MENU_CSS],
        'approved scoped external script':[a.get('src') for a in tags('script') if 'src' in a]==[R43_JS],
        'approved core preload':[a.get('href') for a in tags('link') if a.get('rel')=='preload']==['/assets/ai-systems-r43/core.webp'],
        'no stale R42 embedded assets or CSS':ids['motion-r42']==0 and ids['assets']==0,
        'no preview/legacy shell/Liquid':not any(x in html for x in (*legacy_styles,'/assets/css/home-footer-final-r5.css','/assets/js/home-footer-final-r5.js','/assets/css/header-system-v1.css','/assets/js/header-system-v1.js','/assets/css/footer-system-v1.css','data-site-footer-canonical','data-footer-r5','data-home-footer-golden-r3','chatgpt.site','localhost','127.0.0.1')) and '{%' not in html and '{{' not in html,
    }
    for key,ok in checks.items():
        if not ok: errors.append(f'{route}: R43 violation - {key}')
    og=ORIGIN+'/assets/social/ai-systems-r35-'+lang+'.jpg'
    for attr,key,value in (
      ('property','og:image',og),('name','twitter:image',og),('property','og:url',absolute),
      ('property','og:image:type','image/jpeg'),('property','og:image:width','1200'),('property','og:image:height','630'),
      ('property','og:locale','ru_RU' if lang=='ru' else 'en_US')):
        if [a.get('content') for a in tags('meta') if a.get(attr)==key]!=[value]:
            errors.append(f'{route}: R43 social metadata {key} differs')
    for selector,found in (
      ('mast language',[a for a in parsed.anchors if a.get('id')=='locale']),
      ('menu language',[a for a in parsed.anchors if a.get('class')=='switch']),
      ('footer language',[a for a in parsed.footer_links if a.get('class')=='language'])):
        if len(found)!=1 or urljoin(absolute,found[0].get('href',''))!=ORIGIN+peer or found[0].get('lang')!=other:
            errors.append(f'{route}: R43 incorrect {selector}')
        elif selector!='footer language' and found[0].get('hreflang')!=other:
            errors.append(f'{route}: R43 incorrect {selector} hreflang')
    external={'mailto:hello@proai-expert.com','https://t.me/proAiexpert','https://www.linkedin.com/in/ihorhorb/','https://x.com/proaiexpert','https://github.com/proaiexpert'}
    cta=prefix+'contact/?selected_direction=ai_systems_automation#project-intake'
    articles=(('insights/ai-agent-ili-avtomatizatsiya-chto-nuzhno-biznesu/','insights/gde-avtomatizatsiya-daet-pervuyu-realnuyu-polzu-biznesu/') if lang=='ru' else ('insights/ai-agent-or-automation-what-your-business-actually-needs/','insights/where-automation-delivers-its-first-real-roi/'))
    # Exact 13 footer links and complete 41 anchors (including the approved expanded
    # menu and no-JS navigation) with multiplicity, not a permissive set/count check.
    footer=['mailto:hello@proai-expert.com',cta,'https://t.me/proAiexpert',prefix+'ai-systems/',prefix+'websites-branding/',prefix+'case-studies/',prefix+'insights/',prefix+'about/',prefix,'https://www.linkedin.com/in/ihorhorb/','https://x.com/proaiexpert','https://github.com/proaiexpert',peer]
    expected=['#main-content',prefix,peer,prefix,prefix+'websites-branding/',prefix+'case-studies/',cta,
        prefix,prefix,'#core',prefix+'websites-branding/',prefix+'case-studies/',prefix+'insights/',prefix+'about/',prefix+'contact/',peer,
        '#scope','#team','#cases','#control','#proof','#rollout','#answers',cta,cta,prefix+articles[0],prefix+articles[1],cta,*footer]
    actual=[urljoin(absolute,a.get('href','')) for a in parsed.anchors]
    foot_actual=[urljoin(absolute,a.get('href','')) for a in parsed.footer_links]
    if len(footer)!=13 or Counter(foot_actual)!=Counter(urljoin(absolute,x) for x in footer):
        errors.append(f'{route}: R43 footer differs from exact 13 approved destinations')
    if len(expected)!=41 or Counter(actual)!=Counter(urljoin(absolute,x) for x in expected):
        errors.append(f'{route}: R43 navigation destination/multiplicity differs from exact 41 anchors')
    for a,href in zip(parsed.anchors,actual):
        target=urlsplit(href)
        if target.netloc=='proai-expert.com':
            if target.scheme!='https' or a.get('target')=='_blank' or not route_file(root,target.path).is_file():
                errors.append(f'{route}: R43 broken or unsafe internal link {href}')
            if target.path==route and target.fragment and target.fragment not in ids:
                errors.append(f'{route}: R43 missing local anchor {href}')
        elif href not in external:
            errors.append(f'{route}: R43 unexpected external link {href}')
        elif target.scheme=='https' and a.get('target')=='_blank' and 'noopener' not in a.get('rel','').split():
            errors.append(f'{route}: R43 unsafe external window {href}')
    # Actual contact implementation must still accept the approved CTA selection.
    contact=route_file(root,prefix+'contact/')
    if contact.is_file():
        dest=contact.read_text(encoding='utf8')
        allow=re.search(r'const DIRECTIONS\s*=\s*new Set\(\[(.*?)\]\)',dest)
        if not allow or 'ai_systems_automation' not in re.findall(r"['\"]([\w-]+)['\"]",allow.group(1)) or not re.search(r'id=["\']project-intake["\']',dest) or not re.search(r'data-value=["\']ai_systems_automation["\']',dest) or "selectedDirection:allowlisted(pageParams,'selected_direction',DIRECTIONS," not in dest or 'setDirection(requestContext.selectedDirection)' not in dest:
            errors.append(f'{route}: approved CTA contact allowlist/binding or anchor missing')
    else:
        errors.append(f'{route}: approved CTA contact route missing')
    try:
        ld=re.findall(r'<script type="application/ld\+json">([\s\S]*?)</script>',html)
        graph=json.loads(ld[0])['@graph'] if len(ld)==1 else []
        if {(x.get('@type'),x.get('url'),x.get('inLanguage')) for x in graph}!={('WebPage',absolute,'ru-RU' if lang=='ru' else 'en-US'),('Service',absolute,'ru-RU' if lang=='ru' else 'en-US')} or len(graph)!=2:
            raise ValueError('page/service graph or locale differs')
    except (ValueError,TypeError,KeyError,IndexError):
        errors.append(f'{route}: R43 invalid approved page/schema metadata')
    refs=set(re.findall(r'(?:\.\./)+assets/[A-Za-z0-9_./-]+',html))
    for ref in refs:
        path=urlsplit(urljoin(absolute,ref)).path.lstrip('/')
        if path not in legacy_asset_hashes and path not in p['asset_hashes']:
            errors.append(f'{route}: R43 unexpected asset reference {ref}')
    errors.extend(f'{route}: {e}' for e in validate_assets(root,legacy_asset_hashes,p))
    return errors

def validate_branding_assets(root, p):
    return [f'Branding reviewed R9.4/A asset missing or changed: {rel}'
            for rel, pins in p['asset_hashes'].items() if not pinned(root, rel, pins)]


def validate_branding_source(root):
    p=load_profile()['branding']
    errors=validate_branding_assets(root,p)
    errors.extend(f'{route}: source differs from exact approved Branding A'
                  for route,pins in p['route_hashes'].items()
                  if not pinned(root,route_file(Path(),route),pins))
    return errors


def validate_branding_rendered(route, html, root):
    """Additional exact A pins; original R9.4 checks are still called by shell."""
    p=load_profile()['branding']
    if route not in p['rendered_route_hashes']:
        return [f'{route}: outside exact approved Branding A route scope']
    errors=[]
    if not pinned(root,route_file(Path(),route),p['rendered_route_hashes'][route]):
        errors.append(f'{route}: rendered Branding A route differs')
    if route_file(root,route).read_text(encoding='utf8') != html:
        errors.append(f'{route}: supplied Branding HTML differs from rendered output')
    errors.extend(f'{route}: {e}' for e in validate_branding_assets(root,p))
    if html.count('/assets/websites-branding-r94/wb-r9/three-worlds-menu.css?v=p22') != 1:
        errors.append(f'{route}: exact scoped approved menu asset missing/duplicated')
    prefix='/ru/' if route.startswith('/ru/') else '/'
    contact=route_file(root,prefix+'contact/')
    if not contact.is_file():
        errors.append(f'{route}: approved Branding CTA contact missing')
    else:
        dest=contact.read_text(encoding='utf8')
        if "const DIRECTIONS=new Set(['ai_systems_automation','websites_branding'," not in dest or 'id="project-intake"' not in dest or 'data-value="websites_branding"' not in dest or 'setDirection(requestContext.selectedDirection)' not in dest:
            errors.append(f'{route}: approved Branding CTA binding missing')
    return errors
