#!/usr/bin/env bash
# Build next-dev-tools-mcp image and push to Aliyun registry (always linux/amd64 for cross-build on ARM).
# Usage: ./scripts/docker-build-push-mcp.sh <version>
# Example: ./scripts/docker-build-push-mcp.sh 1.0.5
# Login first: docker login registry.cn-beijing.aliyuncs.com

set -euo pipefail

if [[ $# -lt 1 ]] || [[ -z "${1// }" ]]; then
  echo "用法: $0 <版本号>" >&2
  echo "示例: $0 1.0.5" >&2
  exit 1
fi

VERSION="$1"
REGISTRY="registry.cn-beijing.aliyuncs.com"
NAMESPACE_IMAGE="zdwork/next-dev-tools-mcp"
FULL_IMAGE="${REGISTRY}/${NAMESPACE_IMAGE}:${VERSION}"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
MCP_ROOT="${REPO_ROOT}/mcp-server"
cd "${MCP_ROOT}"

if ! docker buildx version >/dev/null 2>&1; then
  echo "错误: 未找到 docker buildx，请升级 Docker 或安装 buildx。" >&2
  exit 1
fi

echo "镜像: ${FULL_IMAGE}"
echo '目标平台: linux/amd64（即 x86_64；ARM Mac 上也会交叉构建出 x86 镜像）'
echo "构建上下文: ${MCP_ROOT}"

docker buildx build \
  --platform linux/amd64 \
  -f "${MCP_ROOT}/Dockerfile" \
  -t "${FULL_IMAGE}" \
  --push \
  "${MCP_ROOT}"

echo "已推送: ${FULL_IMAGE}"
