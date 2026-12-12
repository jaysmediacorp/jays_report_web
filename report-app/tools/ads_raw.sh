#!/usr/bin/env bash
# =====================================================================
# 廣告報表 raw data 抓取（Google Ads + GA4 + Meta）
#
#   tools/ads_raw.sh auth                    授權一次（用 james506321），refresh token 寫進 report-app/.env
#   tools/ads_raw.sh check                   檢查三個平台的權限
#   tools/ads_raw.sh find 新潤               用名稱找 Meta 廣告帳號 ID
#   tools/ads_raw.sh 2026-10-23 2026-10-29   抓這段期間「所有頁面」需要的 raw data
#
# 憑證與共用設定：report-app/.env（和 Laravel 同一份）
# 結果：storage/app/private/tools/raw_起日_訖日/{google_ads,ga4,meta}/*.json ＋ dashboard.json ＋ summary.txt
# =====================================================================
set -u

# ===== 設定（換案子改這裡）=====
# 憑證、MCC、API 版本：從 report-app/.env 讀（見下方 env_get）
GADS_CID="6072930888"          # 新潤安曼莊園
GA4_PROPERTY="502478387"       # 新潤安曼 GA4
META_ACT="1611330183439375,1804247917355506"  # 新潤安曼 Meta 廣告帳號；多個帳號用逗號分隔，例 "111,222"
# --- 儀表板目標值（API 沒有，請跟優化師確認後填）---
BUDGET="1000000"               # 目標預算（元）
LEAD_TARGET="80"               # 名單目標（FB + 官網）
CPL_CAP="10000"                # CPL 警戒上限
CAMPAIGN_START="2026-11-01"    # 走期（算「時間經過 %」）
CAMPAIGN_END="2026-11-30"
MARKUP_GOOGLE="1"              # 顯示費用 = 實際花費 × 係數（DS 推測 Google 1.5，待確認）
MARKUP_META="1"
WEB_LEAD_EVENTS="THX" # GA4「官網名單」事件名稱（待確認，逗號分隔）
HOLIDAYS="2026-10-10,2027-01-01"                          # 國定假日（週末自動標紅）
# ================================

APP_DIR="$(cd "$(dirname "$0")/.." && pwd)"
ENV_FILE="${APP_DIR}/.env"            # 和 Laravel 共用同一份 .env
[ -f "${ENV_FILE}" ] || { echo "❌ 找不到 ${ENV_FILE}，請先 cp .env.example .env 並填入權杖"; exit 1; }
# 只取需要的值（不 source 整份 Laravel .env）
env_get() { grep "^$1=" "${ENV_FILE}" | tail -1 | cut -d= -f2- | sed -e "s/^[\"']//" -e "s/[\"']\$//"; }
CLIENT_ID="$(env_get GOOGLE_CLIENT_ID)"
CLIENT_SECRET="$(env_get GOOGLE_CLIENT_SECRET)"
GOOGLE_REFRESH_TOKEN="${GOOGLE_REFRESH_TOKEN:-$(env_get GOOGLE_REFRESH_TOKEN)}"
LOGIN_EMAIL="$(env_get GOOGLE_LOGIN_EMAIL)"
GADS_MCC="$(env_get GOOGLE_ADS_MCC)"
GADS_VER="$(env_get GOOGLE_ADS_API_VERSION)"; GADS_VER="${GADS_VER:-v25}"
META_TOKEN="${META_TOKEN:-$(env_get META_TOKEN)}"
META_VER="$(env_get META_API_VERSION)"; META_VER="${META_VER:-v24.0}"
export META_TOKEN="${META_TOKEN:-}" META_ACT

ok()   { echo "✅ $*"; }
fail() { echo "❌ $*"; }
jget() { python3 -c 'import sys,json
try: d=json.load(open(sys.argv[1]))
except Exception: print(""); sys.exit()
for k in sys.argv[2].split("."):
    d = d[int(k)] if isinstance(d,list) else (d or {}).get(k)
print("" if d is None else d)' "$1" "$2"; }

get_access() {
  [ -z "${GOOGLE_REFRESH_TOKEN:-}" ] && { fail "還沒授權 Google，先跑 tools/ads_raw.sh auth"; exit 1; }
  local f; f=$(mktemp)
  curl -s https://oauth2.googleapis.com/token -d client_id="${CLIENT_ID}" -d client_secret="${CLIENT_SECRET}" \
    -d refresh_token="${GOOGLE_REFRESH_TOKEN}" -d grant_type=refresh_token > "${f}"
  ACCESS=$(jget "${f}" access_token)
  if [ -z "${ACCESS}" ]; then fail "換 access token 失敗：$(jget "${f}" error) $(jget "${f}" error_description) → 重跑 tools/ads_raw.sh auth"; rm -f "${f}"; exit 1; fi
  rm -f "${f}"
}

# =====================================================================
# auth
# =====================================================================
if [ "${1:-}" = "auth" ]; then
  SCOPE="https://www.googleapis.com/auth/adwords%20https://www.googleapis.com/auth/analytics.readonly%20email"
  URL="https://accounts.google.com/o/oauth2/v2/auth?client_id=${CLIENT_ID}&redirect_uri=http://127.0.0.1:8080&response_type=code&scope=${SCOPE}&access_type=offline&prompt=consent&login_hint=${LOGIN_EMAIL}"
  echo "步驟 1：用 ${LOGIN_EMAIL} 登入並按允許（選錯帳號就把下面網址貼到無痕視窗）"
  echo "${URL}"
  command -v open >/dev/null && open "${URL}"
  echo
  echo "步驟 2：跳到「無法連上 127.0.0.1」後，把整個網址列貼在這裡按 Enter："
  read -r REDIRECT
  CODE=$(python3 -c 'import sys,urllib.parse as u; print(u.parse_qs(u.urlparse(sys.argv[1]).query).get("code",[""])[0])' "${REDIRECT}")
  [ -z "${CODE}" ] && { fail "網址裡找不到 code="; exit 1; }
  ok "取得 code"

  echo "步驟 3：換 token"
  T=$(mktemp)
  curl -s https://oauth2.googleapis.com/token -d client_id="${CLIENT_ID}" -d client_secret="${CLIENT_SECRET}" \
    -d grant_type=authorization_code -d redirect_uri=http://127.0.0.1:8080 --data-urlencode code="${CODE}" > "${T}"
  RT=$(jget "${T}" refresh_token); AT=$(jget "${T}" access_token)
  if [ -z "${RT}" ]; then fail "$(jget "${T}" error) $(jget "${T}" error_description)"
    echo "   invalid_grant = code 過期/用過 → 重跑 auth；invalid_client = 密鑰錯"; exit 1; fi
  ok "取得 refresh token"

  echo "步驟 4：確認帳號"
  curl -s "https://www.googleapis.com/oauth2/v3/tokeninfo?access_token=${AT}" > "${T}"
  EMAIL=$(jget "${T}" email); SC=$(jget "${T}" scope); rm -f "${T}"
  [ "${EMAIL}" = "${LOGIN_EMAIL}" ] && ok "帳號是 ${EMAIL}" || { fail "授權帳號是「${EMAIL}」→ 用無痕視窗重跑 auth"; exit 1; }
  [[ "${SC}" == *adwords* ]] && ok "含 Google Ads 權限" || fail "缺 Google Ads 權限（授權時有一項沒勾）"
  [[ "${SC}" == *analytics* ]] && ok "含 GA4 權限" || fail "缺 GA4 權限（授權時有一項沒勾）"

  { grep -v '^GOOGLE_REFRESH_TOKEN=' "${ENV_FILE}" 2>/dev/null; echo "GOOGLE_REFRESH_TOKEN=${RT}"; } > "${ENV_FILE}.tmp" && mv "${ENV_FILE}.tmp" "${ENV_FILE}"
  chmod 600 "${ENV_FILE}"
  ok "已存到 ${ENV_FILE}"
  echo "下一步：tools/ads_raw.sh check"
  exit 0
fi

# =====================================================================
# check
# =====================================================================
if [ "${1:-}" = "check" ]; then
  get_access; ok "Google access token"
  L=$(curl -s "https://googleads.googleapis.com/${GADS_VER}/customers:listAccessibleCustomers" -H "Authorization: Bearer ${ACCESS}")
  [[ "${L}" == *"customers/${GADS_MCC}"* || "${L}" == *"customers/${GADS_CID}"* ]] && ok "Google Ads：看得到 MCC ${GADS_MCC}" \
    || fail "Google Ads：看不到 MCC ${GADS_MCC} → 請優化師把 ${LOGIN_EMAIL} 加進 MCC。回應：${L:0:200}"
  A=$(curl -s "https://analyticsadmin.googleapis.com/v1beta/accountSummaries?pageSize=200" -H "Authorization: Bearer ${ACCESS}")
  [[ "${A}" == *"properties/${GA4_PROPERTY}\""* ]] && ok "GA4：看得到 property ${GA4_PROPERTY}" \
    || { fail "GA4：看不到 property ${GA4_PROPERTY}。看得到的有："; echo "${A}" | grep -o 'properties/[0-9]*' | sort -u | sed 's/^/     /'; echo "   → 請優化師把 ${LOGIN_EMAIL} 加進該 GA4 帳戶，或改 GA4_PROPERTY"; }
  if [ -z "${META_TOKEN}" ]; then fail "Meta：沒有 META_TOKEN → 在 ${ENV_FILE} 加一行 META_TOKEN=EAA..."
  else for A in ${META_ACT//,/ }; do M=$(curl -s "https://graph.facebook.com/${META_VER}/act_${A}?fields=name,account_status&access_token=${META_TOKEN}")
    [[ "${M}" == *'"name"'* ]] && ok "Meta：看得到 act_${A} $(echo "${M}" | python3 -c 'import sys,json;print(json.load(sys.stdin)["name"])')" \
      || fail "Meta act_${A}：${M:0:200}"; done; fi
  exit 0
fi

# =====================================================================
# find：用名稱找 Meta 廣告帳號 ID   tools/ads_raw.sh find 新潤
# =====================================================================
if [ "${1:-}" = "find" ]; then
  [ -z "${META_TOKEN}" ] && { fail "沒有 META_TOKEN"; exit 1; }
  for EDGE in owned_ad_accounts client_ad_accounts; do
    URL="https://graph.facebook.com/${META_VER}/977612219469124/${EDGE}?fields=account_id,name,account_status&limit=100&access_token=${META_TOKEN}"
    while [ -n "${URL}" ]; do
      R=$(curl -s "${URL}")
      echo "${R}" | python3 -c 'import sys,json; d=json.load(sys.stdin); [print(a["account_id"], "ACTIVE" if a["account_status"]==1 else a["account_status"], a["name"]) for a in d.get("data",[]) if sys.argv[1] in a["name"]]' "${2:-}"
      URL=$(echo "${R}" | python3 -c 'import sys,json; print(json.load(sys.stdin).get("paging",{}).get("next",""))')
    done
  done
  exit 0
fi

# =====================================================================
# fetch
# =====================================================================
FROM="${1:-}"; TO="${2:-}"
if ! [[ "${FROM}" =~ ^[0-9]{4}-[0-9]{2}-[0-9]{2}$ && "${TO}" =~ ^[0-9]{4}-[0-9]{2}-[0-9]{2}$ ]]; then
  sed -n '3,9p' "$0"; exit 1; fi

OUT="${APP_DIR}/storage/app/private/tools/raw_${FROM}_${TO}"; mkdir -p "${OUT}/google_ads" "${OUT}/ga4" "${OUT}/meta"
SUM="${OUT}/summary.txt"; : > "${SUM}"
log() { echo "$*" | tee -a "${SUM}"; }
log "期間 ${FROM} ~ ${TO}　（抓取時間 $(date '+%F %T')）"
get_access

# ---------- Google Ads ----------
gads() {  # gads 檔名 說明 "GAQL"
  local f="${OUT}/google_ads/$1.json"
  python3 -c 'import json,sys;print(json.dumps({"query":sys.argv[1]}))' "$3" | \
  curl -s "https://googleads.googleapis.com/${GADS_VER}/customers/${GADS_CID}/googleAds:searchStream" \
    -H "Authorization: Bearer ${ACCESS}" -H "login-customer-id: ${GADS_MCC}" -H "Content-Type: application/json" -d @- > "${f}"
  python3 -c 'import json,sys
try: d=json.load(open(sys.argv[1]))
except Exception as e: print("❌ "+sys.argv[2]+"：回應不是 JSON"); sys.exit()
d=d if isinstance(d,list) else [d]
err=[b["error"].get("message","") for b in d if "error" in b]
if err: print("❌ "+sys.argv[2]+"："+err[0][:200]); sys.exit()
rows=[r for b in d for r in b.get("results",[])]
m=lambda k: sum(float(r.get("metrics",{}).get(k,0) or 0) for r in rows)
s=f"✅ {sys.argv[2]}：{len(rows)} 列"
if rows and "metrics" in rows[0] and "impressions" in rows[0]["metrics"]:
    imp,clk,cost,conv=m("impressions"),m("clicks"),m("costMicros")/1e6,m("conversions")
    s+=f"｜曝光 {imp:,.0f}｜點擊 {clk:,.0f}｜實際花費 {cost:,.0f}｜轉換 {conv:,.1f}"
print(s)' "${f}" "$2" | tee -a "${SUM}"
}
M="metrics.impressions, metrics.clicks, metrics.cost_micros, metrics.conversions"
W="WHERE segments.date BETWEEN '${FROM}' AND '${TO}'"
log ""; log "===== Google Ads（customer ${GADS_CID}）====="
gads campaign_daily   "廣告活動×日（總覽、KPI）"   "SELECT segments.date, campaign.id, campaign.name, campaign.advertising_channel_type, ${M} FROM campaign ${W}"
gads adgroup_daily    "廣告群組×日（受眾分析頁）"   "SELECT segments.date, campaign.name, campaign.advertising_channel_type, ad_group.id, ad_group.name, ${M} FROM ad_group ${W}"
gads ad_daily         "廣告×日（GDN/YT 素材頁）"    "SELECT segments.date, campaign.name, campaign.advertising_channel_type, ad_group.name, ad_group_ad.ad.id, ad_group_ad.ad.name, ad_group_ad.ad.type, ${M} FROM ad_group_ad ${W}"
gads keyword_daily    "關鍵字×日（關鍵字頁）"       "SELECT segments.date, ad_group.name, ad_group_criterion.criterion_id, ad_group_criterion.keyword.text, ad_group_criterion.keyword.match_type, ${M} FROM keyword_view ${W}"
gads assetgroup_daily "PMAX 素材群組×日"            "SELECT segments.date, campaign.name, asset_group.id, asset_group.name, ${M} FROM asset_group ${W}"
gads age              "年齡"                        "SELECT campaign.advertising_channel_type, ad_group_criterion.age_range.type, ${M} FROM age_range_view ${W}"
gads gender           "性別"                        "SELECT campaign.advertising_channel_type, ad_group_criterion.gender.type, ${M} FROM gender_view ${W}"
gads video_daily      "YouTube 觀看×日"             "SELECT segments.date, campaign.name, ad_group_ad.ad.id, ad_group_ad.ad.name, metrics.impressions, metrics.video_trueview_views FROM ad_group_ad WHERE campaign.advertising_channel_type = 'VIDEO' AND segments.date BETWEEN '${FROM}' AND '${TO}'"
gads conv_by_action   "轉換依動作（地圖/電話…）"    "SELECT segments.date, campaign.name, campaign.advertising_channel_type, segments.conversion_action_name, metrics.conversions FROM campaign ${W}"

# ---------- GA4 ----------
ga4() {  # ga4 檔名 說明 "維度,..." "指標,..."
  local f="${OUT}/ga4/$1.json"
  python3 -c 'import json,sys
dims=[{"name":x} for x in sys.argv[3].split(",") if x]; mets=[{"name":x} for x in sys.argv[4].split(",")]
print(json.dumps({"dateRanges":[{"startDate":sys.argv[1],"endDate":sys.argv[2]}],"dimensions":dims,"metrics":mets,"limit":100000}))' "${FROM}" "${TO}" "$3" "$4" | \
  curl -s -X POST "https://analyticsdata.googleapis.com/v1beta/properties/${GA4_PROPERTY}:runReport" \
    -H "Authorization: Bearer ${ACCESS}" -H "Content-Type: application/json" -d @- > "${f}"
  python3 -c 'import json,sys
try: d=json.load(open(sys.argv[1]))
except Exception: print("❌ "+sys.argv[2]+"：回應不是 JSON"); sys.exit()
if "error" in d: print("❌ "+sys.argv[2]+"："+d["error"].get("message","")[:200]); sys.exit()
rows=d.get("rows",[]); hs=[h["name"] for h in d.get("metricHeaders",[])]
tot=[sum(float(r["metricValues"][i]["value"]) for r in rows) for i in range(len(hs))]
extra="｜"+"、".join(f"{h} {t:,.0f}" for h,t in zip(hs,tot)) if rows and len(hs)<=3 else ""
print(f"✅ {sys.argv[2]}：{len(rows)} 列{extra}")' "${f}" "$2" | tee -a "${SUM}"
}
log ""; log "===== GA4（property ${GA4_PROPERTY}）====="
ga4 site_total    "網站 KPI 整段（使用者去重）"  ""                 "newUsers,activeUsers,totalUsers,sessions,engagedSessions,averageSessionDuration,userEngagementDuration"
ga4 site_daily    "網站 KPI ×日"                "date"             "newUsers,sessions,engagedSessions,userEngagementDuration"
ga4 age           "年齡"                         "userAgeBracket"   "activeUsers,newUsers"
ga4 gender        "性別"                         "userGender"       "activeUsers,newUsers"
ga4 device        "裝置"                         "platformDeviceCategory" "sessions,activeUsers"
ga4 city          "城市"                         "city"             "sessions"
ga4 source_daily  "來源/媒介×日"                 "date,sessionSource,sessionMedium" "sessions"
ga4 landing       "到達網頁"                     "landingPage"      "sessions,engagedSessions"
ga4 events_daily  "事件×來源×活動×日（轉換）"    "date,sessionSource,sessionMedium,sessionManualSource,sessionManualMedium,sessionCampaignName,eventName" "eventCount"
ga4 events_gads   "事件×Google Ads 活動類型×日" "date,sessionGoogleAdsCampaignType,sessionGoogleAdsAdGroupName,sessionGoogleAdsKeyword,eventName" "eventCount"
ga4 events_ad     "事件×Meta 素材(utm_content)×日" "date,sessionSource,sessionMedium,sessionCampaignName,sessionManualAdContent,eventName" "eventCount"

# ---------- Meta ----------
meta() {  # meta 檔名 說明 edge key=value ...（自動翻頁）
  local f="${OUT}/meta/$1.json" label="$2" edge="$3"; shift 3
  python3 -c 'import json,sys,subprocess,urllib.parse,os
out,base=sys.argv[1],sys.argv[2]
p=dict(a.split("=",1) for a in sys.argv[3:]); p["access_token"]=os.environ["META_TOKEN"]
data=[]; pages=0; err=None
for act in [x.strip() for x in os.environ["META_ACT"].split(",") if x.strip()]:
    url=base.replace("{ACT}",act)+"?"+urllib.parse.urlencode(p)
    while url and pages<200:
        d=json.loads(subprocess.run(["curl","-s",url],capture_output=True,text=True).stdout or "{}")
        if "error" in d: err=d; break
        for r in d.get("data",[]): r["_account"]=act
        data+=d.get("data",[]); pages+=1; url=d.get("paging",{}).get("next")
    if err: break
json.dump(err or {"data":data,"pages":pages},open(out,"w"),ensure_ascii=False,indent=1)' \
    "${f}" "https://graph.facebook.com/${META_VER}/act_{ACT}/${edge}" "$@"
  python3 -c 'import json,sys
d=json.load(open(sys.argv[1]))
if "error" in d: print("❌ "+sys.argv[2]+"："+d["error"].get("message","")[:200]); sys.exit()
rows=d["data"]; s=f"✅ {sys.argv[2]}：{len(rows)} 列"
if rows and "impressions" in rows[0]:
    a=lambda k: sum(float(x["value"]) for r in rows for x in r.get("actions",[]) if x["action_type"]==k)
    imp=sum(int(r["impressions"]) for r in rows); clk=sum(int(r["clicks"]) for r in rows); sp=sum(float(r["spend"]) for r in rows)
    ld,msg,lk=a("lead"),a("onsite_conversion.messaging_conversation_started_7d"),a("like")
    s+=f"｜曝光 {imp:,}｜點擊 {clk:,}｜花費 {sp:,.0f}｜名單 {ld:.0f}｜私訊 {msg:.0f}｜粉專讚 {lk:.0f}"
    if "reach" in rows[0] and len(rows)==1:
        rc=int(rows[0]["reach"]); s+=f"｜觸及 {rc:,}"
print(s)' "${f}" "${label}" | tee -a "${SUM}"
}
TR="{\"since\":\"${FROM}\",\"until\":\"${TO}\"}"
INS="impressions,clicks,inline_link_clicks,spend,reach,actions"
log ""; log "===== Meta（act_${META_ACT}）====="
if [ -z "${META_TOKEN}" ]; then
  log "⏭  略過：在 ${ENV_FILE} 加一行 META_TOKEN=EAA..."
else
  meta account_total  "帳號整段（KPI、觸及）"      insights "level=account" "time_range=${TR}" "fields=${INS}" "use_unified_attribution_setting=true"
  meta campaign_daily "廣告活動×日（總覽、趨勢圖）" insights "level=campaign" "time_increment=1" "time_range=${TR}" "fields=campaign_id,campaign_name,objective,${INS}" "use_unified_attribution_setting=true" "limit=500"
  meta adset_daily    "廣告組合×日（依目標分區）"  insights "level=adset" "time_increment=1" "time_range=${TR}" "fields=campaign_name,objective,adset_id,adset_name,optimization_goal,${INS}" "use_unified_attribution_setting=true" "limit=500"
  meta ad_daily       "廣告×日（素材排行）"        insights "level=ad" "time_increment=1" "time_range=${TR}" "fields=adset_name,ad_id,ad_name,optimization_goal,impressions,clicks,inline_link_clicks,spend,actions" "use_unified_attribution_setting=true" "limit=500"
  meta ad_total       "廣告×受眾 整段（素材/受眾頁）" insights "level=ad" "time_range=${TR}" "fields=campaign_name,objective,adset_id,adset_name,ad_id,ad_name,${INS}" "use_unified_attribution_setting=true" "limit=500"
  meta age_gender     "年齡×性別"                   insights "level=account" "time_range=${TR}" "breakdowns=age,gender" "fields=impressions,clicks,spend,actions"
  meta adsets         "廣告組合（受眾、最佳化目標）" adsets   "fields=id,name,optimization_goal,campaign{name,objective}" "limit=200"
  meta ads            "廣告（素材縮圖）"            ads      "fields=id,name,adset_id,creative{thumbnail_url}" "limit=50"
fi

# =====================================================================
# 整理成儀表板用的 dashboard.json
# =====================================================================
log ""; log "===== 產生 dashboard.json ====="
export FROM TO BUDGET LEAD_TARGET CPL_CAP CAMPAIGN_START CAMPAIGN_END MARKUP_GOOGLE MARKUP_META WEB_LEAD_EVENTS HOLIDAYS
python3 - "${OUT}" <<'PY_BUILD' | tee -a "${SUM}"
import json, os, sys, datetime as dt
from collections import defaultdict
OUT = sys.argv[1]; E = os.environ
def load(p):
    try:
        d = json.load(open(os.path.join(OUT, p)))
    except Exception:
        return None
    if isinstance(d, dict) and "error" in d: return None
    if isinstance(d, list) and any("error" in b for b in d): return None
    return d
def gads_rows(p):
    d = load(p); return [r for b in d for r in b.get("results", [])] if d else []
def ga4_rows(p):
    d = load(p); return d.get("rows", []) if d else []
def meta_rows(p):
    d = load(p); return d.get("data", []) if d else []
def act(r, *keys):
    return sum(float(x["value"]) for x in r.get("actions", []) if x["action_type"] in keys)
fd = lambda s: s if "-" in s else s[:4]+"-"+s[4:6]+"-"+s[6:]
MK_G, MK_M = float(E["MARKUP_GOOGLE"]), float(E["MARKUP_META"])
WEB = set(x.strip() for x in E["WEB_LEAD_EVENTS"].split(",") if x.strip())
CH = {"SEARCH":"關鍵字","PERFORMANCE_MAX":"PMAX","VIDEO":"YOUTUBE","DISPLAY":"GDN","DEMAND_GEN":"DEMAND GEN"}
GA4_CH = {"Search":"關鍵字","Performance Max":"PMAX","Video":"YOUTUBE","Display":"GDN","Demand Gen":"DEMAND GEN"}
# Meta 依 optimization_goal 分區（不確定的跟優化師確認）
GOAL = {"LEAD_GENERATION":"名單","QUALITY_LEAD":"名單","OFFSITE_CONVERSIONS":"流量","LINK_CLICKS":"流量",
        "LANDING_PAGE_VIEWS":"流量","CONVERSATIONS":"私訊","REPLIES":"私訊","POST_ENGAGEMENT":"互動",
        "PAGE_LIKES":"互動","REACH":"觸及","IMPRESSIONS":"觸及","AD_RECALL_LIFT":"觸及","THRUPLAY":"觸及"}
OBJ = {"OUTCOME_LEADS":"名單","OUTCOME_TRAFFIC":"流量","OUTCOME_ENGAGEMENT":"互動","OUTCOME_AWARENESS":"觸及","OUTCOME_SALES":"流量"}
META_SRC = ("fb","facebook","ig","instagram","an","th","threads","meta","m.facebook.com","l.facebook.com")

blank = lambda: defaultdict(float)
daily = defaultdict(blank)          # (date, media, section) -> metrics
creatives = defaultdict(blank)      # (platform, name) -> metrics
unmapped = set()

# ---- Google Ads ----
for r in gads_rows("google_ads/campaign_daily.json"):
    m = r["metrics"]; med = CH.get(r["campaign"]["advertisingChannelType"], r["campaign"]["advertisingChannelType"])
    k = (r["segments"]["date"], med, med); x = daily[k]
    x["impressions"] += int(m.get("impressions", 0)); x["clicks"] += int(m.get("clicks", 0))
    x["spend"] += int(m.get("costMicros", 0)) / 1e6 * MK_G; x["conversions"] += float(m.get("conversions", 0))
for r in gads_rows("google_ads/video_daily.json"):
    daily[(r["segments"]["date"], "YOUTUBE", "YOUTUBE")]["video_views"] += int(r["metrics"].get("videoTrueviewViews", 0))
for r in gads_rows("google_ads/ad_daily.json"):
    m = r["metrics"]; nm = r["adGroupAd"]["ad"].get("name") or r.get("adGroup", {}).get("name") or r["campaign"]["name"]
    c = creatives[("Google", nm)]; c["spend"] += int(m.get("costMicros", 0)) / 1e6 * MK_G
    c["impressions"] += int(m.get("impressions", 0)); c["clicks"] += int(m.get("clicks", 0))

# ---- Meta ----
adset = meta_rows("meta/adset_daily.json")
src = adset if adset else meta_rows("meta/campaign_daily.json")
for r in src:
    sec = GOAL.get(r.get("optimization_goal")) or OBJ.get(r.get("objective"))
    if not sec: unmapped.add(f'{r.get("objective")}/{r.get("optimization_goal")}'); sec = "其他"
    x = daily[(r["date_start"], "META", sec)]
    x["impressions"] += int(r["impressions"]); x["clicks"] += int(r["clicks"]); x["spend"] += float(r["spend"]) * MK_M
    x["link_clicks"] += int(r.get("inline_link_clicks", 0)); x["fb_leads"] += act(r, "lead")
    x["messages"] += act(r, "onsite_conversion.messaging_conversation_started_7d")
    x["engagements"] += act(r, "post_engagement"); x["video_views"] += act(r, "video_view")
    x["pixel_leads"] += act(r, "offsite_conversion.fb_pixel_lead")
ad_ids = {}
for r in meta_rows("meta/ad_daily.json"):
    c = creatives[("META", r["ad_name"])]; ad_ids[r["ad_id"]] = r["ad_name"]
    c["spend"] += float(r["spend"]) * MK_M; c["impressions"] += int(r["impressions"]); c["clicks"] += int(r["clicks"])
    c["fb_leads"] += act(r, "lead")
thumbs = {a["name"]: (a.get("creative") or {}).get("thumbnail_url") for a in meta_rows("meta/ads.json")}

# ---- GA4 官網名單 ----
for r in ga4_rows("ga4/events_gads.json"):
    d, typ, _, _, ev = [v["value"] for v in r["dimensionValues"]]
    if ev in WEB and typ in GA4_CH:
        daily[(fd(d), GA4_CH[typ], GA4_CH[typ])]["web_leads"] += int(r["metricValues"][0]["value"])
web_by_content = defaultdict(float)
for r in ga4_rows("ga4/events_ad.json"):
    d, so, me, camp, content, ev = [v["value"] for v in r["dimensionValues"]]
    if ev not in WEB or so.lower() not in META_SRC: continue
    n = int(r["metricValues"][0]["value"])
    daily[(fd(d), "META", "流量")]["web_leads"] += n          # Meta 帶來的官網名單歸到「流量」
    web_by_content[ad_ids.get(content, content)] += n          # utm_content 可能是 ad id 或 ad name
for name, n in web_by_content.items():
    creatives[("META", name)]["web_leads"] += n

# ---- 衍生指標 ----
def derive(x):
    x = dict(x); s, i, c = x.get("spend", 0), x.get("impressions", 0), x.get("clicks", 0)
    div = lambda a, b: round(a / b, 4) if b else None
    leads = x.get("fb_leads", 0) + x.get("web_leads", 0)
    x["total_conversions"] = leads + x.get("messages", 0) + x.get("conversions", 0)
    x.update(ctr=div(c, i), cpc=div(s, c), cpm=div(s * 1000, i), cpl=div(s, leads), cpl_fb=div(s, x.get("fb_leads", 0)),
             cpl_web=div(s, x.get("web_leads", 0)), cpa=div(s, x["total_conversions"]), cost_per_message=div(s, x.get("messages", 0)),
             etr=div(x.get("engagements", 0), i), cpe=div(s, x.get("engagements", 0)), vtr=div(x.get("video_views", 0), i),
             cpv=div(s, x.get("video_views", 0)))
    RATIO = {"ctr", "etr", "vtr"}
    return {k: (round(v, 4) if k in RATIO else round(v, 2)) if isinstance(v, float) else v for k, v in x.items()}
def total(keyfn):
    agg = defaultdict(blank)
    for (d, med, sec), v in daily.items():
        for k, n in v.items(): agg[keyfn(d, med, sec)][k] += n
    return agg

F, T = E["FROM"], E["TO"]
days = [(dt.date.fromisoformat(F) + dt.timedelta(i)).isoformat()
        for i in range((dt.date.fromisoformat(T) - dt.date.fromisoformat(F)).days + 1)]
hol = set(x.strip() for x in E["HOLIDAYS"].split(",") if x.strip())
overall = derive(total(lambda d, m, s: "all")["all"])
cards = {k: derive(v) for k, v in total(lambda d, m, s: s).items()}
by_media_day = total(lambda d, m, s: (d, m))
medias = sorted({m for (_, m, _) in daily})
trend = [dict({"date": d, "holiday": d in hol or dt.date.fromisoformat(d).weekday() >= 5},
              **{"spend_" + m: round(by_media_day[(d, m)]["spend"], 0) for m in medias},
              **derive(total(lambda dd, m, s: dd)[d])) for d in days]
cs, ce = dt.date.fromisoformat(E["CAMPAIGN_START"]), dt.date.fromisoformat(E["CAMPAIGN_END"])
elapsed = min(1, max(0, ((min(dt.date.today(), ce) - cs).days + 1) / ((ce - cs).days + 1)))
leads = overall.get("fb_leads", 0) + overall.get("web_leads", 0)
budget = {"spend": overall.get("spend", 0), "budget": float(E["BUDGET"]), "spend_pct": round(overall.get("spend", 0) / float(E["BUDGET"]), 4),
          "leads": leads, "lead_target": float(E["LEAD_TARGET"]), "lead_pct": round(leads / float(E["LEAD_TARGET"]), 4),
          "cpl": overall.get("cpl"), "cpl_cap": float(E["CPL_CAP"]), "time_elapsed_pct": round(elapsed, 4)}
ranking = sorted(([p, n, derive(v), thumbs.get(n)] for (p, n), v in creatives.items()),
                 key=lambda r: -(r[2].get("fb_leads", 0) + r[2].get("web_leads", 0)))
out = {"period": [F, T], "generated_at": dt.datetime.now().isoformat(timespec="seconds"), "medias": medias,
       "budget": budget, "overall": overall, "cards": cards, "trend": trend,
       "creatives": [{"platform": p, "name": n, "thumbnail": t, **m} for p, n, m, t in ranking],
       "notes": {"unmapped_meta_goals": sorted(unmapped), "web_lead_events": sorted(WEB)}}
json.dump(out, open(os.path.join(OUT, "dashboard.json"), "w"), ensure_ascii=False, indent=1)
fmt = lambda v: "—" if v is None else f"{v:,.0f}"
print(f"✅ dashboard.json：{len(days)} 天｜媒體 {'、'.join(medias) or '無'}｜素材 {len(ranking)} 項")
print(f"   總花費 {fmt(overall.get('spend'))}｜曝光 {fmt(overall.get('impressions'))}｜點擊 {fmt(overall.get('clicks'))}"
      f"｜FB名單 {fmt(overall.get('fb_leads'))}｜官網名單 {fmt(overall.get('web_leads'))}｜私訊 {fmt(overall.get('messages'))}")
for k in ["名單", "流量", "私訊", "互動", "觸及", "關鍵字", "PMAX", "YOUTUBE", "GDN", "其他"]:
    if k in cards: print(f"   {k}：花費 {fmt(cards[k].get('spend'))}｜CTR {cards[k]['ctr'] or 0:.2%}")
if unmapped: print("⚠ 無法分區的 Meta 目標（請補進 GOAL 對照表）：" + "、".join(sorted(unmapped)))
if not overall.get("web_leads"): print("⚠ 官網名單為 0：請確認 WEB_LEAD_EVENTS 是否為 GA4 的實際事件名稱（看 ga4/events_daily.json 的 eventName）")
PY_BUILD
log ""; log "完成。raw JSON 在 ./${OUT}/，摘要在 ./${SUM}"
