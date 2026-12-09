#!/bin/bash
# Hexo 环境启动脚本
# 使用方式: source hexo.sh
# 之后直接敲 hexo 命令即可

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
export PATH="$SCRIPT_DIR/.node/bin:$PATH"
echo "✓ Hexo 环境已就绪 ($(hexo version 2>/dev/null | grep -m1 '^hexo:'))"
