# Family Oral English Builder

本地小应用，用于生成两个孩子的每周英语口语学习材料和 A4 PNG 海报。当前部署方式为 Render Static Site，网页公开访问，不接入数据库。

## 本地预览

在本目录运行：

```powershell
node server.js
```

然后打开：

```text
http://127.0.0.1:5177
```

如果使用 Codex 内置 Node，请使用：

```powershell
& "C:\Users\xuyij\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe" server.js
```

## Render 部署

本应用是静态网页，正式部署使用 Render Static Site，不使用 `server.js`。

推荐配置：

```text
Service Type: Static Site
Repository: family-oral-english-builder
Branch: main
Root Directory: .
Build Command: echo "No build needed"
Publish Directory: .
Environment: SKIP_INSTALL_DEPS=true
```

部署后 Render 会生成公开的 `onrender.com` 地址。后续更新流程是：本地修改文件，提交并推送到 GitHub，Render 自动重新部署。

## 使用方式

- `Child`：选择 Brother、Little Sister 或 Family。
- `Week`：选择第 1-12 周。
- `Theme`：可不按周次，直接切换主题。
- `Power Up Level`：默认是 `PU1-2 Bridge`，也可切换 Power Up 0 / Start Smart 到 Power Up 6；Little Sister 模式不使用该级别。
- `Speaking Step`：从 Listen & Copy 到 Mission，控制本周口语任务难度。
- `Word Bank` 和 `Sentence Frames`：可以临时替换词汇和句式。
- `Download A4 PNG`：下载当前选择生成的 A4 家庭墙贴海报。

## 内容原则

- 哥哥默认每周 10 个核心词，使用 PU1-2 Bridge：Must Say、Ask & Answer、Mon-Sun Practice、Weekend Mini Show。
- 妹妹默认每周约 3 个关键词。
- 同一家庭主题下，哥哥练完整句和小表达，妹妹只做听、动作、模仿。
- 本工具不复制 Cambridge 教材正文，只做家庭口语练习材料、主题映射和家庭墙贴海报。
