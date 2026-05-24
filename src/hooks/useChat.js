import { useCallback, useState } from 'react'
import {
  getQuickActions,
  getWelcomeMessage,
  processMessage,
} from '../utils/chatEngine.js'

const TYPING_DELAY_MS = 1200

function createMessage(text, sender) {
  return {
    id: crypto.randomUUID(),
    text,
    sender,
    timestamp: new Date(),
  }
}

export function useChat() {
  const [messages, setMessages] = useState(() => [
    createMessage(getWelcomeMessage(), 'bot'),
  ])
  const [isTyping, setIsTyping] = useState(false)

  const sendMessage = useCallback(async (text) => {
    const trimmedText = text.trim()
    if (!trimmedText || isTyping) return

    setMessages((prev) => [...prev, createMessage(trimmedText, 'user')])
    setIsTyping(true)

    await new Promise((resolve) => setTimeout(resolve, TYPING_DELAY_MS))

    const response = processMessage(trimmedText)
    setMessages((prev) => [...prev, createMessage(response, 'bot')])
    setIsTyping(false)
  }, [isTyping])

  const quickActions = getQuickActions()

  return {
    messages,
    isTyping,
    sendMessage,
    quickActions,
    showQuickActions: messages.length === 1 && !isTyping,
  }
}
