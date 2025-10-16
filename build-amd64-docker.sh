#!/bin/bash
# 华电天眼项目 - 前端Docker镜像构建脚本 (AMD64架构)

set -e

echo "========================================="
echo "华电天眼项目二期 - 前端Docker镜像构建"
echo "目标架构: linux/amd64"
echo "========================================="
echo ""

# 项目配置
IMAGE_NAME="tianyan-engineering-frontend"
VERSION="1.0.0"
PROJECT_DIR="/Users/fyzel/Documents/华电科工/华电集团/天眼项目二期/engineering-management-platform-vue"

# 切换到项目目录
cd "$PROJECT_DIR"

# 检查是否存在 .output 目录
if [ ! -d ".output" ]; then
  echo "❌ 错误: .output 目录不存在"
  echo "请先运行: npm run build"
  exit 1
fi

# 检查Docker buildx
echo "🔍 检查Docker buildx..."
if ! docker buildx version &> /dev/null; then
  echo "❌ Docker buildx未安装"
  exit 1
fi

# 创建buildx构建器（如果不存在）
if ! docker buildx inspect multiarch &> /dev/null; then
  echo "📦 创建multiarch构建器..."
  docker buildx create --name multiarch --use
  docker buildx inspect --bootstrap
else
  echo "✅ 使用已存在的multiarch构建器"
  docker buildx use multiarch
fi

# 构建AMD64架构的Docker镜像
echo ""
echo "🔨 开始构建AMD64架构的Docker镜像..."
echo "镜像名称: $IMAGE_NAME:$VERSION"
echo ""

docker buildx build \
  --platform linux/amd64 \
  -t $IMAGE_NAME:$VERSION-amd64 \
  -t $IMAGE_NAME:latest-amd64 \
  --load \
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
echo "🎯 下一步操作：导出AMD64镜像"
echo "========================================="
echo ""
echo "docker save $IMAGE_NAME:$VERSION-amd64 | gzip > tianyan-frontend-amd64.tar.gz"
echo "scp tianyan-frontend-amd64.tar.gz fyah@192.168.31.105:/tmp/"
echo ""
echo "在服务器上:"
echo "docker load < /tmp/tianyan-frontend-amd64.tar.gz"
echo "docker run -d --name tianyan_frontend -p 3000:3000 \\"
echo "  -e API_BASE_URL=http://192.168.31.210:8765 \\"
echo "  $IMAGE_NAME:$VERSION-amd64"
echo ""
echo "========================================="
