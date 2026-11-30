# Validation

2026-12-01。在同步到上游 `262ab429` 的功能工作树验证，功能提交为 `bc77bd84`。使用本机已锁定的依赖、版面模型及独立临时书库。

## Commands

```sh
pnpm typecheck
pnpm test
pnpm build
pnpm exec vitest run apps/web/src/pdf-background-picker.test.tsx apps/web/src/readers/pdf-dark-mode.test.ts apps/web/src/readers/pdf-dark-rendering.test.ts apps/web/src/readers/pdf-object-rendering.test.ts apps/web/src/translation/PDFReadingView.test.tsx apps/web/src/image-preview.test.tsx apps/web/src/link-preview-panel.test.tsx apps/web/src/appearance.test.tsx
node scripts/pdf-theme-color-count.mjs apps/server/internal/neoread/example-paper/paper.pdf 1 8
git diff --cached --check
```

## Results

| 项目 | 结果 |
| --- | --- |
| TypeScript | `tsc --noEmit`，退出 0 |
| 完整测试 | 7 个 Go 包通过。Vitest 291 个文件通过、4 个跳过，2518 项通过、10 项跳过，退出 0 |
| 构建 | Agent、处理器、Go、Web、桌面和连接器全部构建完成，退出 0。Vite 提示部分压缩产物大于 500 kB |
| 专项回归 | 8 个测试文件，139 项通过，退出 0。首次运行有一项断言取错宿主节点，经修正后复测通过 |
| 存储 | `TestReaderLayoutSettingsSurviveReopen` 使用 PUT/GET 并重开 SQLite，恢复自定义底色及现有布局设置 |
| PDF.js 绘制 | 护眼绿及深色自定义的显式白底、字形、透明图形、彩图和遮罩，在 1、1.75、3 倍下与目标色参考 PDF 的逐通道差异均不超过 1；无背景绘制指令的页也使用所选底色 |

### 真实论文取样

使用仓库内置 *Attention Is All You Need*（SHA-256 `bdfaa68d8984f0dc02beaca527b76f207d99b666d31d1da728ee0728182df697`）。用生产配色函数、锁定的 PDF.js 和原生画布以 1.25 倍渲染第 1、8 页。对每页左上角 (12,12) 的纸面像素和全页纯墨色像素取样。脚本按预期纸面和非零墨点数断言，退出 0。

| 选项 | 两页实际纸面 | 实际墨色 | 第 1 页纯墨色像素 | 第 8 页纯墨色像素 |
| --- | --- | --- | ---: | ---: |
| 跟随浅色外观 | `#FFFFFF` | `#000000` | 4115 | 2426 |
| 深色界面选护眼绿 | `#E4EFE0` | `#243528` | 4115 | 2426 |
| 浅色界面选深色自定义 | `#172337` | `#FFFFFF` | 4115 | 2426 |

## Benchmark

离屏统计工具在第 1、8 页分别读取 244、658 条绘图指令，石墨配色映射分别调用 4、2 次。该计数用于复核工具入口，本次未测量交互帧率。

## Manual checks

用构建产物在本机回环地址启动独立书库。通过 HTTP 核对入口页、4 个入口静态资源、原始 PDF 的 SHA-256 和 122 个已完成翻译块。通过设置 API 保存护眼绿、双栏模式和活动论文并读回。另生成并检查了三种纸面的实际 PDF 裁图。

在阅读器打开“阅读外观 → PDF 底色”，可切换护眼绿和自定义，再选中一段正文并放大图表或打开引用预览。使用说明位于 `docs/pdf-object-colors.md`。

## Known gaps

手机和 Electron 的原生取色器及主观阅读舒适度留作人工核对。完整测试报告保留了已有条件跳过的 10 项。
