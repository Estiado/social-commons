# 书页阅读界面

正式入口：`src/app.tsx` → `BookLayout` → 首页`BookContents`或栏目`BookCatalogue`。2026年11月18日由已验收的书页试行版整合，生产服务配置在原目录维护，不使用试行版的API隔离开关。

- `BookContents`、`BookMist`、`cloudMass`、`cloudPath`、`fogShader`：总目录、云层、WebGL与降级背景。
- `BookCatalogue`、`catalogue`、`chapters`、`quoteDirectory`：目录、按需数据、分类与文学时代导航。新增作者需补入时代目录；篇目标题取原数据。
- `BookMotion`、`BookLeafTurn`、`leafGeometry`：公开导航与翻页几何；`homeArrival`、`catalogueArrival`、`readerArrival`负责各级标题衔接。私人阅读、编辑和反馈路由不进入公开页面快照。
- `domSnapshot`、`mistSnapshot`、`snapshotFonts`：快照与字体处理。不要将私人文稿或外部媒体全文塞入转场层。
- `BookLayout`、`tour`、`book.css`：外壳、指引及书页样式。正文仍由既有阅读器负责，保存、划线与导出不从动画DOM提取。
- `BookTypeField`、`type*.ts`和`type-home.css`：11月9日活字首页实现，保留为既有代码；不是当前正式首页入口。

素材、署名与许可见`public/book/licenses/`。集成边界、内容来源、运行检查及发布状态见`docs/BOOK_PRODUCTION_2026-11-18.md`与`docs/VERIFICATION.md`。
