#!/bin/bash
set -e

echo "=== 部署修复后的前端到算力服务器 ==="

SERVER="fyah@114.246.204.135"
PORT="223"
PASSWORD="evolution1,"
DEPLOY_DIR="/home/fyah/frontend"

echo "1. 上传部署包..."
sshpass -p "$PASSWORD" scp -P $PORT engineering-frontend-cameras-fix.tar.gz $SERVER:/tmp/

echo "2. 在服务器上部署..."
sshpass -p "$PASSWORD" ssh -p $PORT $SERVER << 'ENDSSH'
set -e

# 创建部署目录
mkdir -p /home/fyah/frontend
cd /home/fyah/frontend

# 解压
tar -xzf /tmp/engineering-frontend-cameras-fix.tar.gz

# 创建docker-compose.yml
cat > docker-compose.yml << 'EOFCOMPOSE'
version: '3.8'

services:
  frontend:
    build:
      context: .
      dockerfile: Dockerfile
    container_name: tianyan_frontend
    ports:
      - "3003:3000"
    restart: unless-stopped
    environment:
      - NODE_ENV=production
      - NUXT_HOST=0.0.0.0
      - NUXT_PORT=3000
EOFCOMPOSE

# 停止旧容器并启动新容器
docker-compose down 2>/dev/null || true
docker-compose build
docker-compose up -d

echo "=== 部署完成 ==="
docker-compose ps

ENDSSH

echo "=== 部署成功！==="
