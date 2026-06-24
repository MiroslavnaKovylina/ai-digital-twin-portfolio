"use client";

import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from "react";

type Message = {
  role: "user" | "assistant";
  content: string;
};

export default function DigitalTwinChat() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Hello, I am Miroslavna's Digital Twin. Ask me about her AI, data science, NLP, research or United Nations experience.",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const messagesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const messagesElement = messagesRef.current;

    if (!messagesElement) {
      return;
    }

    messagesElement.scrollTo({
      top: messagesElement.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, isLoading]);

  async function sendMessage() {
    const content = input.trim();

    if (!content || isLoading) {
      return;
    }

    const nextMessages: Message[] = [...messages, { role: "user", content }];

    setMessages(nextMessages);
    setInput("");
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/digital-twin", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: nextMessages.filter((message) => message.role !== "assistant" || message.content),
        }),
      });

      const data = (await response.json()) as { reply?: string; error?: string };

      if (!response.ok || !data.reply) {
        throw new Error(data.error ?? "The Digital Twin could not answer right now.");
      }

      setMessages((current) => [...current, { role: "assistant", content: data.reply ?? "" }]);
    } catch (caughtError) {
      const message =
        caughtError instanceof Error
          ? caughtError.message
          : "The Digital Twin could not answer right now.";

      setMessages(messages);
      setInput(content);
      setError(message);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== "Enter" || event.shiftKey) {
      return;
    }

    event.preventDefault();
    void sendMessage();
  }

  return (
    <section className="section digitalTwin" id="digital-twin">
      <div className="digitalTwinIntro">
        <div className="sectionLabel">Digital Twin</div>
        <h2>Ask an AI version of Miroslavna about her career.</h2>
        <p>
          A career-aware assistant powered by OpenRouter, designed to answer
          questions about her scientific background, data science work, United
          Nations experience and Applied AI expertise.
        </p>
      </div>

      <div className="chatShell">
        <div className="chatHeader">
          <div>
            <span className="chatStatus" />
            <strong>Miroslavna AI Twin</strong>
          </div>
        </div>

        <div className="chatMessages" aria-live="polite" ref={messagesRef}>
          {messages.map((message, index) => (
            <div className={`chatBubble ${message.role}`} key={`${message.role}-${index}`}>
              {message.content}
            </div>
          ))}
          {isLoading ? <div className="chatBubble assistant loading">Thinking...</div> : null}
        </div>

        {error ? (
          <p className="chatError" role="alert">
            {error}
          </p>
        ) : null}

        <form className="chatForm" onSubmit={handleSubmit}>
          <textarea
            ref={inputRef}
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={handleKeyDown}
            aria-label="Ask the Digital Twin a question"
            placeholder="Ask about Miroslavna's AI work, scientific background or career journey..."
            rows={1}
            disabled={isLoading}
          />
          <button type="submit" disabled={isLoading || input.trim().length === 0}>
            Send
          </button>
        </form>
      </div>
    </section>
  );
}
