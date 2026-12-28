"use client";

import { useEffect, useState } from "react";
import { AuthAlert } from "./auth-alert";

const SLOW_REQUEST_DELAY_MS = 4_000;

type SlowRequestNoticeProps = {
  className?: string;
};

export function SlowRequestNotice({ className }: SlowRequestNoticeProps) {
  const [isSlow, setIsSlow] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setIsSlow(true);
    }, SLOW_REQUEST_DELAY_MS);

    return () => {
      window.clearTimeout(timer);
    };
  }, []);

  if (!isSlow) {
    return null;
  }

  return (
    <AuthAlert tone="info" className={className}>
      Waking up the server. This can take up to a minute.
    </AuthAlert>
  );
}
