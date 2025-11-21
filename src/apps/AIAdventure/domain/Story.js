import StorySegment from './StorySegment.js'

/**
 * Represents the complete story of an adventure
 */
class Story {
  constructor(genre, premise, segments = []) {
    this.genre = genre
    this.premise = premise
    this.segments = segments
    this.created = new Date().toISOString()
  }

  static create(genre, premise) {
    return new Story(genre, premise)
  }

  addSegment(text, choices, playerChoice = null) {
    const segment = StorySegment.create(
      text, 
      choices, 
      playerChoice, 
      this.segments.length
    )
    
    this.segments.push(segment)
    return segment
  }

  getCurrentSegment() {
    return this.segments.length > 0 ? this.segments[this.segments.length - 1] : null
  }

  getContextForAI(maxSegments = 5) {
    // Return the last N segments for AI context
    const recentSegments = this.segments.slice(-maxSegments)
    
    let context = `Genre: ${this.genre}\nPremise: ${this.premise}\n\n`
    
    recentSegments.forEach((segment) => {
      context += `Turn ${segment.segmentIndex + 1}:\n${segment.getContextText()}\n\n`
    })
    
    return context.trim()
  }

  getTotalTurns() {
    return this.segments.length
  }

  getLastPlayerChoice() {
    for (let i = this.segments.length - 1; i >= 0; i--) {
      if (this.segments[i].hasPlayerChoice()) {
        return this.segments[i].playerChoice
      }
    }
    return null
  }

  // Get story text without choices for display
  getDisplayText() {
    return this.segments.map(segment => segment.text).join('\n\n')
  }

  // Get full story with choices for saving
  getFullText() {
    return this.segments.map(segment => {
      let text = segment.text
      if (segment.choices && segment.choices.length > 0) {
        text += '\n\nChoices:\n' + segment.choices.map((choice, i) => `${i + 1}. ${choice}`).join('\n')
      }
      if (segment.hasPlayerChoice()) {
        text += `\n\nYou chose: ${segment.playerChoice}`
      }
      return text
    }).join('\n\n---\n\n')
  }

  serialize() {
    return {
      genre: this.genre,
      premise: this.premise,
      segments: this.segments.map(segment => segment.serialize()),
      created: this.created
    }
  }

  static deserialize(data) {
    const segments = (data.segments || []).map(segmentData => 
      StorySegment.deserialize(segmentData)
    )
    
    const story = new Story(data.genre, data.premise, segments)
    
    if (data.created) {
      story.created = data.created
    }
    
    return story
  }

  // Validation
  isValid() {
    return this.genre && 
           this.premise && 
           Array.isArray(this.segments) &&
           this.segments.every(segment => segment instanceof StorySegment)
  }
}

export default Story