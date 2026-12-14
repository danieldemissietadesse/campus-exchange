"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import {
  Plus,
  Search,
  Heart,
  MessageCircle,
  ArrowRightLeft,
  RotateCcw,
  MapPin,
  ChevronDown,
} from "lucide-react";
import { categories, dollars, filterItems, threads } from "@/lib/market";
import { people, initialState, apply, project } from "@/lib/demo";
import Artwork from "@/components/Artwork";
import Dialog from "@/components/Dialog";
import PostModal from "@/components/PostModal";
import Details, { Save } from "@/components/ListingDetailModal";
import MessagesList from "@/components/MessagesList";
import MessageModal from "@/components/MessageModal";
import ProfileSection from "@/components/ProfileSection";
import dynamic from "next/dynamic";

const Campus = dynamic(() => import("@/components/Campus"), {
  ssr: false,
  loading: () => <p className="empty">Connecting…</p>,
});
export default function HomePage() {
  return process.env.NEXT_PUBLIC_EXCHANGE_MODE === "campus" ? (
    <Campus Marketplace={Marketplace} />
  ) : (
    <Sandbox />
  );
}
const storageKey = "ce-sandbox-v1";
function Sandbox() {
  const [session, setSession] = useState(null),
    [warn, setWarn] = useState("");
  const current = useRef();
  useEffect(() => {
    let data;
    try {
      data = JSON.parse(localStorage.getItem(storageKey));
      if (
        !Array.isArray(data?.items) ||
        !Array.isArray(data?.messages) ||
        !Array.isArray(data?.saves)
      )
        data = null;
    } catch {
      setWarn("Storage unavailable. Changes last until you reload.");
    }
    current.current = data || initialState();
    setSession({ index: 0, data: current.current });
  }, []);
  const persist = useCallback((next, index) => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      setWarn("Storage full or unavailable. Changes last until you reload.");
    }
    current.current = next;
    setSession({ index, data: next });
  }, []);
  const index = session?.index ?? 0,
    user = people[index];
  const dispatch = useCallback(
    async (cmd) => persist(apply(current.current, user, cmd), index),
    [index, user, persist],
  );
  if (!session) return <p className="empty">Opening Campus Exchange…</p>;
  const other = people[1 - index];
  const switchUser = () =>
    setSession({ index: 1 - index, data: current.current });
  return (
    <Marketplace
      key={index}
      user={user}
      data={project(session.data, user.uid)}
      dispatch={dispatch}
      warning={warn}
      demo={{
        switchUser,
        other,
        reset: () => {
          persist(initialState(), 0);
          setWarn("");
        },
      }}
    />
  );
}
function Marketplace({ user, data, dispatch, demo, warning, onExit }) {
  const [tab, setTab] = useState("Browse"),
    [category, setCategory] = useState("All"),
    [q, setQ] = useState(""),
    [sort, setSort] = useState("latest");
  const [modal, setModal] = useState(null),
    [limit, setLimit] = useState(8),
    [error, setError] = useState(""),
    [notice, setNotice] = useState("");
  const [dark, setDark] = useState(false);
  const { items, messages, saved } = data;
  const groups = threads(messages, user.uid),
    unread = groups.reduce((sum, x) => sum + x.unread.length, 0);
  const own = tab === "My listings";
  const feed = items.filter((x) =>
    own
      ? x.owner === user.uid
      : tab === "Saved"
        ? saved.includes(x.id)
        : x.status !== "sold",
  );
  const rows = filterItems(feed, { q, category, sort });
  const item = items.find((x) => x.id === modal?.id);
  const thread = groups.find(
    (g) => g.other === modal?.other && g.last.listing === modal?.id,
  );
  const close = () => {
    setModal(null);
    setError("");
    setNotice("");
  };
  const clear = () => {
    setQ("");
    setSort("latest");
    setCategory("All");
    setLimit(8);
  };
  const go = (t) => {
    close();
    setTab(t);
    clear();
  };
  const run = useCallback(
    async (cmd) => {
      setError("");
      try {
        await dispatch(cmd);
        return true;
      } catch (e) {
        setError(e.message);
        return false;
      }
    },
    [dispatch],
  );
  useEffect(() => {
    try {
      setDark(localStorage.getItem("ce-dark") === "true");
    } catch {}
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);
  function onTheme() {
    setDark(!dark);
    try {
      localStorage.setItem("ce-dark", String(!dark));
    } catch {}
  }
  function chooseTab(t) {
    go(t);
    window.scrollTo(0, 0);
  }
  const feedback = error && (
    <div role="alert" className="error">
      {error}
      <button onClick={() => setError("")}>Dismiss</button>
    </div>
  );
  return (
    <>
      {demo && (
        <div className="ribbon">
          <div className="wrap row between">
            <span>
              Demo{" "}
              <span className="wideOnly">
                · sample listings saved on this device{" "}
              </span>
              · {user.name}
            </span>
            <div className="row">
              <button className="text" onClick={demo.switchUser}>
                <ArrowRightLeft size={14} />
                Switch to {demo.other.name.split(" ")[0]}
              </button>
              <button
                className="icon"
                aria-label="Reset demo"
                title="Reset demo"
                onClick={() => setModal({ type: "reset" })}
              >
                <RotateCcw size={15} />
              </button>
            </div>
          </div>
        </div>
      )}
      <header>
        <div className="wrap bar">
          <button className="brand" onClick={() => chooseTab("Browse")}>
            <span>
              <ArrowRightLeft size={23} strokeWidth={2.5} />
            </span>
            Campus Exchange
          </button>
          <nav aria-label="Marketplace">
            {["Browse", "Saved", "Inbox", "My listings"].map((t) => (
              <button
                key={t}
                aria-current={tab === t ? "page" : undefined}
                onClick={() => chooseTab(t)}
              >
                {t === "Saved" && <Heart size={16} />}
                {t === "Inbox" && <MessageCircle size={16} />}
                {t}
                {t === "Inbox" && unread > 0 && (
                  <span className="badge">{unread}</span>
                )}
              </button>
            ))}
          </nav>
          <button
            className="primary new"
            onClick={() => setModal({ type: "post" })}
          >
            <Plus size={18} />
            List an item
          </button>
        </div>
      </header>
      <main className="wrap">
        {warning && <p role="status">{warning}</p>}
        {notice && (
          <p role="status" className="notice">
            {notice}
          </p>
        )}
        {!modal && feedback}
        {tab === "Inbox" ? (
          <MessagesList
            groups={groups}
            onSelect={(g) =>
              setModal({ type: "message", id: g.last.listing, other: g.other })
            }
          />
        ) : (
          <>
            {tab === "Browse" && (
              <div className="hero">
                <div>
                  <div className="eyebrow">
                    <span className="dot" /> Wentworth · Boston, MA
                  </div>
                  <h1>
                    Good things <em>go around.</em>
                  </h1>
                </div>
                <label className="search">
                  <Search size={21} />
                  <input
                    type="search"
                    value={q}
                    aria-label="Search listings"
                    placeholder="Search books, furniture, tech…"
                    onChange={(e) => {
                      setQ(e.target.value);
                      setLimit(8);
                    }}
                  />
                </label>
              </div>
            )}
            {own && (
              <ProfileSection
                user={user}
                items={items}
                saved={saved}
                dark={dark}
                onTheme={onTheme}
                onExit={onExit}
              />
            )}
            {tab === "Saved" && <h1>Saved items</h1>}
            <div className="filters">
              {tab === "Browse" && (
                <div className="cats">
                  {["All", ...categories].map((c) => (
                    <button
                      key={c}
                      aria-pressed={category === c}
                      onClick={() => {
                        setCategory(c);
                        setLimit(8);
                      }}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              )}
              <label className="sort">
                <select
                  aria-label="Sort listings"
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                >
                  <option value="latest">Newest first</option>
                  <option value="low">Price: low first</option>
                  <option value="high">Price: high first</option>
                </select>
                <ChevronDown size={15} />
              </label>
            </div>
            {rows.length ? (
              <>
                <div className="grid">
                  {rows.slice(0, limit).map((x) => (
                    <article key={x.id}>
                      <button
                        className="card"
                        aria-label={"Open " + x.title}
                        onClick={() => setModal({ type: "detail", id: x.id })}
                      >
                        <Artwork item={x} />
                        <div className="row between">
                          <strong>{x.title}</strong>
                          <b>
                            {x.status === "sold"
                              ? "Sold"
                              : x.cents
                                ? dollars(x.cents)
                                : "Free"}
                          </b>
                        </div>
                        <div className="meta">
                          {x.condition} · {x.category}
                        </div>
                        <div className="meta row">
                          <MapPin size={13} />
                          {x.location}
                        </div>
                      </button>
                      {x.owner !== user.uid && (
                        <Save item={x} saved={saved.includes(x.id)} run={run} />
                      )}
                    </article>
                  ))}
                </div>
                {limit < rows.length && (
                  <button className="more" onClick={() => setLimit(limit + 8)}>
                    Show more ({rows.length - limit})
                  </button>
                )}
              </>
            ) : (
              <div className="empty">
                <h2>
                  {own
                    ? "No listings yet"
                    : tab === "Saved"
                      ? "No saved items"
                      : "No matches"}
                </h2>
                <p>
                  {own
                    ? "List an item to see it here."
                    : tab === "Saved"
                      ? "Use the heart on a listing to save it."
                      : "Try a different search or category."}
                </p>
                <button onClick={() => chooseTab("Browse")}>
                  {tab === "Browse" ? "Clear filters" : "Browse items"}
                </button>
              </div>
            )}
          </>
        )}
      </main>
      <footer className="wrap row between">
        <span>
          {demo
            ? "Sample marketplace · no transactions or real messages"
            : "Meet in a public place for pickup."}
        </span>
        <button onClick={onTheme} className="text">
          {dark ? "Light" : "Dark"} mode
        </button>
      </footer>
      {modal && (
        <section className="overlay" data-overlay>
          {modal.type === "reset" ? (
            <Dialog title="Reset the demo?" onClose={close}>
              <p>
                Remove local listings, saved items and conversations on this
                device?
              </p>
              <button
                className="danger"
                onClick={() => {
                  demo.reset();
                  go("Browse");
                }}
              >
                Reset sample data
              </button>
            </Dialog>
          ) : modal.type === "post" ? (
            <PostModal
              run={dispatch}
              onClose={(posted) => {
                if (posted === true) {
                  go("My listings");
                  setNotice("Listing posted.");
                } else close();
              }}
            />
          ) : modal.type === "message" && (thread || item) ? (
            <MessageModal
              feedback={feedback}
              item={item}
              thread={thread}
              user={user}
              run={run}
              onClose={close}
              afterSend={() => {
                go("Inbox");
                setNotice(
                  demo
                    ? "Message sent. Switch to " +
                        demo.other.name.split(" ")[0] +
                        " to reply."
                    : "Message sent.",
                );
              }}
            />
          ) : item ? (
            <Details
              feedback={feedback}
              item={item}
              saved={saved.includes(item.id)}
              user={user}
              onClose={close}
              onMessage={() =>
                setModal({ type: "message", id: item.id, other: item.owner })
              }
              run={run}
            />
          ) : (
            <Dialog title="Listing unavailable" onClose={close}>
              <p>This listing has been removed.</p>
            </Dialog>
          )}
        </section>
      )}
    </>
  );
}
