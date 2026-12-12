# Enums — 固定選項

**做什麼**：有限的選項值，避免程式裡到處寫字串。

**放什麼**
- `Platform`：meta / google_ads / ga4
- `CampaignGoal`：廣告目標分區（名單、流量、私訊、互動、觸及、關鍵字、PMAX、YouTube、未分類），含「活動名稱 → 目標」的判斷規則

**範例**：`CampaignGoal::fromMetaCampaignName('名單廣告 20261109_公設素材')` → `CampaignGoal::Lead`
