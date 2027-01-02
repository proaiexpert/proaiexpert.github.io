#!/usr/bin/env python3
"""Deterministic source/rendered validation for ProAI Expert Site Shell R2."""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import runpy
import sys
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")


EXPECTED_INNER_ROUTES = (
    "/about/",
    "/ai-systems/",
    "/case-studies/",
    "/case-studies/alina-horb/",
    "/case-studies/financial-stream/",
    "/case-studies/local-repair-pro/",
    "/contact/",
    "/insights/",
    "/insights/ai-agent-or-automation-what-your-business-actually-needs/",
    "/insights/ai-ready-website-for-business/",
    "/insights/ai-search-optimization-for-service-businesses/",
    "/insights/does-your-service-business-need-a-multilingual-website/",
    "/insights/how-much-does-a-business-website-cost-in-2026-a-strategic-budget-view/",
    "/insights/how-to-evaluate-a-website-proposal/",
    "/insights/process-clarity-comes-before-scalable-automation/",
    "/insights/repair-redesign-or-rebuild-your-business-website/",
    "/insights/website-builder-or-custom-website-what-a-service-business-should-choose/",
    "/insights/what-a-premium-website-really-means-for-a-service-business/",
    "/insights/what-happens-after-a-lead-arrives/",
    "/insights/where-automation-delivers-its-first-real-roi/",
    "/insights/why-service-business-websites-fail-to-convert-high-intent-visitors/",
    "/ru/about/",
    "/ru/ai-systems/",
    "/ru/case-studies/",
    "/ru/case-studies/alina-horb/",
    "/ru/case-studies/financial-stream/",
    "/ru/case-studies/local-repair-pro/",
    "/ru/contact/",
    "/ru/insights/",
    "/ru/insights/ai-agent-ili-avtomatizatsiya-chto-nuzhno-biznesu/",
    "/ru/insights/ai-ready-sayt-dlya-biznesa/",
    "/ru/insights/ai-search-optimization-dlya-servisnogo-biznesa/",
    "/ru/insights/arkhitektura-konversii-gde-sayt-teryaet-klienta-eshche-do-pervogo-kontakta/",
    "/ru/insights/arkhitektura-vkhodyashchego-potoka-poryadok-v-zayavkakh/",
    "/ru/insights/chto-proiskhodit-posle-zayavki/",
    "/ru/insights/chto-znachit-premialnyy-sayt-dlya-servisnogo-biznesa/",
    "/ru/insights/ekonomika-proekta-pochemu-otsenka-po-stranitsam-oshibochna/",
    "/ru/insights/gde-avtomatizatsiya-daet-pervuyu-realnuyu-polzu-biznesu/",
    "/ru/insights/kak-proverit-predlozhenie-na-sayt-v-ssha/",
    "/ru/insights/konstruktor-sayta-ili-sayt-na-zakaz-chto-vybrat-servisnomu-biznesu/",
    "/ru/insights/peredelat-sayt-ili-sozdat-novyy-kak-vybrat/",
    "/ru/insights/sayt-dlya-russkoyazychnogo-biznesa-v-ssha/",
    "/ru/websites-branding/",
    "/websites-branding/",
)

GOLDEN_STYLES = (
    "/assets/css/home-footer-golden-r3.css",
    "/assets/css/home-footer-golden-r3-1.css",
    "/assets/css/home-footer-golden-r3-2-polish.css",
    "/assets/css/home-footer-golden-r3-3-micro-polish.css",
    "/assets/css/home-footer-signature-r4.css",
)

# R42-G is the independently reviewed, owner-approved standalone AI Systems release.
# This exact-route contract does not apply to the Home, Branding or legacy inner routes.
AI_R42_ROUTES = ("/ai-systems/", "/ru/ai-systems/")
AI_R42_SOURCE_SHA256 = {
    "/ai-systems/": "d98f7a18f59510a06d1f80e0b5cf3f80bef101492b6942b02bb7bd9ff273d268",
    "/ru/ai-systems/": "b08b4ef2ddb709b9360b85df721bf6cf42ba6dbf275a2f9185ac71b8faddd2df",
}
AI_R42_BODY_SHA256 = {
    "/ai-systems/": "27630bb3827104059d7560afa17912732862eadba5084130e574ab49fa06a334",
    "/ru/ai-systems/": "30c1f660e8b5cca4068e619e33aa8e254ee07754af34ac727430c12752e6feff",
}
AI_R42_STYLE_SHA256 = {
    "/ai-systems/": "87caa8f7baa72a06957b76092091c30d3bebe86f3c72d33e7d37607373d99040",
    "/ru/ai-systems/": "0fb0bf1314dc31b7d357ca90301c8c135d34c0f0a9eea3a1ed9ad4f534a1de4d",
}
AI_R42_ASSET_SHA256 = {
    "assets/ai-systems-r35/core-cycle.webp": "a4c9f19fe7b913c6740e1851c6baa3d795f09e8d3a43cc4a8551517785eed4eb",
    "assets/ai-systems-r35/instrument-sans-latin-wght-normal.woff2": "2ee17598a98d8a59e4df8152d015bec9ab8e4d5672cc0ab42bef806b568e3971",
    "assets/ai-systems-r35/inter-variable-cyrillic.woff2": "aebf2ab4a4ce6810d73c1ac7be7cafb4e5ec4cee2d6db5fb3e09691747ec4bd6",
    "assets/ai-systems-r35/inter-variable-latin.woff2": "c940764593d0fe5d596be327ca7558855e018039fb78509aa21921fd3644c3e4",
    "assets/ai-systems-r35/opened.webp": "9ca9556d9dba95d88a9ce4583ae47ea0b4c6ba33c11a235bccc8b069468b7be8",
    "assets/ai-systems-r35/proai-header-r111-static-cube-320.png": "e481f62328d12b0cad271c5245acb014a4b98815515dc258ac02c854fa9014d3",
    "assets/ai-systems-r35/scrub.webp": "b9b2902d3e759a4bc201d3b90ab695b5f796d08141ca74a6111de2f39fd8a969",
    "assets/ai-systems-r40/orbit-0.bin": "741026bdb929bb9fc8ee3191c12efaec145c3cc2d42c6771aff1c213a6a4e0bd",
    "assets/ai-systems-r40/orbit-1.bin": "a262a9b10e9c7135b3c852e8aa778a7bb6f8c83f80af16bcf18d8307caf8b993",
    "assets/ai-systems-r40/orbit-10.bin": "ccb3b524d5b952b91259a2cb74238f005236049454c9376e13581b89f32a930f",
    "assets/ai-systems-r40/orbit-11.bin": "34456dbfbf0e6413ba97cd5fa8cac6c13dc971a0021feb9908576d037260482c",
    "assets/ai-systems-r40/orbit-2.bin": "d616d21d0a4d9b594e753d4a4d9e859a2b32796b026798b78643e8dc3dd9fe4b",
    "assets/ai-systems-r40/orbit-3.bin": "1d34c826d9594c3496f9b570452c102f1e729865573e4a1075fed15dd54946b7",
    "assets/ai-systems-r40/orbit-4.bin": "9229a97571480880aabb099e44489698f6a6e2a98fb7f34ba87cfc305b817659",
    "assets/ai-systems-r40/orbit-5.bin": "5cdb1090722b331e6a55528eb03c3e0097ef821308ecb9e28dce3f4a15b21b44",
    "assets/ai-systems-r40/orbit-6.bin": "0cbde31456a8658096793b8150c67ad8ae3d0c696ccc528e5c90e4c3cb20d67b",
    "assets/ai-systems-r40/orbit-7.bin": "ae2d3a2c82f844ee0ca85cd9be8f15188f2c95d96de349bfd9521ff9d579f5e6",
    "assets/ai-systems-r40/orbit-8.bin": "8df4f667c929236dbd337153ee5e5dbd3f485b08d46ccffe671cfa79a79335a9",
    "assets/ai-systems-r40/orbit-9.bin": "e0398596890542fae7d716a4e9b75c1f6221b44225cce61a07ac6b9243b36ec3",
    "assets/social/ai-systems-r35-en.jpg": "27e2368b3b2c3cf9b1ab4bace3dc09d9bb1bcd79d6ae64340f608328873a8340",
    "assets/social/ai-systems-r35-ru.jpg": "18a12967782e112c56f9e2437bca88ec753e68b578f87be3b078fe37b8a0d5cc",
}

# Historical R5 AI validator retained for legacy code; exact R42 routes dispatch first.
R5_AI_ROUTES = ("/ai-systems/", "/ru/ai-systems/")
WB_R94_ROUTES = ("/websites-branding/", "/ru/websites-branding/")
R5_CSS = "/assets/css/home-footer-final-r5.css"
R5_JS = "/assets/js/home-footer-final-r5.js"
R5_PARTS = (
    "pf5-main", "pf5-cta", "pf5-lead", "pf5-action", "pf5-contact",
    "pf5-nav", "pf5-signature", "pf5-bottom", "pf5-brand", "pf5-socials",
    "pf5-meta", "pf5-copyright",
)


ALLOWED_SHELL_STYLE_FILES = {
    Path("assets/css/header-system-v1.css"),
    Path("assets/css/header-footer-logo-r1.css"),
    Path("assets/css/home-footer-golden-r3.css"),
    Path("assets/css/home-footer-golden-r3-1.css"),
    Path("assets/css/home-footer-golden-r3-2-polish.css"),
    Path("assets/css/home-footer-golden-r3-3-micro-polish.css"),
    Path("assets/css/home-footer-signature-r4.css"),
}

SHELL_ELEMENT = re.compile(r"(?<![-\w.#])(header|footer|section|nav)(?![-\w])", re.I)
MAIN_ELEMENT = re.compile(r"(?<![-\w.#])main(?![-\w])", re.I)
STYLE_BLOCK = re.compile(r"<style\b[^>]*>([\s\S]*?)</style>", re.I)
CSS_RULE = re.compile(r"([^{}]+)\{")


def route_file(site_root: Path, route: str) -> Path:
    relative = route.strip("/")
    return site_root / relative / "index.html" if relative else site_root / "index.html"


def split_selectors(value: str) -> list[str]:
    parts: list[str] = []
    start = depth = 0
    for index, char in enumerate(value):
        if char == "(":
            depth += 1
        elif char == ")":
            depth = max(0, depth - 1)
        elif char == "," and depth == 0:
            parts.append(value[start:index])
            start = index + 1
    parts.append(value[start:])
    return parts


def shell_leaking_selectors(css: str, body_classes: set[str] | None = None) -> list[str]:
    """Return selectors that can reach the canonical shell from page CSS."""
    leaks: list[str] = []
    for rule in CSS_RULE.finditer(css):
        raw = rule.group(1)
        if raw.lstrip().startswith("@") or ";" in raw:
            continue
        for selector in split_selectors(raw):
            stripped = selector.strip()
            prefix = re.match(r"^(?:/\*[\s\S]*?\*/\s*)*", stripped)
            body = stripped[prefix.end() :] if prefix else stripped
            if not body or body.startswith("@"):
                continue
            match = SHELL_ELEMENT.search(body)
            if not match:
                continue
            element = match.group(1).lower()
            owner_prefix = body[: match.start()]
            class_tokens = set(re.findall(r"\.([A-Za-z_][\w-]*)", owner_prefix))
            id_tokens = set(re.findall(r"#([A-Za-z_][\w-]*)", owner_prefix))
            if body_classes is None:
                has_descendant_scope = bool(class_tokens or id_tokens) and not body.startswith("body")
            else:
                has_descendant_scope = bool(id_tokens or (class_tokens - body_classes))
            if has_descendant_scope:
                continue
            if element in {"section", "nav"}:
                if MAIN_ELEMENT.search(owner_prefix):
                    continue
            elif ":not(.proai-inner-golden-r1)" in owner_prefix:
                continue
            leaks.append(body)
    return leaks


def rendered_style_audit(route: str, html: str, site_root: Path) -> list[str]:
    errors: list[str] = []
    seen: set[tuple[str, str]] = set()
    body_match = re.search(r"<body\b[^>]*\bclass=[\"']([^\"']*)[\"']", html, re.I)
    body_classes = set(body_match.group(1).split()) if body_match else set()
    for index, block in enumerate(STYLE_BLOCK.findall(html), start=1):
        for selector in shell_leaking_selectors(block, body_classes):
            key = (f"inline-style-{index}", selector)
            if key not in seen:
                seen.add(key)
                errors.append(f"{route}: shell-leaking inline CSS — {selector}")

    hrefs = re.findall(
        r'<link\b[^>]*rel=["\']stylesheet["\'][^>]*href=["\']([^"\']+\.css(?:\?[^"\']*)?)["\']',
        html,
        re.IGNORECASE,
    )
    for href in hrefs:
        asset = urlsplit(href).path
        relative = Path(asset.lstrip("/"))
        if relative in ALLOWED_SHELL_STYLE_FILES or relative.name.startswith("homepage-"):
            continue
        path = site_root / relative
        if not path.is_file():
            continue
        css = path.read_text(encoding="utf-8", errors="replace")
        for selector in shell_leaking_selectors(css, body_classes):
            key = (relative.as_posix(), selector)
            if key not in seen:
                seen.add(key)
                errors.append(f"{route}: shell-leaking CSS в {relative.as_posix()} — {selector}")
    return errors


def validate_ai_footer_r5(route: str, html: str, site_root: Path) -> list[str]:
    errors: list[str] = []
    lang = "ru" if route.startswith("/ru/") else "en"
    prefix = "/ru/" if lang == "ru" else "/"
    other_lang = "en" if lang == "ru" else "ru"
    locale_target = "/ai-systems/" if lang == "ru" else "/ru/ai-systems/"
    title = (
        "Какой процесс в вашем бизнесе всё ещё приходится делать вручную?"
        if lang == "ru" else "Which workflow in your business still depends on manual work?"
    )
    action = "Обсудить автоматизацию" if lang == "ru" else "Discuss automation"
    checks = {
        "AI R5 footer marker": html.count(f'data-footer-r5="{lang}"') == 1,
        "AI R5 footer ID": html.count('id="home-footer"') == 1,
        "AI R5 signature": html.count('id="pf5-rim"') == 1,
        "AI R5 CSS": html.count(R5_CSS) == 1,
        "AI R5 JS": html.count(R5_JS) == 1,
        "absence of legacy R3/R4 footer": (
            'data-home-footer-golden-r3' not in html
            and 'data-site-footer-canonical="golden-r1"' not in html
            and all(asset not in html for asset in (
                *GOLDEN_STYLES,
                "/assets/js/home-footer-golden-r3.js",
                "/assets/js/home-footer-signature-r4.js",
            ))
        ),
    }
    for label, passed in checks.items():
        if not passed:
            errors.append(f"{route}: violation - {label}")
    footer = re.findall(r'<footer\b[^>]*id="home-footer"[^>]*>[\s\S]*?</footer>', html, re.I)
    if len(footer) != 1 or len(re.findall(r'<footer\b', html, re.I)) != 1:
        return errors + [f"{route}: expected exactly one R5 footer"]
    footer_html = footer[0]
    if f'data-footer-r5="{lang}"' not in footer_html or 'class="home-footer-final-r5"' not in footer_html:
        errors.append(f"{route}: R5 footer component marker is not canonical")
    for part in R5_PARTS:
        if part not in footer_html:
            errors.append(f"{route}: R5 footer missing {part}")
    if f'<h2 id="pf5-title">{title}</h2>' not in footer_html:
        errors.append(f"{route}: approved AI R5 CTA heading differs")
    if not re.search(r'<a\b(?=[^>]*\sclass="pf5-action")(?=[^>]*\shref="' + re.escape(prefix + 'contact/#project-intake') + r'")[^>]*>\s*' + re.escape(action) + r'\s*<span\b', footer_html):
        errors.append(f"{route}: approved AI R5 CTA action differs")
    expected_links = {
        prefix + "contact/#project-intake", prefix + "ai-systems/",
        prefix + "websites-branding/", prefix + "case-studies/",
        prefix + "insights/", prefix + "about/", prefix, locale_target,
        "mailto:hello@proai-expert.com", "https://t.me/proAiexpert",
        "https://github.com/proaiexpert", "https://www.linkedin.com/in/ihorhorb/",
        "https://x.com/proaiexpert",
    }
    links = re.findall(r'<a\b[^>]*\bhref="([^"]+)"', footer_html, re.I)
    if len(links) != 13 or set(links) != expected_links:
        errors.append(f"{route}: AI R5 footer links differ from approved 13 destinations")
    if not re.search(
        r'<a\b(?=[^>]*\shref="' + re.escape(locale_target) + r'")'
        r'(?=[^>]*\slang="' + other_lang + r'")(?=[^>]*\shreflang="' + other_lang + r'")[^>]*>',
        footer_html, re.I,
    ):
        errors.append(f"{route}: R5 footer locale must target opposite AI Systems route")
    for href in links:
        target = urlsplit(href)
        if not target.scheme and not target.netloc and target.path.startswith("/"):
            if not route_file(site_root, target.path).is_file():
                errors.append(f"{route}: R5 footer links to missing route {target.path}")
    return errors



def validate_wb_r94(route: str, html: str, site_root: Path) -> list[str]:
    """Owner-approved standalone R9.4 shell; strict scope is the two WB routes."""
    errors: list[str] = []
    lang = "ru" if route.startswith("/ru/") else "en"
    prefix = "/ru/" if lang == "ru" else "/"
    peer = "/websites-branding/" if lang == "ru" else "/ru/websites-branding/"
    other = "en" if lang == "ru" else "ru"
    folder = "/assets/websites-branding-r94/"
    cta = prefix + "contact/?selected_direction=websites_branding#project-intake"
    footer = re.findall(r'<footer\b[^>]*id="footer"[^>]*>[\s\S]*?</footer>', html, re.I)
    checks = {
        "release marker": html.count('data-wb-release="r94"') == 1,
        "mast": len(re.findall(r'<header\b[^>]*class="mast"[^>]*>', html)) == 1,
        "footer": len(footer) == 1 and len(re.findall(r'<footer\b', html, re.I)) == 1,
        "hero/identity/scope/lumen/folio scenes": all(html.count(f'id="{x}"') == 1 for x in ('signature','scope','identity','build','lumen','after-click','work','start','brief','choice','answer','exhibit','nav','menu')),
        "locale": re.search(r'<html\b[^>]*lang="'+lang+r'"', html) is not None,
        "canonical": f'https://proai-expert.com{route}' in html and re.search(r'<link\b[^>]*href="https://proai-expert.com'+re.escape(route)+r'"[^>]*rel="canonical"', html) is not None,
        "no preview robots": not re.search(r'<meta\b(?=[^>]*name="robots")(?=[^>]*content="[^"]*noindex)', html,re.I),
        "no unresolved Liquid": "{%" not in html and "{{" not in html,
        "canonical logo": folder+'hero/proai-header-r111-static-cube-320.png' in html and 'proai-logo-r341__wordmark' in html,
        "standalone assets only": re.search(r'/assets/css/(?:header-system-v1|home-footer-golden|home-footer-final|footer-system-v1)',html) is None,
    }
    for key, passed in checks.items():
        if not passed: errors.append(f"{route}: R9.4 violation - {key}")
    assets = re.findall(r'<(?:script|link)\b[^>]*(?:src|href)="([^"]+)"',html,re.I)
    local_assets = [a for a in assets if a.startswith("/assets/")]
    wired = [folder+name for name in (
        "hero/wordmark.css","hero/studio.css","hero/sequence.js","hero/fold.mjs",
        "wb-r9/world.css","wb-r9/lumen.css","wb-r9/scope.css","wb-r9/impression.css",
        "wb-r9/light.js","wb-r9/lumen.js","wb-r9/world.js","wb-r9/impression.js",
    )]
    for asset in wired:
        if local_assets.count(asset)!=1: errors.append(f"{route}: expected one {asset}")
    for asset in local_assets:
        if not asset.startswith(folder) or not (site_root/urlsplit(asset).path.lstrip("/")).is_file():
            errors.append(f"{route}: unexpected or missing R9.4 asset {asset}")
    for langcode, target in (("en","/websites-branding/"),("ru","/ru/websites-branding/"),("x-default","/websites-branding/")):
        if not re.search(r'<link\b(?=[^>]*href="https://proai-expert.com'+re.escape(target)+r'")(?=[^>]*hreflang="'+langcode+r'")(?=[^>]*rel="alternate")',html):
            errors.append(f"{route}: missing reciprocal hreflang {langcode}")
    for a in re.findall(r'<a\b[^>]*>',html,re.I):
        m=re.search(r'\bhref="([^"]+)"',a)
        if not m: continue
        href=m.group(1)
        if href.startswith("/") and not href.startswith("//"):
            if 'target="_blank"' in a or not route_file(site_root,urlsplit(href).path).is_file():
                errors.append(f"{route}: internal link missing or new-tab {href}")
        if href.startswith("https://proai-expert.com/"):
            errors.append(f"{route}: preview absolute anchor {href}")
    for selector in ('id="locale"','class="switch"'):
        if not re.search(r'<a\b(?=[^>]*'+selector+r')(?=[^>]*href="'+re.escape(peer)+r'")(?=[^>]*lang="'+other+r'")(?=[^>]*hreflang="'+other+r'")',html):
            errors.append(f"{route}: wrong locale control {selector}")
    for data_go, href in (("", prefix), ("contact/?selected_direction=websites_branding#project-intake", cta)):
        if not re.search(r'<a\b(?=[^>]*data-go="'+re.escape(data_go)+r'")(?=[^>]*href="'+re.escape(href)+r'")',html):
            errors.append(f"{route}: wrong script-mapped internal link {href}")
    for cls in ('cta','start-link'):
        if not re.search(r'<a\b(?=[^>]*class="[^"]*\b'+cls+r'\b[^"]*")(?=[^>]*href="'+re.escape(cta)+r'")',html):
            errors.append(f"{route}: wrong project CTA {cls}")
    if len(footer)==1:
        foot=footer[0]
        parts=("base-map","base-contact","imprint","footer-logo","switch","to-top")
        if any(part not in foot for part in parts):
            errors.append(f"{route}: incomplete owner-approved R9.4 footer")
        links=re.findall(r'<a\b[^>]*\bhref="([^"]+)"',foot,re.I)
        expected={cta,prefix+"ai-systems/","#signature",prefix+"case-studies/",prefix+"insights/",prefix+"about/",prefix,peer,
            "mailto:hello@proai-expert.com","https://t.me/proAiexpert","https://github.com/proaiexpert","https://www.linkedin.com/in/ihorhorb/","https://x.com/proaiexpert"}
        if len(links)!=14 or set(links)!=expected or links.count("#signature")!=2:
            errors.append(f"{route}: R9.4 footer link set differs: {links}")
    return errors

class AI42HTML(HTMLParser):
    """Parse actual HTML tags, not markup-like strings in inline canvas scripts."""
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.tags = []
        self.anchors = []
        self.footer_links = []
        self.footer_classes = set()
        self.in_footer = False

    def handle_starttag(self, tag, attrs):
        attr = dict(attrs)
        self.tags.append((tag, attr))
        if tag == "footer":
            self.in_footer = True
        if self.in_footer:
            self.footer_classes.update(attr.get("class", "").split())
        if tag == "a":
            self.anchors.append(attr)
            if self.in_footer:
                self.footer_links.append(attr)

    def handle_endtag(self, tag):
        if tag == "footer":
            self.in_footer = False


def validate_ai_r42(route: str, html: str, site_root: Path) -> list[str]:
    """Verify the standalone R42 shell with the same fail-closed scope as WB R9.4."""
    errors: list[str] = []
    if route not in AI_R42_ROUTES:
        return [f"{route}: outside the approved R42 route scope"]
    parsed = AI42HTML()
    parsed.feed(html)
    origin = "https://proai-expert.com"
    lang = "ru" if route.startswith("/ru/") else "en"
    prefix = "/ru/" if lang == "ru" else "/"
    peer = "/ai-systems/" if lang == "ru" else "/ru/ai-systems/"
    other = "en" if lang == "ru" else "ru"
    absolute = origin + route
    ids = Counter(a["id"] for _, a in parsed.tags if "id" in a)
    tags = lambda name: [a for t, a in parsed.tags if t == name]
    tag_id = lambda name, key: [a for a in tags(name) if a.get("id") == key]
    body = re.search(r"<body(?:\s[^>]*)?>.*?</body>", html, re.S | re.I)
    style_bytes = "\0".join(STYLE_BLOCK.findall(html)).encode("utf-8")
    scopes = ("core", "scope", "context", "team", "cases", "run", "control",
              "network", "proof", "rollout", "answers", "start", "end")
    canvases = ("cube3", "pack", "water", "model", "city", "result")
    legacy = (*GOLDEN_STYLES, R5_CSS, R5_JS, "/assets/css/header-system-v1.css",
              "/assets/js/header-system-v1.js", "/assets/css/footer-system-v1.css",
              "data-site-footer-canonical", "data-footer-r5", "data-home-footer-golden-r3")
    checks = {
        "unique real ids": bool(ids) and all(n == 1 for n in ids.values()),
        "approved standalone mast": len(tags("header")) == 1 and tags("header")[0].get("class") == "mast",
        "approved standalone footer": len(tags("footer")) == 1 and bool(tag_id("footer", "end")),
        "footer components": {"directory", "signature-type", "r33-mark", "site-row",
                              "wordmark", "profiles", "copyright", "language"} <= parsed.footer_classes,
        "main and skip link": len(tags("main")) == 1 and bool(tag_id("main", "main-content"))
            and any(a.get("href") == "#main-content" and a.get("class") == "r33-skip" for a in parsed.anchors),
        "single H1": len(tags("h1")) == 1,
        "scene ids": all(ids[x] == 1 for x in scopes),
        "scene order": [a.get("id") for _, a in parsed.tags if a.get("id") in scopes] == list(scopes),
        "canvas ids": all(len(tag_id("canvas", x)) == 1 for x in canvases),
        "R42 motion stylesheet": len(tag_id("style", "motion-r42")) == 1,
        "approved body and script payload": body is not None and hashlib.sha256(body.group(0).encode("utf-8")).hexdigest() == AI_R42_BODY_SHA256[route],
        "approved inline styles": hashlib.sha256(style_bytes).hexdigest() == AI_R42_STYLE_SHA256[route],
        "menu and close controls": all(len(tag_id("button", x)) == 1 for x in ("menu", "close"))
            and tag_id("button", "menu")[0].get("aria-controls") == "nav" and ids["nav"] == 1,
        "locale": len(tags("html")) == 1 and tags("html")[0].get("lang") == lang,
        "canonical": [a.get("href") for a in tags("link") if a.get("rel") == "canonical"] == [absolute],
        "hreflang": {(a.get("hreflang"), a.get("href")) for a in tags("link") if a.get("rel") == "alternate"}
            == {("en", origin+"/ai-systems/"), ("ru", origin+"/ru/ai-systems/"), ("x-default", origin+"/ai-systems/")}
            and sum(a.get("rel") == "alternate" for a in tags("link")) == 3,
        "indexable": [a.get("content") for a in tags("meta") if a.get("name") == "robots"] == ["index,follow"],
        "no preview/legacy shell/Liquid": not any(x in html for x in legacy) and "{%" not in html and "{{" not in html,
        "standalone no external scripts or stylesheets": all("src" not in a for a in tags("script"))
            and not any(a.get("rel") == "stylesheet" for a in tags("link")),
        "approved orbit asset base": ('const filmBase39="' + ("../../" if lang == "ru" else "../")
            + 'assets/ai-systems-r40/orbit-"') in html,
    }
    for key, ok in checks.items():
        if not ok:
            errors.append(f"{route}: R42 violation - {key}")

    og = origin + "/assets/social/ai-systems-r35-" + lang + ".jpg"
    for attr, key, value in (("property", "og:image", og), ("name", "twitter:image", og),
                             ("property", "og:url", absolute), ("property", "og:image:type", "image/jpeg")):
        if [a.get("content") for a in tags("meta") if a.get(attr) == key] != [value]:
            errors.append(f"{route}: R42 social metadata {key} differs")
    for selector, found in (("mast language", [a for a in parsed.anchors if a.get("id") == "locale"]),
                            ("menu language", [a for a in parsed.anchors if a.get("class") == "switch"]),
                            ("footer language", [a for a in parsed.footer_links if a.get("class") == "language"])):
        if len(found) != 1 or urljoin(absolute, found[0].get("href", "")) != origin + peer or found[0].get("lang") != other:
            errors.append(f"{route}: R42 incorrect {selector}")
        elif selector != "footer language" and found[0].get("hreflang") != other:
            errors.append(f"{route}: R42 incorrect {selector} hreflang")

    external = {"mailto:hello@proai-expert.com", "https://t.me/proAiexpert",
                "https://www.linkedin.com/in/ihorhorb/", "https://x.com/proaiexpert",
                "https://github.com/proaiexpert"}
    contact = origin + prefix + "contact/#project-intake"
    cta = origin + prefix + "contact/?selected_direction=ai_systems#project-intake"
    studio_links = {origin + prefix + p for p in ("websites-branding/", "case-studies/", "insights/", "about/")}
    expected_footer = external | studio_links | {contact, origin+prefix+"ai-systems/", origin+prefix, origin+peer}
    footer_links = [urljoin(absolute, a.get("href", "")) for a in parsed.footer_links]
    if len(footer_links) != 13 or set(footer_links) != expected_footer:
        errors.append(f"{route}: R42 footer differs from 13 approved destinations")
    permitted_article_paths = (
        ("insights/ai-agent-ili-avtomatizatsiya-chto-nuzhno-biznesu/",
         "insights/gde-avtomatizatsiya-daet-pervuyu-realnuyu-polzu-biznesu/")
        if lang == "ru" else
        ("insights/ai-agent-or-automation-what-your-business-actually-needs/",
         "insights/where-automation-delivers-its-first-real-roi/")
    )
    local_sections = ("main-content", "core", "scope", "team", "cases", "control", "proof", "rollout", "answers")
    expected_all = expected_footer | {cta} | {absolute+"#"+x for x in local_sections} | {origin+prefix+x for x in permitted_article_paths}
    anchor_destinations = [urljoin(absolute, a.get("href", "")) for a in parsed.anchors]
    if set(anchor_destinations) != expected_all or len(anchor_destinations) != 38:
        errors.append(f"{route}: R42 navigation destination/count differs")
    for a, href in zip(parsed.anchors, anchor_destinations):
        target = urlsplit(href)
        if target.netloc == "proai-expert.com":
            if target.scheme != "https" or a.get("target") == "_blank" or not route_file(site_root, target.path).is_file():
                errors.append(f"{route}: R42 broken or unsafe internal link {href}")
            if target.path == route and target.fragment and target.fragment not in ids:
                errors.append(f"{route}: R42 missing local anchor {href}")
        elif href not in external:
            errors.append(f"{route}: R42 unexpected external link {href}")
        elif target.scheme == "https" and a.get("target") == "_blank" and "noopener" not in a.get("rel", "").split():
            errors.append(f"{route}: R42 unsafe external window {href}")

    try:
        ld = re.findall(r'<script type="application/ld\+json">([\s\S]*?)</script>', html)
        graph = json.loads(ld[0])["@graph"] if len(ld) == 1 else []
        if {(x.get("@type"), x.get("url"), x.get("inLanguage")) for x in graph} != {
            ("WebPage", absolute, "ru-RU" if lang == "ru" else "en-US"),
            ("Service", absolute, "ru-RU" if lang == "ru" else "en-US"),
        } or len(graph) != 2:
            raise ValueError("page/service graph or locale differs")
        raw_assets = re.findall(r'<script id="assets" type="application/json">([\s\S]*?)</script>', html)
        assets = json.loads(raw_assets[0]) if len(raw_assets) == 1 else {}
        if len(assets["media"]["brands"]) != 12 or len(assets["media"]["names"]) != 12 or len(assets["scene"]) != 2 or len(assets["spec"]["frames"]) != 282:
            raise ValueError("embedded asset structure differs")
    except (ValueError, TypeError, KeyError, IndexError):
        errors.append(f"{route}: R42 invalid page/schema/embedded assets")

    for asset, expected_hash in AI_R42_ASSET_SHA256.items():
        path = site_root / asset
        if not path.is_file() or hashlib.sha256(path.read_bytes()).hexdigest() != expected_hash:
            errors.append(f"{route}: R42 approved asset missing or changed: {asset}")
    # All explicit relative asset paths must belong to the exact scoped release.
    refs = set(re.findall(r'(?:\.\./)+assets/[A-Za-z0-9_./-]+', html))
    for ref in refs:
        path = urlsplit(urljoin(absolute, ref)).path.lstrip("/")
        if path != "assets/ai-systems-r40/orbit-" and path not in AI_R42_ASSET_SHA256:
            errors.append(f"{route}: R42 unexpected asset reference {ref}")
    return errors


# Explicit migration: original R42 validator stays the historical default.
# Native P2.3/R43 has a separate, pinned contract selected only by release workflow.
def _r43_contract():
    return runpy.run_path(str(Path(__file__).with_name("validate-inner-r43-contract.py")))


def validate_ai_r43(route: str, html: str, site_root: Path) -> list[str]:
    return _r43_contract()["validate_rendered"](
        route, html, site_root, AI42HTML, AI_R42_ASSET_SHA256, GOLDEN_STYLES
    )


def validate_wb_r94_inner_a(route: str, html: str, site_root: Path) -> list[str]:
    # All historical Branding R9.4 checks remain mandatory; exact reviewed A pins are additive.
    return validate_wb_r94(route, html, site_root) + _r43_contract()["validate_branding_rendered"](route, html, site_root)


def validate_rendered_page(route: str, path: Path, site_root: Path, ai_profile: str = "r42-g") -> list[str]:
    errors: list[str] = []
    if not path.is_file():
        return [f"{route}: отсутствует rendered index.html"]

    html = path.read_text(encoding="utf-8")
    if route in AI_R42_ROUTES:
        if ai_profile == "r43-branding-inner-only":
            return validate_ai_r43(route, html, site_root)
        if ai_profile != "r42-g":
            return [f"{route}: unknown explicit AI release profile"]
        return validate_ai_r42(route, html, site_root)
    if route in WB_R94_ROUTES:
        if ai_profile == "r43-branding-inner-only":
            return validate_wb_r94_inner_a(route, html, site_root)
        return validate_wb_r94(route, html, site_root)
    canonical_header_count = len(
        re.findall(r"<header\b[^>]*\bdata-site-header(?:\s|=|>)", html, re.IGNORECASE)
    )
    checks = {
        "канонический Header": canonical_header_count == 1,
        "Header CSS": html.count("/assets/css/header-system-v1.css") == 1,
        "Header JS": html.count("/assets/js/header-system-v1.js") == 1,
        "inner body hook": html.count("proai-inner-golden-r1") >= 1,
    }
    if route in R5_AI_ROUTES:
        errors.extend(validate_ai_footer_r5(route, html, site_root))
    else:
        checks.update({
            "канонический Golden Footer": html.count('data-site-footer-canonical="golden-r1"') == 1,
            "Footer material JS": html.count("/assets/js/home-footer-golden-r3.js") == 1,
            "Footer signature JS": html.count("/assets/js/home-footer-signature-r4.js") == 1,
        })
        for asset in GOLDEN_STYLES:
            checks[f"Footer CSS {asset.rsplit('/', 1)[-1]}"] = html.count(asset) == 1

    for label, passed in checks.items():
        if not passed:
            errors.append(f"{route}: нарушение — {label}")

    if re.search(r'class="[^"]*\bsite-footer\b', html):
        errors.append(f"{route}: активна legacy .site-footer разметка")
    if "/assets/css/footer-system-v1.css" in html:
        errors.append(f"{route}: подключён legacy Footer stylesheet")
    if "{%" in html or "{{" in html:
        errors.append(f"{route}: в rendered HTML остался Liquid")

    errors.extend(rendered_style_audit(route, html, site_root))

    if route in R5_AI_ROUTES:
        return errors  # strict R5 component and link checks already executed

    footer = re.search(
        r'<footer\b[^>]*data-site-footer-canonical="golden-r1"[\s\S]*?</footer>',
        html,
        re.IGNORECASE,
    )
    if not footer:
        return errors

    footer_html = footer.group(0)
    required_footer_parts = (
        "home-footer-golden-r3__eyebrow",
        "home-footer-golden-r3__cta",
        "home-footer-golden-r3__summary",
        "home-footer-golden-r3__signature",
        "home-footer-golden-r3__logo",
        "home-footer-golden-r3__social-rail",
        "home-footer-golden-r3__locale",
        "home-footer-golden-r3__copyright",
    )
    for part in required_footer_parts:
        if part not in footer_html:
            errors.append(f"{route}: Footer не содержит {part}")

    locale = re.search(
        r'class="home-footer-golden-r3__locale"[\s\S]*?<a\s+href="([^"]+)"[^>]*hreflang="(en|ru)"',
        footer_html,
        re.IGNORECASE,
    )
    if not locale:
        errors.append(f"{route}: отсутствует page-specific locale mapping в Footer")
    elif route.startswith("/ru/") and locale.group(2) != "en":
        errors.append(f"{route}: RU Footer должен вести на EN locale")
    elif not route.startswith("/ru/") and locale.group(2) != "ru":
        errors.append(f"{route}: EN Footer должен вести на RU locale")

    for href in re.findall(r'<a\s+[^>]*href="([^"]+)"', footer_html, re.IGNORECASE):
        target = urlsplit(href)
        if target.scheme or target.netloc or not target.path.startswith("/"):
            continue
        target_path = route_file(site_root, target.path)
        if not target_path.is_file():
            errors.append(f"{route}: Footer ведёт на отсутствующий локальный маршрут {target.path}")

    return errors


def source_audit(source_root: Path, ai_profile: str = "r42-g") -> tuple[list[str], list[str]]:
    errors: list[str] = []
    warnings: list[str] = []

    header_include = source_root / "_includes/header-system/header.html"
    footer_entry = source_root / "_includes/footer-system/footer.html"
    footer_component = source_root / "_includes/footer-system/golden.html"
    for path in (header_include, footer_entry, footer_component):
        if not path.is_file():
            errors.append(f"source: отсутствует {path.relative_to(source_root)}")

    if footer_entry.is_file() and "footer-system/golden.html" not in footer_entry.read_text(encoding="utf-8"):
        errors.append("source: footer-system/footer.html не делегирует в canonical Golden component")

    if ai_profile == "r42-g":
        for route, expected_hash in AI_R42_SOURCE_SHA256.items():
            path = route_file(source_root, route)
            if not path.is_file() or hashlib.sha256(path.read_bytes()).hexdigest() != expected_hash:
                errors.append(f"{route}: source no longer matches approved R42-G (update the versioned contract with the next approved release)")
    elif ai_profile == "r43-branding-inner-only":
        errors.extend(_r43_contract()["validate_source"](source_root, AI_R42_ASSET_SHA256, AI_R42_SOURCE_SHA256))
        errors.extend(_r43_contract()["validate_branding_source"](source_root))
    else:
        errors.append("unknown explicit AI release profile")

    excluded_roots = {"_site", "_site-shell-r1", ".git", ".worktrees", "owner-preview"}
    for path in source_root.rglob("*.html"):
        relative = path.relative_to(source_root)
        if any(part in excluded_roots or part.startswith("_site") for part in relative.parts):
            continue
        if relative in (Path("index.html"), Path("ru/index.html")):
            continue
        text = path.read_text(encoding="utf-8", errors="replace")
        if "proai-inner-golden-r1" not in text:
            continue
        if "document.querySelector('header');" in text or 'document.querySelector("header");' in text:
            errors.append(f"source: {relative} активно выбирает canonical Header через generic header selector")
        if re.search(r'<footer\b[^>]*class="[^"]*\bsite-footer\b', text, re.IGNORECASE):
            errors.append(f"source: {relative} содержит активную legacy .site-footer разметку")
        for block in STYLE_BLOCK.findall(text):
            for selector in shell_leaking_selectors(block):
                errors.append(f"source: {relative} содержит shell-leaking CSS — {selector}")

    shell_selector = re.compile(r"\.(?:site-header(?:__|--|\b)|home-footer-golden-r3(?:__|--|\b))")
    for path in source_root.rglob("*.css"):
        relative = path.relative_to(source_root)
        if (
            relative in ALLOWED_SHELL_STYLE_FILES
            or any(part.startswith("_site") for part in relative.parts)
            or (relative.parts[:2] == ("assets", "css") and relative.name.startswith("homepage-"))
        ):
            continue
        if shell_selector.search(path.read_text(encoding="utf-8", errors="replace")):
            errors.append(f"source: {relative} пытается владеть canonical shell selector")

    return errors, warnings


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--source-root", type=Path, default=Path(__file__).resolve().parents[1])
    parser.add_argument("--site-root", type=Path, default=Path("_site"))
    parser.add_argument("--ai-profile", choices=("r42-g", "r43-branding-inner-only"), default="r42-g")
    args = parser.parse_args()

    source_root = args.source_root.resolve()
    site_root = args.site_root.resolve()
    errors, warnings = source_audit(source_root, args.ai_profile)

    for route in EXPECTED_INNER_ROUTES:
        errors.extend(validate_rendered_page(route, route_file(site_root, route), site_root, args.ai_profile))

    rendered_inner = 0
    if site_root.is_dir():
        for path in site_root.rglob("*.html"):
            try:
                text = path.read_text(encoding="utf-8", errors="replace")
                if ("proai-inner-golden-r1" in text
                    or (path in [route_file(site_root, r) for r in WB_R94_ROUTES] and 'data-wb-release="r94"' in text)
                    or (path in [route_file(site_root, r) for r in AI_R42_ROUTES] and (
                        (args.ai_profile == "r42-g" and 'id="motion-r42"' in text)
                        or (args.ai_profile == "r43-branding-inner-only"
                            and '/assets/ai-systems-r43/systems.js?v=p22' in text
                            and '/assets/ai-systems-r43/systems.css?v=p22' in text)))):
                    rendered_inner += 1
            except OSError:
                continue

    if rendered_inner != len(EXPECTED_INNER_ROUTES):
        errors.append(
            f"rendered coverage: найдено {rendered_inner}, ожидалось {len(EXPECTED_INNER_ROUTES)} inner routes"
        )

    for warning in sorted(set(warnings)):
        print(f"WARN {warning}")
    for error in errors:
        print(f"FAIL {error}")

    if errors:
        print(f"SITE SHELL R2: FAIL ({len(errors)} ошибок, {len(set(warnings))} предупреждений)")
        return 1

    print(
        f"SITE SHELL R2: PASS — {rendered_inner}/{len(EXPECTED_INNER_ROUTES)} inner routes; "
        "0 активных shell-leaking правил"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
