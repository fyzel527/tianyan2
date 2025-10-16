#!/bin/bash

# 华电天眼项目 - 前端自动化部署脚本

set -e  # 遇到错误立即退出

# 配置变量
SERVER_USER="fyah"
SERVER_HOST="192.168.31.105"
SERVER_PASSWORD="Evolution1,"
SUDO_PASSWORD="Evolution!@345"
LOCAL_PROJECT_DIR="/Users/fyzel/Documents/华电科工/华电集团/天眼项目二期/engineering-management-platform-vue"

echo "=========================================="
echo "华电天眼项目 - 前端自动化部署"
echo "=========================================="

# 步骤 1: 导出并压缩 Docker 镜像
echo ""
echo "[1/5] 导出并压缩 Docker 镜像..."
cd "$LOCAL_PROJECT_DIR"
docker save engineering-management-platform-vue-frontend:latest | gzip > /tmp/frontend.tar.gz
FILESIZE=$(ls -lh /tmp/frontend.tar.gz | awk '{print $5}')
echo "✅ 镜像已导出并压缩: $FILESIZE"

# 步骤 2: 传输镜像到服务器
echo ""
echo "[2/5] 传输镜像到服务器 ($SERVER_HOST)..."
sshpass -p "$SERVER_PASSWORD" scp -o StrictHostKeyChecking=no \
  /tmp/frontend.tar.gz $SERVER_USER@$SERVER_HOST:/tmp/
echo "✅ 镜像传输完成"

# 步骤 3: 在服务器上导入镜像并部署
echo ""
echo "[3/5] 在服务器上部署容器..."
sshpass -p "$SERVER_PASSWORD" ssh -o StrictHostKeyChecking=no \
  $SERVER_USER@$SERVER_HOST << EOF
echo "正在导入 Docker 镜像..."
gunzip -c /tmp/frontend.tar.gz | echo $SUDO_PASSWORD | sudo -S docker load

echo ""
echo "停止旧容器..."
echo $SUDO_PASSWORD | sudo -S docker stop tianyan_frontend 2>/dev/null || true
echo $SUDO_PASSWORD | sudo -S docker rm tianyan_frontend 2>/dev/null || true

echo ""
echo "启动新容器..."
echo $SUDO_PASSWORD | sudo -S docker run -d \
  --name tianyan_frontend \
  --restart unless-stopped \
  -p 3000:3000 \
  -e NODE_ENV=production \
  -e API_BASE_URL=http://localhost:8765 \
  engineering-management-platform-vue-frontend:latest

echo ""
echo "✅ 容器已启动"
EOF

# 步骤 4: 等待服务就绪并验证
echo ""
echo "[4/5] 等待服务就绪..."
sleep 8

echo ""
echo "[5/5] 验证部署..."
sshpass -p "$SERVER_PASSWORD" ssh -o StrictHostKeyChecking=no \
  $SERVER_USER@$SERVER_HOST << EOF
echo "容器状态:"
echo $SUDO_PASSWORD | sudo -S docker ps | grep tianyan_frontend || echo "⚠️  容器未找到"

echo ""
echo "测试前端服务..."
curl -s -o /dev/null -w "HTTP Status: %{http_code}\n" http://localhost:3000/ 2>&1 || echo "⚠️  服务暂未就绪"

echo ""
echo "容器日志 (最近 15 行):"
echo $SUDO_PASSWORD | sudo -S docker logs --tail 15 tianyan_frontend
EOF

# 清理本地临时文件
echo ""
echo "清理本地临时文件..."
rm -f /tmp/frontend.tar.gz

echo ""
echo "=========================================="
echo "✅ 部署完成!"
echo "=========================================="
echo ""
echo "📍 前端服务地址: http://$SERVER_HOST:3000"
echo ""
echo "📋 常用命令:"
echo "  查看日志: ssh $SERVER_USER@$SERVER_HOST 'sudo docker logs -f tianyan_frontend'"
echo "  重启服务: ssh $SERVER_USER@$SERVER_HOST 'sudo docker restart tianyan_frontend'"
echo "  停止服务: ssh $SERVER_USER@$SERVER_HOST 'sudo docker stop tianyan_frontend'"
echo "  容器状态: ssh $SERVER_USER@$SERVER_HOST 'sudo docker ps | grep tianyan_frontend'"
echo ""
