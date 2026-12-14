import { useState } from "react";
import { MapPin, Heart, ChevronLeft, ChevronRight } from "lucide-react";
import { dollars } from "@/lib/market";
import Dialog from "./Dialog";
import Artwork from "./Artwork";

export function Save({ item, saved, run }) {
  return (
    <button
      aria-label={(saved ? "Unsave " : "Save ") + item.title}
      aria-pressed={saved}
      className="bookmark circle"
      onClick={() => run({ type: "save", item: item.id, value: !saved })}
    >
      <Heart size={17} fill={saved ? "currentColor" : "none"} />
    </button>
  );
}

export default function ListingDetailModal({
  feedback,
  item,
  user,
  saved,
  run,
  onClose,
  onMessage,
}) {
  const [deleting, setDeleting] = useState(false),
    [slide, setSlide] = useState(0);
  const own = item.owner === user.uid;
  const sold = item.status === "sold";
  return (
    <Dialog title={item.title} onClose={onClose}>
      {feedback}
      <div className="detail">
        <Artwork item={item} slide={slide} />
        {!own && <Save item={item} saved={saved} run={run} />}
        {item.images?.length > 1 && (
          <div className="row pages">
            <button
              className="circle"
              aria-label="Previous photo"
              onClick={() =>
                setSlide((slide + item.images.length - 1) % item.images.length)
              }
            >
              <ChevronLeft />
            </button>
            {slide + 1}/{item.images.length}
            <button
              className="circle"
              aria-label="Next photo"
              onClick={() => setSlide((slide + 1) % item.images.length)}
            >
              <ChevronRight />
            </button>
          </div>
        )}
      </div>
      <div className="row between">
        <strong className="price">
          {item.cents ? dollars(item.cents) : "Free"}
        </strong>
        <span className="muted">
          {item.condition} · {item.category}
        </span>
      </div>
      <p className="description">{item.description}</p>
      <div className="row">
        <MapPin size={16} /> {item.location}
      </div>
      <hr />
      <p>
        Listed by <strong>{item.seller}</strong>
        {own ? " (you)" : ""}
      </p>
      {own ? (
        deleting ? (
          <div className="stack">
            <strong>Delete this listing?</strong>
            <div className="row">
              <button
                className="danger"
                onClick={async () => {
                  if (await run({ type: "delete", item: item.id })) onClose();
                }}
              >
                Confirm deletion
              </button>
              <button onClick={() => setDeleting(false)}>Cancel</button>
            </div>
          </div>
        ) : (
          <div className="row">
            <button
              className="primary"
              onClick={() => run({ type: "sold", value: !sold, item: item.id })}
            >
              {sold ? "Relist item" : "Mark as sold"}
            </button>
            <button className="text" onClick={() => setDeleting(true)}>
              Delete listing
            </button>
          </div>
        )
      ) : (
        <button disabled={sold} className="primary wide" onClick={onMessage}>
          {sold ? "Sold" : "Message seller"}
        </button>
      )}
    </Dialog>
  );
}
