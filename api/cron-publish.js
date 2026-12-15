export default async function handler(req, res) {
  const hookUrl = process.env.VERCEL_DEPLOY_HOOK_URL;
  if (!hookUrl) {
    return res.status(500).json({ error: "Missing VERCEL_DEPLOY_HOOK_URL" });
  }
  const response = await fetch(hookUrl, { method: "POST" });
  return res.status(200).json({ triggered: true, status: response.status });
}

