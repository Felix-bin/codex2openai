# Codex2OpenAI Proxy

这是一个将 OpenAI Codex CLI 接口封装为标准 OpenAI Chat Completions API 的代理服务。它监听指定的端口，接收 OpenAI 格式的请求，并将其转换为 `codex exec` 命令执行，最后返回符合 OpenAI 规范的 JSON 响应。

[English Version](README.md)

---

### 特性

- **OpenAI 兼容**: 支持 `/v1/chat/completions` 端点。
- **上下文整合**: 自动将 `messages` 历史整合进 Prompt，支持多轮对话。
- **Docker 支持**: 提供 Dockerfile 和 docker-compose 配置，支持一键部署。


### 快速开始

#### 方式一：本地直接运行 (需要 Node.js)

> [!NOTE]
> 此模式要求你的本地环境已安装 `@openai/codex` 命令行工具：`npm install -g @openai/codex`。
> 如果你没有在终端设置环境变量，网关将自动读取并使用你本地的 `~/.codex/config.toml` 配置。

1. **安装依赖**:
   ```bash
   npm install
   ```

2. **设置环境变量**:
   在终端中设置 `OPENAI_API_KEY`，可选设置 `OPENAI_BASE_URL`。

3. **启动网关**:
   ```bash
   node codex-gateway.js
   ```

#### 方式二：使用 Docker 部署 (推荐)

**前提条件**：[Docker](https://www.docker.com/) 和 [Docker Compose](https://docs.docker.com/compose/)

1. **配置环境变量**:
   在项目根目录创建一个 `.env` 文件：
   ```env
   OPENAI_API_KEY=你的_API_KEY
   OPENAI_BASE_URL=你的代理地址
   PROXY_PORT=3000
   ```

2. **一键启动**:
   ```bash
   docker-compose up -d --build
   ```

#### API 使用示例 (cURL)

```bash
curl http://localhost:3000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{
    "messages": [
      {"role": "user", "content": "哪座山世界最高？"},
      {"role": "assistant", "content": "珠穆朗玛峰是地球上最高的山峰。"},
      {"role": "user", "content": "那第二高呢？"}
    ],
    "model": "gpt-4"
  }'
```

### 配置项说明

| 变量 | 描述 | 默认值 |
| :--- | :--- | :--- |
| `OPENAI_API_KEY` | 你的 OpenAI API 密钥 (必须) | 无 |
| `OPENAI_BASE_URL` | Codex 后端的 API 基础地址 | `https://api.openai.com/v1` |
| `PROXY_PORT` | 代理服务器监听的端口 | `3000` |

### 注意事项
- **流式输出**: 目前暂不支持 `stream: true`（响应是一次性生成的）。
- **安全性**: 确保不要在没有身份验证逻辑的情况下公开暴露此代理。

### 许可证
MIT
