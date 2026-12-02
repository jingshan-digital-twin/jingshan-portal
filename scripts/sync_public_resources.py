"""Build the public, static resource snapshot from the management site's read-only catalog APIs."""
import argparse
from collections import Counter, defaultdict
from concurrent.futures import ThreadPoolExecutor
from getpass import getpass
import hashlib
import http.cookiejar
import io
import json
import os
from pathlib import Path
import re
from tempfile import NamedTemporaryFile
import time
import urllib.request

from PIL import Image, ImageOps
from import_restaurants import PUBLIC, gcj02
from tourism_field_review import apply_tourism_review


# 0201 is maintained by the existing restaurant importer.
PUBLIC_CODES = {
    f"{group:02d}{index:02d}"
    for group, size in [(1, 8), (2, 7), (3, 10), (4, 6), (5, 4)]
    for index in range(1, size + 1)
} - {"0201"} | {"0601", "0605"}
DETAIL_FIELDS = set("""权属 场地形式 地面类型 建设状态 管理单位 运营单位 开放方式 开放条件 开放时段
收费标准 照明条件 场地情况 类型 营业时间 开市时段 运营时间 床位数 房间数 零售品类 服务角色
NTRP等级 合作权益 权益范围 平台业态 来源日期 景区标签 汤池项目 票价 游乐项目类型 经营业态 等级
车型 认证状态 容纳人数 赛事级别 场馆 开赛时间 闭赛时间 主办单位 承办单位 规模""".split())
PRIVATE_TEXT = re.compile(
    r"(?<!\d)(?:\+?86[- ]?)?1[3-9](?:[ -]?\d){9}(?!\d)|(?<!\d)0\d{2,3}[-－ ]?\d{7,8}(?!\d)"
    r"|(?<!\d)\d{17}[\dXx](?!\d)|[京津沪渝冀豫云辽黑湘皖鲁新苏浙赣鄂桂甘晋蒙陕吉闽贵粤青藏川宁琼][A-Z][A-Z0-9]{5,6}"
    r"|个人住址|身份证号|家庭住址|微信号|https?://", re.I
)


def public_text(value):
    if value is None or isinstance(value, (list, dict)):
        return ""
    value = str(value).strip()
    if value in ("-", "—", "/") or PRIVATE_TEXT.search(value):
        return ""
    return value


def position(geometries):
    for shape in (geometries or {}).values():
        if not shape:
            continue
        coords = shape.get("coordinates")
        if not coords:
            continue
        if shape.get("type") == "Point":
            point = coords[:2]
        elif shape.get("type") == "Polygon" and len(coords[0]) >= 4:
            # Court boundaries are planar quadrilaterals. The mean of their
            # distinct vertices supplies the marker, not an entrance location.
            ring = coords[0][:-1] if coords[0][0] == coords[0][-1] else coords[0]
            point = [sum(p[i] for p in ring) / len(ring) for i in range(2)]
        else:
            continue
        return gcj02(json.dumps({"type": "Point", "coordinates": point}))
    return None, None


def extract(code, fields, record):
    values = record.get("values") or {}
    labels = {field["label"]: public_text(values.get(field["key"])) for field in fields}
    if code == "0206" and labels.get("零售品类") == "商超百货" and not labels.get("地址"):
        # This source batch has product descriptions under 营业时间, addresses
        # under 类型, phones under 地址 and (sometimes) actual hours under 联系电话.
        address = labels.get("类型", "")
        scope = labels.get("营业时间", "")
        if re.search(r"路|街|大道|号|商贸城|广场|市场|通道|对面", address) and not re.search(r"\d{1,2}[：:]\d{2}", scope):
            labels["地址"] = address
            labels["类型"] = ""
            labels["介绍"] = labels.get("介绍") or "\n".join(dict.fromkeys(scope.splitlines()))
            hours = labels.get("联系电话", "").replace("：", ":")
            labels["营业时间"] = hours.replace("--", "-") if re.fullmatch(r"(?:[01]?\d|2[0-3]):[0-5]\d\s*[-–]{1,2}\s*(?:[01]?\d|2[0-3]):[0-5]\d", hours) else ""
    if re.fullmatch(r"(?:2[5-9]|[3-9]\d)小时营业", labels.get("营业时间", "")):
        labels["营业时间"] = ""
    details = {k: v for k, v in labels.items() if v and k in DETAIL_FIELDS}
    lon, lat = position(record.get("geometries"))
    name = public_text(record["name"])
    if not name:
        raise ValueError(f"{code} 记录 {record['id']} 缺少可发布名称")
    result = {
        "id": f"resource-{code}-{int(record['id'])}", "code": code, "name": name,
        "address": labels.get("地址", ""), "region": labels.get("行政区划") or labels.get("所属行政区", ""),
        "group": labels.get("所属场馆", ""), "description": labels.get("介绍", ""),
        "longitude": lon, "latitude": lat, "updatedAt": record.get("updatedAt") or "",
        "image": None, "fields": details,
    }
    apply_tourism_review(result)
    attachment = None
    # Staff and emergency records may include ID images, vehicles, or internal
    # documents. Only import explicitly identified venue/business/event photos.
    if code not in {"0108", "0310", "0404", "0605"}:
        for field in fields:
            if field["type"] == "image" and field["label"] in {"图片", "球场照片"}:
                ids = values.get(field["key"])
                if isinstance(ids, list) and ids and str(ids[0]).isdigit():
                    attachment = int(ids[0])
                    break
    return result, attachment


def save_file(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    with NamedTemporaryFile(dir=path.parent, delete=False) as temp:
        temp.write(data)
    staged = Path(temp.name)
    try:
        staged.replace(path)
    finally:
        staged.unlink(missing_ok=True)


def sync(base, username, password, public_dir):
    session = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
    login = urllib.request.Request(base + "/api/auth/login", json.dumps({
        "username": username, "password": password,
    }).encode(), headers={"Content-Type": "application/json", "Origin": base})
    session.open(login, timeout=30).close()

    def read(path):
        for attempt in range(3):
            try:
                with session.open(base + "/api/" + path, timeout=35) as response:
                    return response.read()
            except OSError:
                if attempt == 2:
                    raise
                time.sleep(attempt + 1)

    cats = sorted((c for c in json.loads(read("categories")) if c.get("catalogCode") in PUBLIC_CODES),
                  key=lambda c: c["catalogCode"])
    if {c["catalogCode"] for c in cats} != PUBLIC_CODES or any(c.get("canReadDetails") is False for c in cats):
        raise ValueError("未能完整读取公众资源目录，保留上一版数据")

    def category(cat):
        fields = json.loads(read(f"categories/{cat['id']}/fields"))
        records = json.loads(read(f"records?categoryId={cat['id']}"))
        return [extract(cat["catalogCode"], fields, row) for row in records]

    records = []
    image_rows = defaultdict(list)
    with ThreadPoolExecutor(max_workers=4) as pool:
        for result in pool.map(category, cats):
            for row, attachment in result:
                records.append(row)
                if attachment:
                    image_rows[attachment].append(row)
    if len({r["id"] for r in records}) != len(records):
        raise ValueError("来源记录编号重复，保留上一版数据")

    def photo(file_id):
        source = Image.open(io.BytesIO(read(f"files/{file_id}")))
        image = ImageOps.exif_transpose(source).convert("RGB")
        image.thumbnail((960, 720))
        buffer = io.BytesIO()
        image.save(buffer, format="WEBP", quality=80, method=4)
        data = buffer.getvalue()
        return file_id, hashlib.sha256(data).hexdigest(), data

    assets = {}
    grouped = defaultdict(list)
    with ThreadPoolExecutor(max_workers=5) as pool:
        for file_id, digest, data in pool.map(photo, image_rows):
            assets[digest] = data
            grouped[digest].extend(image_rows[file_id])
    for digest, rows in grouped.items():
        # A shared venue can supply a photo to multiple courts. Avoid using a
        # generic attachment shared by unrelated venues as their storefront.
        if len({r["group"] or r["name"] for r in rows}) > 1:
            continue
        rel = f"images/resources/{digest}.webp"
        if not (public_dir / rel).exists():
            save_file(public_dir / rel, assets[digest])
        for row in rows:
            row["image"] = "/" + rel
    records.sort(key=lambda row: (row["code"], int(row["id"].rsplit("-", 1)[1])))
    snapshot = {"categories": {c["catalogCode"]: c["name"] for c in cats}, "records": records}
    save_file(public_dir / "data/resources.json", (json.dumps(
        snapshot, ensure_ascii=False, indent=2, allow_nan=False) + "\n").encode("utf-8"))
    print("目录记录数", dict(sorted(Counter(r["code"] for r in records).items())))
    print("合计", len(records), "条；已定位", sum(r["longitude"] is not None for r in records),
          "条；附图", sum(r["image"] is not None for r in records), "条")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--base-url", required=True, help="管理站点地址，不含 # 路由")
    parser.add_argument("--username", required=True)
    parser.add_argument("--public-dir", type=Path, default=PUBLIC)
    args = parser.parse_args()
    sync(args.base_url.rstrip("/"), args.username, os.environ.get("JINGSHAN_RESOURCE_PASSWORD")
         or getpass("管理站点密码: "), args.public_dir)
