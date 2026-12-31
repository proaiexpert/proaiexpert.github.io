#!/usr/bin/env python3
from __future__ import annotations

import argparse
import hashlib
import re
import subprocess
import sys
from pathlib import Path

EN_IMAGE = "https://proai-expert.com/assets/social/proai-home-og-en-r1-1.png"
RU_IMAGE = "https://proai-expert.com/assets/social/proai-home-og-ru-r1-1.png"
EN_ALT = "ProAI Expert — From first impression to result — one system."
RU_ALT = "ProAI Expert — От первого впечатления до результата — одна система."

# Only two exact generated-site paths may use the approved Article 13 image.
ARTICLE13_IMAGE = (
    "https://proai-expert.com/assets/img/insights/"
    "article13-four-futures-one-foundation-og.png"
)
ARTICLE13_PNG = Path("assets/img/insights/article13-four-futures-one-foundation-og.png")
ARTICLE13_SOCIAL = {
    Path("insights/repair-redesign-or-rebuild-your-business-website/index.html"): (
        ARTICLE13_IMAGE,
        "Four Futures / One Foundation — four responsible website decisions: keep, fix, redesign or rebuild.",
    ),
    Path("ru/insights/peredelat-sayt-ili-sozdat-novyy-kak-vybrat/index.html"): (
        ARTICLE13_IMAGE,
        "Four Futures / One Foundation — четыре пути для сайта: сохранить, исправить, редизайн или полная переработка.",
    ),
}


# Article 07 uses one approved language-neutral OG asset in both locales.
ARTICLE07_IMAGE = (
    "https://proai-expert.com/assets/img/insights/"
    "article07-first-automation-roi-og.png"
)
ARTICLE07_PNG = Path("assets/img/insights/article07-first-automation-roi-og.png")
ARTICLE07_PNG_SHA256 = "f339224fea6e207dbf241314b90c3b27f0f3ab5e30d8cc55c4c174a59940e043"
ARTICLE07_SOCIAL = {
    Path("insights/where-automation-delivers-its-first-real-roi/index.html"): (
        ARTICLE07_IMAGE,
        "First Automation ROI — recovered operating capacity with financial payback verified separately.",
    ),
    Path("ru/insights/gde-avtomatizatsiya-daet-pervuyu-realnuyu-polzu-biznesu/index.html"): (
        ARTICLE07_IMAGE,
        "Первая окупаемость автоматизации — освобождённое рабочее время, денежный результат требует проверки.",
    ),
}


# Article 08 uses one approved language-neutral OG asset in both locales.
ARTICLE08_IMAGE = "https://proai-expert.com/assets/img/insights/article08-ai-agent-vs-automation-og.png"
ARTICLE08_PNG = Path("assets/img/insights/article08-ai-agent-vs-automation-og.png")
ARTICLE08_PNG_SHA256 = "d75f33798ba485a50d855b1a2cd10f5cb37e3e19b84921d5b99bbff3b112d9f7"
ARTICLE08_SOCIAL = {
    Path("insights/ai-agent-or-automation-what-your-business-actually-needs/index.html"): (
        ARTICLE08_IMAGE,
        "The Permission Instrument — three distinct operating models inside one permission boundary.",
    ),
    Path("ru/insights/ai-agent-ili-avtomatizatsiya-chto-nuzhno-biznesu/index.html"): (
        ARTICLE08_IMAGE,
        "Инструмент полномочий — три модели работы внутри единой границы разрешений.",
    ),
}


# Article 06 uses one approved language-neutral OG asset in both locales.
ARTICLE06_IMAGE = "https://proai-expert.com/assets/img/insights/article06-website-architecture-og.png"
ARTICLE06_PNG = Path("assets/img/insights/article06-website-architecture-og.png")
ARTICLE06_PNG_SHA256 = "1a6dd2906421130bba411f447d51ef4d3ba6a72ca30f97d9edf7affdf97aa14f"
ARTICLE06_SOCIAL = {
    Path("insights/website-builder-or-custom-website-what-a-service-business-should-choose/index.html"): (
        ARTICLE06_IMAGE,
        "Equal Outcomes — three architectural models with distinct technical foundations.",
    ),
    Path("ru/insights/konstruktor-sayta-ili-sayt-na-zakaz-chto-vybrat-servisnomu-biznesu/index.html"): (
        ARTICLE06_IMAGE,
        "Равнозначные результаты — три архитектурных макета с различными техническими основаниями.",
    ),
}


# Article 12 uses the approved language-neutral precision assembly OG in both locales.
ARTICLE12_IMAGE = "https://proai-expert.com/assets/img/insights/article12-premium-website-quality-og.png"
ARTICLE12_PNG = Path("assets/img/insights/article12-premium-website-quality-og.png")
ARTICLE12_PNG_SHA256 = "a949e44b0edaef1870f26bfcef84c172b4462ac55a9f33ef54aa89b8228b4a73"
ARTICLE12_SOCIAL = {
    Path("insights/what-a-premium-website-really-means-for-a-service-business/index.html"): (
        ARTICLE12_IMAGE,
        "The Precision Assembly — refined architectural shell above precisely fitted structural layers.",
    ),
    Path("ru/insights/chto-znachit-premialnyy-sayt-dlya-servisnogo-biznesa/index.html"): (
        ARTICLE12_IMAGE,
        "Точность сборки — изящная архитектурная оболочка над точно подогнанными слоями конструкции.",
    ),
}


# Article 03 uses one approved language-neutral scope comparison OG in both locales.
ARTICLE04_IMAGE = "https://proai-expert.com/assets/img/insights/article04-og.png"
ARTICLE04_PNG = Path("assets/img/insights/article04-og.png")
ARTICLE04_PNG_SHA256 = "deba848d5d12ed32e1fffc0f41fcf7bd48115fb6657a50c24d7c0b34962304de"
ARTICLE04_SOCIAL = {
    Path("insights/ai-ready-website-for-business/index.html"): (
        ARTICLE04_IMAGE,
        "A professional services website on a desktop monitor, with printed page layouts and a site architecture diagram on the desk.",
    ),
    Path("ru/insights/ai-ready-sayt-dlya-biznesa/index.html"): (
        ARTICLE04_IMAGE,
        "Сайт профессиональных услуг на мониторе, рядом — печатные макеты страниц и схема архитектуры сайта.",
    ),
}


ARTICLE11_IMAGE = "https://proai-expert.com/assets/img/insights/article11-og.png"
ARTICLE11_PNG = Path("assets/img/insights/article11-og.png")
ARTICLE11_PNG_SHA256 = "47ceb6a6ba60fbb80e08db86536711802c8254a5f578a40a821b19b79f275483"
ARTICLE11_SOCIAL = {
    Path("insights/how-much-does-a-business-website-cost-in-2026-a-strategic-budget-view/index.html"): (
        ARTICLE11_IMAGE,
        "A business owner considering a website displayed on a monitor, with project documents on the desk.",
    ),
    Path("ru/insights/ekonomika-proekta-pochemu-otsenka-po-stranitsam-oshibochna/index.html"): (
        ARTICLE11_IMAGE,
        "Владелец бизнеса оценивает сайт на мониторе и проектные документы на рабочем столе.",
    ),
}


ARTICLE10_IMAGE = "https://proai-expert.com/assets/img/insights/article10-og.png"
ARTICLE10_PNG = Path("assets/img/insights/article10-og.png")
ARTICLE10_PNG_SHA256 = "62b1291895397f8f84d7619ebe07b964a2e523b19bfe789ec5dd4ff669a6ae1a"
ARTICLE10_SOCIAL = {
    Path("insights/why-service-business-websites-fail-to-convert-high-intent-visitors/index.html"): (
        ARTICLE10_IMAGE,
        "A woman at a laptop sends an envelope that fades across a gap before reaching a business reception desk.",
    ),
    Path("ru/insights/arkhitektura-konversii-gde-sayt-teryaet-klienta-eshche-do-pervogo-kontakta/index.html"): (
        ARTICLE10_IMAGE,
        "Женщина за ноутбуком отправляет письмо, которое исчезает над разрывом, не достигая стойки приёма заявок компании.",
    ),
}


ARTICLE03_IMAGE = "https://proai-expert.com/assets/img/insights/article03-og.png"
ARTICLE03_PNG = Path("assets/img/insights/article03-og.png")
ARTICLE03_PNG_SHA256 = "ca4026aedee65d3c68d6583da39f473ea418ea10be2d5f9f1e9528ab02f81244"
ARTICLE03_SOCIAL = {
    Path("insights/how-to-evaluate-a-website-proposal/index.html"): (
        ARTICLE03_IMAGE,
        "Two website proposal folders with similar page diagrams but different underlying scope; one has an empty obligation slot.",
    ),
    Path("ru/insights/kak-proverit-predlozhenie-na-sayt-v-ssha/index.html"): (
        ARTICLE03_IMAGE,
        "Две папки с предложениями на разработку сайта: похожие схемы страниц, разный объём работ и незаполненное поле обязательства в одной из папок.",
    ),
}


# Article 05 uses the exact approved language-neutral Four Apertures OG.
ARTICLE05_IMAGE = "https://proai-expert.com/assets/img/insights/article05-og.png"
ARTICLE05_PNG = Path("assets/img/insights/article05-og.png")
ARTICLE05_PNG_SHA256 = "87104c53a355ee5de6d79cdd77aa6ea373ea34515e3b347736a4f2bcad5616ee"
ARTICLE05_SOCIAL = {
    Path("insights/ai-search-optimization-for-service-businesses/index.html"): (
        ARTICLE05_IMAGE,
        "Four distinct paths with a magnifying glass, books, a globe and a compass converge toward a central document folio.",
    ),
    Path("ru/insights/ai-search-optimization-dlya-servisnogo-biznesa/index.html"): (
        ARTICLE05_IMAGE,
        "Четыре отдельных пути с лупой, книгами, глобусом и компасом направлены к папке с документами в центре.",
    ),
}


# Article 01 uses the exact approved language-neutral Accepted Handoff OG.
ARTICLE01_IMAGE = "https://proai-expert.com/assets/img/insights/article01-og.png"
ARTICLE01_PNG = Path("assets/img/insights/article01-og.png")
ARTICLE01_PNG_SHA256 = "ff4d70299bd56c2c57947fb24ed8c4ba003e24e66de4e92319d8eed6f700bf7c"
ARTICLE01_SOCIAL = {
    Path("insights/what-happens-after-a-lead-arrives/index.html"): (
        ARTICLE01_IMAGE,
        "Two people hold the same clipboard with a stylized checklist and an amber next-step arrow during a handoff.",
    ),
    Path("ru/insights/chto-proiskhodit-posle-zayavki/index.html"): (
        ARTICLE01_IMAGE,
        "Два человека одновременно держат планшет со стилизованным чек-листом и янтарной стрелкой следующего действия при передаче.",
    ),
}


# Article09 exact approved Calibrated Release OG.
ARTICLE09_IMAGE = "https://proai-expert.com/assets/img/insights/article09-og.png"
ARTICLE09_PNG = Path("assets/img/insights/article09-og.png")
ARTICLE09_PNG_SHA256 = "b1caec93df04e03264c921ba1dfd11172ee16afc312a41e5f4b6d52ffbdae593"
ARTICLE09_SOCIAL = {
    Path("insights/process-clarity-comes-before-scalable-automation/index.html"): (ARTICLE09_IMAGE, "A precision dial gauge above a rectangular test piece, held by an amber mechanical stop before an open track."),
    Path("ru/insights/arkhitektura-vkhodyashchego-potoka-poryadok-v-zayavkakh/index.html"): (ARTICLE09_IMAGE, "Стрелочный измерительный прибор над прямоугольной деталью, которую удерживает янтарный механический стопор перед свободным путём."),
}

# Article02 exact approved Continuous Thread OG.
ARTICLE02_IMAGE = "https://proai-expert.com/assets/img/insights/article02-og.png"
ARTICLE02_PNG = Path("assets/img/insights/article02-og.png")
ARTICLE02_PNG_SHA256 = "40642f1760488cde3e8d0278d54d499a42bf0d175fc5998e0bb5c721e8ec631a"
ARTICLE02_SOCIAL = {
    Path("insights/does-your-service-business-need-a-multilingual-website/index.html"): (ARTICLE02_IMAGE, "An ivory ribbon and a green ribbon travel over stone steps toward a shared copper platform and destination marker."),
    Path("ru/insights/sayt-dlya-russkoyazychnogo-biznesa-v-ssha/index.html"): (ARTICLE02_IMAGE, "Светлая и зелёная ленты проходят по каменным ступеням к общей медной площадке с указателем назначения."),
}

# Approved service covers: exact routes only; AI Systems R42 uses its two native JPEGs.
# Retain all Home, Websites & Branding and article defaults.
SERVICE_SOCIAL = {
    Path("websites-branding/index.html"): (
        "proai-websites-branding-og-en-r2.png",
        "a8a58c93d333102db08505f41351c6774b4c919254c450b2e7b8e412a1eaceeb",
        "ProAI Expert: From type to site. A jade-and-copper website shown on a laptop and phone.",
    ),
    Path("ru/websites-branding/index.html"): (
        "proai-websites-branding-og-ru-r2.png",
        "450c9bf42814cc79ce4234c9407dd492f69ca6964ebbd5efe87c7cc26b791df2",
        "ProAI Expert: От буквы до сайта. Сайт в изумрудно-медных тонах на ноутбуке и телефоне.",
    ),
    Path("ai-systems/index.html"): (
        "ai-systems-r35-en.jpg",
        "27e2368b3b2c3cf9b1ab4bace3dc09d9bb1bcd79d6ae64340f608328873a8340",
        "ProAI Expert AI Systems: the graphite automation core",
    ),
    Path("ru/ai-systems/index.html"): (
        "ai-systems-r35-ru.jpg",
        "18a12967782e112c56f9e2437bca88ec753e68b578f87be3b078fe37b8a0d5cc",
        "AI-системы ProAI Expert: графитовое ядро автоматизации",
    ),
}

ASSETS = {
    "en": {
        "filename": "proai-home-og-en-r1-1.png",
        "sha256": "f4ae67fca98808dc130ed2f1f9831a34b9e07a414a0028b2a5028523ea4438b1",
    },
    "ru": {
        "filename": "proai-home-og-ru-r1-1.png",
        "sha256": "d119b3bb919adf539c9cb5b8664b8a4fdeeac739a8ad5747f689410a98d56b5b",
    },
}

FORBIDDEN_SOCIAL_REFS = (
    "proai-home-en-desktop.png",
    "proai-home-ru-desktop.png",
    "/screenshots/",
    "/assets/insights/og/",
)

SOURCE_PUBLIC_TOP_LEVEL = {
    "about",
    "ai-systems",
    "case-studies",
    "contact",
    "insights",
    "solutions",
    "websites-branding",
    "ru",
}

GENERATED_SKIP_TOP_LEVEL = {
    ".ai",
    ".git",
    "_includes",
    "_layouts",
    "assets",
    "docs",
    "node_modules",
    "scripts",
    "tests",
    "vendor",
}

META_PATTERNS = {
    "og_image": re.compile(r'<meta\b[^>]*\bproperty\s*=\s*["\']og:image["\'][^>]*>\s*', re.I),
    "og_alt": re.compile(r'<meta\b[^>]*\bproperty\s*=\s*["\']og:image:alt["\'][^>]*>\s*', re.I),
    "og_width": re.compile(r'<meta\b[^>]*\bproperty\s*=\s*["\']og:image:width["\'][^>]*>\s*', re.I),
    "og_height": re.compile(r'<meta\b[^>]*\bproperty\s*=\s*["\']og:image:height["\'][^>]*>\s*', re.I),
    "twitter_card": re.compile(r'<meta\b[^>]*\bname\s*=\s*["\']twitter:card["\'][^>]*>\s*', re.I),
    "twitter_image": re.compile(r'<meta\b[^>]*\bname\s*=\s*["\']twitter:image["\'][^>]*>\s*', re.I),
    "twitter_alt": re.compile(r'<meta\b[^>]*\bname\s*=\s*["\']twitter:image:alt["\'][^>]*>\s*', re.I),
}


def run_favicon_r2(mode: str, root: Path) -> None:
    script = Path(__file__).with_name("apply-favicon-r2.py")
    subprocess.run(
        [sys.executable, str(script), "--mode", mode, "--root", str(root)],
        check=True,
    )


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def validate_assets(root: Path) -> None:
    for spec in ASSETS.values():
        check_png(root / "assets" / "social" / spec["filename"], spec["sha256"])
    for route, (filename, expected_sha, _) in SERVICE_SOCIAL.items():
        path = root / "assets" / "social" / filename
        if route in (Path("ai-systems/index.html"), Path("ru/ai-systems/index.html")):
            check_jpeg(path, expected_sha)
        else:
            check_png(path, expected_sha)
    # Article 13 is an approved, repository-owned image. Retain strict SHA
    # guards on the independent global OG assets above.
    path = root / ARTICLE13_PNG
    if not path.is_file():
        raise AssertionError(f"Missing Article 13 OG image: {path}")
    data = path.read_bytes()
    if len(data) <= 20000 or data[:8] != b"\x89PNG\r\n\x1a\n":
        raise AssertionError(f"Article 13 OG has invalid PNG content: {path}")
    width, height = int.from_bytes(data[16:20], "big"), int.from_bytes(data[20:24], "big")
    if (width, height) != (1200, 630):
        raise AssertionError(f"Wrong Article 13 OG dimensions: {path}: {width}x{height}")
    # Keep the Article 07 approved asset intact, including dimensions and byte-level SHA.
    check_png(root / ARTICLE07_PNG, ARTICLE07_PNG_SHA256)
    check_png(root / ARTICLE08_PNG, ARTICLE08_PNG_SHA256)
    check_png(root / ARTICLE06_PNG, ARTICLE06_PNG_SHA256)
    check_png(root / ARTICLE12_PNG, ARTICLE12_PNG_SHA256)
    check_png(root / ARTICLE03_PNG, ARTICLE03_PNG_SHA256)
    check_png(root / ARTICLE10_PNG, ARTICLE10_PNG_SHA256)
    check_png(root / ARTICLE11_PNG, ARTICLE11_PNG_SHA256)
    check_png(root / ARTICLE04_PNG, ARTICLE04_PNG_SHA256)
    check_png(root / ARTICLE05_PNG, ARTICLE05_PNG_SHA256)
    check_png(root / ARTICLE01_PNG, ARTICLE01_PNG_SHA256)
    check_png(root / ARTICLE09_PNG, ARTICLE09_PNG_SHA256)
    check_png(root / ARTICLE02_PNG, ARTICLE02_PNG_SHA256)


def is_ru_page(rel: Path, text: str) -> bool:
    if rel.parts and rel.parts[0].lower() == "ru":
        return True
    name = rel.name.lower()
    if "-ru" in name or "_ru" in name:
        return True
    if re.search(r'<html\b[^>]*\blang\s*=\s*["\']ru(?:-[^"\']*)?["\']', text, re.I):
        return True
    canonical = re.search(
        r'<link\b[^>]*\brel\s*=\s*["\']canonical["\'][^>]*\bhref\s*=\s*["\']([^"\']+)["\'][^>]*>',
        text,
        re.I,
    )
    if canonical and re.match(r'https://proai-expert\.com/ru(?:/|$)', canonical.group(1), re.I):
        return True
    return False


def social_values(rel: Path, is_ru: bool) -> tuple[str, str]:
    # Use exact approved service and per-article routes; all other pages retain global defaults.
    if rel in SERVICE_SOCIAL:
        filename, _, alt = SERVICE_SOCIAL[rel]
        return "https://proai-expert.com/assets/social/" + filename, alt
    if rel in ARTICLE02_SOCIAL:
        return ARTICLE02_SOCIAL[rel]
    if rel in ARTICLE09_SOCIAL:
        return ARTICLE09_SOCIAL[rel]
    if rel in ARTICLE01_SOCIAL:
        return ARTICLE01_SOCIAL[rel]
    if rel in ARTICLE05_SOCIAL:
        return ARTICLE05_SOCIAL[rel]
    if rel in ARTICLE04_SOCIAL:
        return ARTICLE04_SOCIAL[rel]
    if rel in ARTICLE11_SOCIAL:
        return ARTICLE11_SOCIAL[rel]
    if rel in ARTICLE10_SOCIAL:
        return ARTICLE10_SOCIAL[rel]
    if rel in ARTICLE03_SOCIAL:
        return ARTICLE03_SOCIAL[rel]
    if rel in ARTICLE12_SOCIAL:
        return ARTICLE12_SOCIAL[rel]
    if rel in ARTICLE06_SOCIAL:
        return ARTICLE06_SOCIAL[rel]
    if rel in ARTICLE08_SOCIAL:
        return ARTICLE08_SOCIAL[rel]
    if rel in ARTICLE07_SOCIAL:
        return ARTICLE07_SOCIAL[rel]
    return ARTICLE13_SOCIAL.get(
        rel, (RU_IMAGE, RU_ALT) if is_ru else (EN_IMAGE, EN_ALT)
    )


def social_block(rel: Path, is_ru: bool) -> str:
    image, alt = social_values(rel, is_ru)
    return (
        f'<meta property="og:image" content="{image}">\n'
        f'<meta property="og:image:alt" content="{alt}">\n'
        '<meta property="og:image:width" content="1200">\n'
        '<meta property="og:image:height" content="630">\n'
        '<meta name="twitter:card" content="summary_large_image">\n'
        f'<meta name="twitter:image" content="{image}">\n'
        f'<meta name="twitter:image:alt" content="{alt}">\n'
    )


def normalize_head(text: str, rel: Path, is_ru: bool) -> tuple[str, bool]:
    if not re.search(r'</head\s*>', text, re.I):
        return text, False
    original = text
    for pattern in META_PATTERNS.values():
        text = pattern.sub("", text)
    text = re.sub(r'</head\s*>', social_block(rel, is_ru) + "</head>", text, count=1, flags=re.I)
    return text, text != original


def source_candidate(root: Path, path: Path) -> bool:
    rel = path.relative_to(root)
    if rel == Path("index.html"):
        return True
    return bool(rel.parts and rel.parts[0] in SOURCE_PUBLIC_TOP_LEVEL)


def generated_candidate(root: Path, path: Path) -> bool:
    rel = path.relative_to(root)
    return bool(rel.parts and rel.parts[0] not in GENERATED_SKIP_TOP_LEVEL)


def normalize_generated(root: Path) -> int:
    validate_assets(root)
    changed_count = 0
    for path in sorted(root.rglob("*.html")):
        if not generated_candidate(root, path):
            continue
        text = path.read_text(encoding="utf-8-sig")
        if not re.search(r'</head\s*>', text, re.I):
            continue
        rel = path.relative_to(root)
        new_text, changed = normalize_head(text, rel, is_ru_page(rel, text))
        if changed:
            path.write_text(new_text, encoding="utf-8", newline="\n")
            changed_count += 1
    return changed_count


def check_png(path: Path, expected_sha: str) -> None:
    if not path.exists():
        raise AssertionError(f"Missing social preview asset: {path}")
    data = path.read_bytes()
    actual = sha256_bytes(data)
    if actual != expected_sha:
        raise AssertionError(
            f"Unexpected bytes for social preview asset: {path}; expected {expected_sha}, got {actual}"
        )
    if len(data) < 24 or data[:8] != b"\x89PNG\r\n\x1a\n":
        raise AssertionError(f"Not a valid PNG: {path}")
    width = int.from_bytes(data[16:20], "big")
    height = int.from_bytes(data[20:24], "big")
    if (width, height) != (1200, 630):
        raise AssertionError(f"Wrong OG dimensions for {path}: {width}x{height}")


def check_jpeg(path: Path, expected_sha: str) -> None:
    """Strict byte and baseline JPEG dimension check for the two approved AI covers."""
    if not path.is_file():
        raise AssertionError(f"Missing AI social preview asset: {path}")
    data = path.read_bytes()
    actual = sha256_bytes(data)
    if actual != expected_sha:
        raise AssertionError(f"Unexpected bytes for AI social preview asset: {path}; expected {expected_sha}, got {actual}")
    if len(data) < 16 or data[:2] != b"\xff\xd8" or data[-2:] != b"\xff\xd9":
        raise AssertionError(f"Not a valid JPEG: {path}")
    pos = 2
    frame = None
    while pos < len(data) - 2:
        if data[pos] != 0xff:
            raise AssertionError(f"Invalid JPEG marker: {path}")
        while pos < len(data) and data[pos] == 0xff:
            pos += 1
        if pos >= len(data):
            break
        marker = data[pos]
        pos += 1
        if marker == 0xda:  # Start of scan; headers are complete.
            break
        if marker == 0xd9:
            break
        length = int.from_bytes(data[pos:pos + 2], "big")
        if length < 2 or pos + length > len(data):
            raise AssertionError(f"Invalid JPEG segment: {path}")
        if marker == 0xc0:  # Approved covers use baseline DCT, sample precision 8.
            if length < 8 or frame is not None:
                raise AssertionError(f"Invalid JPEG frame: {path}")
            frame = (data[pos + 2], int.from_bytes(data[pos + 3:pos + 5], "big"),
                     int.from_bytes(data[pos + 5:pos + 7], "big"))
        pos += length
    if frame != (8, 630, 1200):
        raise AssertionError(f"Wrong AI OG JPEG precision/dimensions: {path}: {frame}")


def metadata_errors(rel: Path, text: str) -> list[str]:
    errors: list[str] = []
    ru = is_ru_page(rel, text)
    image, alt = social_values(rel, ru)
    expectations = [
        (META_PATTERNS["og_image"], image, "og:image"),
        (META_PATTERNS["og_alt"], alt, "og:image:alt"),
        (META_PATTERNS["og_width"], "1200", "og:image:width"),
        (META_PATTERNS["og_height"], "630", "og:image:height"),
        (META_PATTERNS["twitter_card"], "summary_large_image", "twitter:card"),
        (META_PATTERNS["twitter_image"], image, "twitter:image"),
        (META_PATTERNS["twitter_alt"], alt, "twitter:image:alt"),
    ]
    for pattern, expected_value, label in expectations:
        matches = pattern.findall(text)
        if len(matches) != 1:
            errors.append(f"{rel}: expected exactly one {label}, found {len(matches)}")
            continue
        tag = pattern.search(text).group(0)
        if expected_value not in tag:
            errors.append(f"{rel}: {label} does not contain expected value {expected_value!r}")
    for forbidden in FORBIDDEN_SOCIAL_REFS:
        if forbidden in text:
            errors.append(f"{rel}: forbidden legacy social-preview reference {forbidden!r}")
    return errors


def check_source(root: Path) -> int:
    errors: list[str] = []
    checked = 0
    try:
        validate_assets(root)
    except AssertionError as exc:
        errors.append(str(exc))

    for path in sorted(root.rglob("*.html")):
        rel = path.relative_to(root)
        if any(part in {".git", "_site", "node_modules", "vendor"} for part in rel.parts):
            continue
        text = path.read_text(encoding="utf-8-sig")
        for forbidden in FORBIDDEN_SOCIAL_REFS:
            if forbidden in text:
                errors.append(f"{rel}: forbidden legacy social-preview reference {forbidden!r}")
        if not source_candidate(root, path) or not re.search(r'</head\s*>', text, re.I):
            continue
        errors.extend(metadata_errors(rel, text))
        checked += 1

    if errors:
        for error in sorted(set(errors)):
            print(f"ERROR: {error}", file=sys.stderr)
        raise SystemExit(1)
    print(f"Social preview source verification passed for {checked} public source HTML pages.")
    return checked


def check_site(root: Path) -> int:
    errors: list[str] = []
    checked = 0
    try:
        validate_assets(root)
    except AssertionError as exc:
        errors.append(str(exc))

    for path in sorted(root.rglob("*.html")):
        if not generated_candidate(root, path):
            continue
        text = path.read_text(encoding="utf-8-sig")
        if not re.search(r'</head\s*>', text, re.I):
            continue
        rel = path.relative_to(root)
        errors.extend(metadata_errors(rel, text))
        checked += 1

    if errors:
        for error in sorted(set(errors)):
            print(f"ERROR: {error}", file=sys.stderr)
        raise SystemExit(1)
    print(f"Social preview generated-site verification passed for {checked} public HTML pages.")
    return checked


def verify_source(root: Path) -> None:
    check_source(root)
    run_favicon_r2("check", root)
    print("Committed source authority verified; no source normalization performed.")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--mode", choices=("source", "check-source", "site", "check"), required=True)
    parser.add_argument("--root", type=Path, required=True)
    args = parser.parse_args()
    root = args.root.resolve()

    if args.mode in {"source", "check-source"}:
        # `source` is retained for deploy-workflow compatibility, but is deliberately
        # fail-closed and non-mutating: current source must already be correct.
        verify_source(root)
    elif args.mode == "site":
        changed = normalize_generated(root)
        run_favicon_r2("site", root)
        print(f"Generated-site social preview normalization complete: {changed} HTML files changed.")
    else:
        check_site(root)
        run_favicon_r2("check", root)


if __name__ == "__main__":
    main()
