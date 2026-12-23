"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type ContactSubmitStatus = "idle" | "loading" | "success" | "error";

export interface ContactSubmitPayload {
  name?: string;
  email: string;
  message?: string;
}

export interface UseContactSubmitReturn {
  status: ContactSubmitStatus;
  errorMessage: string;
  submitContact: (payload: ContactSubmitPayload) => Promise<boolean>;
  resetStatus: () => void;
}

interface ContactApiResponse {
  ok?: boolean;
  error?: string;
  message?: string;
}

const DEFAULT_ERROR_MESSAGE = "The message was not sent. Please try again.";
// The firewall answers 429 without a JSON body.
const RATE_LIMIT_MESSAGE = "Too many messages. Please try again later.";

export function useContactSubmit(): UseContactSubmitReturn {
  const [status, setStatus] = useState<ContactSubmitStatus>("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const resetStatus = useCallback(() => {
    setStatus("idle");
    setErrorMessage("");
  }, []);

  const submitContact = useCallback(
    async (payload: ContactSubmitPayload): Promise<boolean> => {
      const email = payload.email.trim();
      if (!email) return false;

      const name = payload.name?.trim();
      const message = payload.message?.trim();

      setStatus("loading");
      setErrorMessage("");

      try {
        const res = await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email,
            ...(name ? { name } : {}),
            ...(message ? { message } : {}),
          }),
        });

        const rawText = await res.text();
        let parsed: ContactApiResponse | null = null;
        if (rawText) {
          try {
            const json: unknown = JSON.parse(rawText);
            if (typeof json === "object" && json !== null) {
              parsed = json as ContactApiResponse;
            }
          } catch {
            parsed = null;
          }
        }

        if (!res.ok || !parsed?.ok) {
          const messageFromServer =
            typeof parsed?.error === "string" && parsed.error.trim().length > 0
              ? parsed.error
              : res.status === 429
                ? RATE_LIMIT_MESSAGE
                : DEFAULT_ERROR_MESSAGE;
          throw new Error(messageFromServer);
        }

        if (mountedRef.current) {
          setStatus("success");
        }
        return true;
      } catch (err: unknown) {
        if (mountedRef.current) {
          setStatus("error");
          setErrorMessage(
            err instanceof Error && err.message
              ? err.message
              : DEFAULT_ERROR_MESSAGE
          );
        }
        return false;
      }
    },
    []
  );

  return { status, errorMessage, submitContact, resetStatus };
}
