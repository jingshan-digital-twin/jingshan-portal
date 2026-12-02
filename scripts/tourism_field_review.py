"""Apply the November tourism register review to individual public fields.

The images and names belong to the named venues. Several rows' other fields
describe a different venue. The JSON stores the stale values individually so
a corrected value from the management site always passes through on its own.

Reviewed replacement locations were joined by sequence between the named
tourism-sites-1120.json and tourism-locations-1120.json tables in the
jingshan-digital-twin project's server/resource-sources directory. The small
reviewed excerpt travels with this importer so it also works independently.
"""
from functools import lru_cache
import hashlib
import json
from pathlib import Path

from import_restaurants import gcj02


@lru_cache(maxsize=1)
def _reviewed_rows():
    path = Path(__file__).with_suffix(".json")
    return json.loads(path.read_text(encoding="utf-8"))


def apply_tourism_review(record):
    """Suppress stale values and fill verified venue locations in place."""
    if record["code"] not in {"0301", "0303", "0305"}:
        return
    stale = _reviewed_rows().get(record["id"])
    if not stale or stale["name"] != record["name"]:
        return

    reference = stale.get("reference", {})
    fields = record["fields"]
    if "descriptionSha256" in stale:
        digest = hashlib.sha256(record["description"].encode("utf-8")).hexdigest()
        if digest == stale["descriptionSha256"]:
            record["description"] = ""
    if fields.get("营业时间") == stale["hours"]:
        fields.pop("营业时间")

    if record["address"] == stale["address"]:
        record["address"] = reference.get("address", "")
        if reference:
            fields["地址来源"] = "11月20日旅游景点名录 · " + reference["name"]
    if record["region"] == stale["region"]:
        record["region"] = reference.get("town", "")
    current_position = [record["longitude"], record["latitude"]]
    if current_position == stale["positionGcj02"]:
        if reference:
            point = {"type": "Point", "coordinates": reference["positionWgs84"]}
            record["longitude"], record["latitude"] = gcj02(json.dumps(point))
            fields["点位精度"] = reference["precision"]
            fields["点位来源"] = reference["source"]
        else:
            record["longitude"], record["latitude"] = None, None
