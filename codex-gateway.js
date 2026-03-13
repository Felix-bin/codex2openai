const express = require('express');
const bodyParser = require('body-parser');
const { spawn } = require('child_process');

const app = express();
const port = process.env.PROXY_PORT || 3000;

// Middleware
app.use(bodyParser.json());

/**
 * 封装 Codex CLI 调用
 * @param {Object} options - 调用参数
 * @returns {Promise<string>} - Codex 的输出内容
 */
function runCodex(prompt) {
    return new Promise((resolve, reject) => {
        let output = '';
        let errorOutput = '';

        // 设置环境变量
        const env = { ...process.env };
        
        // 只有当环境变量存在时才显式设置，否则允许 Codex CLI 回退到本地 config.toml 配置
        if (process.env.OPENAI_API_KEY) {
            env.OPENAI_API_KEY = process.env.OPENAI_API_KEY;
            env.CODEX_API_KEY = process.env.OPENAI_API_KEY;
        }
        if (process.env.OPENAI_BASE_URL) {
            env.OPENAI_BASE_URL = process.env.OPENAI_BASE_URL;
            env.OPENAI_API_BASE = process.env.OPENAI_BASE_URL;
        }

        // 直接调用全局安装的 codex，禁用 shell: true 以避免特殊字符（如换行、引号）导致的语法错误
        const child = spawn('codex', ['exec', '--skip-git-repo-check', '--ephemeral', prompt], { env, shell: false });

        child.stdout.on('data', (data) => {
            output += data.toString();
        });

        child.stderr.on('data', (data) => {
            errorOutput += data.toString();
        });

        child.on('close', (code) => {
            if (code === 0) {
                // 清理 Codex 输出中可能存在的调试信息/横线等
                // Codex 输出通常包含 --- 的分隔符，我们需要提取对话部分
                const parts = output.split('---');
                let cleanOutput = parts[parts.length - 1].trim();
                
                // 进一步清理可能的 "tokens used" 等末尾信息
                cleanOutput = cleanOutput.replace(/\n?tokens used[\s\S]*$/, '').trim();
                
                resolve(cleanOutput);
            } else {
                reject(new Error(`Codex 进程退出码: ${code}, 错误输出: ${errorOutput}`));
            }
        });
    });
}

// 适配 OpenAI Chat Completions 规范的端点
app.post('/v1/chat/completions', async (req, res) => {
    const { messages, model, stream } = req.body;

    // 整合历史上下文：将 messages 数组转换为一个统一的聊天 Prompt
    // 格式化为对话形式，如：user: xxx\nassistant: yyy
    const chatPrompt = messages.map(m => `${m.role}: ${m.content}`).join('\n');
    
    console.log(`收到请求 (上下文长度: ${messages.length}, Model: ${model})`);
    if (messages.length > 0) {
        const lastMsgSnippet = messages[messages.length - 1].content.substring(0, 30);
        console.log(`最新消息: "${lastMsgSnippet}${messages[messages.length - 1].content.length > 30 ? '...' : ''}"`);
    }

    try {
        const result = await runCodex(chatPrompt);
        
        // 构造 OpenAI 标准响应格式
        const response = {
            id: 'chatcmpl-' + Math.random().toString(36).substr(2, 9),
            object: 'chat.completion',
            created: Math.floor(Date.now() / 1000),
            model: model || 'gpt-5.4',
            choices: [
                {
                    index: 0,
                    message: {
                        role: 'assistant',
                        content: result
                    },
                    finish_reason: 'stop'
                }
            ],
            usage: {
                prompt_tokens: 0,
                completion_tokens: 0,
                total_tokens: 0
            }
        };

        res.json(response);
    } catch (error) {
        console.error("Codex 调用失败:", error.message);
        res.status(500).json({ 
            error: {
                message: error.message,
                type: "codex_invocation_error"
            }
        });
    }
});

app.listen(port, () => {
    console.log(`OpenAI 兼容网关已在 http://localhost:${port} 启动`);
    console.log(`接口地址: http://localhost:${port}/v1/chat/completions`);
});
