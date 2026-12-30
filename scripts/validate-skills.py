#!/usr/bin/env python3
"""単独配布する Skill の構成・版・README とカタログの対応を検査する。"""

import re
import shutil
import sys
import tempfile
from pathlib import Path
from urllib.parse import unquote, urlsplit

import json5
import yaml
from markdown_it import MarkdownIt

ROOT = Path(__file__).resolve().parents[1]
FILES = {"SKILL.md", "LICENSE"}
FIELDS = {"name", "description", "license", "compatibility", "metadata", "allowed-tools"}
VERSION = re.compile(r"(?:0|[1-9][0-9]*)(?:\.(?:0|[1-9][0-9]*)){2}")


class FrontmatterLoader(yaml.SafeLoader):
    """重複キーが後の値で上書きされるのを防ぐ。"""

    def construct_mapping(self, node, deep=False):
        result = super().construct_mapping(node, deep)
        if len(result) != len(node.value):
            raise ValueError("frontmatter のキーが重複しています")
        return result


def catalog_names():
    """Skill がある案（id → 名称・フォルダー）と、skill: false で未配布と明示した案の id を返す。"""
    # 静的な配列だけを読み、検証対象の JavaScript を実行しない。
    source = (ROOT / "systems/catalog.js").read_text(encoding="utf-8")
    array = source.partition("const civicSystems =")[2].strip().removesuffix(";")
    designs = json5.loads(array, allow_duplicate_keys=False)
    names = {}
    pending = set()
    for design in designs:
        key = design["id"]
        if key in names or key in pending:
            raise ValueError(f"catalog.js の id が重複: {key}")
        # 開発版も検査する。未配布は明示した場合だけ認め、値の誤記は通さない。
        released = design.get("skill", True)
        if not isinstance(released, bool):
            raise ValueError(f"catalog.js の skill は true か false で指定してください: {key}")
        if released:
            names[key] = (design["name"], design["skillFolder"])
        else:
            pending.add(key)
    return names, pending


def catalog_release():
    source = (ROOT / "systems/catalog.js").read_text(encoding="utf-8")
    found = re.findall(r'^const skillRelease = "([^"]*)";$', source, re.M)
    if len(found) != 1:
        raise ValueError("catalog.js の skillRelease を1件だけ指定してください")
    return found[0]


def readme_skills():
    text = (ROOT / "README.md").read_text(encoding="utf-8")
    section = re.search(r"^## Agent Skills\s*$(.*?)(?=^##+ |\Z)", text, re.M | re.S)
    if not section:
        raise ValueError("README.md に Agent Skills の一覧がありません")
    rows = {}
    for line in section[1].splitlines():
        if not line.startswith("| ["):
            continue
        design = re.search(r"\[([^\]]+)\]\([^)]*\?theme=([^&]+)&view=guide\)", line)
        skill = re.search(r"\[`([^`]+)`\]\((?:\./)?skills/([^/]+)/SKILL\.md\)", line)
        if not design or not skill or skill[1] != skill[2]:
            raise ValueError(f"README.md の一覧のリンクを確認してください: {line}")
        if skill[1] in rows:
            raise ValueError(f"README.md の重複: {skill[1]}")
        rows[skill[1]] = (design[2], design[1])
    return rows


def check_links(body):
    # 参照形式のリンクと画像も含め、外部出典にはアクセスしない。
    for block in MarkdownIt().parse(body):
        for token in [block, *(block.children or [])]:
            if token.type in ("link_open", "image"):
                links = [token.attrGet("href" if token.type == "link_open" else "src")]
            elif token.type in ("html_inline", "html_block"):
                links = re.findall(r"""(?:src|href)\s*=\s*["']?([^"'\s>]+)""", token.content, re.I)
            else:
                continue
            for link in links:
                url = urlsplit(link)
                if url.scheme in ("http", "https", "mailto") or link.startswith("#"):
                    continue
                path = unquote(url.path)
                if url.scheme or url.netloc or path.removeprefix("./") not in FILES:
                    raise ValueError(f"単独で参照できないリンク: {link}")


def check_skill(folder, license_bytes):
    if (folder / "LICENSE").read_bytes() != license_bytes:
        raise ValueError("LICENSE がルートと一致しません")
    text = (folder / "SKILL.md").read_text(encoding="utf-8")
    match = re.match(r"\A---\n(.*?)\n---\n(.+)\Z", text, re.S)
    if not match or not match[2].strip():
        raise ValueError("frontmatter または本文がありません")
    data = yaml.load(match[1], Loader=FrontmatterLoader)
    if not isinstance(data, dict) or data.keys() - FIELDS:
        raise ValueError("frontmatter の型または項目名が不正です")
    if (
        data.get("name") != folder.name
        or len(folder.name) > 64
        or not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*", folder.name)
    ):
        raise ValueError("name の形式・長さ・フォルダー名を確認してください")
    for field, limit in (("description", 1024), ("compatibility", 500), ("allowed-tools", None)):
        if field != "description" and field not in data:
            continue
        value = data.get(field)
        if not isinstance(value, str) or not value.strip() or (limit and len(value) > limit):
            raise ValueError(f"{field} の型または長さが不正です")
    if data.get("license") != "MIT":
        raise ValueError("license は MIT を指定してください")
    meta = data.get("metadata")
    if not isinstance(meta, dict) or not all(
        isinstance(k, str) and isinstance(v, str) for k, v in meta.items()
    ):
        raise ValueError("metadata のキーと値は文字列で指定してください")
    if not VERSION.fullmatch(meta.get("version", "")):
        raise ValueError("metadata.version は major.minor.patch 形式で指定してください")
    if not meta.get("design-id", "").strip():
        raise ValueError("metadata.design-id がありません")
    check_links(match[2])
    return meta["design-id"], meta["version"]


def validate():
    catalog, pending = catalog_names()
    listed = readme_skills()
    license_bytes = (ROOT / "LICENSE").read_bytes()
    folders = sorted((ROOT / "skills").iterdir())
    missing = listed.keys() ^ {p.name for p in folders}
    if not folders or missing:
        raise ValueError(f"README.md の掲載と skills/ が一致しません: {sorted(missing)}")

    owners = {}
    versions = {}
    for src in folders:
        if src.is_symlink() or not src.is_dir():
            raise ValueError(f"Skill フォルダーではありません: {src.name}")
        files = list(src.iterdir())
        if {p.name for p in files} != FILES or any(p.is_symlink() or not p.is_file() for p in files):
            raise ValueError(f"{src.name}: SKILL.md と LICENSE の実ファイルだけを置いてください")
        with tempfile.TemporaryDirectory() as tmp:
            folder = shutil.copytree(src, Path(tmp) / src.name)
            try:
                key, version = check_skill(folder, license_bytes)
            except (yaml.YAMLError, ValueError) as error:
                raise ValueError(f"{src.name}: {error}") from error
        if key in pending:
            raise ValueError(f"{src.name}: design-id {key} はカタログで未配布（skill: false）です")
        if key in owners:
            raise ValueError(f"design-id {key} が重複: {owners[key]}, {src.name}")
        listed_key, name = listed[src.name]
        if listed_key != key or catalog.get(key) != (name, src.name):
            raise ValueError(f"{src.name}: design-id {key}、カタログ、README.md の対応が不正です")
        owners[key] = src.name
        versions.setdefault(version, []).append(src.name)

    if catalog.keys() - owners.keys():
        raise ValueError(f"対応する Skill がありません: {sorted(catalog.keys() - owners.keys())}")
    if len(versions) != 1:
        raise ValueError(f"metadata.version が統一されていません: {versions}")
    release = catalog_release()
    if release != f"v{next(iter(versions))}":
        raise ValueError(f"catalog.js の skillRelease {release} と metadata.version {next(iter(versions))} が一致しません")
    note = f"（未配布 {len(pending)}案）" if pending else ""
    print(f"OK: {len(owners)} Skills / version {next(iter(versions))} / LICENSE / README / catalog{note}")


if __name__ == "__main__":
    try:
        validate()
    except (OSError, ValueError, KeyError, TypeError) as error:
        sys.exit(f"NG: {error}")
