# 高三教室电子报 · 线上站（原「社科通识」仓库）

本仓库现已将线上站点 **[social-commons.pages.dev](https://social-commons.pages.dev/)** 切换为与教室离线端完全一致的 **「高三教室电子报」**（源项目与日常采编维护位于 [`Estiado/social-commons-classroom`](https://github.com/Estiado/social-commons-classroom)）。

## 站点与构建说明

- **线上入口**：根目录 `index.html`（由 `social-commons-classroom` 导出同步的纯自包含单文件）
- **Cloudflare Pages 构建**：`npm run build` 自动校验并将产物输出至 `dist/client/`（附 `_headers`、`_redirects`、`favicon.svg`），零外部依赖、极速部署。
- **CI 检查**：`npm run check` 校验 HTML 结构、零外链与内联脚本语法。

## 原「社科通识」站点完整存档

原线上「社科通识」站点的全部源码、文章、文档与历史提交均已**完整保留**：

- 目录归档：[`archive/legacy-social-commons/`](./archive/legacy-social-commons/)
- Git 永久标签：`legacy-social-commons-archive-2026-12-17`（指向原站点最后一个生产提交 `d7dd331`）
