#!/bin/bash
# Hexo 环境启动脚本
# 使用方式: source hexo.sh
# 之后直接敲 hexo 命令即可
export PATH="/Users/yuhaozhe/Desktop/Blog/Blogs/hexo/.node/bin:$PATH"
echo "✓ Hexo 环境已就绪 (v$(hexo --version 2>/dev/null | grep 'hexo:' | head -1))"
