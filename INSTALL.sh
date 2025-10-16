#!/bin/bash

echo "🚀 Vue项目安装脚本"
echo "=================="

# 检测包管理器
if command -v pnpm &> /dev/null; then
    echo "✓ 检测到 pnpm"
    pnpm install && pnpm dev
elif command -v yarn &> /dev/null; then
    echo "✓ 检测到 yarn"
    yarn install && yarn dev
else
    echo "✓ 使用 npm"

    # 修复npm权限
    echo "修复npm缓存权限..."
    sudo chown -R $(whoami) ~/.npm 2>/dev/null || echo "权限修复跳过"

    # 安装依赖
    npm install --legacy-peer-deps

    # 启动开发服务器
    npm run dev
fi
