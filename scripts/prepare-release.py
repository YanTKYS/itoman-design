#!/usr/bin/env python3
"""検証済みのチェックアウトからリリース本文と Skill 専用 ZIP を作る。公開操作は行わない。"""

import re
import subprocess
import sys
from pathlib import Path
from zipfile import ZipFile

import yaml
from markdown_it import MarkdownIt


def release_notes(version):
    text = Path("CHANGELOG.md").read_text(encoding="utf-8")
    lines = text.splitlines(keepends=True)
    # コード例内の見出しは無視し、本文の Markdown はそのまま残す。
    headings = [
        token.map[0] for token in MarkdownIt().parse(text)
        if token.type == "heading_open" and token.tag == "h2" and token.level == 0
    ]
    pattern = re.compile(rf"^## +\[{re.escape(version)}\](?:\s|$)")
    matches = [i for i, start in enumerate(headings) if pattern.match(lines[start])]
    if len(matches) != 1:
        sys.exit(f"CHANGELOG.md の [{version}] 見出しが {len(matches)} 件です（1件必要）")
    index = matches[0]
    headings.append(len(lines))
    body = "".join(lines[headings[index] + 1:headings[index + 1]]).strip()
    if not re.sub(r"<!--.*?-->", "", body, flags=re.S).strip():
        sys.exit(f"CHANGELOG.md の [{version}] 本文が空です")
    return body + "\n"


def prepare(output):
    folders = sorted(Path("skills").iterdir())
    # validate-skills.py が形式・全案の版一致・フォルダー構成を検証済み。
    skill = (folders[0] / "SKILL.md").read_text(encoding="utf-8")
    version = yaml.safe_load(skill.split("\n---\n", 1)[0])["metadata"]["version"]
    tag = f"v{version}"
    readme = Path("README.md").read_text(encoding="utf-8")
    if re.findall(r"配布版の版番号は `([^`]+)`", readme) != [tag]:
        sys.exit(f"README.md の配布版の版番号を {tag} に合わせてください")
    notes = release_notes(version)

    files = [folder / name for folder in folders for name in ("SKILL.md", "LICENSE")]
    archive = output / f"itoman-design-skills-{tag}.zip"
    subprocess.run(
        ["git", "archive", "--format=zip", "-o", archive, "HEAD", "--", *files],
        check=True,
    )
    with ZipFile(archive) as bundle:
        names = sorted(item.filename for item in bundle.infolist() if not item.is_dir())
        if names != sorted(map(str, files)):
            sys.exit("ZIP 内のファイル一覧が配布対象と一致しません")
        for path in files:
            if bundle.read(str(path)) != path.read_bytes():
                sys.exit(f"ZIP の内容が検証済みのファイルと異なります: {path}")

    (output / "notes.md").write_text(notes, encoding="utf-8")
    print(f"{archive.name}: {len(folders)} Skills / {len(files)} files", file=sys.stderr)
    print(tag)


if __name__ == "__main__":
    prepare(Path(sys.argv[1]))
