import Result from '../../utils/Result.js'
import ErrorHandler from '../../utils/ErrorHandler.js'

class AnthropicProvider {
  async testConnection(apiKey) {
    // Test with a simple request
    return this.generateStory(
      'Test connection', 
      '', 
      { 
        apiKey, 
        model: 'claude-3-5-sonnet-latest', 
        temperature: 0.7 
      }
    ).then(result => {
      if (result.isSuccess) {
        return Result.success({ connected: true })
      }
      return result
    })
  }

  async getModels(apiKey) {
    const response = await this.makeRequest('https://api.anthropic.com/v1/models', {
      headers: {
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01'
      }
    }, 'Anthropic get models')

    if (!response.isSuccess) {
      return response
    }

    // Extract model IDs from response
    const models = response.data.data
      .map(model => model.id)
      .sort((a, b) => {
        // Sort with latest models first
        if (a.includes('latest')) return -1
        if (b.includes('latest')) return 1
        return b.localeCompare(a)
      })

    // Return fetched models or fallback to known models if API returns empty
    return Result.success(models.length > 0 ? models : [
      'claude-3-5-sonnet-latest',
      'claude-3-5-sonnet-20241022',
      'claude-3-5-haiku-latest',
      'claude-3-5-haiku-20241022',
      'claude-3-opus-latest',
      'claude-3-opus-20240229'
    ])
  }

  async generateStory(prompt, context, config) {
    return this.makeRequest('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': config.apiKey,
        'Content-Type': 'application/json',
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: config.model || 'claude-3-5-sonnet-latest',
        max_tokens: 1000,
        temperature: config.temperature || 0.7,
        system: 'You are a creative storyteller for a text adventure game. Always respond with valid JSON containing "text" and "choices" fields.',
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ]
      })
    }, 'Anthropic generate story').then(response => {
      if (!response.isSuccess) {
        return response
      }

      const content = response.data.content[0].text
      return this.parseStoryResponse(content, 'anthropic', config.model)
    })
  }

  async makeRequest(url, options, context) {
    return ErrorHandler.withErrorHandling(async () => {
      const response = await fetch(url, options)
      
      if (!response.ok) {
        const errorText = await response.text()
        throw new Error(`Anthropic API error (${response.status}): ${errorText}`)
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

export default AnthropicProvider