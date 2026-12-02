#!/usr/bin/env python3
"""Validate ProAI Expert Insights Editorial V2 publication authority."""

from __future__ import annotations

import argparse
from html.parser import HTMLParser
import json
import re
import sys
from pathlib import Path


def read(path: Path) -> str:
    return path.read_text(encoding="utf-8", errors="replace")


def front_matter(text: str) -> str:
    match = re.match(r"^---\n([\s\S]*?)\n---\n", text)
    return match.group(1) if match else ""


def field(block: str, name: str) -> str | None:
    match = re.search(rf"(?m)^\s*{re.escape(name)}:\s*[\"']?([^\n\"']+)", block)
    return match.group(1).strip() if match else None


def registry_records(text: str) -> dict[str, dict[str, object]]:
    result: dict[str, dict[str, object]] = {}
    for match in re.finditer(r"(?ms)^- id:\s*([^\n]+)\n(.*?)(?=^- id:|\Z)", text):
        insight_id = match.group(1).strip()
        block = match.group(2)
        author = field(block, "author_ref")
        publication_index = field(block, "publication_index")
        related_match = re.search(r"(?m)^\s{2}related_ids:\s*\[([^\]]*)\]", block)
        related_ids = []
        if related_match:
            related_ids = [item.strip() for item in related_match.group(1).split(",") if item.strip()]

        routes: dict[str, str] = {}
        for lang in ("en", "ru"):
            lang_match = re.search(rf"(?ms)^  {lang}:\n(.*?)(?=^  [a-z][a-z_]*:|\Z)", block)
            if lang_match:
                route = field(lang_match.group(1), "route")
                if route:
                    routes[lang] = route

        result[insight_id] = {
            "author_ref": author or "",
            "publication_index": publication_index or "",
            "related_ids": related_ids,
            "routes": routes,
        }
    return result


def author_registry(text: str) -> dict[str, dict[str, str]]:
    result: dict[str, dict[str, str]] = {}
    matches = list(re.finditer(r"(?m)^([A-Za-z0-9_-]+):\n", text))
    for index, match in enumerate(matches):
        key = match.group(1)
        start = match.end()
        end = matches[index + 1].start() if index + 1 < len(matches) else len(text)
        block = text[start:end]
        schema_type = field(block, "schema_type")
        if not schema_type:
            continue
        localized: dict[str, str] = {"schema_type": schema_type}
        for lang in ("en", "ru"):
            lang_match = re.search(rf"(?ms)^  {lang}:\n(.*?)(?=^  [a-z][a-z_]*:|\Z)", block)
            if lang_match:
                name = field(lang_match.group(1), "name")
                if name:
                    localized[f"name_{lang}"] = name
        result[key] = localized
    return result


# footer_cta is an explicit top-level block mapping of plain text scalars.
# Keep this validator stdlib-only, like the existing registry parser. Reject
# unsupported YAML forms instead of guessing at their meaning or falling back.
def footer_scalar(raw: str) -> str:
    raw = raw.strip()
    if raw.startswith('"'):
        value, end = json.JSONDecoder().raw_decode(raw)
        rest = raw[end:].strip()
    elif raw.startswith("'"):
        match = re.match(r"'((?:[^']|'')*)'", raw)
        if not match:
            raise ValueError("unterminated single-quoted scalar")
        value = match.group(1).replace("''", "'")
        rest = raw[match.end():].strip()
    else:
        value = re.split(r"\s+#", raw, maxsplit=1)[0].strip()
        rest = ""
        if (not value or value[0] in "#[]{}|>&*!%@\x60" or
                re.search(r":(?:\s|$)", value) or
                re.fullmatch(r"(?i)(?:null|~|true|false|yes|no|on|off|[-+]?\d[\d.eE+-]*|\d{4}-\d{2}-\d{2})", value)):
            raise ValueError("expected a plain text scalar")
    if rest and not rest.startswith("#"):
        raise ValueError("unexpected scalar suffix")
    if not isinstance(value, str) or not value.strip():
        raise ValueError("expected nonempty text")
    return value.strip()


def parse_footer_cta(fm: str, lang: str | None) -> tuple[dict[str, str] | None, list[str]]:
    # Match only top-level keys; nested similarly named fields do not opt in.
    matches = list(re.finditer(r'''(?m)^(?:footer_cta|"footer_cta"|'footer_cta')[ \t]*:[ \t]*([^\n]*), fm))
    if not matches:
        return None, []
    errors: list[str] = []
    values: dict[str, str] = {}
    if len(matches) != 1:
        errors.append("duplicate top-level footer_cta")
    match = matches[0]
    suffix = match.group(1).strip()
    if suffix and not suffix.startswith("#"):
        errors.append("footer_cta must be an indented block mapping")
    tail = fm[match.end():].lstrip("\n")
    indent: int | None = None
    allowed = {"title", "summary", "action_label", "action_href"}
    seen: set[str] = set()
    for line in tail.splitlines():
        if not line.strip() or line.lstrip().startswith("#"):
            continue
        if not line.startswith((" ", "\t")):
            break
        child = re.fullmatch(r"( +)([A-Za-z_][\w-]*):[ \t]*(.*)", line)
        if not child:
            errors.append("invalid footer_cta field or nested value")
            continue
        depth, key, raw = child.groups()
        if indent is None:
            indent = len(depth)
        if len(depth) != indent or key not in allowed or key in seen:
            errors.append(f"invalid, unknown or duplicate footer_cta field: {key}")
            continue
        seen.add(key)
        try:
            values[key] = footer_scalar(raw)
        except ValueError:
            errors.append(f"footer_cta.{key} must be nonempty text")
    for key in ("title", "summary", "action_label", "action_href"):
        if key not in values:
            errors.append(f"footer_cta.{key} is required")
    expected_href = {"en": "/contact/#project-intake", "ru": "/ru/contact/#project-intake"}.get(lang)
    if "action_href" in values and values["action_href"] != expected_href:
        errors.append("footer_cta.action_href must use the locale project-intake destination")
    return values, errors


class CtaMarkup(HTMLParser):
    """Inspect actual elements, not class names in CSS, scripts or comments."""

    VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link",
            "meta", "param", "source", "track", "wbr"}

    def __init__(self, html: str):
        super().__init__(convert_charrefs=True)
        self.nodes: list[dict] = []
        self.stack: list[int] = []
        self.feed(html)
        self.close()

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        node = {"tag": tag, "attrs": a, "classes": (a.get("class") or "").split(),
                "ancestors": tuple(self.stack), "text": []}
        self.nodes.append(node)
        if tag not in self.VOID:
            self.stack.append(len(self.nodes) - 1)

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag not in self.VOID:
            self.handle_endtag(tag)

    def handle_endtag(self, tag):
        for pos in range(len(self.stack) - 1, -1, -1):
            if self.nodes[self.stack[pos]]["tag"] == tag:
                del self.stack[pos:]
                break

    def handle_data(self, data):
        # The footer arrow is aria-hidden and not part of the action label.
        if any(self.nodes[i]["attrs"].get("aria-hidden") == "true" or
               self.nodes[i]["tag"] in {"script", "style"} for i in self.stack):
            return
        for i in self.stack:
            self.nodes[i]["text"].append(data)

    def by_class(self, name):
        return [i for i, node in enumerate(self.nodes) if name in node["classes"]]

    def visible_text(self, i):
        return " ".join("".join(self.nodes[i]["text"]).split())


def validate_footer_render(html: str, values: dict[str, str], lang: str | None) -> list[str]:
    dom = CtaMarkup(html)
    errors: list[str] = []
    if dom.by_class("insight-v2-article-cta"):
        errors.append("rendered standalone CTA forbidden with footer_cta")
    sections = dom.by_class("home-footer-golden-r3__cta")
    if len(sections) != 1:
        return errors + ["expected exactly one rendered Golden Footer CTA section"]
    section = sections[0]
    node = dom.nodes[section]
    footers = [i for i in node["ancestors"] if dom.nodes[i]["tag"] == "footer"
               and "data-home-footer-golden-r3" in dom.nodes[i]["attrs"]
               and dom.nodes[i]["attrs"].get("data-footer-family") == "editorial"
               and dom.nodes[i]["attrs"].get("data-footer-variant") == "article"
               and dom.nodes[i]["attrs"].get("data-lang") == lang]
    if node["tag"] != "section" or len(footers) != 1:
        errors.append("CTA must be inside the locale editorial Golden Footer")
    related = [i for i, n in enumerate(dom.nodes) if "data-related-decisions" in n["attrs"]
               and n["tag"] == "nav"]
    if len(related) != 1 or related[0] >= section:
        errors.append("rendered Related Decisions must precede Golden Footer CTA")

    for key, tag, css in (("title", "h2", None),
                          ("summary", "p", "home-footer-golden-r3__summary"),
                          ("action_label", "a", "home-footer-golden-r3__action")):
        candidates = [i for i, n in enumerate(dom.nodes) if section in n["ancestors"]
                      and n["tag"] == tag and (css is None or css in n["classes"])]
        if len(candidates) != 1:
            errors.append(f"expected exactly one rendered footer_cta.{key}")
            continue
        i = candidates[0]
        if key in values and dom.visible_text(i) != " ".join(values[key].split()):
            errors.append(f"rendered footer_cta.{key} differs from source")
        if key == "action_label" and dom.nodes[i]["attrs"].get("href") != values.get("action_href"):
            errors.append("rendered footer_cta.action_href differs from source")
    if len(dom.by_class("home-footer-golden-r3__action")) != 1:
        errors.append("expected exactly one rendered Golden Footer primary action")
    return errors


def output_path(site_root: Path, permalink: str) -> Path:
    relative = permalink.strip("/")
    return site_root / relative / "index.html"


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--source-root", type=Path, default=Path("."))
    parser.add_argument("--site-root", type=Path, default=Path("_site"))
    args = parser.parse_args()

    source_root = args.source_root.resolve()
    site_root = args.site_root.resolve()
    errors: list[str] = []

    insights_path = source_root / "_data/insights.yml"
    authors_path = source_root / "_data/authors.yml"
    layout_path = source_root / "_layouts/insight-v2.html"
    css_path = source_root / "assets/css/insights-editorial-v2.css"

    for path in (insights_path, authors_path, layout_path, css_path):
        if not path.is_file():
            errors.append(f"missing canonical file: {path.relative_to(source_root)}")

    if errors:
        for error in errors:
            print(f"FAIL {error}")
        return 1

    registry = registry_records(read(insights_path))
    insight_authors = {key: str(value["author_ref"]) for key, value in registry.items()}
    authors = author_registry(read(authors_path))
    layout = read(layout_path)
    css = read(css_path)

    forbidden_fallbacks = (
        "What must happen between an inquiry and a controlled next action?",
        "Что должно произойти между входящим обращением и управляемым следующим действием?",
    )
    for phrase in forbidden_fallbacks:
        if phrase in layout:
            errors.append("Article V2 layout still contains Lead Response-specific signal fallback")

    if "--iv2-reading:74ch" not in css:
        errors.append("reading-measure authority is not 74ch")
    if "--iv2-prose:900px" not in css:
        errors.append("large-desktop Article field is not 900px")

    for selector in (
        ".insight-v2-readiness-stack{",
        ".insight-v2-table-wrap--maturity{",
        ".insight-v2-readiness-boundary{",
    ):
        if selector not in css:
            errors.append(f"Stage C AI-Ready styling missing: {selector}")
    if ".insight-v2-related-decisions{" not in css:
        errors.append("Related Decisions publication-register styling is missing")

    seen_indexes: set[str] = set()
    for insight_id, record in registry.items():
        publication_index = str(record["publication_index"])
        if not publication_index.isdigit():
            errors.append(f"{insight_id}: missing numeric publication_index")
        elif publication_index in seen_indexes:
            errors.append(f"{insight_id}: duplicate publication_index {publication_index}")
        else:
            seen_indexes.add(publication_index)

        related_ids = list(record["related_ids"])
        if not 2 <= len(related_ids) <= 3:
            errors.append(f"{insight_id}: related_ids must contain 2-3 items")
        if len(related_ids) != len(set(related_ids)):
            errors.append(f"{insight_id}: duplicate related_ids")
        if insight_id in related_ids:
            errors.append(f"{insight_id}: related_ids cannot reference itself")
        for related_id in related_ids:
            target = registry.get(related_id)
            if not target:
                errors.append(f"{insight_id}: unknown related_id {related_id}")
                continue
            routes = dict(target["routes"])
            if not routes.get("en") or not routes.get("ru"):
                errors.append(f"{insight_id}: related_id {related_id} lacks EN/RU routes")

    inbound_counts = {insight_id: 0 for insight_id in registry}
    for record in registry.values():
        for related_id in list(record["related_ids"]):
            if related_id in inbound_counts:
                inbound_counts[related_id] += 1
    for insight_id, count in inbound_counts.items():
        if count == 0:
            errors.append(f"{insight_id}: publication graph has no inbound Related Decisions path")

    article_sources: list[Path] = []
    for root in (source_root / "insights", source_root / "ru/insights"):
        if not root.is_dir():
            continue
        for path in root.rglob("index.html"):
            fm = front_matter(read(path))
            if re.search(r"(?m)^layout:\s*insight-v2\s*$", fm):
                article_sources.append(path)

    if not article_sources:
        errors.append("no Article V2 sources found")

    for path in sorted(article_sources):
        text = read(path)
        fm = front_matter(text)
        rel = path.relative_to(source_root).as_posix()
        lang = field(fm, "lang")
        insight_id = field(fm, "insight_id")
        permalink = field(fm, "permalink")

        if not insight_id:
            errors.append(f"{rel}: missing insight_id")
            continue
        if lang not in {"en", "ru"}:
            errors.append(f"{rel}: invalid or missing lang")
        if not permalink:
            errors.append(f"{rel}: missing permalink")

        signal_match = re.search(r"(?ms)^signal:\n(.*?)(?=^[A-Za-z_][\w-]*:|\Z)", fm)
        signal_count = len(re.findall(r"(?m)^\s{2}- label:", signal_match.group(1))) if signal_match else 0
        if signal_count == 0:
            errors.append(f"{rel}: explicit page.signal is required")

        author_ref = insight_authors.get(insight_id)
        if not author_ref:
            errors.append(f"{rel}: insight registry has no author_ref")
            continue
        author = authors.get(author_ref)
        if not author:
            errors.append(f"{rel}: unknown author_ref {author_ref}")
            continue

        related_include = text.find('{% include insights/related-decisions.html')
        cta = text.find('<div class="insight-v2-article-cta">')
        footer_cta, footer_errors = parse_footer_cta(fm, lang)
        errors.extend(f"{rel}: {error}" for error in footer_errors)
        if footer_cta is not None:
            if related_include < 0:
                errors.append(f"{rel}: footer_cta requires Related Decisions include")
            if CtaMarkup(text.split("\n---\n", 1)[-1]).by_class("insight-v2-article-cta"):
                errors.append(f"{rel}: standalone CTA forbidden with footer_cta")
        elif related_include < 0 or cta < 0 or related_include > cta:
            errors.append(f"{rel}: Related Decisions include must precede article CTA")

        if insight_id == "ai-ready-website":
            required_stage_c = {
                "readiness-stack": 'data-stage-c="readiness-stack"',
                "maturity-model": 'data-stage-c="maturity-model"',
                "readiness-boundary": 'data-stage-c="readiness-boundary"',
            }
            for section_id, marker in required_stage_c.items():
                if f'id="{section_id}"' not in text:
                    errors.append(f"{rel}: Stage C section missing {section_id}")
                if marker not in text:
                    errors.append(f"{rel}: Stage C structure missing {section_id}")
            maturity = re.search(
                r'(?ms)<table[^>]*insight-v2-table--maturity[^>]*>(.*?)</table>',
                text,
            )
            if not maturity:
                errors.append(f"{rel}: Stage C maturity table missing")
            else:
                headers = re.findall(r"<th\b[^>]*>(.*?)</th>", maturity.group(1))
                rows = re.findall(r"<tr\b[^>]*>(.*?)</tr>", maturity.group(1))
                body_rows = rows[1:] if rows else []
                if len(headers) != 5:
                    errors.append(f"{rel}: Stage C maturity table must have 5 columns")
                if len(body_rows) != 5:
                    errors.append(f"{rel}: Stage C maturity table must have 5 maturity states")
                if re.search(r"<(?:th|td)\b[^>]*>\s*</(?:th|td)>", maturity.group(1)):
                    errors.append(f"{rel}: Stage C maturity table contains an empty cell")

        if site_root.is_dir() and permalink:
            rendered_path = output_path(site_root, permalink)
            if not rendered_path.is_file():
                errors.append(f"{rel}: rendered article missing at {permalink}")
                continue
            html = read(rendered_path)
            if footer_cta is not None:
                errors.extend(f"{rel}: {error}" for error in validate_footer_render(html, footer_cta, lang))
            expected_type = author["schema_type"].lower()
            expected_name = author.get(f"name_{lang}", "")
            if f'data-signal-count="{signal_count}"' not in html:
                errors.append(f"{rel}: rendered signal count does not match source")
            if f'data-author-type="{expected_type}"' not in html:
                errors.append(f"{rel}: rendered author type does not match author_ref")

            related_ids = list(registry.get(insight_id, {}).get("related_ids", []))
            if f'data-related-count="{len(related_ids)}"' not in html:
                errors.append(f"{rel}: rendered Related Decisions count mismatch")
            for related_id in related_ids:
                if f'data-related-id="{related_id}"' not in html:
                    errors.append(f"{rel}: rendered Related Decisions missing {related_id}")
                target = registry.get(related_id, {})
                target_route = dict(target.get("routes", {})).get(lang, "")
                if target_route and f'href="{target_route}"' not in html:
                    errors.append(f"{rel}: rendered Related Decisions route mismatch for {related_id}")
            scripts = re.findall(
                r'<script\b[^>]*type=["\']application/ld\+json["\'][^>]*>([\s\S]*?)</script>',
                html,
                flags=re.I,
            )
            article_json = None
            for raw in scripts:
                try:
                    payload = json.loads(raw)
                except json.JSONDecodeError:
                    continue
                graph = payload.get("@graph", []) if isinstance(payload, dict) else []
                article_json = next((item for item in graph if item.get("@type") == "Article"), None)
                if article_json:
                    break
            if not article_json:
                errors.append(f"{rel}: valid Article JSON-LD not found")
            else:
                schema_author = article_json.get("author", {})
                if schema_author.get("@type", "").lower() != expected_type:
                    errors.append(f"{rel}: schema author type mismatch")
                if expected_name and schema_author.get("name") != expected_name:
                    errors.append(f"{rel}: schema author name mismatch")

    if errors:
        for error in errors:
            print(f"FAIL {error}")
        print(f"INSIGHTS EDITORIAL V2: FAIL ({len(errors)} errors)")
        return 1

    print(
        f"INSIGHTS EDITORIAL V2: PASS — {len(article_sources)} Article V2 sources; "
        "explicit signals; canonical authors; validated Related Decisions graph; "
        "900px field / 74ch reading measure."
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
'', fm))
    if not matches:
        return None, []
    errors: list[str] = []
    values: dict[str, str] = {}
    if len(matches) != 1:
        errors.append("duplicate top-level footer_cta")
    match = matches[0]
    suffix = match.group(1).strip()
    if suffix and not suffix.startswith("#"):
        errors.append("footer_cta must be an indented block mapping")
    tail = fm[match.end():].lstrip("\n")
    indent: int | None = None
    allowed = {"title", "summary", "action_label", "action_href"}
    seen: set[str] = set()
    for line in tail.splitlines():
        if not line.strip() or line.lstrip().startswith("#"):
            continue
        if not line.startswith((" ", "\t")):
            break
        child = re.fullmatch(r"( +)([A-Za-z_][\w-]*):[ \t]*(.*)", line)
        if not child:
            errors.append("invalid footer_cta field or nested value")
            continue
        depth, key, raw = child.groups()
        if indent is None:
            indent = len(depth)
        if len(depth) != indent or key not in allowed or key in seen:
            errors.append(f"invalid, unknown or duplicate footer_cta field: {key}")
            continue
        seen.add(key)
        try:
            values[key] = footer_scalar(raw)
        except ValueError:
            errors.append(f"footer_cta.{key} must be nonempty text")
    for key in ("title", "summary", "action_label", "action_href"):
        if key not in values:
            errors.append(f"footer_cta.{key} is required")
    expected_href = {"en": "/contact/#project-intake", "ru": "/ru/contact/#project-intake"}.get(lang)
    if "action_href" in values and values["action_href"] != expected_href:
        errors.append("footer_cta.action_href must use the locale project-intake destination")
    return values, errors


class CtaMarkup(HTMLParser):
    """Inspect actual elements, not class names in CSS, scripts or comments."""

    VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link",
            "meta", "param", "source", "track", "wbr"}

    def __init__(self, html: str):
        super().__init__(convert_charrefs=True)
        self.nodes: list[dict] = []
        self.stack: list[int] = []
        self.feed(html)
        self.close()

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        node = {"tag": tag, "attrs": a, "classes": (a.get("class") or "").split(),
                "ancestors": tuple(self.stack), "text": []}
        self.nodes.append(node)
        if tag not in self.VOID:
            self.stack.append(len(self.nodes) - 1)

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag not in self.VOID:
            self.handle_endtag(tag)

    def handle_endtag(self, tag):
        for pos in range(len(self.stack) - 1, -1, -1):
            if self.nodes[self.stack[pos]]["tag"] == tag:
                del self.stack[pos:]
                break

    def handle_data(self, data):
        # The footer arrow is aria-hidden and not part of the action label.
        if any(self.nodes[i]["attrs"].get("aria-hidden") == "true" or
               self.nodes[i]["tag"] in {"script", "style"} for i in self.stack):
            return
        for i in self.stack:
            self.nodes[i]["text"].append(data)

    def by_class(self, name):
        return [i for i, node in enumerate(self.nodes) if name in node["classes"]]

    def visible_text(self, i):
        return " ".join("".join(self.nodes[i]["text"]).split())


def validate_footer_render(html: str, values: dict[str, str], lang: str | None) -> list[str]:
    dom = CtaMarkup(html)
    errors: list[str] = []
    if dom.by_class("insight-v2-article-cta"):
        errors.append("rendered standalone CTA forbidden with footer_cta")
    sections = dom.by_class("home-footer-golden-r3__cta")
    if len(sections) != 1:
        return errors + ["expected exactly one rendered Golden Footer CTA section"]
    section = sections[0]
    node = dom.nodes[section]
    footers = [i for i in node["ancestors"] if dom.nodes[i]["tag"] == "footer"
               and "data-home-footer-golden-r3" in dom.nodes[i]["attrs"]
               and dom.nodes[i]["attrs"].get("data-footer-family") == "editorial"
               and dom.nodes[i]["attrs"].get("data-footer-variant") == "article"
               and dom.nodes[i]["attrs"].get("data-lang") == lang]
    if node["tag"] != "section" or len(footers) != 1:
        errors.append("CTA must be inside the locale editorial Golden Footer")
    related = [i for i, n in enumerate(dom.nodes) if "data-related-decisions" in n["attrs"]
               and n["tag"] == "nav"]
    if len(related) != 1 or related[0] >= section:
        errors.append("rendered Related Decisions must precede Golden Footer CTA")

    for key, tag, css in (("title", "h2", None),
                          ("summary", "p", "home-footer-golden-r3__summary"),
                          ("action_label", "a", "home-footer-golden-r3__action")):
        candidates = [i for i, n in enumerate(dom.nodes) if section in n["ancestors"]
                      and n["tag"] == tag and (css is None or css in n["classes"])]
        if len(candidates) != 1:
            errors.append(f"expected exactly one rendered footer_cta.{key}")
            continue
        i = candidates[0]
        if key in values and dom.visible_text(i) != " ".join(values[key].split()):
            errors.append(f"rendered footer_cta.{key} differs from source")
        if key == "action_label" and dom.nodes[i]["attrs"].get("href") != values.get("action_href"):
            errors.append("rendered footer_cta.action_href differs from source")
    if len(dom.by_class("home-footer-golden-r3__action")) != 1:
        errors.append("expected exactly one rendered Golden Footer primary action")
    return errors


def output_path(site_root: Path, permalink: str) -> Path:
    relative = permalink.strip("/")
    return site_root / relative / "index.html"


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--source-root", type=Path, default=Path("."))
    parser.add_argument("--site-root", type=Path, default=Path("_site"))
    args = parser.parse_args()

    source_root = args.source_root.resolve()
    site_root = args.site_root.resolve()
    errors: list[str] = []

    insights_path = source_root / "_data/insights.yml"
    authors_path = source_root / "_data/authors.yml"
    layout_path = source_root / "_layouts/insight-v2.html"
    css_path = source_root / "assets/css/insights-editorial-v2.css"

    for path in (insights_path, authors_path, layout_path, css_path):
        if not path.is_file():
            errors.append(f"missing canonical file: {path.relative_to(source_root)}")

    if errors:
        for error in errors:
            print(f"FAIL {error}")
        return 1

    registry = registry_records(read(insights_path))
    insight_authors = {key: str(value["author_ref"]) for key, value in registry.items()}
    authors = author_registry(read(authors_path))
    layout = read(layout_path)
    css = read(css_path)

    forbidden_fallbacks = (
        "What must happen between an inquiry and a controlled next action?",
        "Что должно произойти между входящим обращением и управляемым следующим действием?",
    )
    for phrase in forbidden_fallbacks:
        if phrase in layout:
            errors.append("Article V2 layout still contains Lead Response-specific signal fallback")

    if "--iv2-reading:74ch" not in css:
        errors.append("reading-measure authority is not 74ch")
    if "--iv2-prose:900px" not in css:
        errors.append("large-desktop Article field is not 900px")

    for selector in (
        ".insight-v2-readiness-stack{",
        ".insight-v2-table-wrap--maturity{",
        ".insight-v2-readiness-boundary{",
    ):
        if selector not in css:
            errors.append(f"Stage C AI-Ready styling missing: {selector}")
    if ".insight-v2-related-decisions{" not in css:
        errors.append("Related Decisions publication-register styling is missing")

    seen_indexes: set[str] = set()
    for insight_id, record in registry.items():
        publication_index = str(record["publication_index"])
        if not publication_index.isdigit():
            errors.append(f"{insight_id}: missing numeric publication_index")
        elif publication_index in seen_indexes:
            errors.append(f"{insight_id}: duplicate publication_index {publication_index}")
        else:
            seen_indexes.add(publication_index)

        related_ids = list(record["related_ids"])
        if not 2 <= len(related_ids) <= 3:
            errors.append(f"{insight_id}: related_ids must contain 2-3 items")
        if len(related_ids) != len(set(related_ids)):
            errors.append(f"{insight_id}: duplicate related_ids")
        if insight_id in related_ids:
            errors.append(f"{insight_id}: related_ids cannot reference itself")
        for related_id in related_ids:
            target = registry.get(related_id)
            if not target:
                errors.append(f"{insight_id}: unknown related_id {related_id}")
                continue
            routes = dict(target["routes"])
            if not routes.get("en") or not routes.get("ru"):
                errors.append(f"{insight_id}: related_id {related_id} lacks EN/RU routes")

    inbound_counts = {insight_id: 0 for insight_id in registry}
    for record in registry.values():
        for related_id in list(record["related_ids"]):
            if related_id in inbound_counts:
                inbound_counts[related_id] += 1
    for insight_id, count in inbound_counts.items():
        if count == 0:
            errors.append(f"{insight_id}: publication graph has no inbound Related Decisions path")

    article_sources: list[Path] = []
    for root in (source_root / "insights", source_root / "ru/insights"):
        if not root.is_dir():
            continue
        for path in root.rglob("index.html"):
            fm = front_matter(read(path))
            if re.search(r"(?m)^layout:\s*insight-v2\s*$", fm):
                article_sources.append(path)

    if not article_sources:
        errors.append("no Article V2 sources found")

    for path in sorted(article_sources):
        text = read(path)
        fm = front_matter(text)
        rel = path.relative_to(source_root).as_posix()
        lang = field(fm, "lang")
        insight_id = field(fm, "insight_id")
        permalink = field(fm, "permalink")

        if not insight_id:
            errors.append(f"{rel}: missing insight_id")
            continue
        if lang not in {"en", "ru"}:
            errors.append(f"{rel}: invalid or missing lang")
        if not permalink:
            errors.append(f"{rel}: missing permalink")

        signal_match = re.search(r"(?ms)^signal:\n(.*?)(?=^[A-Za-z_][\w-]*:|\Z)", fm)
        signal_count = len(re.findall(r"(?m)^\s{2}- label:", signal_match.group(1))) if signal_match else 0
        if signal_count == 0:
            errors.append(f"{rel}: explicit page.signal is required")

        author_ref = insight_authors.get(insight_id)
        if not author_ref:
            errors.append(f"{rel}: insight registry has no author_ref")
            continue
        author = authors.get(author_ref)
        if not author:
            errors.append(f"{rel}: unknown author_ref {author_ref}")
            continue

        related_include = text.find('{% include insights/related-decisions.html')
        cta = text.find('<div class="insight-v2-article-cta">')
        footer_cta, footer_errors = parse_footer_cta(fm, lang)
        errors.extend(f"{rel}: {error}" for error in footer_errors)
        if footer_cta is not None:
            if related_include < 0:
                errors.append(f"{rel}: footer_cta requires Related Decisions include")
            if CtaMarkup(text.split("\n---\n", 1)[-1]).by_class("insight-v2-article-cta"):
                errors.append(f"{rel}: standalone CTA forbidden with footer_cta")
        elif related_include < 0 or cta < 0 or related_include > cta:
            errors.append(f"{rel}: Related Decisions include must precede article CTA")

        if insight_id == "ai-ready-website":
            required_stage_c = {
                "readiness-stack": 'data-stage-c="readiness-stack"',
                "maturity-model": 'data-stage-c="maturity-model"',
                "readiness-boundary": 'data-stage-c="readiness-boundary"',
            }
            for section_id, marker in required_stage_c.items():
                if f'id="{section_id}"' not in text:
                    errors.append(f"{rel}: Stage C section missing {section_id}")
                if marker not in text:
                    errors.append(f"{rel}: Stage C structure missing {section_id}")
            maturity = re.search(
                r'(?ms)<table[^>]*insight-v2-table--maturity[^>]*>(.*?)</table>',
                text,
            )
            if not maturity:
                errors.append(f"{rel}: Stage C maturity table missing")
            else:
                headers = re.findall(r"<th\b[^>]*>(.*?)</th>", maturity.group(1))
                rows = re.findall(r"<tr\b[^>]*>(.*?)</tr>", maturity.group(1))
                body_rows = rows[1:] if rows else []
                if len(headers) != 5:
                    errors.append(f"{rel}: Stage C maturity table must have 5 columns")
                if len(body_rows) != 5:
                    errors.append(f"{rel}: Stage C maturity table must have 5 maturity states")
                if re.search(r"<(?:th|td)\b[^>]*>\s*</(?:th|td)>", maturity.group(1)):
                    errors.append(f"{rel}: Stage C maturity table contains an empty cell")

        if site_root.is_dir() and permalink:
            rendered_path = output_path(site_root, permalink)
            if not rendered_path.is_file():
                errors.append(f"{rel}: rendered article missing at {permalink}")
                continue
            html = read(rendered_path)
            if footer_cta is not None:
                errors.extend(f"{rel}: {error}" for error in validate_footer_render(html, footer_cta, lang))
            expected_type = author["schema_type"].lower()
            expected_name = author.get(f"name_{lang}", "")
            if f'data-signal-count="{signal_count}"' not in html:
                errors.append(f"{rel}: rendered signal count does not match source")
            if f'data-author-type="{expected_type}"' not in html:
                errors.append(f"{rel}: rendered author type does not match author_ref")

            related_ids = list(registry.get(insight_id, {}).get("related_ids", []))
            if f'data-related-count="{len(related_ids)}"' not in html:
                errors.append(f"{rel}: rendered Related Decisions count mismatch")
            for related_id in related_ids:
                if f'data-related-id="{related_id}"' not in html:
                    errors.append(f"{rel}: rendered Related Decisions missing {related_id}")
                target = registry.get(related_id, {})
                target_route = dict(target.get("routes", {})).get(lang, "")
                if target_route and f'href="{target_route}"' not in html:
                    errors.append(f"{rel}: rendered Related Decisions route mismatch for {related_id}")
            scripts = re.findall(
                r'<script\b[^>]*type=["\']application/ld\+json["\'][^>]*>([\s\S]*?)</script>',
                html,
                flags=re.I,
            )
            article_json = None
            for raw in scripts:
                try:
                    payload = json.loads(raw)
                except json.JSONDecodeError:
                    continue
                graph = payload.get("@graph", []) if isinstance(payload, dict) else []
                article_json = next((item for item in graph if item.get("@type") == "Article"), None)
                if article_json:
                    break
            if not article_json:
                errors.append(f"{rel}: valid Article JSON-LD not found")
            else:
                schema_author = article_json.get("author", {})
                if schema_author.get("@type", "").lower() != expected_type:
                    errors.append(f"{rel}: schema author type mismatch")
                if expected_name and schema_author.get("name") != expected_name:
                    errors.append(f"{rel}: schema author name mismatch")

    if errors:
        for error in errors:
            print(f"FAIL {error}")
        print(f"INSIGHTS EDITORIAL V2: FAIL ({len(errors)} errors)")
        return 1

    print(
        f"INSIGHTS EDITORIAL V2: PASS — {len(article_sources)} Article V2 sources; "
        "explicit signals; canonical authors; validated Related Decisions graph; "
        "900px field / 74ch reading measure."
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
