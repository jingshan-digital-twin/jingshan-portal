# HANDOVER.md — 双平台协同交接板（jingshan-portal）

> **使用规则**：在 **Antigravity（反重力）** 与 **Codex** 之间切换、或跨人交接时，先读本文件与同目录 `AGENTS.md` 并查看 `git status` / `git log -n 5`。仅保留最近 5 条交接记录。

---

## 当前最新状态（2026-12-11 17:39）
- **上一棒平台**：Antigravity
- **最新提交**：`5f0ecf8`（本次「赛事申报」公众端入口与材料报备模块改动尚未提交，待验收后统一语义化提交）
- **当前运行方式**：前端 `npm run dev`（端口 `5174`）；`jingshan-tennis-backend` 暂未作为当前前端默认运行依赖
- **刚改文件与已定口径**：
  - **2026-12-11 公众端「赛事申报」入口与材料报备闭环**（按单文件 <500 行拆分为独立模块，不向 `src/style.css` 与单体 Store 堆砌局部逻辑）：
    - `src/components/PortalHeader.vue`、`src/types/portal.ts`、`src/App.vue`、`src/store/usePortalStore.ts`、`src/components/PortalSearch.vue`、`src/components/SubPageNavBar.vue`、`src/components/HomeSummaryStage.vue`：在顶栏快捷入口新增 `赛事申报`（独立模块 `ModuleId = 14`，URL `?module=14`），同步接入顶部搜索词路由、面包屑返回与历史栈，在申报页隐藏旅游金刚区保持政务办赛表单专注。
    - `src/modules/eventFiling/*`（`EventFilingModule.vue`、`EventFilingBasicInfoSection.vue`、`EventFilingActivitiesSection.vue`、`EventFilingMaterialsSection.vue`、`ComboInput.vue`、`EventFilingReceiptModal.vue`、`EventFilingDetailModal.vue`、`EventFilingRecordsList.vue`、`ProfileEventFilingList.vue`、`eventFilingStore.ts`、`eventFilingConstants.ts`、`eventFilingTypes.ts`、`eventFilingValidation.ts`、`fileBlobStore.ts`）：完整覆盖参考稿全部填报项——`办赛信息`（赛事名称、可输可选省份、京山真实场馆下拉/输入、比赛起止日期）、`竞赛设置与规模`（签位、赛制、参赛人数、随行人数、预计观众）、`主承办单位`（主办/承办/协办）、`申报联系信息`（联系人、联系电话、默认当日的申请日期）、`竞赛规程`、`办赛经历信息`、`附属活动及特殊保障需求`（支持 `+ 新增事项` 与 7 类事项联动推荐牵头部门）、`分类材料`（申办请示、竞赛规程附件、执行方案、安全工作方案、突发事件应急预案、舆情管理方案、补充材料，支持 Word/PDF/图片 ≤20 MB 校验，IndexedDB 本地缓存原件并支持“替换后可查原件”历史追溯）。
    - `src/modules/profile/ProfileModule.vue`、`src/store/tripSheetStore.ts`：个人中心新增「赛事申报」页签，与提交成功回执弹窗（`SB-` 申报编号）及申报页「我的申报记录」双向联动，支持草稿保存、正式提交、详情查看与修改补报。
- **验证结果**：
  - `npm run typecheck` 与 `npm run build` 零报错通过
  - 浏览器 `1440×900` 与 `390×844` 实测 `http://localhost:5174` 零 console 报错：核验顶栏单行展示、下拉组合框不被卡片裁切、新增附属保障事项、上传并替换 `申办请示` PDF 触发「查看替换前原件 (1)」、草稿保存、正式提交回执弹窗、我的申报记录详情弹窗及个人中心反查列表（窄屏支持横向滚动），并已修复个人中心赛事名称按钮默认边框样式。
  - 待验项：若后续需与政府管理端（`jingshan-fusion-backend` `EventApprovalApi`）真实联调入库，可在 `eventFilingStore.ts` 接入后端 multipart 接口替换当前本地持久化存储。

---

## 历史记录（2026-12-11 10:34）
- **上一棒平台**：Antigravity
- **最新提交**：`ce6d1e8`（首页美学升级、一站式流程向导与全站流程化逐级返回尚未提交，待你验收确认后统一提交）
- **当前运行方式**：前端 `npm run dev`（端口 `5174`）；`jingshan-tennis-backend` 暂未作为当前前端默认运行依赖
- **刚改文件与已定口径**：
  - **2026-12-11 首页视觉升级与结构拆分**（保留全部原业务文案与交互、遵循政务克制美学与 500 行单文件拆分规范）：
    - `src/components/HeroSpotlightCarousel.vue` + `src/components/PortalHeader.vue`：主轮播由窄框卡片改为通栏全幅沉浸视窗，替换 Windows 宋体锯齿渲染为清晰现代中文字体族，取消悬空深色数据黑框与左右遮挡箭头，改为底部细线开放式指标带 + 右侧一体化进度条与翻页圆钮，并同步标题与指标过渡动画；全首页（页头、轮播内轴、双入口桥、五列画廊、八大频道、概览区、相关链接）统一对齐至 `1280px` 中轴，同时修复移动端顶栏 `height` 裁切问题
    - `src/components/HomeQuickEntries.vue` + `src/components/HomeExploreGallery.vue` + `src/components/HomeServiceGuide.vue`：将原 852 行 `HomeServiceGuide.vue` 拆分为双直达入口桥与五列画廊组件。双卡改为跨接主图底缘的悬浮双入口（红土/翠绿 3px 顶边线 + 极简球场几何暗纹 + 柔光过渡图标），告别生硬斜切重复配图；五列画廊（学/训/赛/旅/玩）升级为带 `14px` 间距与 `22px` 对称错落的五折屏风画幅、细线装裱内框与底部稳重印章排布，换用无干扰字样的 5 组高清实景并优化取景裁剪，悬停时平滑展开深翠磨砂直达菜单，移动端改为 2 列 + 通栏第 5 卡避免按钮文字折行
    - `src/components/ModuleKingKongBar.vue` + `src/components/FooterServices.vue` + `src/style.css`：统一首页背景为温润浅石色 `#f4f5f2`、柔和化八大频道图标配色并对齐底栏 `1280px` 宽度；已从首页移除右侧悬浮的 `HomePartnerDirectory` 挂轨（统一收口至「京网推荐」内）
    - `src/App.vue` + `src/data/homeRecommendData.ts` + `src/components/HomeRecommendations.vue` + `src/components/HomeRecommendPersonCard.vue` + `src/components/HomeRecommendPersonModal.vue` + `src/components/ImageLightboxModal.vue`：移除首页五列画廊下方的八大图标条、旧版 `OverviewModule` 长流区块及右侧悬浮服务栏，替换为参考「遇见烟台」结构的分页签画廊**「京网推荐」**（含浅翠山水弧背景、居中标题与山水纹饰、8 分类页签：地道美食 / 酒店民宿 / 旅游景区 / 休闲娱乐 / 热门球场 / 网旅管家 / 网球推荐官 / 优质出行官）。美食/酒店/景区/娱乐/球场按 4×2 实景卡片呈现并保证同列表无重复图、图文相符、点击直达对应详情页；从微信小程序本地缓存与抖音原图恢复全部 24 位网旅管家及网球推荐官的高清原图（替代原 49×49 糊缩略图，统一页面展示「推介官 → 推荐官」），采用 4×2 大图封面卡片（去图片右下角电话/角标及标题性别，保持卡片纯净），并为卡片缩放按钮及人物详情弹窗全面接入全屏高清看图器 `ImageLightboxModal`（支持多图翻页、`退出查看 ×`、点击背景及 `Esc` 退出）；优质出行官采用 3×2 对称服务卡展示 6 位公交/出租车驾驶员
  - `src/store/journeyState.ts`、`src/store/usePortalStore.ts`、`src/App.vue`、`src/components/journey/PortalJourneyFlow.vue`、`TripSheetModal.vue`、`ProfileTripList.vue`、`PortalHeader.vue`、`OrderSuccessModal.vue`、`ListingDetailPage.vue`、`SubPageNavBar.vue`、`TournamentsSection.vue`、`ForumModule.vue`：统一全站流程化操作「返回上一步」与浏览器历史栈协同——① 五步流程向导草稿状态与步骤同步至 `journeyState` + URL（`?journey=...&step=1..5`），第 2~5 步顶部返回改为 `← 返回上一步` 逐级回退，查看酒店/景区/场馆/赛事详情或跳去业务专区后返回均保留当前步骤与所有已选内容；② 出行单弹窗 `TripSheetModal` 底部次按钮改为「返回上一步」回到第 5 步行程核对页；③ 详情页 `closeDetailPage` 支持多层详情页嵌套逐层回退，面包屑在流程向导上下文中正确显示当前流程步骤；④ 赛事详情视图（`TournamentsSection`）、论坛帖子详情（`ForumModule`）与 `SubPageNavBar` 全部接入历史栈，页面返回与浏览器后退均回到上一步而非跳回首页
  - `src/store/journeyState.ts` + `src/components/journey/*`（`journeyData.ts`、`JourneyStepTarget.vue`、`JourneyStepTransitStay.vue`、`JourneyStepPlaySummary.vue`、`PortalJourneyFlow.vue`）：模块化拆分的五步流程向导（①选赛事报名/选球馆时段 → ②怎么去高铁接驳/自驾停车导航 → ③住哪按距场馆由近到远选酒店房型 → ④吃与玩周边美食/景区/客源地返程联游 → ⑤时间线行程单与一键确认生成回执并写入个人中心）
  - `src/store/tripSheetStore.ts` + `src/components/journey/TripSheetModal.vue` + `src/components/journey/ProfileTripList.vue` + `src/modules/profile/ProfileModule.vue`：完成「我的本次出行单」闭环，走完「我要订场」或「我要比赛」付款确认后即刻弹出带电子通行码、逐站明细、订单号与一键导航的完整出行单，并持久化同步至个人主页新增的「我的出行单」页签，随时可重新打开查看
- **验证结果**：
  - `npm run typecheck` 与 `npm run build` 零报错通过
  - 浏览器 `1440×900` 与 `390×844` 实测首页零 console 报错、零断图：核验轮播标题与数据带同步切换、「我要订场」悬停白图标/跳转五步流程并返回、五列画廊悬停展开与防遮挡、右侧悬浮栏与主内容零重叠、移动端顶栏无裁切及 2 列 + 通栏卡按钮单行展示
  - 待验项：首页其余 13 个业务子专区在窄屏下的细节以及确认验收后统一语义化提交

## 下一棒待办
1. [ ] 验收首页与「我要比赛 / 我要订场」五步流程后，统一提交本次改动及 `AGENTS.md` / `HANDOVER.md`

---

## 交接记录模板（每次切换平台复制一份填在最上方）

```markdown
## 交接记录（YYYY-MM-DD HH:mm）
- **上一棒平台**：Antigravity / Codex
- **最新 Commit**：`<hash> <type>(<scope>): <做了什么>`
- **刚改文件与已定口径**：
  - `path/to/file.vue`：...
- **验证结果**：`npm run typecheck` 通过 / `npm run build` 通过 / 浏览器已验项 & 未验项
- **待下一棒接手**：
  1. [ ] ...
- **冻结区域 / 注意事项**：...
```
