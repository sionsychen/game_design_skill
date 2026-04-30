"""Batch remove backgrounds from all PNG icons in a directory using rembg.

Usage:
    python rembg_batch.py <input_dir>

Saves {name}_rembg.png alongside each {name}.png. Skips already-processed.
Requires: pip install rembg
"""
import sys
from pathlib import Path


def main():
    if len(sys.argv) < 2:
        print("Usage: python rembg_batch.py <dir>")
        sys.exit(1)
    d = Path(sys.argv[1])
    if not d.is_dir():
        print(f"not a dir: {d}")
        sys.exit(1)

    from rembg import remove

    pngs = [p for p in d.glob("*.png") if not p.stem.endswith("_rembg")]
    print(f"Found {len(pngs)} PNGs to process in {d}")
    for p in pngs:
        out = p.parent / (p.stem + "_rembg.png")
        if out.exists():
            print(f"  skip (exists): {out.name}")
            continue
        with open(p, "rb") as f:
            data = f.read()
        result = remove(data)
        with open(out, "wb") as f:
            f.write(result)
        print(f"  ok: {out.name}")
    print("done")


if __name__ == "__main__":
    main()
