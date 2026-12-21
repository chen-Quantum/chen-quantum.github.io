"""Copy pinned public project files into the static site.

The research repositories under github.com/chen-Quantum own these files.
Edit them there, then update the commit and Git blob IDs in project-sources.json.
With local checkouts of all three pinned revisions in one directory, run
python scripts/sync-projects.py --from-dir /path/to/checkouts
Run python scripts/sync-projects.py without arguments to check the pinned files
and the contents of the Second Cut download offline, without rebuilding either.
The Second Cut web UI belongs to the site. Its lab and data come from second-cut.
"""
import argparse
from collections import Counter
import hashlib
import json
from pathlib import Path
import subprocess
import sys
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]


def read_blob(base, name, expected):
    p = base / name
    if p.resolve().parent != base.resolve() or p.is_symlink():
        raise ValueError(f"Invalid project file {p}")
    content = p.read_bytes()
    blob_id = hashlib.sha1(b"blob %d\0" % len(content) + content).hexdigest()
    if blob_id != expected:
        raise ValueError(f"{p} differs from the published file at {expected}")
    return content


def check_download(pin, verified):
    folder = ROOT / "public" / pin["site_folder"]
    path = folder / "Second_Cut_Code.zip"
    if path.is_symlink():
        raise ValueError(f"Refusing a symlink for {path}")
    with ZipFile(path) as archive:
        # A duplicate can hide a stale copy.
        actual = Counter(archive.namelist())
        required = Counter(pin["files"].keys())
        if actual != required:
            raise ValueError(f"{path}: missing {list(required - actual)}, "
                             f"extra or repeated {list(actual - required)}")
        for entry in archive.infolist():
            name = entry.filename
            expected = verified[folder / name]
            if name == "README.md":
                # The workflow is in the repository but not in the download.
                expected = expected.replace(
                    b"](.github/workflows/cpu.yml)",
                    b"](https://github.com/chen-Quantum/second-cut/blob/main/.github/workflows/cpu.yml)",
                )
            if entry.file_size != len(expected) or archive.read(entry) != expected:
                raise ValueError(f"{path}: {name} differs from the pinned source")
    print(f"{path.name}: {len(pin['files'])} files checked")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--from-dir", type=Path)
    source = parser.parse_args().from_dir
    projects = json.loads((ROOT / "scripts/project-sources.json").read_text())
    output = {}
    for repo, pin in projects.items():
        dest = ROOT / "public" / pin["site_folder"]
        origin = source / repo if source else dest
        for name, expected in pin["files"].items():
            output[dest / name] = read_blob(origin, name, expected)
        print(f"{repo} at {pin['commit'][:8]}: {len(pin['files'])} files checked")
    if source:
        for path, content in output.items():
            path.parent.mkdir(parents=True, exist_ok=True)
            if path.is_symlink():
                raise ValueError(f"Refusing to replace symlink {path}")
            path.write_bytes(content)
        subprocess.run([sys.executable, ROOT / "scripts/package-second-cut.py"], check=True)
    check_download(projects["second-cut"], output)


if __name__ == "__main__":
    main()
