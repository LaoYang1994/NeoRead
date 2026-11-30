# Review

## Summary

ready-to-archive。以 fork 的 `dev`（`262ab429`）为 PR 基线，复核工作树中的实现、两笔前置 PDF 修复以及新增测试。新增和修改的文件均小于 1 MiB。

## Coverage

CLEAN。设置只出现在 PDF 阅读外观中。纸面、正文、重排和译文共用有效配色；绘图与裁图比较绘制标识，异步预览按请求取消。书库沿用现有设置保存路径。核对了打开文档期间主题更新、选区图层、灰阶映射、打印和导出边界。

## Findings

复核后无开放的 P1、P2 或 P3。

## Resolved

- [P2] (confidence 10/10) `apps/web/src/chat/markdown.css:143` — 引用链接按界面主题选择固定颜色，读者恰好可以选到同色纸面 → `apps/web/src/translation/translation.css` 在独立 PDF 底色的正文内使用实际墨色和下划线，并用纸面和墨色派生表格边框。
- 专项测试首次运行有一项断言取错了 PDF 容器。已改为检查适配器收到的宿主元素，复测通过。

## Unverified

移动浏览器及 Electron 原生取色器的实际操作手感留给人工核对。离屏像素验证不能衡量阅读舒适度。

## Accepted risks

扫描件和普通位图保留原始像素。用户自行选择的纸面可能接近论文内某一条原色彩线。

## Follow-up items

通过 `dev` 的 PR 进行人工审阅。
