# 播客转录服务 — 机器人 API 使用指南

供 openclaw 机器人（Warren、Charlie）和 Goldman 通过飞书交互时调用。
服务地址：`http://localhost:3000`（运行在本机，需先启动服务，见文末）。

## 典型工作流

1. **搜索播客** → 2. **查看剧集** → 3. **启动转录任务** → 4. **轮询状态** → 5. **获取结果**

## 1. 搜索播客

```bash
curl "http://localhost:3000/api/search-podcasts?q=面基&limit=10"
```

返回：

```json
{
  "success": true,
  "data": [
    {
      "collectionId": 123456,
      "name": "面基",
      "artist": "老钱",
      "artwork": "https://.../100x100bb.jpg",
      "feedUrl": "https://feed.xyzfm.space/xxx",
      "genres": ["投资"],
      "episodeCount": 100,
      "appleUrl": "https://podcasts.apple.com/..."
    }
  ]
}
```

说明：基于 iTunes Search API，覆盖 Apple Podcasts 收录的中英文节目（含大多数小宇宙节目）。`feedUrl` 是后续操作的关键字段。

## 2. 获取剧集列表

```bash
curl "http://localhost:3000/api/podcast-episodes?feedUrl=<feedUrl>&limit=10"
```

返回每集：`{ title, pubDate, audioUrl, description }`，按时间倒序（第一集最新）。`audioUrl` 是音频直链。

## 3. 启动异步转录任务（推荐机器人使用）

```bash
curl -X POST "http://localhost:3000/api/transcription/start-url" \
  -H "Content-Type: application/json" \
  -d '{
    "url": "<audioUrl 或 Apple/小宇宙/RSS 链接>",
    "operation": "transcribe_summarize",
    "outputLanguage": "zh",
    "audioLanguage": "auto",
    "diarize": false,
    "title": "可选：剧集标题",
    "showName": "可选：节目名（用于归档目录命名）"
  }'
```

立即返回 `{ "success": true, "taskId": "task_..." }`，任务在后台执行（下载→转录→总结），长音频需数分钟。

- `operation`: `transcribe_only`（仅转录）或 `transcribe_summarize`（转录+AI总结，默认）
- `outputLanguage`: `zh` / `en`（总结语言）
- `diarize`: `true` 启用说话人分离
- `showName`/`title`: 建议从搜索结果带入，决定归档文件名

**归档规则**：转录产物自动复制到服务仓内 `output/博客转录/{节目名}/{期名}.md`（总结为 `{期名}_summary.md`），未传 showName 时归入「未分类」。自 2026-09-03 起不再直写 `/Volumes/work/研究报告` 等权威库根（fail-closed 守卫拦截），产物由人工经 kailash-research-ingress staging 分类归档。归档根可用环境变量 `BLOG_TRANSCRIBE_DIR` 覆盖，但指向权威库根会被拒绝。归档路径在结果接口的 `exportedFiles` 字段返回。

## 4. 查询任务状态

```bash
curl "http://localhost:3000/api/transcription/status/<taskId>"
```

`task.status`: `queued` → `downloading` → `processing` → `completed` / `failed`。
建议每 30-60 秒轮询一次，直到 `completed`。

## 5. 获取转录结果

```bash
curl "http://localhost:3000/api/transcription/result/<taskId>"
```

返回完整 `transcript`、`summary`、`savedFiles`（已落盘的文件列表）。
文件也可通过 `GET /api/download/<filename>` 下载，或 `GET /api/temp-files` 列出全部产物。

## 其他端点

- `POST /api/process-podcast` — 同步处理（阻塞直到完成，长音频可能超时，**机器人请用 start-url**）
- `GET /api/health` — 服务健康检查，调用前先确认服务在线

## 服务启动

```bash
cd /Volumes/work/kailash-next/podcast-transcriber && npm start
# 或双击运行 start.sh
```

服务当前为手动启动。机器人调用前请先 `curl http://localhost:3000/api/health` 探测；若不通，提示用户启动服务。
