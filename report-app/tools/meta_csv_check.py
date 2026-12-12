#!/usr/bin/env python3
"""Meta 廣告管理員匯出 CSV ↔ API 逐活動比對

用法：composer meta-check -- 匯出檔.csv 廣告帳號ID
例：  composer meta-check -- tools/baselines/meta_hanhuang_2026-11-16_2026-11-30.csv 1477433607619324
日期區間直接讀 CSV 的「分析報告開始 / 結束」。結果印在畫面並寫入 storage/app/private/tools/「CSV檔名_對帳.md」。
"""
import csv, json, os, sys, urllib.error, urllib.parse, urllib.request

from _env import ENV, OUTPUT_DIR

# 廣告管理員「成果指標」→ API actions 的 action_type（沒列到的直接用同名）
RESULT_MAP = {
    "leadgen.other": "onsite_conversion.lead_grouped",
}

def num(v):
    v = (v or "").replace(",", "").strip()
    try:
        return float(v)
    except ValueError:
        return None

def api_insights(token, act, since, until, version):
    p = {"access_token": token, "level": "campaign", "limit": 500,
         "time_range": json.dumps({"since": since, "until": until}),
         "fields": "campaign_name,spend,impressions,reach,frequency,cpm,actions"}
    url = "https://graph.facebook.com/" + version + "/act_" + act + "/insights?" + urllib.parse.urlencode(p)
    rows = []
    while url:
        try:
            r = json.load(urllib.request.urlopen(url))
        except urllib.error.HTTPError as e:
            sys.exit("❌ Meta API 錯誤：" + json.load(e).get("error", {}).get("message", str(e)))
        rows += r.get("data", [])
        url = r.get("paging", {}).get("next")
    out = {}
    for c in rows:
        acts = {a["action_type"]: float(a["value"]) for a in c.get("actions", [])}
        out[c["campaign_name"].strip()] = {
            "花費": float(c["spend"]), "曝光": float(c["impressions"]), "觸及": float(c["reach"]),
            "頻率": float(c.get("frequency") or 0), "CPM": float(c.get("cpm") or 0),
            "連結點擊": acts.get("link_click", 0.0), "_actions": acts}
    return out

def verdict(csv_v, api_v, tol):
    if csv_v is None:
        return "—"
    if abs(csv_v - api_v) < 0.5 or (csv_v and abs(csv_v - api_v) / abs(csv_v) <= tol):
        return "✅"
    return "⚠️"

def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    path, act = sys.argv[1], sys.argv[2].replace("act_", "")
    rows = list(csv.DictReader(open(path, encoding="utf-8-sig")))
    since, until = rows[0]["分析報告開始"], rows[0]["分析報告結束"]
    token = ENV.get("META_TOKEN") or sys.exit("❌ .env 沒有 META_TOKEN")
    api = api_insights(token, act, since, until, ENV.get("META_API_VERSION", "v24.0"))

    cols = [("花費", "花費金額 (TWD)", 0.005), ("曝光", "曝光次數", 0.005), ("觸及", "觸及人數", 0.005),
            ("頻率", "頻率", 0.01), ("CPM", "CPM（每千次廣告曝光成本） (TWD)", 0.01), ("連結點擊", "連結點擊次數", 0.005)]
    lines = [f"# Meta 廣告管理員 vs API 對帳（帳號 {act}，{since} ~ {until}）", "",
             "| 活動 | 指標 | 廣告管理員 | API | 結果 |", "|---|---|---|---|---|"]
    ok = bad = 0
    for r in rows:
        name = r["行銷活動名稱"].strip()
        if not name or (num(r["花費金額 (TWD)"]) or 0) == 0:
            continue
        a = api.get(name)
        if a is None:
            lines.append(f"| {name} | — | 有花費 | API 找不到同名活動 | ⚠️ |"); bad += 1
            continue
        checks = [(label, num(r[col]), a[label], tol) for label, col, tol in cols]
        metric = (r.get("成果指標") or "").replace("actions:", "")
        if metric:
            api_res = a["觸及"] if metric == "reach" else a["_actions"].get(RESULT_MAP.get(metric, metric), 0.0)
            checks.append((f"成果（{metric}）", num(r["成果"]), api_res, 0.005))
        for label, cv, av, tol in checks:
            v = verdict(cv, av, tol)
            if v == "✅": ok += 1
            elif v == "⚠️": bad += 1
            lines.append(f"| {name} | {label} | {'' if cv is None else f'{cv:,.2f}'.rstrip('0').rstrip('.')} | {f'{av:,.2f}'.rstrip('0').rstrip('.')} | {v} |")
    total = next((r for r in rows if not r["行銷活動名稱"].strip()), None)
    if total:
        s = sum(x["花費"] for x in api.values()); i = sum(x["曝光"] for x in api.values())
        lines.append(f"| **總計** | 花費 | {num(total['花費金額 (TWD)']):,.0f} | {s:,.0f} | {verdict(num(total['花費金額 (TWD)']), s, 0.005)} |")
        lines.append(f"| **總計** | 曝光 | {num(total['曝光次數']):,.0f} | {i:,.0f} | {verdict(num(total['曝光次數']), i, 0.005)} |")
    lines[1] = f"結果：✅ {ok} 項一致、⚠️ {bad} 項不同（容許誤差：金額/次數 0.5%、頻率/CPM 1%）"
    out = os.path.join(OUTPUT_DIR, os.path.splitext(os.path.basename(path))[0] + "_對帳.md")
    open(out, "w", encoding="utf-8").write("\n".join(lines) + "\n")
    print("\n".join(lines)); print("\n已寫入", out)

if __name__ == "__main__":
    main()
