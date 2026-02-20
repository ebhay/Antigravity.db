const { WebSocketServer } = await import("ws");

const port = process.env.PORT || 4444;
const wss = new WebSocketServer({ port });

/** Map<topic, Set<WebSocket>> */
const topics = new Map();

wss.on("connection", (ws) => {
    const subscribedTopics = new Set();

    ws.on("message", (data) => {
        let msg;
        try { msg = JSON.parse(data.toString()); } catch { return; }

        if (msg.type === "subscribe" && Array.isArray(msg.topics)) {
            msg.topics.forEach((topic) => {
                if (!topics.has(topic)) topics.set(topic, new Set());
                const subs = topics.get(topic);
                subs.add(ws);
                subscribedTopics.add(topic);

                // Notify everyone in the topic about the new client count
                const clientsMsg = JSON.stringify({
                    type: "clients",
                    topic: topic,
                    clients: subs.size
                });
                console.log(`[Signaling] Client joined: ${topic} (${subs.size} total)`);
                subs.forEach(client => {
                    if (client.readyState === 1) client.send(clientsMsg);
                });
            });
        }

        if (msg.type === "unsubscribe" && Array.isArray(msg.topics)) {
            msg.topics.forEach((topic) => {
                const subs = topics.get(topic);
                if (subs) {
                    subs.delete(ws);
                    subscribedTopics.delete(topic);
                    console.log(`[Signaling] Client left: ${topic} (${subs.size} remaining)`);

                    // Notify remaining clients
                    const clientsMsg = JSON.stringify({
                        type: "clients",
                        topic: topic,
                        clients: subs.size
                    });
                    subs.forEach(client => {
                        if (client.readyState === 1) client.send(clientsMsg);
                    });
                    if (subs.size === 0) topics.delete(topic);
                }
            });
        }

        if (msg.type === "publish" && msg.topic) {
            const receivers = topics.get(msg.topic);
            if (!receivers) return;
            const out = JSON.stringify(msg);
            receivers.forEach((receiver) => {
                if (receiver !== ws && receiver.readyState === 1 /* OPEN */) {
                    receiver.send(out);
                }
            });
        }

        if (msg.type === "ping") {
            ws.send(JSON.stringify({ type: "pong" }));
        }
    });

    ws.on("close", () => {
        subscribedTopics.forEach((topic) => {
            topics.get(topic)?.delete(ws);
            if (topics.get(topic)?.size === 0) topics.delete(topic);
        });
    });
});

console.log(`✓ Signaling server running at ws://localhost:${port}`);
console.log(`  Point y-webrtc at: ws://localhost:${port}`);

