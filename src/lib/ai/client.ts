export type AIProvider = 'openai' | 'anthropic' | 'gemini' | 'google' | 'openrouter' | 'grok';

export interface LLMConfig {
    provider: AIProvider;
    apiKey: string;
    model?: string;
}

export async function callLLM(config: LLMConfig, systemPrompt: string, userPrompt: string) {
    const { provider, apiKey, model } = config;

    switch (provider) {
        case 'openai':
        case 'grok':
        case 'openrouter':
            return callOpenAICompatible(config, systemPrompt, userPrompt);
        case 'gemini':
            return callGemini(config, systemPrompt, userPrompt);
        case 'anthropic':
            return callAnthropic(config, systemPrompt, userPrompt);
        default:
            throw new Error(`Unsupported provider: ${provider}`);
    }
}

async function callOpenAICompatible(config: LLMConfig, systemPrompt: string, userPrompt: string) {
    const baseUrl = config.provider === 'openrouter'
        ? 'https://openrouter.ai/api/v1/chat/completions'
        : config.provider === 'grok'
            ? 'https://api.x.ai/v1/chat/completions'
            : 'https://api.openai.com/v1/chat/completions';

    const defaultModel = config.provider === 'openrouter'
        ? 'meta-llama/llama-3.1-8b-instruct:free'
        : config.provider === 'grok'
            ? 'grok-beta'
            : 'gpt-4o-mini';

    const response = await fetch(baseUrl, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${config.apiKey}`,
            ...(config.provider === 'openrouter' && {
                'HTTP-Referer': window.location.origin,
                'X-Title': 'Antigravity DB'
            })
        },
        body: JSON.stringify({
            model: config.model || defaultModel,
            messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userPrompt }
            ],
            temperature: 0.1,
        })
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Failed to call AI');
    }

    const data = await response.json();
    return data.choices[0].message.content;
}

async function callGemini(config: LLMConfig, systemPrompt: string, userPrompt: string) {
    const modelName = config.model || 'gemini-2.5-flash';
    const baseUrl = `https://generativelanguage.googleapis.com/v1/models/${modelName}:generateContent?key=${config.apiKey}`;

    const response = await fetch(baseUrl, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            contents: [
                {
                    role: 'user',
                    parts: [{ text: `${systemPrompt}\n\nUser Request: ${userPrompt}` }]
                }
            ],
            generationConfig: {
                temperature: 0.1,
            }
        })
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Failed to call Gemini');
    }

    const data = await response.json();
    return data.candidates[0].content.parts[0].text;
}

async function callAnthropic(config: LLMConfig, systemPrompt: string, userPrompt: string) {
    const baseUrl = 'https://api.anthropic.com/v1/messages';

    const response = await fetch(baseUrl, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'x-api-key': config.apiKey,
            'anthropic-version': '2023-06-01',
            'dangerously-allow-browser': 'true' // In a production environment, this should be handled via a proxy
        },
        body: JSON.stringify({
            model: config.model || 'claude-3-5-sonnet-20240620',
            system: systemPrompt,
            messages: [
                { role: 'user', content: userPrompt }
            ],
            max_tokens: 4096,
            temperature: 0.1,
        })
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Failed to call Claude');
    }

    const data = await response.json();
    return data.content[0].text;
}
