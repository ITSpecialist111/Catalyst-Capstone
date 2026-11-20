"""Build/check the Teams sideload package locally; Python 3 standard library only."""

import argparse
import hashlib
import io
import json
from pathlib import Path
from zipfile import ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parent
PACKAGE = ROOT / "Catalyst-personal.zip"
DOWNLOAD = ROOT.parent / "public" / "teams" / PACKAGE.name


def build():
    buffer = io.BytesIO()
    with ZipFile(buffer, "w") as archive:
        # Fixed file set, DOS timestamp, permissions and line endings for byte-stable output.
        for name in ("manifest.json", "color.png", "outline.png"):
            record = ZipInfo(name, (2026, 1, 1, 0, 0, 0))
            record.create_system = 3
            record.external_attr = 0o100644 << 16
            data = (ROOT / name).read_bytes()
            if name == "manifest.json":
                json.loads(data)
                data = data.replace(b"\r\n", b"\n")
            archive.writestr(record, data)
    return buffer.getvalue()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="fail if checked-in zip differs")
    args = parser.parse_args()
    blob = build()
    for target in (PACKAGE, DOWNLOAD):
        if args.check:
            if not target.is_file() or target.read_bytes() != blob:
                raise SystemExit(f"{target} is missing or stale. Run python teams/build.py.")
        else:
            target.write_bytes(blob)
    print(f"{PACKAGE.name}  SHA-256 {hashlib.sha256(blob).hexdigest()}")
