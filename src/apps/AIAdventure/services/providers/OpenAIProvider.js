import Result from '../../utils/Result.js'
import ErrorHandler from '../../utils/ErrorHandler.js'

class OpenAIProvider {
  async testConnection(apiKey) {
    return this.makeRequest('https://api.openai.com/v1/models', {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      }
    }, 'OpenAI connection test')
  }

  async getModels(apiKey) {
    const response = await this.makeRequest('https://api.openai.com/v1/models', {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      }
    }, 'OpenAI get models')

    if (!response.isSuccess) {
      return response
    }

    const models = response.data.data
      .filter(model => model.id.includes('gpt') || model.id.includes('o1'))
      .map(model => model.id)
      .sort()

    return Result.success(models.length > 0 ? models : ['gpt-4o', 'gpt-4', 'gpt-3.5-turbo'])
  }

  async generateStory(prompt, context, config) {
    const response = await this.makeRequest('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${config.apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: config.model,
        messages: [
          {
            role: 'system',
            content: 'You are a creative storyteller for a text adventure game. Always respond with valid JSON containing "text" and "choices" fields.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: config.temperature || 0.7,
        max_tokens: 1000,
        response_format: { type: "json_object" }
      })
    }, 'OpenAI generate story')

    if (!response.isSuccess) {
      return response
    }

    const content = response.data.choices[0].message.content
    return this.parseStoryResponse(content, 'openai', config.model)
  }

  async makeRequest(url, options, context) {
    return ErrorHandler.withErrorHandling(async () => {
      const response = await fetch(url, options)
      
      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`OpenAI API error (${response.status}): ${errorText}`)
      }

      const data = await response.json()
      return Result.success(data)
    }, context)
  }

  parseStoryResponse(content, provider, model) {
    try {
      const parsed = JSON.parse(content)
      return Result.success({
        ...parsed,
        provider,
        model
      })
    } catch (_error) {
      // Fallback for non-JSON responses
      return Result.success({
        text: content,
        choices: ["Continue the adventure", "Explore further", "Rest and think", "Look around"],
        provider,
        model
      })
    }
  }
}

export default OpenAIProvider