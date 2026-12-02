# 数智京山 · 公众端

面向市民与游客的网球产业服务入口，与 `jingshan-one-map`（一张图 + 后端）、`jingshan-admin`（管理后台）同属 `jingshan-digital-twin` 组织。

## 当前状态

骨架阶段。首页已列出三个待开发模块：

- **场馆预约**：场馆查询、时段预约、订单
- **赛事资讯**：赛程发布、报名入口、观赛指南
- **产业招商**：产业链图谱、招商载体、政策解读

## 本地启动

默认使用 Mock 模式。安装依赖并启动后，打开终端显示的网址，输入共享访问密码 `admin123` 即可。Vite 服务端负责验证，本地开发和预览均支持多个浏览器独立访问。

```bash
npm ci
npm run dev
```

要对接真实业务数据，在项目根目录的 `.env.local` 中设置 `VITE_USE_MOCK=false` 和 `API_TARGET=http://127.0.0.1:8080`，启动提供 `/api/v1/session` 的 Spring Boot 后端后重启前端。

## 更新餐饮名录

公众端从同站静态文件读取餐饮数据。更新时在“一数一源”的 **0201 餐饮门店** 目录导出 Excel，保留本次准备展示的全部门店，保留工作表名称“餐饮门店”和原列名。在公众端项目目录运行以下命令：

```powershell
python -m pip install "openpyxl>=3.1,<4"
python scripts/import_restaurants.py "D:\资料\餐饮门店.xlsx"
```

每次导入生成一份完整的 `public/data/restaurants.json`。现有门店可按唯一名称继承公众编号。新店、改名或同名门店要在 Excel 增加“资源ID”列，填写一张图的记录 ID；每次导出的“序号”仅表示行顺序。可另加“更新时间”列填写来源更新时间。

营业时间和介绍按台账原文保留，请在导入前核实可公开的内容。导入器只读取公开展示所需的列，按源表的 WGS84 点坐标生成与高德底图匹配的 GCJ-02 坐标，位置留空的门店仍可搜索。将已核实的图片存为 `public/images/restaurants/0201-记录ID.webp`（也支持 jpg、jpeg、png）；缺图时使用无图展示。源 Excel 保存在网站目录之外。

如果已有核实的人均消费、评分、评价数或优惠，可在 Excel 中增加“人均消费”（元）、“评分”（0 至 5）、“评价数”（非负整数）和“优惠说明”列。只填写已核实的值；数值 0 会原样保留。餐饮页优先展示台账值，缺失字段从原有门店和菜单资料补充。

本地刷新页面即可核对导入结果。静态部署可先更新 `images/restaurants/` 的图片，再替换站点的 `data/restaurants.json`。页面刷新后即读取新版名录。

## 更新其他公众服务资源

在项目目录运行一次以下命令，输入管理站点的只读账号密码。脚本读取与资源页一致的目录、字段、记录和照片接口，在本机生成静态快照。公众端浏览器只读取同站文件。

```powershell
python -m pip install "openpyxl>=3.1,<4" Pillow
python scripts/sync_public_resources.py --base-url "管理站点的协议与地址" --username "只读账号"
```

范围为 01 至 05 类公众资源（餐饮 0201 单独更新）、0601 网球赛事和 0605 应急避难场所。同步结束时检查各目录数量，再随站点发布 `public/images/resources/` 和 `public/data/resources.json`。目录中的资源以来源类别和记录 ID 标识；重新导出后，更新和撤下会在新快照中体现。球场面边界换算为地图代表点，其他点位按原始 WGS84 坐标转换到高德底图。

脚本只写入面向公众的展示字段。工作人员联系方式、内部调度和保障资料不进入静态文件。在线库存、预约名额和可报名状态需要相应业务系统支持。

针对本批旅游台账中已核实的串行字段，`scripts/tourism_field_review.json` 按记录编号、名称和原字段值保存校对结果。脚本逐项跳过错配的简介、时段和位置；能与 11 月 20 日旅游景点及点位名录匹配的，补入具名地址、坐标、来源和点位精度。管理端后续改正的字段会优先使用。

## 约定

1. **接口只走 `/api`**，不引用 `jingshan-one-map` 的源码。后端结构与字段变更以对方仓库为准，本仓库只依赖 HTTP 契约。
2. 页面按模块拆：`src/modules/<module>/`，公共组件放 `src/components/`。
3. 提交前跑 `npm run build`，保持 `main` 可构建。
4. 分支从最新 `main` 切出，命名为 `feat/xxx` 或 `fix/xxx`，通过 PR 合并。

## 目录

```
index.html
src/
  main.ts        入口
  App.vue        首页与模块入口
  style.css      全局样式
vite.config.ts   端口 5174，/api 代理
```
