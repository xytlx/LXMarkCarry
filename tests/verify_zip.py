"""Independently verify both browsers' actual downloads. Python 3.10+."""
import base64
from pathlib import Path
import re
import sys
from zipfile import ZipFile

root = Path(sys.argv[1])
for browser in ("msedge", "chrome"):
    path = root / browser
    for name, expected in (("sample", 4), ("packed", 2)):
        source = (path / f"{name}.md").read_bytes()
        with ZipFile(path / f"{name}.zip") as archive:
            assert archive.testzip() is None
            names = archive.namelist()
            assert len(names) == expected + 1
            assert re.fullmatch(r"[\w -]+\.md", names[0])
            md = archive.read(names[0])
            for n, image in enumerate(names[1:], 1):
                assert image == f"images/figure-{n:03d}.jpeg"
                data = archive.read(image)
                assert data.startswith(b"\xff\xd8\xff")
                assert image.encode() in md
                md = md.replace(image.encode(), b"data:image/jpeg;base64," + base64.b64encode(data))
            assert md == source
            if name == "packed":
                for i, original in enumerate(["插图 A/q.jpg", "a/b/q.jpg"], 1):
                    assert archive.read(names[i]) == (path / "root" / original).read_bytes()
            print(browser, name, "PASS", expected, "byte-identical image round trip")
