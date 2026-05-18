#!/bin/bash
set -e

# Validate arguments
if [ -z "$1" ]; then
  echo "❌ 用法: bash $0 <镜像版本号>"
  exit 1
fi

VERSION="$1"
IMAGE="registry.cn-beijing.aliyuncs.com/zdwork/svc-next-dev-tools-mcp:${VERSION}"
OLD_CONTAINER="svc-next-dev-tools-mcp"
NEW_CONTAINER="svc-next-dev-tools-mcp-new"

echo "🚀 开始升级 MCP Server (next-dev-tools-mcp) 到版本: ${VERSION}"
echo "=============================================="

# Pull new image
echo "📦 拉取镜像: ${IMAGE}"
docker pull "$IMAGE"

# Remove old temporary container
if [ "$(docker ps -aq -f name=${NEW_CONTAINER})" ]; then
  echo "🧹 清理旧的临时容器: ${NEW_CONTAINER}"
  docker stop "${NEW_CONTAINER}" >/dev/null 2>&1 || true
  docker rm "${NEW_CONTAINER}" >/dev/null 2>&1 || true
fi

# Start new version in a test container
echo "🧩 启动新版本测试容器: ${NEW_CONTAINER}"
docker run -d --network main \
  --name "${NEW_CONTAINER}" \
  -v /etc/localtime:/etc/localtime:ro \
  -e MCP_BASE_URL=http://localhost:8080 \
  "$IMAGE"

# Wait 5s and check container status
echo "⏳ 等待新版本容器启动中..."
sleep 5

NEW_RUNNING=$(docker inspect -f '{{.State.Running}}' "${NEW_CONTAINER}" 2>/dev/null || echo "false")

if [ "$NEW_RUNNING" != "true" ]; then
  echo "❌ 新版本容器启动失败，请检查日志："
  docker logs "${NEW_CONTAINER}"
  exit 1
fi

echo "✅ 新版本容器运行正常！"

# Stop and remove old container
if [ "$(docker ps -aq -f name=${OLD_CONTAINER})" ]; then
  echo "🛑 停止旧容器: ${OLD_CONTAINER}"
  docker stop "${OLD_CONTAINER}" >/dev/null 2>&1 || true
  echo "🧹 删除旧容器: ${OLD_CONTAINER}"
  docker rm "${OLD_CONTAINER}" >/dev/null 2>&1 || true
fi

# Start production container with auto-restart
echo "🚀 启动新版本正式容器: ${OLD_CONTAINER} (自动重启启用)"
docker run -d --network main --restart=always \
  --name "${OLD_CONTAINER}" \
  -v /etc/localtime:/etc/localtime:ro \
  -e MCP_BASE_URL=http://localhost:8080 \
  "$IMAGE"

# Gracefully stop and remove temporary container
echo "🧹 清理临时容器: ${NEW_CONTAINER}"
docker stop "${NEW_CONTAINER}" >/dev/null 2>&1 || true
docker rm "${NEW_CONTAINER}" >/dev/null 2>&1 || true

echo "🎉 升级完成！当前运行版本: ${VERSION}"
