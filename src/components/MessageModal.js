import { useEffect, useRef, useState } from "react";
import { Send } from "lucide-react";
import Dialog from "./Dialog";
const quick = [
  "Is this still available?",
  "Can we meet today?",
  "Is the price flexible?",
];
export default function MessageModal({
  feedback,
  item,
  thread,
  user,
  onClose,
  run,
  afterSend,
}) {
  const [text, setText] = useState(""),
    [busy, setBusy] = useState(false);
  const list = useRef();
  const last = thread?.last;
  const address = thread?.other || item.owner;
  const reply = thread?.messages.find((m) => m.sender === address);
  useEffect(() => {
    if (list.current) list.current.scrollTop = list.current.scrollHeight;
  }, [last]);
  const unread = thread?.unread.join(",") || "";
  useEffect(() => {
    if (unread) run({ type: "read", ids: unread.split(",") });
  }, [unread, run]);
  async function send(e) {
    e.preventDefault();
    if (!text.trim() || busy) return;
    setBusy(true);
    const result = await run({
      type: "message",
      item: item.id,
      recipient: address,
      replyTo: reply?.id,
      body: text,
    });
    if (result) {
      setText("");
      afterSend?.();
    }
    setBusy(false);
  }
  return (
    <Dialog title={item?.title || last.title} onClose={onClose}>
      {feedback}
      <p className="muted">Conversation with {thread?.name || item.seller}</p>
      <div className="history" ref={list} aria-live="polite">
        {thread?.messages.map((m) => (
          <div key={m.id} className={m.sender === user.uid ? "mine" : "theirs"}>
            <small>{m.sender === user.uid ? "You" : m.senderName}</small>
            {m.body}
          </div>
        ))}
      </div>
      {!item || item.status === "sold" ? (
        <p>This listing is no longer available.</p>
      ) : (
        <form onSubmit={send}>
          {!last && (
            <div className="stack">
              {quick.map((q) => (
                <button
                  key={q}
                  className="small"
                  type="button"
                  onClick={() => setText(q)}
                >
                  {q}
                </button>
              ))}
            </div>
          )}
          <label>
            Message
            <textarea
              required
              placeholder="Ask about the item or arrange pickup…"
              rows={3}
              maxLength={1200}
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
          </label>
          <button className="primary" disabled={busy || !text.trim()}>
            <Send size={16} />
            Send message
          </button>
        </form>
      )}
    </Dialog>
  );
}
