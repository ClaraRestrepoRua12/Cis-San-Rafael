export function ChatHeader({ nombre, subtitulo }) {
  return (
    <header className="chat-header">
      <div className="chat-header__avatar" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 4.5v15m7.5-7.5h-15"
          />
        </svg>
      </div>
      <div className="chat-header__info">
        <h1 className="chat-header__title">{nombre}</h1>
        <p className="chat-header__subtitle">{subtitulo}</p>
      </div>
      <span className="chat-header__status">
        <span className="chat-header__status-dot" />
        En línea
      </span>
    </header>
  )
}
