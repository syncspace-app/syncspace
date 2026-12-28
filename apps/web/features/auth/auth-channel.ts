const CHANNEL_NAME = "syncspace-auth";
const TAB_ID = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;

type AuthChannelMessage = {
  type: "signed-out";
  sourceId: string;
};

function parseMessage(value: unknown): AuthChannelMessage | null {
  if (typeof value !== "object" || value === null) {
    return null;
  }

  const { type, sourceId } = value as Record<string, unknown>;

  if (type !== "signed-out" || typeof sourceId !== "string") {
    return null;
  }

  return { type, sourceId };
}

export function broadcastSignedOut(): void {
  if (typeof BroadcastChannel === "undefined") {
    return;
  }

  const channel = new BroadcastChannel(CHANNEL_NAME);
  channel.postMessage({
    type: "signed-out",
    sourceId: TAB_ID,
  } satisfies AuthChannelMessage);
  channel.close();
}

export function subscribeToSignedOut(listener: () => void): () => void {
  if (typeof BroadcastChannel === "undefined") {
    return () => undefined;
  }

  const channel = new BroadcastChannel(CHANNEL_NAME);

  channel.onmessage = (event: MessageEvent<unknown>) => {
    const message = parseMessage(event.data);

    if (message !== null && message.sourceId !== TAB_ID) {
      listener();
    }
  };

  return () => {
    channel.onmessage = null;
    channel.close();
  };
}
