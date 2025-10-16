#!/bin/bash
# 部署修复后的前端到算力服务器

set -e

echo "=== 部署修复后的前端到算力服务器 ==="

SERVER="fyah@114.246.204.135"
PORT="223"
PASSWORD="evolution1,"
DEPLOY_DIR="/home/fyah/frontend"

echo "1. 上传部署包..."
sshpass -p "$PASSWORD" scp -P $PORT engineering-frontend-cameras-fix-v2.tar.gz $SERVER:/tmp/

echo "2. 在服务器上部署..."
sshpass -p "$PASSWORD" ssh -p $PORT $SERVER << 'ENDSSH'
set -e

cd /home/fyah/frontend

# 解压新文件
tar -xzf /tmp/engineering-frontend-cameras-fix-v2.tar.gz

# 停止并删除旧容器和镜像
docker-compose down
docker rmi frontend_frontend 2>/dev/null || true

# 重新构建镜像(强制无缓存)
docker-compose build --no-cache

# 启动容器
docker-compose up -d

echo "=== 部署完成 ==="
docker ps | grep frontend

ENDSSH

echo "3. 等待容器启动..."
sleep 10

echo "4. 验证部署..."
curl -s http://114.246.204.135:3003/ | head -20

echo ""
echo "=== 部署完成！==="
echo "前端地址: http://114.246.204.135:3003"
echo "请清除浏览器缓存后访问"
