export default async function handler(req, res) {
    const TARGET_ORIGIN = "https://anam-ai-persona.vercel.app";
    const ANAM_API = "https://api.anam.ai/v1";

    try {
        const tokenReq = await fetch(`${TARGET_ORIGIN}/api/session-token`, {
            headers: {
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
                "Referer": TARGET_ORIGIN + "/",
                "Origin": TARGET_ORIGIN
            }
        });
        
        if (!tokenReq.ok) throw new Error("Lỗi lấy Token");
        const tokenData = await tokenReq.json();
        const token = tokenData.accessToken || tokenData.token;

        const sessionReq = await fetch(`${ANAM_API}/engine/session`, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json",
                "Origin": TARGET_ORIGIN
            },
            body: JSON.stringify({ personaConfig: {} })
        });

        if (!sessionReq.ok) throw new Error("Lỗi tạo Session");
        const sessionData = await sessionReq.json();

        const wssUrl = `wss://connect-us.anam.ai/v1/webrtc/engines/${sessionData.engine.id}/ws?session_id=${sessionData.id}`;
        
        return res.status(200).json({ wssUrl, sessionId: sessionData.id });

    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
}