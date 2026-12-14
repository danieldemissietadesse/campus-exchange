import { Moon, Sun } from "lucide-react";
import { dollars } from "@/lib/market";
export default function ProfileSection({
  user,
  items,
  saved,
  dark,
  onTheme,
  onExit,
}) {
  const mine = items.filter((x) => x.owner === user.uid && x.status !== "sold");
  return (
    <div className="profile">
      <div>
        <h1>My listings</h1>
        <p>
          {user.name} · {mine.length} active ·{" "}
          {dollars(mine.reduce((total, x) => total + x.cents, 0))} asking total
          · {saved.length} saved
        </p>
      </div>
      <div className="row">
        <button onClick={onTheme} aria-pressed={dark}>
          {dark ? <Sun /> : <Moon />}
          {dark ? "Light mode" : "Dark mode"}
        </button>
        {onExit && <button onClick={onExit}>Sign out</button>}
      </div>
    </div>
  );
}
