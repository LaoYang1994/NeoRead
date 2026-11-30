# Plan

Status: frozen (2026-11-30, autopilot)

## Implementation steps

- [x] T1 — 在 `packages/neoread-core/src/index.ts` 声明可选的 PDF 底色模式及自定义色，复用六位 sRGB 验证和正文对比度计算。让 `apps/web/src/appearance.ts` 沿用同一对比度算法。
- [x] T2 — 在 `apps/web/src/readers/pdf-dark-mode.ts` 解析有效配色，泛化纸张灰阶映射，提供有界缓存、稳定的绘制标识和纸面明暗。同步 `scripts/pdf-theme-color-count.mjs` 的离屏加载方式。
- [x] T3 — 在 `apps/web/src/AppearancePicker.tsx` 添加 PDF 专用选项和自定义取色/十六进制输入，从 `apps/web/src/Workspace.tsx` 的 PDF 阅读外观入口启用。
- [x] T4 — 在 `apps/web/src/readers/pdf.ts` 接入有效配色和页面明暗，按实际变化重绘。在 `apps/web/src/style.css` 用实际纸面决定高亮与定位提示。
- [x] T5 — 在 `apps/web/src/translation/PDFReadingView.tsx` 传递纸面与墨色到 PDF 的译文和重排栏目；`apps/web/src/translation/translation.css` 将提示颜色限定在阅读内容区。
- [x] T6 — 在 `PDFReadingView.tsx` 和 `Workspace.tsx` 以实际绘制标识更新图表缓存、引用和放大预览；`apps/web/src/ImagePreview.tsx` 必要时处理过期的异步图片。
- [x] T7 — 在 `apps/web/src/readers/pdf-dark-mode.test.ts` 和 `pdf-object-rendering.test.ts` 验证颜色解析、对比度、空白画布、显式白底、彩色对象和位图。
- [x] T8 — 在 `apps/web/src/pdf-background-picker.test.tsx`、`apps/web/src/readers/pdf-dark-rendering.test.ts`、`apps/web/src/translation/PDFReadingView.test.tsx`、`apps/web/src/image-preview.test.tsx` 覆盖设置交互、重绘、双栏和预览切换；在 `apps/server/internal/neoread/reader_layout_test.go` 验证设置经过本地 API 与书库重开可恢复。
- [x] T9 — 在 `docs/pdf-object-colors.md` 说明入口、预设、取色、显示范围与验收方法。
- [x] T10 — 在本工作树完成专项及全库测试、类型检查、构建和真实 PDF 离屏验证，提供独立本机预览并将结果写入 `validation.md`。

## Plan review

- [P2] (confidence 10/10) `LinkPreviewPanel.tsx` — 未固定的悬浮预览只显示初始图片 → T6 同时更新悬浮预览，T8 增加 `link-preview-panel.test.tsx` 回归。
- [P2] (confidence 10/10) `scripts/pdf-theme-color-count.mjs` — 原离屏工具只编译单个模块 → T2 改为打包导入的共享颜色函数，T10 用内置论文验证离屏入口。
- 核对内置论文 *Attention Is All You Need* 的 15 页、185 个版面块，含普通文字、公式、图及表；分别使用真实页面和可精确取样的图像夹具验收。
- 已补全以上路径，结论为 ready-to-implement。工作树与本地 main 在同一基点。

## Files to change

- `packages/neoread-core/src/index.ts`、`apps/web/src/appearance.ts` —— 偏好类型及共享颜色计算。
- `apps/web/src/readers/pdf-dark-mode.ts`、`pdf.ts` —— 有效配色、页底、重绘和明暗标识。
- `apps/web/src/AppearancePicker.tsx`、`Workspace.tsx`、`ImagePreview.tsx` —— 阅读外观入口与预览生命周期。
- `apps/web/src/translation/PDFReadingView.tsx`、`translation.css`、`apps/web/src/style.css` —— 双栏、重排、选区和批注绘制的衔接。
- T7、T8 所列测试、`scripts/pdf-theme-color-count.mjs`、`docs/pdf-object-colors.md` 和本 change 的阶段记录。

## Tests

- 单元：缺省与非法配置、重新选择自定义色、灰阶插值、前景对比度和配色标识。
- 集成：原生 PDF.js 在有显式底色和无显式底色时的输出，以及不同缩放下的图像、遮罩、文字和线条；React 输入/面板切换及设置持久化。
- 性能：验证同一配色不重复刷新画布、不同配色使预览缓存失效。不作速度提升承诺。
- 人工：提供含真实示例文档的本机预览，说明双栏、选区及图片放大的核对步骤。

## Contract updates

none

## Project updates

维护既有功能说明 `docs/pdf-object-colors.md`。

## Experience updates

none

## Risks

不同绘制算法可能有相同底色；异步裁图完成顺序可能与选色顺序不同。设置保存和界面主题已有自己的生命周期。

## Rollback plan

撤回该变更即可恢复既有阅读外观；旧版读取书库时会忽略新增的可选偏好。
