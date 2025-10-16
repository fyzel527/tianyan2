#!/bin/bash
# 华电天眼项目 - 前端服务器端部署脚本
# 在服务器 192.168.31.105 上执行

set -e

echo "========================================="
echo "华电天眼项目二期 - 前端服务器部署"
echo "========================================="
echo ""

# 配置
IMAGE_NAME="tianyan-engineering-frontend"
VERSION="1.0.0"
CONTAINER_NAME="tianyan_frontend"
API_BASE_URL="http://192.168.31.210:8765"

# 检查是否有旧容器运行在3000端口
echo "🔍 检查端口占用情况..."
OLD_CONTAINER=$(docker ps -a --filter "publish=3000" --format "{{.Names}}" | head -1)

if [ ! -z "$OLD_CONTAINER" ]; then
  echo "⚠️  发现容器 $OLD_CONTAINER 占用3000端口"
  echo "🛑 停止旧容器..."
  docker stop $OLD_CONTAINER 2>/dev/null || true
  docker rm $OLD_CONTAINER 2>/dev/null || true
  echo "✅ 已清理旧容器"
fi

# 删除旧镜像（ARM64版本）
echo ""
echo "🧹 清理旧镜像..."
docker rmi ${IMAGE_NAME}:${VERSION} 2>/dev/null || true
docker rmi ${IMAGE_NAME}:latest 2>/dev/null || true

# 检查是否存在构建文件
if [ ! -d ".output" ]; then
  echo "❌ 错误: .output 目录不存在"
  echo "请确保已上传构建产物"
  exit 1
fi

if [ ! -f "Dockerfile" ]; then
  echo "❌ 错误: Dockerfile 不存在"
  exit 1
fi

# 构建AMD64架构的镜像
echo ""
echo "🔨 开始构建Docker镜像 (AMD64架构)..."
docker build \
  -t ${IMAGE_NAME}:${VERSION} \
  -t ${IMAGE_NAME}:latest \
  --progress=plain \
  .

echo ""
echo "✅ 镜像构建完成！"
docker images | grep ${IMAGE_NAME}

# 运行容器
echo ""
echo "🚀 启动容器..."
docker run -d \
  --name ${CONTAINER_NAME} \
  --restart unless-stopped \
  -p 3000:3000 \
  -e NODE_ENV=production \
  -e API_BASE_URL=${API_BASE_URL} \
  ${IMAGE_NAME}:${VERSION}

# 等待容器启动
echo ""
echo "⏳ 等待容器启动..."
sleep 5

# 检查容器状态
echo ""
echo "📊 容器状态:"
docker ps | grep ${CONTAINER_NAME}

echo ""
echo "📋 容器日志 (前20行):"
docker logs --tail 20 ${CONTAINER_NAME}

echo ""
echo "========================================="
echo "✅ 部署完成！"
echo "========================================="
echo ""
echo "前端访问地址: http://192.168.31.105:3000"
echo "健康检查: http://192.168.31.105:3000/api/health"
echo ""
echo "查看实时日志:"
echo "docker logs -f ${CONTAINER_NAME}"
echo ""
echo "========================================="
