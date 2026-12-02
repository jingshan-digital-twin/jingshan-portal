"""Convert the 餐饮门店 export to the public portal's static restaurant directory."""
import argparse
import json
import math
import re
import sys
from collections import defaultdict
from datetime import date
from pathlib import Path
from tempfile import NamedTemporaryFile

from openpyxl import load_workbook


PUBLIC = Path(__file__).resolve().parents[1] / "public"
PHONE = re.compile(r"(?<!\d)(?:1[3-9](?:[\s-]?\d){9}|0\d{2,3}[-－ ]?\d{7,8})(?!\d)")


def text(value):
    if value is None:
        return ""
    if isinstance(value, date):
        return value.isoformat()
    return str(value).strip()


def numeric_id(value):
    if isinstance(value, float) and value.is_integer():
        value = int(value)
    result = text(value).removeprefix("food-0201-")
    if not re.fullmatch(r"[1-9][0-9]*", result):
        raise ValueError("资源ID须填写来源台账中的正整数 ID")
    return result


def dining_fields(row):
    fields = {}
    for column, key in (("人均消费", "avg"), ("评分", "rating"), ("评价数", "reviews")):
        raw = text(row.get(column))
        if not raw:
            continue
        try:
            value = float(raw)
        except ValueError as exc:
            raise ValueError(f"{column}须填写数值") from exc
        if not math.isfinite(value) or value < 0:
            raise ValueError(f"{column}须填写非负有限数值")
        if key == "rating" and value > 5:
            raise ValueError("评分须在 0 至 5 之间")
        if key == "reviews" and (not value.is_integer() or value > 2**53 - 1):
            raise ValueError("评价数须填写有效的非负整数")
        fields[key] = int(value) if key == "reviews" else value
    offer = text(row.get("优惠说明"))
    if offer:
        fields["badge"] = offer
    return fields


def gcj02(point):
    """Convert this catalog's WGS84 Point geometry to Amap display coordinates."""
    if not point:
        return None, None
    geometry = json.loads(point)
    if not isinstance(geometry, dict) or geometry.get("type") != "Point":
        raise ValueError("位置须为 WGS84 GeoJSON Point")
    coords = geometry.get("coordinates")
    if not isinstance(coords, list) or len(coords) < 2:
        raise ValueError("位置缺少经纬度")
    lon, lat = coords[:2]
    if not (isinstance(lon, (int, float)) and isinstance(lat, (int, float))
            and 72 <= lon <= 138 and 0 < lat <= 56):
        raise ValueError("经纬度超出适用范围，请核对源坐标")
    x, y = lon - 105.0, lat - 35.0
    pi = math.pi
    common = (20 * math.sin(6*x*pi) + 20 * math.sin(2*x*pi)) * 2/3
    dlat = -100 + 2*x + 3*y + 0.2*y*y + 0.1*x*y + 0.2*math.sqrt(abs(x)) + common
    dlat += (20*math.sin(y*pi) + 40*math.sin(y*pi/3)) * 2/3
    dlat += (160*math.sin(y*pi/12) + 320*math.sin(y*pi/30)) * 2/3
    dlon = 300 + x + 2*y + 0.1*x*x + 0.1*x*y + 0.1*math.sqrt(abs(x)) + common
    dlon += (20*math.sin(x*pi) + 40*math.sin(x*pi/3)) * 2/3
    dlon += (150*math.sin(x*pi/12) + 300*math.sin(x*pi/30)) * 2/3
    radians = math.radians(lat)
    eccentricity = 0.006693421622965943
    radius = 6378245.0
    scale = 1 - eccentricity * math.sin(radians)**2
    dlat /= (radius * (1 - eccentricity) / scale**1.5) * pi / 180
    dlon /= (radius * math.cos(radians) / math.sqrt(scale)) * pi / 180
    return round(lon + dlon, 7), round(lat + dlat, 7)


def read_rows(path):
    book = load_workbook(path, read_only=True, data_only=True)
    try:
        if "餐饮门店" not in book.sheetnames:
            raise ValueError("未找到“餐饮门店”工作表")
        rows = iter(book["餐饮门店"].values)
        headers = [text(entry) for entry in next(rows, ())]
        required = {"资源名称", "类型", "地址", "行政区划", "位置"}
        if not required.issubset(headers):
            raise ValueError("Excel 缺少列：" + "、".join(sorted(required.difference(headers))))
        for line, values in enumerate(rows, 2):
            if any(value is not None and value != "" for value in values):
                yield line, dict(zip(headers, values))
    finally:
        book.close()


def snapshot(path, identity_path, output, public_dir):
    previous = json.loads(output.read_text(encoding="utf-8")) if output.exists() else []
    identities = json.loads(identity_path.read_text(encoding="utf-8-sig")) if identity_path else []
    previous_by_id = {numeric_id(item["id"]): item for item in previous}
    source_times = {numeric_id(item["id"]): text(item.get("updatedAt")) for item in identities}
    names = defaultdict(set)
    for item in previous + identities:
        names[item["name"]].add(numeric_id(item["id"]))

    published = []
    used = set()
    image_folder = public_dir / "images" / "restaurants"
    for line, row in read_rows(path):
        try:
            name = text(row["资源名称"])
            if not name:
                raise ValueError("缺少资源名称")
            if text(row.get("资源ID")):
                key = numeric_id(row["资源ID"])
            elif len(names[name]) == 1:
                key = next(iter(names[name]))
            else:
                raise ValueError("请在“资源ID”列填写该门店的来源记录 ID")
            if key in used:
                raise ValueError("资源ID重复，请核对同名门店的资源ID")
            used.add(key)
            longitude, latitude = gcj02(text(row["位置"]))
            images = [image_folder / f"0201-{key}.{ext}" for ext in ("webp", "jpg", "jpeg", "png")]
            image = next((path for path in images if path.is_file()), None)
            record = {
                "id": f"food-0201-{key}", "name": name, "region": text(row["行政区划"]),
                "category": text(row["类型"]), "address": text(row["地址"]),
                "businessHours": text(row.get("营业时间")), "description": text(row.get("介绍")),
                "longitude": longitude, "latitude": latitude,
                "image": "/" + image.relative_to(public_dir).as_posix() if image else None,
                **dining_fields(row),
            }
            if any(PHONE.search(record.get(k, "")) for k in ("name", "region", "category", "address", "businessHours", "description", "badge")):
                raise ValueError("公开字段中含疑似联系电话，请先核对并移除")
            old = previous_by_id.get(key, {})
            unchanged = {k: v for k, v in old.items() if k != "updatedAt"} == record
            record["updatedAt"] = (text(row.get("更新时间")) or source_times.get(key)
                                   or (old.get("updatedAt", "") if unchanged else ""))
            published.append(record)
        except (ValueError, TypeError) as exc:
            raise ValueError(f"第 {line} 行：{exc}") from exc
    return published


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("excel", type=Path, help="已整理的 0201 餐饮门店 XLSX")
    parser.add_argument("--index", type=Path, help="可选的 ID 对照 JSON，含 id、name、updatedAt")
    parser.add_argument("--public-dir", type=Path, default=PUBLIC, help="另存到此静态目录")
    args = parser.parse_args()
    output = args.public_dir / "data" / "restaurants.json"
    try:
        records = snapshot(args.excel, args.index, output, args.public_dir)
        content = json.dumps(records, ensure_ascii=False, indent=2, allow_nan=False) + "\n"
        output.parent.mkdir(parents=True, exist_ok=True)
        with NamedTemporaryFile(dir=output.parent, delete=False, mode="w", encoding="utf-8", newline="\n") as temp:
            temp.write(content)
        staged = Path(temp.name)
        try:
            staged.replace(output)
        finally:
            staged.unlink(missing_ok=True)
        print(f"已导入 {len(records)} 条餐饮记录，含照片 {sum(bool(r['image']) for r in records)} 条。")
    except (OSError, ValueError, KeyError) as exc:
        sys.exit(str(exc))


if __name__ == "__main__":
    main()
