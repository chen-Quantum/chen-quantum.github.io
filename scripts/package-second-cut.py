"""Rebuild the public CPU download from a fixed list of tracked source files."""
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1] / 'public' / 'second-cut'
MEMBERS = (
    'README.md', 'Second_Cut.tex', 'Second_Cut.pdf', 'benchmark.py', 'curves.json', 'estimator.py',
    'quantum.py', 'replay.csv', 'replay.py', 'requirements.txt', 'results.csv',
    'test_decisions.py', 'test_estimator.py', 'test_quantum.py', 'test_reproduction.py',
)


def package():
    target = ROOT / 'Second_Cut_Code.zip'
    temp = target.with_suffix('.zip.tmp')
    with ZipFile(temp, 'w') as archive:
        for name in MEMBERS:
            info = ZipInfo(name)
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            data = (ROOT / name).read_bytes()
            if name == "README.md":
                data = data.replace(b"](.github/workflows/cpu.yml)",
                                    b"](https://github.com/chen-Quantum/second-cut/blob/main/.github/workflows/cpu.yml)")
            archive.writestr(info, data, compress_type=ZIP_DEFLATED)
    temp.replace(target)


if __name__ == '__main__':
    package()
