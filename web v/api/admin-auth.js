module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) {
    return res.status(501).json({ error: "ADMIN_PASSWORD is not configured" });
  }

  const password = req.body && req.body.password;
  if (typeof password !== "string") {
    return res.status(400).json({ error: "Password is required" });
  }

  if (password !== expected) {
    return res.status(401).json({ ok: false });
  }

  return res.status(200).json({ ok: true });
};
