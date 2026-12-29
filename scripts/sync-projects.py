"""Verify the pinned public demo assets, or copy them using --from-dir."""
import argparse
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


# Only these public repositories may supply interactive project files.
# A few standalone puzzles end with a direct call instead of an ES export.
PROJECTS = {
    "qegk-vision": "qegk-vision",
    "qwave-opt": "qwave-opt",
    "qifm": "qifm",
    "qtcl-video-teaser": "qtcl-video-teaser",
    "measurement-learning-teaser": "qmeasure-flow",
    "visual-sequence-teaser": "qsemantic-progress",
    "qaoa-xy-assessment": "qaoa-xy-assessment",
    "qbrl-research-preview": "qbrl",
    "structural-response-theory": "structural-response-theory",
    "after-the-click": "after-the-click",
    "coupler-atlas-preview": "coupler-atlas",
    "shuffle-scope-demo": "shuffle-scope",
    "adaptive-stabilizer-readout-demo": "adaptive-stabilizer-readout",
    "second-cut-demo": "second-cut",
    "crisp-memory-demo": "crisp-memory-preview",
}
PUZZLES = {
    "adaptive-stabilizer-readout-demo": "clue",
    "crisp-memory-demo": "meeting",
    "second-cut-demo": "shifts",
}
BUNDLES = {
    "shuffle-scope-demo": "projects/shuffle-scope",
    "after-the-click": "after-the-click",
    "coupler-atlas-preview": "coupler-atlas",
}
ASSETS = {
    "qegk-vision": {"qegk-cases.js", "qegk-views.json"},
    "visual-sequence-teaser": {"sequence.webp"},
}
LABS = ROOT / "public/studies/labs"


def check_blob(content, name, expected):
    blob_id = hashlib.sha1(b"blob %d\0" % len(content) + content).hexdigest()
    if blob_id != expected:
        raise ValueError(f"{name} differs from the published file at {expected}")


def lab_module(repo, source, pin):
    key = PROJECTS[repo]
    target = LABS / f"{key}.js"
    entry = PUZZLES.get(repo)
    if not source:
        return target, read_blob(LABS, target.name, pin.get("module", pin["lab"]))
    base = source / repo
    if not entry:
        return target, read_blob(base / "demo", "lab.js", pin["lab"])
    data = read_blob(base, "lab.js", pin["lab"])
    boot = f"{entry}(document.querySelector('#puzzle'))\n".encode()
    if not data.endswith(boot):
        raise ValueError(f"Review the standalone entry point in {repo}")
    module = data[:-len(boot)] + f"export const labs = {{ '{key}': {entry} }}\n".encode()
    check_blob(module, target, pin["module"])
    return target, module


def read_blob(base, name, expected):
    if Path(name).name != name:
        raise ValueError(f"Expected a filename, got {name}")
    p = base / name
    if p.resolve().parent != base.resolve() or p.is_symlink():
        raise ValueError(f"Invalid project file {p}")
    content = p.read_bytes()
    check_blob(content, p, expected)
    return content


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--from-dir", type=Path)
    source = parser.parse_args().from_dir
    projects = json.loads((ROOT / "scripts/project-sources.json").read_text())
    if set(projects) != set(PROJECTS):
        raise ValueError("Check the public project list before syncing")
    output = {}
    for repo, pin in projects.items():
        if pin["project"] != PROJECTS[repo]:
            raise ValueError(f"Unexpected project for {repo}")
        if source and ((source / repo).is_symlink() or (source / repo / "demo").is_symlink()):
            raise ValueError(f"Refusing linked source for {repo}")
        if repo in BUNDLES:
            if pin["site_folder"] != BUNDLES[repo]:
                raise ValueError(f"Unexpected destination for {repo}")
            dest = ROOT / "public" / BUNDLES[repo]
            origin = source / repo if source else dest
            for name, expected in pin["files"].items():
                output[dest / name] = read_blob(origin, name, expected)
        if repo != "shuffle-scope-demo":
            target, data = lab_module(repo, source, pin)
            output[target] = data
        if set(pin.get("assets", {})) != ASSETS.get(repo, set()):
            raise ValueError(f"Check the public demo assets for {repo}")
        for name, expected in pin.get("assets", {}).items():
            base = source / repo / "demo" if source else LABS
            output[LABS / name] = read_blob(base, name, expected)
        print(f"{repo} at {pin['commit'][:8]} checked")
    if source:
        for path, content in output.items():
            path.parent.mkdir(parents=True, exist_ok=True)
            if path.is_symlink():
                raise ValueError(f"Refusing to replace symlink {path}")
            path.write_bytes(content)
    legacy = ROOT / "public" / "second-cut"
    if {f.name for f in legacy.iterdir()} != {"index.html"}:
        raise ValueError("The legacy demo URL must only redirect to the current preview.")
    if "/projects/second-cut/" not in (legacy / "index.html").read_text():
        raise ValueError("Missing preview destination")


if __name__ == "__main__":
    main()
