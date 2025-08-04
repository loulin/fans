#!/bin/bash

# 粉丝创作者平台开发环境设置脚本

set -e

echo "🚀 开始设置粉丝创作者平台开发环境..."

# 检查必要的工具
check_tool() {
    if ! command -v $1 &> /dev/null; then
        echo "❌ $1 未安装，请先安装 $1"
        exit 1
    else
        echo "✅ $1 已安装"
    fi
}

echo "📋 检查必要工具..."
check_tool "node"
check_tool "pnpm"
check_tool "docker"
check_tool "docker-compose"

# 检查 Node.js 版本
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js 版本需要 >= 18，当前版本: $(node -v)"
    exit 1
else
    echo "✅ Node.js 版本符合要求: $(node -v)"
fi

# 检查 pnpm 版本
PNPM_VERSION=$(pnpm -v | cut -d'.' -f1)
if [ "$PNPM_VERSION" -lt 8 ]; then
    echo "❌ pnpm 版本需要 >= 8，当前版本: $(pnpm -v)"
    exit 1
else
    echo "✅ pnpm 版本符合要求: $(pnpm -v)"
fi

# 安装依赖
echo "📦 安装项目依赖..."
pnpm install

# 复制环境变量文件
if [ ! -f .env ]; then
    echo "📝 创建环境变量文件..."
    cp .env.example .env
    echo "⚠️  请编辑 .env 文件，填入正确的配置信息"
fi

# 创建 Docker 网络
echo "🐳 创建 Docker 网络..."
docker network create fancreator-dev-network 2>/dev/null || echo "网络已存在"

# 启动开发环境
echo "🔧 启动开发环境..."
docker-compose -f docker-compose.dev.yml up -d postgres redis casdoor

# 等待数据库启动
echo "⏳ 等待数据库启动..."
sleep 10

echo "✅ 开发环境设置完成！"
echo ""
echo "🎯 下一步操作："
echo "1. 编辑 .env 文件，配置必要的环境变量"
echo "2. 运行 'pnpm run docker:dev' 启动完整开发环境"
echo "3. 访问 http://localhost 查看应用"
echo "4. 访问 http://localhost/admin 查看管理后台"
echo "5. 访问 http://localhost:8000 查看 Casdoor 认证服务"
echo ""
echo "📚 更多信息请查看 README.md"