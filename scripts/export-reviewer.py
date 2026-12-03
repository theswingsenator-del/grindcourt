"""Export only the two public sample reports from a local production build."""
from html import escape
from html.parser import HTMLParser
from pathlib import Path
from shutil import copyfile
from urllib.request import urlopen
from urllib.parse import urlsplit
from time import sleep


class Assets(HTMLParser):
    def __init__(self):
        super().__init__()
        self.css = []
        self.html_class = ""
        self.body_class = ""

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "link" and a.get("rel") == "stylesheet":
            self.css.append(a["href"])
        if tag == "html":
            self.html_class = a.get("class", "")
        if tag == "body":
            self.body_class = a.get("class", "")


def export():
    root = Path(__file__).resolve().parents[1]
    out = root / "out" / "reviewer"
    out.mkdir(parents=True, exist_ok=True)
    for query, name in [("", "index.html"), ("?week=2026-09-07", "earlier.html")]:
        url = "http://127.0.0.1:39177/demo" + query
        for attempt in range(20):
            try:
                with urlopen(url, timeout=5) as response:
                    html = response.read().decode()
                break
            except OSError:
                if attempt == 19:
                    raise
                sleep(1)
        head = Assets()
        head.feed(html)
        main = html[html.index("<main"):html.index("</main>") + len("</main>")]
        if "fictional partners" not in main or not head.css:
            raise ValueError("Expected the styled sample report")
        for route, file in [("/demo?week=2026-09-07", "earlier.html"),
                            ("/demo", "index.html"), ("/walkthrough.html", "walkthrough.html")]:
            main = main.replace('href="' + route + '"', 'href="./' + file + '"')
        styles = []
        for href in head.css:
            path = urlsplit(href).path
            if not path.startswith("/_next/static/"):
                raise ValueError("Unexpected stylesheet path")
            rel = path.removeprefix("/_next/static/")
            target = out / "_next/static" / rel
            target.parent.mkdir(parents=True, exist_ok=True)
            css = (root / ".next/static" / rel).read_text(encoding="utf8")
            # Next can emit root-absolute font references even under a project site.
            import posixpath
            prefix = posixpath.relpath("media", posixpath.dirname(rel)) + "/"
            target.write_text(css.replace("/_next/static/media/", prefix), encoding="utf8")
            styles.append('<link rel="stylesheet" href=".' + escape(path, quote=True) + '">')
        page = ('<!doctype html><html lang="en" class="' + escape(head.html_class, quote=True) +
                '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
                '<title>GrindCourt | Weekly partner review</title>' + ''.join(styles) +
                '</head><body class="' + escape(head.body_class, quote=True) + '">' + main + '</body></html>')
        (out / name).write_text(page, encoding="utf8")
    for font in (root / ".next/static/media").glob("*.woff*"):
        target = out / "_next/static/media" / font.name
        target.parent.mkdir(parents=True, exist_ok=True)
        copyfile(font, target)
    copyfile(root / "public/walkthrough.html", out / "walkthrough.html")


if __name__ == "__main__":
    export()
