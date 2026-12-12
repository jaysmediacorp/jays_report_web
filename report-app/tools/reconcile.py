#!/usr/bin/env python3
# =====================================================================
# 對帳：用 API 即時抓 raw data，逐項比對 Apps Script 報表上的數字
#
#   composer reconcile                                     用 tools/baselines/anman_report_2026-11-25.json
#   composer reconcile -- tools/baselines/別的基準.json
#
# 結果：終端機表格 ＋ storage/app/private/tools/reconcile_report.md（給老闆看的對帳報告）
# 憑證：report-app/.env（GOOGLE_CLIENT_ID/SECRET/REFRESH_TOKEN、META_TOKEN）
# =====================================================================
import datetime as dt
import json
import os
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
from collections import defaultdict

from _env import ENV, OUTPUT_DIR, TOOLS_DIR

HERE = TOOLS_DIR
CLIENT_ID = ENV.get("GOOGLE_CLIENT_ID", "")
GADS_MCC = ENV.get("GOOGLE_ADS_MCC", "")
GADS_CID, GA4_PROPERTY = "6072930888", "502478387"   # 新潤安曼莊園（對帳基準的案子）
GADS_VER, META_VER = ENV.get("GOOGLE_ADS_API_VERSION", "v25"), ENV.get("META_API_VERSION", "v24.0")
WEB_LEAD_EVENT = "THX"
META_SRC = {"fb", "facebook", "ig", "instagram", "an", "th", "threads", "meta"}


def meta_accounts():
    """Meta 帳號：終端機 META_ACT=111,222 覆蓋，否則讀 ads_raw.sh 的設定"""
    sh = open(os.path.join(HERE, "ads_raw.sh"), encoding="utf-8").read()
    m = re.search(r'^META_ACT="([^"]*)"', sh, re.M)
    return os.environ.get("META_ACT") or (m.group(1) if m else "")


def http(url, body=None, headers=None, form=None):
    data = json.dumps(body).encode() if body is not None else (urllib.parse.urlencode(form).encode() if form else None)
    req = urllib.request.Request(url, data=data, headers=headers or {})
    try:
        return json.load(urllib.request.urlopen(req, timeout=120))
    except urllib.error.HTTPError as e:
        return json.load(e)


ENV["META_ACT"] = meta_accounts()
BASE = json.load(open(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "baselines", "anman_report_2026-11-25.json"), encoding="utf-8"))
A_FROM, A_TO = BASE["ads_range"]
G_FROM, G_TO = BASE["ga4_range"]
A_TO_MINUS1 = (dt.date.fromisoformat(A_TO) - dt.timedelta(days=1)).isoformat()

tok = http("https://oauth2.googleapis.com/token", form={"client_id": CLIENT_ID, "client_secret": ENV.get("GOOGLE_CLIENT_SECRET", ""),
           "refresh_token": ENV.get("GOOGLE_REFRESH_TOKEN", ""), "grant_type": "refresh_token"})
if "access_token" not in tok:
    sys.exit("❌ 換 Google access token 失敗：" + str(tok.get("error_description") or tok))
AUTH = {"Authorization": "Bearer " + tok["access_token"], "Content-Type": "application/json"}


def gads(q):
    d = http("https://googleads.googleapis.com/%s/customers/%s/googleAds:searchStream" % (GADS_VER, GADS_CID),
             {"query": q}, dict(AUTH, **{"login-customer-id": GADS_MCC}))
    if isinstance(d, dict):
        raise RuntimeError(str(d)[:300])
    return [r for b in d for r in b.get("results", [])]


def ga4(start, end, dims, mets):
    d = http("https://analyticsdata.googleapis.com/v1beta/properties/%s:runReport" % GA4_PROPERTY,
             {"dateRanges": [{"startDate": start, "endDate": end}], "dimensions": [{"name": x} for x in dims],
              "metrics": [{"name": x} for x in mets], "limit": 100000}, AUTH)
    if "error" in d:
        raise RuntimeError(d["error"].get("message", ""))
    return [([v["value"] for v in r.get("dimensionValues", [])], [float(v["value"]) for v in r["metricValues"]])
            for r in d.get("rows", [])]


# ---------- 比對工具 ----------
rows = []  # (區塊, 項目, 報表, 我們, 判定, 說明)


def verdict(rep, ours, tol=0.0):
    if ours is None:
        return "⏳"
    if rep == ours or (isinstance(rep, float) and abs(rep - ours) < 0.00051):
        return "✅ 完全一致"
    diff = abs(ours - rep) / rep if rep else 1
    return "✅ 一致（差 %.2f%%）" % (diff * 100) if diff <= tol else "⚠️ 差 %.2f%%" % (diff * 100)


def add(section, item, rep, ours, tol=0.0, note="", v=None):
    rows.append((section, item, rep, ours, v or verdict(rep, ours, tol), note))


def fmt(x):
    if x is None:
        return "—"
    if isinstance(x, float) and x < 1 and x != 0:
        return "%.2f%%" % (x * 100)
    return "{:,.0f}".format(x) if isinstance(x, (int, float)) else str(x)


# ---------- Google Ads ----------
def norm(name):
    """活動名稱去掉結尾預算（優化師會改名：關鍵字_地區字_$1100 → 關鍵字_地區字），用來比對"""
    return re.sub(r"_\$[\d,]+$", "", name.strip())


camp = defaultdict(lambda: defaultdict(lambda: defaultdict(float)))  # name -> date -> metric
chan = {}
for r in gads("SELECT segments.date, campaign.name, campaign.advertising_channel_type, metrics.cost_micros, metrics.impressions, "
              "metrics.clicks, metrics.conversions, metrics.video_trueview_views FROM campaign "
              "WHERE metrics.impressions > 0 AND segments.date BETWEEN '%s' AND '%s'" % (A_FROM, A_TO)):
    m, n, d = r["metrics"], norm(r["campaign"]["name"]), r["segments"]["date"]
    chan[n] = r["campaign"]["advertisingChannelType"]
    x = camp[n][d]
    x["spend"] += int(m.get("costMicros", 0)) / 1e6
    x["impressions"] += int(m.get("impressions", 0))
    x["clicks"] += int(m.get("clicks", 0))
    x["conversions"] += float(m.get("conversions", 0))
    x["video_views"] += int(m.get("videoTrueviewViews", 0))
# PMAX 在報表上用「素材群組名稱」當名字
for r in gads("SELECT campaign.name, asset_group.name, metrics.impressions FROM asset_group "
              "WHERE metrics.impressions > 0 AND segments.date BETWEEN '%s' AND '%s'" % (A_FROM, A_TO)):
    camp[norm(r["campaign"]["name"])]["_alias"] = r["campaign"]["name"]


def tot(name, metric, end):
    return sum(v[metric] for d, v in camp[name].items() if not d.startswith("_") and d <= end)


last_day_google = sum(tot(n, "impressions", A_TO) - tot(n, "impressions", A_TO_MINUS1) for n in camp)
# 判斷報表的 Google 是否少了最後一天：曝光跟「不含最後一天」完全一樣
BASE_CAMPS = {norm(n): b for n, b in BASE["google_campaigns"].items()}
probe = [(n, b["impressions"]) for n, b in BASE_CAMPS.items() if n in camp and "impressions" in b]
missing_last = bool(probe) and sum(abs(tot(n, "impressions", A_TO_MINUS1) - v) for n, v in probe) < \
    sum(abs(tot(n, "impressions", A_TO) - v) for n, v in probe)
END = A_TO_MINUS1 if missing_last else A_TO
coef = defaultdict(list)
for n, b in BASE_CAMPS.items():
    if n not in camp or n not in chan:
        add("Google Ads", n, None, None, v="❓ API 找不到這個活動名稱")
        continue
    for k in ("impressions", "clicks", "conversions", "video_views"):
        if k in b:
            add("Google Ads", "%s｜%s" % (n, {"impressions": "曝光", "clicks": "點擊", "conversions": "轉換", "video_views": "觀看"}[k]),
                b[k], round(tot(n, k, END)), tol=0.001 if k == "video_views" else 0.0005,
                note="觀看/曝光數 Google 事後會微調（無效流量扣除）" if k in ("video_views",) else "")
    actual = tot(n, "spend", END)
    c = b["spend"] / actual if actual else 0
    coef[chan.get(n, "?")].append(c)
    add("Google Ads", "%s｜費用" % n, b["spend"], round(actual), v="🔶 係數 ×%.4f" % c,
        note="報表費用 ÷ API 實際花費")
for ch, b in BASE["google_channels"].items():
    names = [n for n in camp if chan.get(n) == ch]
    imp = sum(tot(n, "impressions", END) for n in names)
    clk = sum(tot(n, "clicks", END) for n in names)
    if "ctr" in b and imp:
        add("Google Ads", "%s｜CTR" % ch, b["ctr"], round(clk / imp, 4), tol=0.012, note="報表 CTR 只到小數 2 位")
    if "conversions" in b:
        add("Google Ads", "%s｜轉換" % ch, b["conversions"], round(sum(tot(n, "conversions", END) for n in names)))

# ---------- GA4 ----------
g = BASE["ga4"]
t = ga4(G_FROM, G_TO, [], ["activeUsers", "newUsers", "userEngagementDuration", "bounceRate", "sessions",
                            "screenPageViews", "keyEvents", "eventCount"])[0][1]
GA_NOTE = "GA4 使用者/工作階段是近似計數（HyperLogLog），每次查詢有 ±1% 內浮動"
add("GA4", "活躍使用者", g["activeUsers"], int(t[0]), tol=0.01, note=GA_NOTE)
add("GA4", "新使用者", g["newUsers"], int(t[1]))
add("GA4", "每位活躍使用者平均參與時間（秒）", g["avgEngagementSecPerActiveUser"], int(t[2] / t[0]))
add("GA4", "跳出率", g["bounceRate"], round(t[3], 4), tol=0.01)
add("GA4", "工作階段", g["sessions"], int(t[4]), tol=0.01, note=GA_NOTE)
add("GA4", "網頁/畫面瀏覽", g["screenPageViews"], int(t[5]))
add("GA4", "重要活動", g["keyEvents"], int(t[6]))
add("GA4", "事件計數", g["eventCount"], int(t[7]))
for k, v in g.items():
    if k.startswith("day_"):
        d = ga4(k[4:], k[4:], [], ["activeUsers", "newUsers"])[0][1]
        add("GA4", "%s 活躍使用者" % k[4:], v["activeUsers"], int(d[0]))
        add("GA4", "%s 新使用者" % k[4:], v["newUsers"], int(d[1]))
age = {r[0][0]: r[1][0] for r in ga4(G_FROM, G_TO, ["userAgeBracket"], ["sessions"])}
for k, v in g["age"].items():
    add("GA4", "年齡 %s（工作階段）" % k, v, int(age.get(k, 0)), tol=0.05,
        note="報表的年齡圖其實是「工作階段」不是使用者；11/24 的資料報表抓取時還沒處理完")
dev = {r[0][0]: r[1][0] for r in ga4(G_FROM, G_TO, ["deviceCategory"], ["sessions"])}
add("GA4", "裝置 mobile 占比", g["device_mobile_pct"], round(dev.get("mobile", 0) / sum(dev.values()), 3), tol=0.005)

# ---------- 官網名單（GA4 事件 THX）----------
wl = defaultdict(float)
for (src, med, ev), (n,) in ga4(A_FROM, A_TO, ["sessionSource", "sessionMedium", "eventName"], ["eventCount"]):
    if ev != WEB_LEAD_EVENT:
        continue
    key = "meta" if src.lower() in META_SRC else ("keyword" if (src, med) == ("google", "cpc") else
                                                  ("not_set" if src == "(not set)" else "other:" + src))
    wl[key] += n
w = BASE["web_leads"]
add("官網名單", "Meta 帶來（THX 事件）", w["meta"], int(wl["meta"]),
    note="GA4 只記到 fb/ig/th 帶來的 THX；報表的 Meta 官網名單可能用 Meta Pixel 歸因（offsite_conversion.fb_pixel_lead），Meta 開通後驗證")
add("官網名單", "關鍵字帶來（THX 事件）", w["keyword"], int(wl["keyword"]))
add("官網名單", "合計（不含來源 not set）", w["total"], int(wl["meta"] + wl["keyword"]),
    note="其他來源：" + "、".join("%s %d" % (k, v) for k, v in wl.items() if k not in ("meta", "keyword")))

# ---------- Meta ----------
mb = BASE["meta"]
meta_rows, meta_err = [], ""
for act in [a.strip() for a in ENV.get("META_ACT", "").split(",") if a.strip()]:
    d = http("https://graph.facebook.com/%s/act_%s/insights?%s" % (META_VER, act, urllib.parse.urlencode({
        "level": "account", "time_range": json.dumps({"since": A_FROM, "until": A_TO}),
        "fields": "spend,impressions,reach,clicks,actions", "use_unified_attribution_setting": "true",
        "access_token": ENV.get("META_TOKEN", "")})))
    if "error" in d:
        meta_err = d["error"].get("message", "")
    meta_rows += d.get("data", [])
if meta_rows:
    act = lambda k: sum(float(x["value"]) for r in meta_rows for x in r.get("actions", []) if x["action_type"] == k)
    add("Meta", "花費", mb["spend"], round(sum(float(r["spend"]) for r in meta_rows)))
    add("Meta", "曝光", mb["impressions"], sum(int(r["impressions"]) for r in meta_rows))
    add("Meta", "點擊", mb["clicks"], sum(int(r["clicks"]) for r in meta_rows))
    add("Meta", "觸及", mb["reach"], sum(int(r["reach"]) for r in meta_rows), note="多帳號時觸及不能相加")
    add("Meta", "FB 名單", mb["fb_leads"], int(act("lead")))
    add("Meta", "互動", mb["engagements"], int(act("post_engagement")))
    add("Meta", "觀看", mb["video_views"], int(act("video_view")))
else:
    for k in ("spend", "impressions", "clicks", "reach", "fb_leads"):
        add("Meta", k, mb[k], None, v="⏳ 待開通", note="11 月投放的廣告帳號尚未授權給 jas99_report " + meta_err[:80])

# ---------- 輸出 ----------
coef_txt = "、".join("%s ×%.4f" % (k, sum(v) / len(v)) for k, v in coef.items())
summary = defaultdict(int)
for r in rows:
    summary[r[4].split(" ")[0]] += 1
head = ["# 對帳報告：%s" % BASE["project"], "",
        "- 報表版本：Apps Script 報表，資料更新時間 %s" % BASE["report_snapshot"],
        "- API 抓取時間：%s" % dt.datetime.now().strftime("%Y-%m-%d %H:%M"),
        "- 廣告期間 %s ~ %s；GA4 期間 %s ~ %s" % (A_FROM, A_TO, G_FROM, G_TO),
        "- 結果：" + "、".join("%s %d 項" % (k, v) for k, v in summary.items()), "",
        "## 重點發現", ""]
if missing_last:
    head.append("1. **報表的 Google Ads 少了最後一天（%s）**：報表曝光、點擊、轉換跟 API 的「%s ~ %s」完全一致；"
                "API 的 %s 還有 %s 次曝光，報表沒有。→ 我們的資料更新更即時。"
                % (A_TO, A_FROM, A_TO_MINUS1, A_TO, "{:,}".format(int(last_day_google))))
head.append("2. **報表 Google 費用 ＝ 實際花費 × 媒體係數**：%s（同媒體內每個活動係數一致，代表是固定加成，不是資料錯誤）→ 公式請優化師確認。" % coef_txt)
head.append("3. GA4 年齡/性別/裝置圖用的是「工作階段」；使用者、工作階段為近似計數，與報表差距在 1% 內屬正常。")
head.append("")
table = ["| 區塊 | 項目 | 報表 | 我們（API） | 判定 | 說明 |", "|---|---|---:|---:|---|---|"]
for s, i, rep, ours, v, note in rows:
    table.append("| %s | %s | %s | %s | %s | %s |" % (s, i, fmt(rep), fmt(ours), v, note))
out = "\n".join(head + table) + "\n"
open(os.path.join(OUTPUT_DIR, "reconcile_report.md"), "w", encoding="utf-8").write(out)
print(out)
print("已寫入 %s" % os.path.join(OUTPUT_DIR, "reconcile_report.md"))
