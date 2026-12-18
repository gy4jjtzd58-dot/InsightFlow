# InsightFlow｜AI 用户反馈分析平台

从用户评论中找出值得优先解决的问题，生成可编辑的产品需求文档（PRD）。

[在线体验](https://gy4jjtzd58-dot.github.io/InsightFlow/) · [下载完整项目](https://github.com/gy4jjtzd58-dot/InsightFlow/archive/refs/heads/main.zip) · [Excel 模板](sample.xlsx) · [CSV 模板](sample.csv)

## 快速开始

- **先看示例**　打开在线体验，浏览豆包评论的分析结果，点击「查看示范 PRD」。无需配置密钥。
- **分析自己的评论**　安装 Python 3.10 或更高版本，下载并解压完整项目。Windows 双击 `Start.cmd`，macOS 或 Linux 在项目目录运行 `python3 serve.py`。浏览器打开后保留终端窗口。

## 1. 导入评论，查看用户反馈

在「DeepSeek 分析」中填写自己的 API Key，点击「导入反馈」，上传 Excel、CSV 或粘贴评论。核对字段后点击「确认导入并自动分析全部评论」。这一步会调用付费 API，请先移除敏感信息。

分析完成后，在「洞察总览」查看主题和情绪分布，进入「反馈明细」核对原文。也可以在「洞察助手」中提问，查找相关评论。

![洞察总览与反馈主题分布](overview.png)

## 2. 比较需求优先级

打开「需求排序」，点击主题查看哪些反馈计入评分。根据实际情况调整严重度、把握度和预计人日，查看排序变化。选定问题后点击「起草需求」。

![需求排序与评分依据](priority.png)

## 3. 生成并导出 PRD

在「需求工作台」勾选能说明问题的用户原话，点击「离线初稿」生成草案，或选择「Pro 生成评审稿」（单独计费）。编辑后点击「下载 Markdown」或「复制」。

![勾选用户原话并编辑 PRD](studio.png)

离开前点击「保存项目」，下次导入项目 JSON 即可继续。
