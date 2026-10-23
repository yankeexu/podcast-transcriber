#!/bin/bash
# 周度播客转录入口（launchd 每周日 03:30 调用）
set -u
cd "$(dirname "$0")"

# 健康检查：服务不在则拉起
if ! curl -sf --max-time 5 http://localhost:3000/api/health > /dev/null 2>&1; then
  echo "$(date '+%F %T') 服务未运行，启动中…"
  nohup npm start > logs/server-weekly.log 2>&1 &
  for i in $(seq 1 12); do
    sleep 5
    if curl -sf --max-time 5 http://localhost:3000/api/health > /dev/null 2>&1; then
      break
    fi
  done
fi

if ! curl -sf --max-time 5 http://localhost:3000/api/health > /dev/null 2>&1; then
  echo "$(date '+%F %T') 服务启动失败，本周任务中止" >> logs/weekly-error.log
  exit 1
fi

./venv/bin/python pipeline/weekly_runner.py "$@"
