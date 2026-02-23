module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const serviceId = process.env.EMAILJS_SERVICE_ID;
  const userId = process.env.EMAILJS_PUBLIC_KEY;
  const accessToken = process.env.EMAILJS_PRIVATE_KEY;
  const ownerTemplate = process.env.EMAILJS_OWNER_TEMPLATE;
  const customerTemplate = process.env.EMAILJS_CUSTOMER_TEMPLATE;

  if (!serviceId || !userId || !ownerTemplate || !customerTemplate) {
    return res.status(501).json({ error: "Email env vars are not configured" });
  }

  const type = req.body && req.body.type;
  const payload = (req.body && req.body.payload) || {};
  const templateId = type === "owner" ? ownerTemplate : type === "customer" ? customerTemplate : "";
  if (!templateId) {
    return res.status(400).json({ error: "Invalid email type" });
  }

  const emailBody = {
    service_id: serviceId,
    template_id: templateId,
    user_id: userId,
    template_params: payload
  };
  if (accessToken) {
    emailBody.accessToken = accessToken;
  }

  try {
    const upstream = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(emailBody)
    });

    if (!upstream.ok) {
      const text = await upstream.text();
      return res.status(502).json({ error: text || "Email provider error" });
    }

    return res.status(200).json({ ok: true });
  } catch (error) {
    return res.status(500).json({ error: "Email send failed" });
  }
};
