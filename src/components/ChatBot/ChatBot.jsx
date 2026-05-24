import { getClinicInfo } from '../../utils/chatEngine.js'
import { useChat } from '../../hooks/useChat.js'
import { ChatHeader } from '../ChatHeader/ChatHeader.jsx'
import { ChatMessages } from '../ChatMessages/ChatMessages.jsx'
import { QuickActions } from '../QuickActions/QuickActions.jsx'
import { ChatInput } from '../ChatInput/ChatInput.jsx'
import './ChatBot.css'

export function ChatBot() {
  const { messages, isTyping, sendMessage, quickActions, showQuickActions } =
    useChat()
  const clinicInfo = getClinicInfo()

  return (
    <div className="chatbot">
      <ChatHeader nombre={clinicInfo.nombre} subtitulo={clinicInfo.subtitulo} />
      <ChatMessages messages={messages} isTyping={isTyping} />
      {showQuickActions && (
        <QuickActions
          actions={quickActions}
          onSelect={sendMessage}
          disabled={isTyping}
        />
      )}
      <ChatInput onSend={sendMessage} disabled={isTyping} />
    </div>
  )
}
