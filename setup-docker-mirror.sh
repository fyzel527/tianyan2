#!/bin/bash
# 配置Docker国内镜像源

set -e

echo "========================================="
echo "配置Docker国内镜像加速"
echo "========================================="
echo ""

DAEMON_JSON="/etc/docker/daemon.json"
SUDO_PASSWORD="Evolution!@345"

# 备份原配置
if [ -f "$DAEMON_JSON" ]; then
  echo "📦 备份原配置文件..."
  echo "$SUDO_PASSWORD" | sudo -S cp "$DAEMON_JSON" "${DAEMON_JSON}.backup.$(date +%Y%m%d_%H%M%S)"
fi

# 创建新的daemon.json配置
echo "📝 写入Docker镜像加速配置..."
echo "$SUDO_PASSWORD" | sudo -S tee "$DAEMON_JSON" > /dev/null << 'EOF'
{
  "registry-mirrors": [
    "https://docker.m.daocloud.io",
    "https://docker.1panel.live",
    "https://hub.rat.dev",
    "https://docker.chenby.cn",
    "https://docker.rainbond.cc"
  ],
  "log-driver": "json-file",
  "log-opts": {
    "max-size": "10m",
    "max-file": "3"
  }
}
EOF

echo ""
echo "✅ 配置文件已更新"
echo ""
cat "$DAEMON_JSON"

# 重启Docker服务
echo ""
echo "🔄 重启Docker服务..."
echo "$SUDO_PASSWORD" | sudo -S systemctl restart docker

# 等待Docker服务启动
echo "⏳ 等待Docker服务启动..."
sleep 5

# 验证Docker服务状态
echo ""
echo "📊 Docker服务状态:"
echo "$SUDO_PASSWORD" | sudo -S systemctl status docker --no-pager | head -20

# 验证镜像加速是否生效
echo ""
echo "🔍 验证镜像加速配置:"
docker info | grep -A 5 "Registry Mirrors"

echo ""
echo "========================================="
echo "✅ Docker镜像加速配置完成！"
echo "========================================="
echo ""
echo "现在可以重新运行: ./server-deploy.sh"
echo ""
