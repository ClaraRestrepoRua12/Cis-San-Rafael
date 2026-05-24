export function QuickActions({ actions, onSelect, disabled }) {
  return (
    <div className="quick-actions">
      {actions.map((action) => (
        <button
          key={action.id}
          type="button"
          className="quick-actions__btn"
          onClick={() => onSelect(action.mensaje)}
          disabled={disabled}
        >
          {action.label}
        </button>
      ))}
    </div>
  )
}
