export default function MessagesList({ groups, onSelect }) {
  return (
    <section className="inbox">
      <h1>Inbox</h1>
      <p className="muted">
        {groups.length} {groups.length === 1 ? "conversation" : "conversations"}
      </p>
      {groups.length === 0 ? (
        <p className="empty">
          No messages yet. Open a listing to contact the seller.
        </p>
      ) : (
        groups.map((g) => (
          <button
            className="conversation"
            key={g.id}
            onClick={() => onSelect(g)}
          >
            <div className="avatar">{g.name.slice(0, 1)}</div>
            <div>
              <strong>{g.last.title}</strong>
              <span>
                {g.name} · {g.last.body}
              </span>
            </div>
            {g.unread.length > 0 && (
              <b className="badge">{g.unread.length} new</b>
            )}
          </button>
        ))
      )}
    </section>
  );
}
