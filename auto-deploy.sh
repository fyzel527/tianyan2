#!/bin/bash
# 华电天眼项目 - 前端自动化部署脚本
# 在本地Mac上执行，自动上传并部署到服务器

set -e

echo "========================================="
echo "华电天眼项目二期 - 前端自动化部署"
echo "========================================="
echo ""

# 配置
SERVER_USER="fyah"
SERVER_IP="192.168.31.105"
SERVER_PASSWORD="Evolution1,"
SUDO_PASSWORD="Evolution!@345"
DEPLOY_DIR="/home/fyah/tianyan-frontend"
LOCAL_PACKAGE="frontend-deploy.tar.gz"

# 检查部署包是否存在
if [ ! -f "$LOCAL_PACKAGE" ]; then
  echo "❌ 错误: 部署包 $LOCAL_PACKAGE 不存在"
  echo "请先运行: tar -czf frontend-deploy.tar.gz .output Dockerfile package.json package-lock.json server-deploy.sh docker-compose.yml"
  exit 1
fi

echo "📦 部署包信息:"
ls -lh "$LOCAL_PACKAGE"
echo ""

# 上传部署包到服务器
echo "📤 上传部署包到服务器 $SERVER_IP..."
scp "$LOCAL_PACKAGE" ${SERVER_USER}@${SERVER_IP}:/tmp/

echo ""
echo "🚀 SSH连接到服务器并执行部署..."
ssh ${SERVER_USER}@${SERVER_IP} << 'ENDSSH'
set -e

echo "========================================="
echo "服务器端部署开始"
echo "========================================="
echo ""

# 配置
DEPLOY_DIR="/home/fyah/tianyan-frontend"
SUDO_PASSWORD="Evolution!@345"

# 创建部署目录
echo "📁 创建部署目录..."
mkdir -p "$DEPLOY_DIR"
cd "$DEPLOY_DIR"

# 解压部署包
echo "📦 解压部署包..."
tar -xzf /tmp/frontend-deploy.tar.gz -C "$DEPLOY_DIR"

# 赋予脚本执行权限
chmod +x server-deploy.sh

# 执行部署脚本
echo ""
echo "🚀 开始构建和部署Docker容器..."
./server-deploy.sh

echo ""
echo "========================================="
echo "✅ 服务器端部署完成！"
echo "========================================="

ENDSSH

echo ""
echo "========================================="
echo "✅ 自动化部署完成！"
echo "========================================="
echo ""
echo "前端访问地址: http://192.168.31.105:3000"
echo "健康检查: http://192.168.31.105:3000/api/health"
echo ""
echo "查看容器日志:"
echo "ssh fyah@192.168.31.105"
echo "docker logs -f tianyan_frontend"
echo ""
echo "========================================="
