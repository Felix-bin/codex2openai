# Codex2OpenAI Proxy

A proxy service that wraps the OpenAI Codex CLI into a standard OpenAI Chat Completions API. It listens on a specified port, receives OpenAI-formatted requests, converts them into `codex exec` commands, and returns OpenAI-compliant JSON responses.

[中文说明](README_CN.md)

---

### Features

- **OpenAI Compatible**: Supports the `/v1/chat/completions` endpoint.
- **Context Integration**: Automatically consolidates `messages` history into the prompt to support multi-turn conversations.
- **Docker Support**: Pre-configured Dockerfile and docker-compose for one-click deployment.
- **Optimized Performance**: Uses `ca-certificates` and pre-installs Codex in Docker for enhanced reliability.
- **Mirror Speedup**: Uses `npmmirror` for faster image builds in restricted network environments.

### Quick Start

#### Option 1: Run Locally (Requires Node.js)

> [!NOTE]
> This mode requires the `@openai/codex` CLI to be installed globally on your machine: `npm install -g @openai/codex`.
> If you don't set environment variables, the gateway will automatically use your local `~/.codex/config.toml` settings.

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Set environment variables**:
   Set `OPENAI_API_KEY` and optionally `OPENAI_BASE_URL` in your terminal.

3. **Start the gateway**:
   ```bash
   node codex-gateway.js
   ```

#### Option 2: Run with Docker (Recommended)

**Prerequisites**: [Docker](https://www.docker.com/) and [Docker Compose](https://docs.docker.com/compose/)

1. **Configure Environment Variables**:
   Create a `.env` file in the project root:
   ```env
   OPENAI_API_KEY=YOUR_API_KEY
   OPENAI_BASE_URL= your proxy URL
   PROXY_PORT=3000
   ```

2. **Start Service**:
   ```bash
   docker-compose up -d --build
   ```

#### API Usage Example (cURL)

```bash
curl http://localhost:3000/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{
    "messages": [
      {"role": "user", "content": "What is the highest mountain?"},
      {"role": "assistant", "content": "Mount Everest is the highest mountain on Earth."},
      {"role": "user", "content": "What about the second one?"}
    ],
    "model": "gpt-4"
  }'
```

### Configuration Tokens

| Variable | Description | Default |
| :--- | :--- | :--- |
| `OPENAI_API_KEY` | Your OpenAI API Key (Required) | None |
| `OPENAI_BASE_URL` | Base URL for the Codex backend | `https://api.openai.com/v1` |
| `PROXY_PORT` | Port the proxy listens on | `3000` |

### Notes
- **Streaming**: Currently, `stream: true` is not supported (responses are generated at once).
- **Security**: Do not expose this proxy publicly without adding authentication logic.

### License
MIT
