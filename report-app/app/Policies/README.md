# Policies — 權限

**做什麼**：決定「誰能看/操作哪個案子」。所有帶 `{project}` 的路由都要在 Controller 呼叫 `Gate::authorize()`。

**規則**（`ProjectPolicy`）
- `view`：優化師、管理員看全部；建商只看 `project_user` 有授權的案子
- `sync`（強制更新，會打外部 API）：只有優化師、管理員

**原則**：不信任前端傳的 project_id，一律由這裡檢查。
