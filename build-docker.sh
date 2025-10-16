#!/bin/bash
# 华电天眼项目 - 前端Docker镜像构建脚本

set -e

echo "========================================="
echo "华电天眼项目二期 - 前端Docker镜像构建"
echo "========================================="
echo ""

# 项目配置
IMAGE_NAME="tianyan-engineering-frontend"
VERSION="1.0.0"
PROJECT_DIR="/Users/fyzel/Documents/华电科工/华电集团/天眼项目二期/engineering-management-platform-vue"

# 切换到项目目录
cd "$PROJECT_DIR"

# 清理旧的构建产物
echo "📦 清理旧的构建产物..."
rm -rf .output 2>/dev/null || true
rm -rf .nuxt 2>/dev/null || true

# 构建Docker镜像
echo ""
echo "🔨 开始构建Docker镜像..."
echo "镜像名称: $IMAGE_NAME:$VERSION"
echo ""

docker build \
  -t $IMAGE_NAME:$VERSION \
  -t $IMAGE_NAME:latest \
  --progress=plain \
  .

echo ""
echo "✅ Docker镜像构建完成！"
echo ""

# 显示镜像信息
echo "📊 镜像信息:"
docker images | grep $IMAGE_NAME

echo ""
echo "========================================="
echo "🎯 下一步操作："
echo "========================================="
echo ""
echo "1️⃣  导出镜像（用于上传到服务器）:"
echo "   docker save $IMAGE_NAME:$VERSION | gzip > tianyan-frontend.tar.gz"
echo ""
echo "2️⃣  上传到服务器:"
echo "   scp tianyan-frontend.tar.gz fyah@192.168.31.105:/tmp/"
echo ""
echo "3️⃣  在服务器上导入并运行:"
echo "   ssh fyah@192.168.31.105"
echo "   docker load < /tmp/tianyan-frontend.tar.gz"
echo "   docker run -d --name tianyan_frontend -p 3000:3000 -e API_BASE_URL=http://192.168.31.210:8765 $IMAGE_NAME:$VERSION"
echo ""
echo "或者使用 docker-compose:"
echo "   docker-compose up -d"
echo ""
echo "========================================="
