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
