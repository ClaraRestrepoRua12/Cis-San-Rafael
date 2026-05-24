import { useEffect, useRef } from 'react'
import { ChatMessage } from '../ChatMessage/ChatMessage.jsx'
import { TypingIndicator } from '../TypingIndicator/TypingIndicator.jsx'

export function ChatMessages({ messages, isTyping }) {
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isTyping])

  return (
    <div className="chat-messages" role="log" aria-live="polite" aria-relevant="additions">
      {messages.map((message) => (
        <ChatMessage key={message.id} message={message} />
      ))}
      {isTyping && <TypingIndicator />}
      <div ref={bottomRef} />
    </div>
  )
}
