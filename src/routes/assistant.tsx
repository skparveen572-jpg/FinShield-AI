import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Bot, SendHorizonal } from "lucide-react";
import { Phone, TopBar } from "@/components/app/shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/assistant")({
  head: () => ({
    meta: [
      { title: "AI Assistant — FinShield AI" },
      {
        name: "description",
        content:
          "Ask the FinShield AI assistant whether an offer, message or payment request is a scam.",
      },
      { property: "og:title", content: "AI Assistant — FinShield AI" },
      {
        property: "og:description",
        content: "Chat with an AI advisor about suspicious financial offers.",
      },
    ],
  }),
  component: Assistant,
});

type Msg = { from: "user" | "bot"; text: string; reasons?: string[]; time: string };

const initial: Msg[] = [
  {
    from: "user",
    text: "Is this investment offer safe? They are giving 20% daily returns.",
    time: "10:30 AM",
  },
  {
    from: "bot",
    text: "This investment offer appears suspicious.",
    reasons: [
      "Unrealistic returns",
      "Unknown company",
      "High risk of fraud",
      "Similar offers reported",
    ],
    time: "10:31 AM",
  },
];

function getAssistantReply(message: string): { text: string; reasons?: string[] } {
  const normalized = message.toLowerCase();
  const pick = <T,>(items: T[]) => items[Math.floor(Math.random() * items.length)];

  if (/(hi|hello|hey|good morning|good afternoon|good evening)/.test(normalized)) {
    return {
      text: pick([
        "Hello! Send me the transaction, QR details, or message and I’ll assess the risk.",
        "Hi there! I can help you check whether a payment request or message is safe.",
      ]),
      reasons: [
        "I analyze scam patterns from the message.",
        "Tell me more about the sender or link.",
      ],
    };
  }

  if (/thank|thanks|thank you/.test(normalized)) {
    return {
      text: pick([
        "You’re welcome. Ask me anything else if you want another check.",
        "Happy to help — I’m here if you want to verify another message.",
      ]),
      reasons: ["Always double-check unknown requests.", "Stay careful with unfamiliar senders."],
    };
  }

  if (/investment|returns|daily|profit|profits|roi|scheme|scheme/.test(normalized)) {
    return {
      text: pick([
        "This offer looks suspicious — high daily returns are a classic scam sign.",
        "Avoid money offers that promise guaranteed profit; they are usually fraudulent.",
      ]),
      reasons: [
        "Unrealistic return promise",
        "Unknown company or payment request",
        "High risk of fraud and money loss",
      ],
    };
  }

  if (/qr|upi|scan|merchant|payment code|payment request|scan qr/.test(normalized)) {
    return {
      text: pick([
        "That QR should be checked for payee mismatch, amount changes, and unverified handles.",
        "I recommend verifying the merchant name, UPI handle, and whether the QR was sent by a trusted source.",
      ]),
      reasons: [
        "Check if the UPI handle matches the merchant name",
        "Confirm the amount before paying",
        "Avoid QR codes from unknown or unverified sources",
      ],
    };
  }

  if (/sms|otp|one time password|pin|imei/.test(normalized)) {
    return {
      text: pick([
        "This looks like a phishing attempt — never share OTPs or PINs with anyone.",
        "Be careful: legitimate services do not ask for OTPs or PINs in a message.",
      ]),
      reasons: [
        "Legitimate services never ask for OTPs or PINs by message",
        "Verify sender identity through official channels",
        "A quick call to the bank can confirm the request",
      ],
    };
  }

  if (/website|link|phishing|login page|URL|domain|site/.test(normalized)) {
    return {
      text: pick([
        "This link may be phishing: check the URL carefully and do not enter credentials.",
        "That website looks risky — do not log in until you verify the domain.",
      ]),
      reasons: [
        "Phishing pages often mimic real services",
        "Check the domain and HTTPS certificate",
        "Do not enter personal or financial details unless sure",
      ],
    };
  }

  if (/transaction|charge|refund|payment|txn|transfer/.test(normalized)) {
    return {
      text: pick([
        "Review the transaction carefully: confirm the recipient, amount, and reason for payment.",
        "This looks like an unexpected payment request — verify it before approving.",
      ]),
      reasons: [
        "Unexpected transaction requests are often fraudulent",
        "Match the payee name and bank handle",
        "Do not approve if the payment seems unusual",
      ],
    };
  }

  if (/report|scam|fraud|fake|suspicious/.test(normalized)) {
    return {
      text: pick([
        "This seems suspicious — avoid interacting with it and consider reporting it.",
        "It looks fraudulent. Keep the details and do not share any sensitive data.",
      ]),
      reasons: [
        "Scams often ask for urgent action or personal information.",
        "Fraudulent messages try to create fear or urgency.",
        "Report suspicious requests to the service provider.",
      ],
    };
  }

  return {
    text: pick([
      "I recommend treating this as suspicious until you can verify the sender or merchant.",
      "This looks risky: verify the source and do not share any credentials.",
      "Be cautious — if you’re unsure, confirm the details through official channels.",
    ]),
    reasons: [
      "Unknown messages or links can be phishing attempts",
      "Verify using official channels before paying",
      "Keep your personal and financial data private",
    ],
  };
}

function Assistant() {
  const [messages, setMessages] = useState<Msg[]>(initial);
  const [draft, setDraft] = useState("");
  const isEmpty = useMemo(() => draft.trim().length === 0, [draft]);

  function send() {
    const text = draft.trim().slice(0, 500);
    if (!text) return;
    const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const reply = getAssistantReply(text);
    setMessages((m) => [
      ...m,
      { from: "user", text, time: now },
      {
        from: "bot",
        text: reply.text,
        reasons: reply.reasons,
        time: now,
      },
    ]);
    setDraft("");
  }

  return (
    <Phone>
      <TopBar title="AI Assistant" />
      <div className="flex-1 space-y-4 overflow-y-auto px-4 py-5">
        {messages.map((m, i) => (
          <div
            key={i}
            className={m.from === "user" ? "flex justify-end" : "flex items-start gap-2"}
          >
            {m.from === "bot" ? (
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-info-soft text-primary">
                <Bot className="size-4" />
              </span>
            ) : null}
            <div className="max-w-[78%] space-y-2">
              <div
                className={
                  "rounded-2xl px-3 py-2 text-sm " +
                  (m.from === "user" ? "bg-info-soft text-foreground" : "bg-muted text-foreground")
                }
              >
                {m.text}
                <p className="mt-1 text-[10px] text-muted-foreground">{m.time}</p>
              </div>
              {m.reasons ? (
                <div className="rounded-xl border bg-card p-3 shadow-card">
                  <p className="text-xs font-semibold">Reasons:</p>
                  <ul className="mt-1 list-disc space-y-1 pl-4 text-xs text-danger">
                    {m.reasons.map((r) => (
                      <li key={r}>{r}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2 border-t bg-card px-3 py-3">
        <Input
          value={draft}
          maxLength={500}
          placeholder="Ask something…"
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") send();
          }}
        />
        <Button size="icon" onClick={send} aria-label="Send message" disabled={isEmpty}>
          <SendHorizonal className="size-4" />
        </Button>
      </div>
    </Phone>
  );
}
