let pendingQuestion: string | null = null

export function queueChatQuestion(question: string) {
  pendingQuestion = question.trim()
}

export function takeChatQuestion() {
  const question = pendingQuestion
  pendingQuestion = null
  return question
}
