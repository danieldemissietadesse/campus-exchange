module.exports = function authenticate(verify) {
  return async function (req, res, next) {
    const token = /^Bearer ([^\s]+)$/i.exec(
      req.get("Authorization") || "",
    )?.[1];
    if (!token) return res.status(401).json({ error: "Sign in to continue." });
    let user;
    try {
      user = await verify(token);
    } catch {
      return res.status(401).json({ error: "Sign in again to continue." });
    }
    if (
      !user?.uid ||
      user.email_verified !== true ||
      !/^[^@\s]+@wit\.edu$/i.test(user.email)
    )
      return res.status(403).json({ error: "Use a verified WIT email." });
    req.actor = { uid: user.uid, name: user.email.split("@")[0] };
    next();
  };
};
