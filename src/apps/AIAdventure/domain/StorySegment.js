/**
 * Represents a single segment of the story
 */
class StorySegment {
  constructor(text, choices, playerChoice = null, segmentIndex = 0) {
    this.text = text
    this.choices = choices || []
    this.playerChoice = playerChoice
    this.segmentIndex = segmentIndex
    this.timestamp = new Date().toISOString()
  }

  static create(text, choices, playerChoice = null, segmentIndex = 0) {
    return new StorySegment(text, choices, playerChoice, segmentIndex)
  }

  hasPlayerChoice() {
    return this.playerChoice !== null && this.playerChoice !== undefined
  }

  getContextText() {
    // Return text suitable for AI context
    let context = this.text
    if (this.hasPlayerChoice()) {
      context += `\n\nPlayer chose: ${this.playerChoice}`
    }
    return context
  }

  serialize() {
    return {
      text: this.text,
      choices: this.choices,
      playerChoice: this.playerChoice,
      segmentIndex: this.segmentIndex,
      timestamp: this.timestamp
    }
  }

  static deserialize(data) {
    const segment = new StorySegment(
      data.text,
      data.choices,
      data.playerChoice,
      data.segmentIndex
    )
    
    if (data.timestamp) {
      segment.timestamp = data.timestamp
    }
    
    return segment
  }
}

export default StorySegment