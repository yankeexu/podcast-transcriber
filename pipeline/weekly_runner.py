#!/usr/bin/env python3
"""
周度播客转录流水线
抓取 feeds.json 中各播客近 7 天新集 → 相关性初筛（只保留关注领域，跳过币/链等）→
调本机转录服务转录+总结 → 生成行业周报。

用法:
  python weekly_runner.py                     # 全量跑本周
  python weekly_runner.py --only-feed 声动早咖啡 --max-episodes 1   # 冒烟测试
  python weekly_runner.py --dry-run           # 只列出将处理的集，不执行
  python weekly_runner.py --days 14           # 回看窗口改为 14 天
"""
import argparse
import datetime as dt
import json
import os
import re
import shutil
import sys
import time
import traceback

import feedparser
import requests

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PIPELINE_DIR = os.path.dirname(os.path.abspath(__file__))
FEEDS_FILE = os.path.join(PIPELINE_DIR, "feeds.json")
STATE_FILE = os.path.join(PIPELINE_DIR, "state.json")
ENV_FILE = os.path.join(ROOT, ".env")
API = "http://localhost:3000"
PROXY = "http://127.0.0.1:15490"
UA = {"User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36"}
POLL_INTERVAL = 30
TASK_TIMEOUT = 90 * 60  # 单集最长 90 分钟

# --- 相关性初筛 ---
# 命中排除词（币/链/加密等不关注领域）→ 不转录；
# 未命中排除词但命中兴趣词（关注行业/标的）→ 转录；
# 两者都不命中 → 保守跳过（宁缺毋滥，周日 cron 无人值守）。
_EXCLUDE_ZH = [
    "比特币", "以太坊", "狗狗币", "山寨币", "虚拟币", "数字货币", "加密货币",
    "稳定币", "币圈", "炒币", "币价", "币安", "中本聪", "区块链", "上链",
    "公链", "联盟链", "通证", "链游", "空投", "挖矿", "矿机", "矿场", "矿工",
    "去中心化",
]
_EXCLUDE_EN = [
    "crypto", "bitcoin", "ethereum", "web3", "defi", "nft", "stablecoin",
    "memecoin", "solana", "binance", "coinbase", "tokenize",
]
_INTEREST_ZH = [
    # 半导体
    "半导体", "芯片", "晶圆", "光刻", "存储", "先进制程", "封装", "中芯",
    "台积电", "英伟达", "英特尔", "高通", "华为", "苹果", "特斯拉",
    # AI 全产业链（基础设施/模型/应用）
    "aigc", "算力", "算力芯片", "加速卡", "数据中心", "机房", "液冷",
    "光模块", "光通信", "服务器", "交换机", "云计算", "云服务", "云厂商",
    "大模型", "预训练", "微调", "推理", "智能体", "ai应用", "人工智能",
    "自动化", "软件", "微软", "谷歌", "亚马逊", "阿里云", "字节跳动", "腾讯",
    # 具身智能 / 机器人
    "具身", "人形机器人", "机器人", "自动驾驶", "智能驾驶",
    # 农业 / 畜牧
    "农业", "畜牧", "养殖", "饲料", "种业", "生猪", "猪价", "粮食",
    "农产品", "化肥", "农药",
    # 金融 / 宏观 / 资本市场
    "金融", "资本", "股市", "股票", "证券", "基金", "债券", "利率", "汇率",
    "美联储", "加息", "降息", "央行", "宏观", "通胀", "关税", "贸易", "并购",
    "美股", "港股", "a股", "大宗", "黄金", "白银",
    # 国际关系 / 地缘
    "中美", "地缘", "中东", "台海", "俄乌", "伊朗", "以色列", "霍尔木兹",
    "制裁", "军演",
    # 油气 / 能源
    "石油", "油气", "原油", "天然气", "能源", "煤",
    # 商业航天
    "航天", "卫星", "火箭", "太空",
    # 持仓与关注标的
    "华测检测", "北新建材", "领展", "屹唐", "海大集团", "宏发", "四维时代",
    "智芯微", "天科合达", "至简动力", "晁采", "协合运维", "超智算",
    "通化建新", "旗滨",
]
_INTEREST_EN = [
    "ai", "nvidia", "asml", "tsmc", "intel", "amd", "qualcomm", "spacex",
    "starlink", "nasa", "opec", "gdp", "cpi", "fed", "fomc", "chip",
    "semiconductor", "robot", "robotics", "tariff", "finance", "markets",
    "economy", "banking", "regulation",
    # AI 全产业链
    "gpu", "hbm", "llm", "agent", "agents", "cloud", "datacenter",
    "data center", "hyperscaler", "openai", "anthropic", "deepseek",
    "azure", "aws", "meta", "google", "microsoft", "saas", "inference",
]

EXCLUDE_RE = re.compile(
    "|".join(map(re.escape, _EXCLUDE_ZH))
    + "|" + "|".join(rf"\b{re.escape(t)}\b" for t in _EXCLUDE_EN),
    re.IGNORECASE,
)
INTEREST_RE = re.compile(
    "|".join(map(re.escape, _INTEREST_ZH))
    + "|" + "|".join(rf"\b{re.escape(t)}\b" for t in _INTEREST_EN),
    re.IGNORECASE,
)


def classify_episode(title, summary=""):
    """返回 include / excluded / offtopic。排除词优先于兴趣词。"""
    text = f"{title} {summary}".lower()
    if EXCLUDE_RE.search(text):
        return "excluded"
    if INTEREST_RE.search(text):
        return "include"
    return "offtopic"


LOG_FILE = None


def log(msg):
    line = f"[{dt.datetime.now().strftime('%H:%M:%S')}] {msg}"
    print(line, flush=True)
    if LOG_FILE:
        with open(LOG_FILE, "a", encoding="utf-8") as f:
            f.write(line + "\n")


def load_env():
    env = {}
    if os.path.exists(ENV_FILE):
        with open(ENV_FILE, encoding="utf-8") as f:
            for line in f:
                line = line.strip()
                if line and not line.startswith("#") and "=" in line:
                    k, v = line.split("=", 1)
                    env[k.strip()] = v.strip().strip('"').strip("'")
    return env


def output_root(env):
    return env.get("BLOG_TRANSCRIBE_DIR") or os.path.join(ROOT, "output", "博客转录")


def http_get(url, use_proxy=False, timeout=30, retries=2):
    """直连获取；失败或 use_proxy 时走本地代理重试。"""
    attempts = [use_proxy]
    if not use_proxy:
        attempts.append(True)  # 直连失败兜底走代理
    last_err = None
    for via_proxy in attempts:
        for _ in range(retries):
            try:
                proxies = {"http": PROXY, "https": PROXY} if via_proxy else None
                r = requests.get(url, headers=UA, timeout=timeout, proxies=proxies)
                r.raise_for_status()
                return r
            except Exception as e:
                last_err = e
                time.sleep(3)
    raise last_err


def parse_date(entry):
    t = entry.get("published_parsed") or entry.get("updated_parsed")
    if t:
        return dt.datetime(*t[:6])
    return None


def entries_from_rss(feed, cutoff):
    r = http_get(feed["rss"], use_proxy=feed.get("proxy", False), timeout=40)
    parsed = feedparser.parse(r.content)
    out = []
    for e in parsed.entries:
        audio = None
        for enc in e.get("enclosures", []):
            if enc.get("href"):
                audio = enc["href"]
                break
        if not audio:
            for link in e.get("links", []):
                if link.get("type", "").startswith("audio"):
                    audio = link.get("href")
                    break
        if not audio:
            continue
        pub = parse_date(e)
        if pub and pub < cutoff:
            continue
        out.append({
            "guid": e.get("id") or audio,
            "title": e.get("title", "Untitled"),
            "audioUrl": audio,
            "pubDate": pub.isoformat() if pub else None,
            "summary": (e.get("summary") or e.get("description") or "")[:2000],
        })
    return out


def entries_from_xiaoyuzhou(feed, cutoff):
    """小宇宙无公开 RSS：播客页抓 episode id 列表，逐集页取标题/音频/发布时间。"""
    r = http_get(feed["url"], use_proxy=feed.get("proxy", False))
    html = r.text
    ids = []
    for m in re.finditer(r"episode/([a-f0-9]{24})", html):
        if m.group(1) not in ids:
            ids.append(m.group(1))
    out = []
    for epid in ids[:6]:  # 只看最近 6 集，够覆盖一周
        try:
            ep = http_get(f"https://www.xiaoyuzhoufm.com/episode/{epid}",
                          use_proxy=feed.get("proxy", False))
            h = ep.text
            title = re.search(r'<meta\s+property="og:title"\s+content="([^"]+)"', h)
            audio = re.search(r'<meta\s+property="og:audio"\s+content="([^"]+)"', h)
            pub = re.search(r'"datePublished"\s*:\s*"([^"]+)"', h)
            if not audio:
                continue
            pub_dt = None
            if pub:
                try:
                    pub_dt = dt.datetime.fromisoformat(pub.group(1).replace("Z", "+00:00")).replace(tzinfo=None)
                except ValueError:
                    pass
            if pub_dt and pub_dt < cutoff:
                continue
            out.append({
                "guid": epid,
                "title": title.group(1) if title else epid,
                "audioUrl": audio.group(1).replace("&amp;", "&"),
                "pubDate": pub_dt.isoformat() if pub_dt else None,
            })
        except Exception as e:
            log(f"  ⚠️ 小宇宙单集页抓取失败 {epid}: {e}")
    return out


def load_state():
    if os.path.exists(STATE_FILE):
        with open(STATE_FILE, encoding="utf-8") as f:
            return json.load(f)
    return {"processed": {}}


def save_state(state):
    tmp = STATE_FILE + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(state, f, ensure_ascii=False, indent=2)
    os.replace(tmp, STATE_FILE)


def api_post(path, body):
    r = requests.post(API + path, json=body, timeout=30)
    r.raise_for_status()
    data = r.json()
    if not data.get("success"):
        raise RuntimeError(f"API 错误: {data}")
    return data


def api_get(path):
    r = requests.get(API + path, timeout=30)
    r.raise_for_status()
    return r.json()


def wait_task(task_id):
    deadline = time.time() + TASK_TIMEOUT
    while time.time() < deadline:
        time.sleep(POLL_INTERVAL)
        st = api_get(f"/api/transcription/status/{task_id}")
        task = st.get("task", {})
        status = task.get("status")
        if status == "completed":
            return task
        if status == "failed":
            raise RuntimeError(f"转录失败: {task.get('error')}")
        log(f"  … {status} {task.get('progress', 0)}%")
    raise TimeoutError("单集处理超时(90分钟)")


def get_exported_files(task_id):
    res = api_get(f"/api/transcription/result/{task_id}")
    return res.get("data", {}).get("exportedFiles", [])


def download_audio(url, use_proxy):
    """下载音频到 server/temp（可走代理）。带重试：部分 CDN（如 swap.fm）连接不稳定。"""
    fname = re.sub(r"[^\w.\-]", "_", url.split("?")[0].rsplit("/", 1)[-1])[:80] or "audio.m4a"
    fname = f"wk_{int(time.time())}_{fname}"
    fpath = os.path.join(ROOT, "server", "temp", fname)
    proxies = {"http": PROXY, "https": PROXY} if use_proxy else None
    last_err = None
    for attempt in range(4):
        try:
            with requests.get(url, headers=UA, timeout=180, proxies=proxies, stream=True) as r:
                r.raise_for_status()
                with open(fpath, "wb") as f:
                    for chunk in r.iter_content(1024 * 256):
                        f.write(chunk)
            return fname
        except Exception as e:
            last_err = e
            log(f"  下载第{attempt + 1}次失败: {type(e).__name__}，10秒后重试")
            time.sleep(10)
    raise last_err


def move_from_unclassified(exported, show_name, out_root):
    """本地文件接口的产物归档在「未分类」，移动到正确节目目录。"""
    target_dir = os.path.join(out_root, show_name)
    os.makedirs(target_dir, exist_ok=True)
    moved = []
    for p in exported:
        if os.sep + "未分类" + os.sep in p and os.path.exists(p):
            dest = os.path.join(target_dir, os.path.basename(p))
            shutil.move(p, dest)
            moved.append(dest)
        else:
            moved.append(p)
    return moved


def process_episode(feed, ep, out_root):
    show = feed["name"]
    if feed.get("proxy"):
        fname = download_audio(ep["audioUrl"], use_proxy=True)
        log(f"  音频已下载(代理): {fname}")
        resp = api_post("/api/transcription/start", {
            "filename": fname,
            "operation": "transcribe_summarize",
            "outputLanguage": "zh",
            "title": ep["title"],
            "showName": show,
        })
        task_id = resp["taskId"]
        wait_task(task_id)
        exported = get_exported_files(task_id)
        exported = move_from_unclassified(exported, show, out_root)
    else:
        resp = api_post("/api/transcription/start-url", {
            "url": ep["audioUrl"],
            "operation": "transcribe_summarize",
            "outputLanguage": "zh",
            "title": ep["title"],
            "showName": show,
        })
        task_id = resp["taskId"]
        wait_task(task_id)
        exported = get_exported_files(task_id)
    return exported


def generate_weekly_report(env, out_root, week_items, week_label):
    """汇总本周各集 _summary，调 LLM 生成行业周报。"""
    api_key = env.get("OPENAI_API_KEY")
    base_url = env.get("OPENAI_BASE_URL", "").rstrip("/")
    model = env.get("OPENAI_MODEL", "gpt-4o-mini")
    if not api_key or not base_url:
        log("⚠️ 缺少 LLM 配置，跳过周报生成")
        return None

    blocks = []
    for item in week_items:
        summary_path = next((p for p in item["files"] if "_summary." in os.path.basename(p)), None)
        if not summary_path or not os.path.exists(summary_path):
            summary_path = next((p for p in item["files"] if p.endswith(".md")), None)
        if not summary_path or not os.path.exists(summary_path):
            continue
        with open(summary_path, encoding="utf-8") as f:
            text = f.read()[:4000]
        blocks.append(f"### [{item['category']}] {item['show']} — {item['title']}\n{text}")
    if not blocks:
        log("本周没有可用纪要，跳过周报")
        return None

    prompt = (
        f"你是一名买方投研助理。以下是 {week_label} 一周精选播客的逐期纪要，覆盖半导体产业链、具身智能、商业航天、"
        "中美关系、中东冲突、油气、宏观与市场、农业产业链八大领域。请生成一份周报，结构如下：\n"
        "1. 本周概览（3-5 条最重要的跨领域信号）\n"
        "2. 分行业要点（按八大领域聚合，每个领域 2-5 条要点，注明出自哪档节目哪期）\n"
        "3. 跨节目共振信号（多档节目同时提到的主题/公司/事件）\n"
        "4. 值得进一步调研的线索清单\n\n"
        "要求：中文、信息密度高、不虚构纪要中没有的内容、标注来源节目。\n\n"
        + "\n\n---\n\n".join(blocks)
    )
    payload = {"model": model, "messages": [{"role": "user", "content": prompt}], "temperature": 0.3}
    if "volces.com" in base_url:  # 方舟接入点关闭深度思考，避免思考耗尽输出预算
        payload["thinking"] = {"type": "disabled"}
    r = requests.post(
        f"{base_url}/chat/completions",
        headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
        json=payload,
        timeout=300,
    )
    r.raise_for_status()
    report = r.json()["choices"][0]["message"]["content"]

    report_dir = os.path.join(out_root, "_周报")
    os.makedirs(report_dir, exist_ok=True)
    report_path = os.path.join(report_dir, f"{week_label}_周报.md")
    header = f"# 播客投研周报 {week_label}\n\n本周处理 {len(week_items)} 期节目：\n"
    for it in week_items:
        header += f"- [{it['category']}] {it['show']} — {it['title']}\n"
    header += "\n---\n\n"
    with open(report_path, "w", encoding="utf-8") as f:
        f.write(header + report)
    return report_path


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--only-feed", help="只跑指定节目")
    parser.add_argument("--max-episodes", type=int, default=0, help="全局最多处理集数(0=不限)")
    parser.add_argument("--days", type=int, default=7, help="回看天数")
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument("--no-report", action="store_true", help="跳过周报生成")
    args = parser.parse_args()

    global LOG_FILE
    log_dir = os.path.join(ROOT, "logs")
    os.makedirs(log_dir, exist_ok=True)
    LOG_FILE = os.path.join(log_dir, f"weekly-{dt.date.today().strftime('%Y%m%d')}.log")

    env = load_env()
    out_root = output_root(env)
    cutoff = dt.datetime.now() - dt.timedelta(days=args.days)
    state = load_state()

    with open(FEEDS_FILE, encoding="utf-8") as f:
        feeds = json.load(f)["feeds"]
    if args.only_feed:
        feeds = [f for f in feeds if f["name"] == args.only_feed]
        if not feeds:
            log(f"未找到节目: {args.only_feed}")
            sys.exit(1)

    log(f"=== 周度转录启动，窗口 {args.days} 天，节目数 {len(feeds)} ===")

    # 1. 收集待处理集
    queue = []
    for feed in feeds:
        try:
            if feed.get("type") == "xiaoyuzhou":
                entries = entries_from_xiaoyuzhou(feed, cutoff)
            else:
                entries = entries_from_rss(feed, cutoff)
            entries.sort(key=lambda e: e["pubDate"] or "", reverse=True)
            if feed.get("cadence") == "daily_cap1":
                entries = entries[:1]
            fresh = [e for e in entries
                     if state["processed"].get(e["guid"], {}).get("status") != "done"
                     and not state["processed"].get(e["guid"], {}).get("status", "").startswith("skipped")]
            # 相关性初筛：省掉"下载音频+90分钟转录"的算力
            kept = []
            for e in fresh:
                # include_all 豁免：该节目每期都转（跳过兴趣词筛选），
                # 但币/链排除词仍生效——豁免相关性，不放行加密内容
                if feed.get("include_all"):
                    kept.append(e)
                    continue
                verdict = classify_episode(e["title"], e.get("summary", ""))
                if verdict == "include":
                    kept.append(e)
                else:
                    reason = "币/链等不关注领域" if verdict == "excluded" else "与关注领域无关"
                    state["processed"][e["guid"]] = {
                        "show": feed["name"], "title": e["title"],
                        "at": dt.datetime.now().isoformat(),
                        "status": f"skipped:{verdict}",
                    }
                    log(f"  ⏭️ 跳过 [{feed['name']}] {e['title']} — {reason}")
            fresh = kept
            log(f"{feed['name']}: 新集 {len(fresh)}/{len(entries)}")
            for e in fresh:
                queue.append((feed, e))
        except Exception as e:
            log(f"⚠️ {feed['name']} 抓取失败: {e}")

    if args.max_episodes:
        queue = queue[: args.max_episodes]
    log(f"待处理: {len(queue)} 集")
    if args.dry_run:
        for feed, e in queue:
            print(f"  [{feed['category']}] {feed['name']} — {e['title']} ({e['pubDate']})")
        return

    # 2. 逐集串行处理（失败后自动重试一轮，间隔5分钟，吸收凌晨网络抖动）
    week_items = []
    pending = list(queue)
    for attempt in (1, 2):
        if attempt == 2:
            if not pending:
                break
            log(f"--- 5 分钟后重试 {len(pending)} 集失败任务 ---")
            time.sleep(300)
        still_failed = []
        for feed, ep in pending:
            log(f"▶ [{feed['name']}] {ep['title']}" + (f"（第{attempt}次尝试）" if attempt > 1 else ""))
            try:
                files = process_episode(feed, ep, out_root)
                week_items.append({
                    "show": feed["name"], "category": feed["category"],
                    "title": ep["title"], "files": files,
                })
                state["processed"][ep["guid"]] = {
                    "show": feed["name"], "title": ep["title"],
                    "at": dt.datetime.now().isoformat(), "status": "done",
                }
                log(f"✅ 完成: {ep['title']}")
            except Exception as e:
                state["processed"][ep["guid"]] = {
                    "show": feed["name"], "title": ep["title"],
                    "at": dt.datetime.now().isoformat(), "status": f"failed: {e}",
                }
                log(f"❌ 失败: {ep['title']} — {e}")
                traceback.print_exc()
                still_failed.append((feed, ep))
            save_state(state)  # 每集后立即落盘，崩溃安全
        pending = still_failed

    # 3. 周报
    if not args.no_report and week_items:
        week_label = f"{dt.date.today().isocalendar().year}-W{dt.date.today().isocalendar().week:02d}"
        try:
            path = generate_weekly_report(env, out_root, week_items, week_label)
            if path:
                log(f"📄 周报已生成: {path}")
        except Exception as e:
            log(f"⚠️ 周报生成失败: {e}")

    log(f"=== 完成，成功 {len(week_items)}/{len(queue)} ===")


if __name__ == "__main__":
    main()
