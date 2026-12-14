import { useState } from "react";
import { ImagePlus } from "lucide-react";
import Dialog from "./Dialog";
import { categories, conditions } from "@/lib/market";
export async function preparePhoto(file) {
  if (
    file.size > 8e6 ||
    !["image/png", "image/jpeg", "image/webp"].includes(file.type)
  )
    throw new Error("Choose a JPG, PNG or WebP up to 8 MB.");
  const img = await createImageBitmap(file).catch(() => {
    throw new Error("This photo could not be read.");
  });
  try {
    const canvas = document.createElement("canvas");
    const scale = Math.min(1, 760 / Math.max(img.width, img.height));
    canvas.width = Math.max(1, Math.round(img.width * scale));
    canvas.height = Math.max(1, Math.round(img.height * scale));
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.76);
  } finally {
    img.close();
  }
}
export default function PostModal({ run, onClose }) {
  const [photos, setPhotos] = useState([]),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function submit(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true);
    setError("");
    try {
      const images = [];
      for (const photo of photos) images.push(await preparePhoto(photo));
      await run({ type: "post", ...data, images });
      onClose(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Dialog title="List an item" onClose={onClose}>
      <form onSubmit={submit}>
        <label>
          Item title
          <input
            required
            name="title"
            maxLength={80}
            placeholder="e.g. Calculus textbook"
          />
        </label>
        <div className="split">
          <label>
            Price ($)
            <input
              required
              name="price"
              type="number"
              placeholder="0.00"
              min="0"
              max="99999.99"
              step="0.01"
            />
          </label>
          <label>
            Category
            <select
              aria-label="Category"
              required
              name="category"
              defaultValue=""
            >
              <option disabled value="">
                Choose
              </option>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="split">
          <label>
            Condition
            <select aria-label="Condition" name="condition" defaultValue="Good">
              {conditions.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label>
            Pickup spot
            <input
              name="location"
              defaultValue="Library steps"
              maxLength={60}
              required
            />
          </label>
        </div>
        <label>
          Description
          <textarea
            name="description"
            maxLength={1000}
            required
            rows={3}
            placeholder="Include wear, size and anything missing."
          />
        </label>
        <label className="upload">
          <ImagePlus size={19} />
          Add photos · {photos.length}/5
          <input
            aria-label="Photos"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={(e) => {
              const p = Array.from(e.target.files);
              setPhotos(p.length <= 5 ? p : []);
              setError(p.length > 5 ? "Choose no more than five photos." : "");
              e.target.value = "";
            }}
          />
        </label>
        {photos.length > 0 && (
          <button type="button" className="text" onClick={() => setPhotos([])}>
            Remove photos
          </button>
        )}
        {error && <p role="alert">{error}</p>}
        <button disabled={busy} className="primary">
          {busy ? "Posting…" : "Post listing"}
        </button>
      </form>
    </Dialog>
  );
}
