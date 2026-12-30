#!/usr/bin/env python3
"""Rebuild the independent NBS housing panel from 2026 releases, tables 1–4.

Run from the demo: python3 tools/nbs_index.py --refresh
Pass --source-dir with 01.html, 02.html, … for offline replay.
Use --check for offline CSV and JS validation. No listing data is modified.
"""
from __future__ import annotations

import argparse
import csv
import html
import io
import json
import re
import subprocess
from decimal import Decimal
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CSV = ROOT / "data/nbs-index.csv"
JS = ROOT / "assets/data/nbs-index.js"
SOURCES = (
    "https://www.stats.gov.cn/sj/zxfb/202602/t20260213_1962617.html",
    "https://www.stats.gov.cn/sj/zxfb/202603/t20260316_1962774.html",
    "https://www.stats.gov.cn/sj/zxfb/202604/t20260416_1963320.html",
    "https://www.stats.gov.cn/sj/zxfb/202605/t20260518_1963715.html",
    "https://www.stats.gov.cn/sj/zxfb/202606/t20260616_1963946.html",
    "https://www.stats.gov.cn/sj/zxfbhjd/202607/t20260715_1964115.html",
    "https://www.stats.gov.cn/sj/zxfbhjd/202608/t20260817_1965050.html",
    "https://www.stats.gov.cn/sj/zxfb/202609/t20260915_1965304.html",
    "https://www.stats.gov.cn/sj/zxfb/202610/t20261019_1965609.html",
    "https://www.stats.gov.cn/sj/zxfb/202611/t20261116_1965836.html",
    "https://www.stats.gov.cn/sj/zxfb/202612/t20261215_1966077.html",
)
CITIES = """北京 天津 石家庄 太原 呼和浩特 沈阳 大连 长春 哈尔滨 上海 南京 杭州 宁波 合肥 福州 厦门 南昌 济南 青岛 郑州 武汉 长沙 广州 深圳 南宁 海口 重庆 成都 贵阳 昆明 西安 兰州 西宁 银川 乌鲁木齐 唐山 秦皇岛 包头 丹东 锦州 吉林 牡丹江 无锡 徐州 扬州 温州 金华 蚌埠 安庆 泉州 九江 赣州 烟台 济宁 洛阳 平顶山 宜昌 襄阳 岳阳 常德 韶关 湛江 惠州 桂林 北海 三亚 泸州 南充 遵义 大理""".split()
LABELS = """Beijing Tianjin Shijiazhuang Taiyuan Hohhot Shenyang Dalian Changchun Harbin Shanghai Nanjing Hangzhou Ningbo Hefei Fuzhou Xiamen Nanchang Jinan Qingdao Zhengzhou Wuhan Changsha Guangzhou Shenzhen Nanning Haikou Chongqing Chengdu Guiyang Kunming Xi’an Lanzhou Xining Yinchuan Urumqi Tangshan Qinhuangdao Baotou Dandong Jinzhou Jilin Mudanjiang Wuxi Xuzhou Yangzhou Wenzhou Jinhua Bengbu Anqing Quanzhou Jiujiang Ganzhou Yantai Jining Luoyang Pingdingshan Yichang Xiangyang Yueyang Changde Shaoguan Zhanjiang Huizhou Guilin Beihai Sanya Luzhou Nanchong Zunyi Dali""".split()
COLUMNS = ["month", "published", "source", "city"] + [
    f"{kind}_{size}_{base}" for kind in ("new", "resale")
    for size in ("all", "le90", "90to144", "gt144") for base in ("mom", "yoy")
]


def require(ok, why):
    if not ok:
        raise ValueError(why)


def clean(s):
    return re.sub(r"\s+", "", html.unescape(re.sub("<[^>]*>", "", s)))


def table_rows(markup):
    return [[clean(cell) for cell in re.findall(r"<t[dh]\b.*?</t[dh]>", row, re.S | re.I)]
            for row in re.findall(r"<tr\b.*?</tr>", markup, re.S | re.I)]


def number(cell):
    require(re.fullmatch(r"\d{2,3}(?:\.\d)?", cell) and 50 < Decimal(cell) < 150,
            f"missing or unexpected index {cell!r}")
    return format(Decimal(cell), ".1f")


def parse(source, month, url):
    when = f"2026年{month}月"
    require(when + "份70个大中城市商品住宅销售价格变动情况" in source, "release month mismatch")
    date = re.search(r'name="PubDate" content="(\d{4}/\d{2}/\d{2})', source)[1].replace("/", "-")
    require(date.replace("-", "") in url, "publication date mismatch")
    matches = list(re.finditer(r"<table\b.*?</table>", source, re.S | re.I))
    require(len(matches) in (6, 12), "unexpected table count")
    tables = [table_rows(m[0]) for m in matches]
    if len(tables) == 12:
        require(tables[:6] == tables[6:], "desktop and mobile source tables differ")
    # January tables omit the YTD column. Keep the published MoM/YoY pair only.
    stride = 2 if month == 1 else 3
    buckets = []
    for i, rows in enumerate(tables[:6]):
        caption = clean(source[:matches[i].start()][-1200:])
        kind = "新建商品住宅" if i in (0, 2, 3) else "二手住宅"
        suffix = "分类指数" if i >= 2 else "指数"
        require(when + "70个大中城市" + kind + "销售价格" + suffix in caption,
                f"{month} table {i + 1}: type mismatch {caption[-60:]}")
        hdr = 2 if i < 2 else 3
        require(len(rows) == hdr + 35, f"{date}: incomplete table")
        require(rows[hdr - 2][:2] == (["城市", "环比"] if i < 2 else ["环比", "同比"])
                and rows[hdr - 1][:2] == ["上月=100", "上年同月=100"], "index base mismatch")
        if i >= 2:
            require(rows[0][1:] == ["90m2及以下", "90-144m2", "144m2以上"], "size bands changed")
        result = {}
        for row in rows[hdr:]:
            require(len(row) == (2 * (stride + 1) if i < 2 else 3 * stride + 1), "bad column count")
            for offset in ([0, stride + 1] if i < 2 else [0]):
                city = row[offset]
                require(city in CITIES and city not in result, "unknown/duplicate city " + city)
                result[city] = [number(row[offset + 1 + size * stride + base])
                                for size in range(1 if i < 2 else 3) for base in range(2)]
        buckets.append(result)
    for pair in [(2, 3), (4, 5)]:
        require(not set(buckets[pair[0]]) & set(buckets[pair[1]]), "duplicate city in size tables")
    for city in CITIES:
        values = [f"2026-{month:02}", date, url, city]
        for aggregate, first in [(0, 2), (1, 4)]:
            values.extend(buckets[aggregate][city])
            values.extend((buckets[first] if city in buckets[first] else buckets[first + 1])[city])
        yield values


def projection(csv_text):
    rows = csv.reader(io.StringIO(csv_text))
    require(next(rows) == COLUMNS and len(CITIES) == len(LABELS) == 70, "schema mismatch")
    data = {"cities": list(zip(CITIES, LABELS)), "releases": []}
    for m, url in enumerate(SOURCES, 1):
        release = {"month": f"2026-{m:02}", "source": url, "values": []}
        for city in CITIES:
            row = next(rows)
            require(len(row) == len(COLUMNS) and row[0] == release["month"]
                    and row[2] == url and row[3] == city, "release/city mismatch")
            require(row[1] == release.setdefault("published", row[1])
                    and re.fullmatch(r"\d{4}-\d\d-\d\d", row[1])
                    and row[1].replace("-", "") in url, "bad release date")
            # Integer tenths of percentage change from the declared base of 100.
            release["values"].append([int(Decimal(number(raw)) * 10) - 1000 for raw in row[4:]])
        data["releases"].append(release)
    require(next(rows, None) is None, "unexpected extra CSV rows")
    return ("// Generated from data/nbs-index.csv by tools/nbs_index.py. Changes in tenths of a percent.\n"
            "window.HOUSING_NBS = " + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    action = parser.add_mutually_exclusive_group()
    action.add_argument("--source-dir", type=Path)
    action.add_argument("--refresh", action="store_true")
    action.add_argument("--check", action="store_true")
    args = parser.parse_args()
    refresh = args.refresh or args.source_dir is not None
    if refresh:
        buf = io.StringIO()
        writer = csv.writer(buf, lineterminator="\n")
        writer.writerow(COLUMNS)
        for m, url in enumerate(SOURCES, 1):
            source = ((args.source_dir / f"{m:02}.html").read_text(encoding="utf-8") if args.source_dir else
                      subprocess.check_output(["curl", "-fsSL", "--max-time", "40", url]).decode("utf-8"))
            writer.writerows(parse(source, m, url))
        csv_text = buf.getvalue()
    else:
        csv_text = CSV.read_text(encoding="utf-8")
    payload = projection(csv_text)
    if args.check:
        require(JS.read_text(encoding="utf-8") == payload, "stale NBS projection")
    else:
        if refresh:
            CSV.write_text(csv_text, encoding="utf-8")
        JS.write_text(payload, encoding="utf-8")
    print(f"NBS · {len(SOURCES)} months × {len(CITIES)} cities × 16 indices · OK")


if __name__ == "__main__":
    main()
