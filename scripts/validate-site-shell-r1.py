#!/usr/bin/env python3
"""Deterministic source/rendered validation for ProAI Expert Site Shell R2."""

from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path
from urllib.parse import urlsplit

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

def validate_rendered_page(route: str, path: Path, site_root: Path) -> list[str]:
    errors: list[str] = []
    if not path.is_file():
        return [f"{route}: отсутствует rendered index.html"]

    html = path.read_text(encoding="utf-8")
    if route in WB_R94_ROUTES:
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


def source_audit(source_root: Path) -> tuple[list[str], list[str]]:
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
    args = parser.parse_args()

    source_root = args.source_root.resolve()
    site_root = args.site_root.resolve()
    errors, warnings = source_audit(source_root)

    for route in EXPECTED_INNER_ROUTES:
        errors.extend(validate_rendered_page(route, route_file(site_root, route), site_root))

    rendered_inner = 0
    if site_root.is_dir():
        for path in site_root.rglob("*.html"):
            try:
                text = path.read_text(encoding="utf-8", errors="replace")
                if "proai-inner-golden-r1" in text or (path in [route_file(site_root, r) for r in WB_R94_ROUTES] and 'data-wb-release="r94"' in text):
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
