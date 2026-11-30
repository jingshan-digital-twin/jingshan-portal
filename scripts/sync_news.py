"""Synchronize the public news items listed on the Jingshan Tennis homepage."""
import gzip
import hashlib
import json
import re
import sys
import time
from datetime import datetime, timedelta, timezone
from html.parser import HTMLParser
from http.client import HTTPException
from pathlib import Path
from tempfile import NamedTemporaryFile
from urllib.parse import urljoin, urlparse
from urllib.request import Request, urlopen

HOME = "http://www.jswq.net/"
OUTPUT = Path(__file__).resolve().parents[1] / "src/data/news.json"
USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36"


def fetch(url):
    if urlparse(url).hostname not in {"www.jswq.net", "m.jswq.net", "mp.weixin.qq.com"}:
        raise ValueError("Unsupported publisher URL")
    for attempt in range(3):
        try:
            request = Request(url, headers={"User-Agent": USER_AGENT, "Referer": HOME})
            with urlopen(request, timeout=20) as response:
                data = response.read()
            if data.startswith(b"\x1f\x8b"):
                data = gzip.decompress(data)
            return data.decode("utf-8-sig")
        except (OSError, HTTPException):
            if attempt == 2:
                raise
            time.sleep(1)


class ArticleParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.depth = 0
        self.parts = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        is_body = attrs.get("id") == "js_content" or "richContent" in (attrs.get("class") or "").split()
        if tag == "div" and (self.depth or is_body):
            self.depth += 1
        if self.depth and tag in {"p", "br", "section", "li", "h2", "h3"}:
            self.parts.append("\n")

    def handle_endtag(self, tag):
        if self.depth and tag in {"div", "p", "section", "li", "h2", "h3"}:
            self.parts.append("\n")
            if tag == "div":
                self.depth -= 1

    def handle_data(self, text):
        if self.depth:
            self.parts.append(text)

    def paragraphs(self):
        return [line for part in "".join(self.parts).splitlines() if (line := " ".join(part.split()))]


def sync():
    homepage = fetch(HOME)
    items = {}
    for match in re.finditer(r'"newsList"\s*:\s*', homepage):
        rows, _ = json.JSONDecoder().raw_decode(homepage, match.end())
        for row in rows:
            if any(group.get("groupName") == "资讯" for group in row.get("groupList", [])):
                items[str(row["id"])] = row
    if not items:
        raise ValueError("Homepage contains no news entries")
    archive = {a["id"]: a for a in json.loads(OUTPUT.read_text(encoding="utf-8"))} if OUTPUT.exists() else {}
    failures = []
    for article_id, row in items.items():
        try:
            parser = ArticleParser()
            url = urljoin(HOME, row.get("link") or row["newsUrl"])
            parser.feed(fetch(url))
            paragraphs = parser.paragraphs()
            if not paragraphs:
                raise ValueError("Missing article body")
            body_hash = hashlib.sha256("\n".join(paragraphs).encode()).hexdigest()
            previous = archive.get(article_id, {})
            if previous.get("bodyHash") == body_hash:
                paragraphs = previous["paragraphs"]
            date = datetime.fromtimestamp(row["date"] / 1000, timezone(timedelta(hours=8))).date()
            archive[article_id] = dict(id=article_id, title=row["title"].strip(), date=date.isoformat(),
                                       source=row.get("source") or "京山网球", paragraphs=paragraphs, bodyHash=body_hash)
        except (OSError, HTTPException, ValueError) as error:
            failures.append(article_id)
            print(f"{article_id}: {error}", file=sys.stderr)
    if len(failures) < len(items):
        articles = sorted(archive.values(), key=lambda a: (a["date"], int(a["id"])), reverse=True)
        with NamedTemporaryFile("w", encoding="utf-8", dir=OUTPUT.parent, delete=False) as temp:
            json.dump(articles, temp, ensure_ascii=False, indent=2)
            temp.write("\n")
        Path(temp.name).replace(OUTPUT)
    print(f"Imported {len(items) - len(failures)} of {len(items)} items")
    return int(bool(failures))


if __name__ == "__main__":
    sys.exit(sync())
