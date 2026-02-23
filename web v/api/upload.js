module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.IMGBB_API_KEY;
  if (!apiKey) {
    return res.status(501).json({ error: "IMGBB_API_KEY is not configured" });
  }

  const imageDataUrl = req.body && req.body.imageDataUrl;
  if (!imageDataUrl || typeof imageDataUrl !== "string" || !imageDataUrl.startsWith("data:image/")) {
    return res.status(400).json({ error: "Invalid image payload" });
  }

  const base64Data = imageDataUrl.split(",")[1];
  if (!base64Data) {
    return res.status(400).json({ error: "Invalid image encoding" });
  }

  try {
    const formData = new URLSearchParams();
    formData.append("key", apiKey);
    formData.append("image", base64Data);

    const upstream = await fetch("https://api.imgbb.com/1/upload", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: formData
    });

    const data = await upstream.json();
    const rawUrl =
      data &&
      data.data &&
      (data.data.display_url || data.data.url || (data.data.image && data.data.image.url) || "");

    if (!upstream.ok || !rawUrl) {
      const message = (data && data.error && data.error.message) || "imgbb upload failed";
      return res.status(502).json({ error: message });
    }

    return res.status(200).json({ url: rawUrl });
  } catch (error) {
    return res.status(500).json({ error: "Upload failed" });
  }
};
