import { checkAccounts } from "./_mail.js";

// Shows which Gmail accounts the site sends from and whether each can log in. Sends no email and never
// shows passwords; addresses are masked. Cached for a minute so it can't be used to hammer Gmail.
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "s-maxage=60");
  try {
    const accounts = await checkAccounts();
    return res.status(200).json({ accounts });
  } catch (e) {
    return res.status(500).json({ error: "check failed" });
  }
}
