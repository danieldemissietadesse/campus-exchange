import { getAuth } from "firebase/auth";
export const API =
  (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001").replace(
    /\/?(?:api\/?)?$/,
    "",
  ) + "/api";
async function headers() {
  const user = getAuth().currentUser;
  if (!user) throw new Error("Sign in again to continue.");
  return { Authorization: "Bearer " + (await user.getIdToken()) };
}
async function request(path, options) {
  const res = await fetch(API + path, options);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "Marketplace unavailable. Try again.");
  }
  return res.json();
}
export async function apiGet(path) {
  return request(path, { headers: await headers() });
}
export async function apiSend(method, path, body, form = false) {
  const h = await headers();
  if (!form) h["Content-Type"] = "application/json";
  return request(path, {
    method,
    headers: h,
    body: form ? body : JSON.stringify(body),
  });
}
export function createListing(data) {
  if (!data.images?.some((f) => typeof f !== "string"))
    return apiSend("POST", "/listings", data);
  const fd = new FormData();
  for (const [k, v] of Object.entries(data))
    if (k === "images") v.forEach((f) => fd.append("images", f));
    else fd.append(k, v);
  return apiSend("POST", "/listings", fd, true);
}
export async function remote(cmd) {
  const listing = "/listings/" + encodeURIComponent(cmd.item);
  switch (cmd.type) {
    case "post":
      return createListing(cmd);
    case "delete":
      return apiSend("DELETE", listing, {});
    case "sold":
      return apiSend("PATCH", listing, { sold: cmd.value });
    case "save":
      return apiSend(cmd.value ? "POST" : "DELETE", listing + "/save", {});
    case "message":
      return apiSend("POST", "/messages", cmd);
    case "read":
      return Promise.all(
        cmd.ids.map((id) =>
          apiSend("PATCH", "/messages/" + encodeURIComponent(id) + "/read", {}),
        ),
      );
    default:
      throw new Error("Unknown request");
  }
}
