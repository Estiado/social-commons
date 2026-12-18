# 高三教室电子报 · 线上站（原「社科通识」仓库）

线上站点 **[social-commons.pages.dev](https://social-commons.pages.dev/)** 使用 **「高三教室电子报」** 的内容，手机端由本仓库独立处理版式、交互与中文字体。教室版保留原样，日常采编维护位于 [`Estiado/social-commons-classroom`](https://github.com/Estiado/social-commons-classroom)。

## 站点与构建说明

- **线上入口**：根目录 `index.html`（由 `social-commons-classroom` 导出同步的纯自包含单文件）
- **Cloudflare Pages 构建**：`npm run build` 自动校验并将产物输出至 `dist/client/`（附 `_headers`、`_redirects`、`favicon.svg`），零外部依赖、极速部署。
- **CI 检查**：`npm run check` 校验 HTML 结构、零外链、内联脚本语法及字体分片的文件头与内容摘要。

## 手机端构建

线上手机端的样式和交互分别保存在 `scripts/mobile-layout.css` 与 `scripts/mobile-app.js`。构建时与根目录 `index.html` 的最新稿件组合，桌面端继续使用入口原有样式和脚本。教室版后续导出同步时，手机设计仍由本仓库构建注入。入口结构不符合预期时构建会报错，防止静默发布错版。

## 手机字体

构建时只在 `dist/client/index.html` 和兼容入口 `dist/index.html` 中注入小于等于 960px 的字体规则。用静态服务预览 `dist/client`。仓库根目录的 `index.html` 始终是教室离线副本。字体按字形分片，缺字或网络异常时使用系统字体。

字库来自 [Noto Serif SC](https://github.com/google/fonts/tree/main/ofl/notoserifsc) 和 [霞鹜文楷](https://github.com/lxgw/LxgwWenKai)。OFL 授权文件随字体放在 `public/fonts`。常规构建只用 Node，不访问第三方字体服务。

新增稿件后如需覆盖新字或优化新头版首载，在更新本仓库 `index.html` 后重新生成分片。将原版 `NotoSerifSC[wght].ttf`、`LXGWWenKai-Regular.ttf`、`LXGWWenKai-Medium.ttf` 依次另存为 `NotoSerifSC.ttf`、`WenKai.ttf`、`WenKai-Medium.ttf`，两份 OFL 文件分别命名为 `Noto-OFL.txt`、`WenKai-OFL.txt`。五个文件放入同一个项目外目录。生成脚本会移除本次已不用的旧分片。

```sh
python -m pip install "fonttools[woff]"
python scripts/subset-fonts.py <字库目录>
node scripts/build.mjs --check
```

一起更新 `scripts/mobile-fonts.css` 和 `public/fonts/`，无需提交原始 TTF。

## 原「社科通识」站点完整存档

原线上「社科通识」站点的全部源码、文章、文档与历史提交均已**完整保留**：

- 目录归档：[`archive/legacy-social-commons/`](./archive/legacy-social-commons/)
- Git 永久标签：`legacy-social-commons-archive-2026-12-17`（指向原站点最后一个生产提交 `d7dd331`）
