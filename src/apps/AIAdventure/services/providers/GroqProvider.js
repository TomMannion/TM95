import Result from '../../utils/Result.js'
import ErrorHandler from '../../utils/ErrorHandler.js'

class GroqProvider {
  async testConnection(apiKey) {
    return this.makeRequest('https://api.groq.com/openai/v1/models', {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      }
    }, 'Groq connection test')
  }

  async getModels(apiKey) {
    const response = await this.makeRequest('https://api.groq.com/openai/v1/models', {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      }
    }, 'Groq get models')

    if (!response.isSuccess) {
      return response
    }

    // Filter and sort Groq models
    const models = response.data.data
      .filter(model => {
        const id = model.id.toLowerCase()
        return id.includes('llama') || id.includes('mixtral') || id.includes('gemma')
      })
      .map(model => model.id)
      .sort()

    // Return known models if API doesn't return any
    return Result.success(models.length > 0 ? models : [
      'llama-3.3-70b-versatile',
      'llama-3.1-70b-versatile',
      'llama-3.1-8b-instant',
      'mixtral-8x7b-32768',
      'gemma2-9b-it'
    ])
  }

  async generateStory(prompt, context, config) {
    const response = await this.makeRequest('https://api.groq.com/openai/v1/chat/completions', {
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
    }, 'Groq generate story')

    if (!response.isSuccess) {
      return response
    }

    const content = response.data.choices[0].message.content
    return this.parseStoryResponse(content, 'groq', config.model)
  }

  async makeRequest(url, options, context) {
    return ErrorHandler.withErrorHandling(async () => {
      const response = await fetch(url, options)

      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`Groq API error (${response.status}): ${errorText}`)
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

export default GroqProvider
