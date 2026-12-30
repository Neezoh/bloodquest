"use client";

import { useState } from "react";
import { cancelQuest } from "@/lib/quest-registration";

const cancellationReasons = [
  "Suddenly busy",
  "Transportation problem",
  "Health or eligibility concern",
  "Event date or location does not work",
  "Other",
];

export default function QuestCancellation({ questId, onCancelled }: { questId: string; onCancelled: () => void }) {
  const [step, setStep] = useState<"closed" | "reason" | "confirm">("closed");
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function confirmCancellation() {
    setBusy(true);
    try {
      await cancelQuest(questId);
      setError("");
      setStep("closed");
      setReason("");
      setDetails("");
      onCancelled();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not cancel this quest.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      {step === "closed" && (
        <button
          type="button"
          className="px-btn px-btn-brand w-full md:w-auto"
          onClick={() => setStep("reason")}
        >
          Cancel quest
        </button>
      )}
      {step === "reason" && (
        <form
          className="space-y-4 border-4 border-ink p-4 text-left"
          onSubmit={(event) => {
            event.preventDefault();
            setStep("confirm");
          }}
        >
          <p className="text-sm text-muted">Your reason is not saved or sent in this prototype.</p>
          <fieldset className="space-y-2">
            <legend className="px-h text-[0.55rem]">Why are you cancelling? (Choose one)</legend>
            {cancellationReasons.map((cancellationReason) => (
              <label key={cancellationReason} className="flex min-h-11 items-center gap-3">
                <input
                  className="size-5 accent-brand"
                  type="radio"
                  name="cancelReason"
                  value={cancellationReason}
                  required
                  checked={reason === cancellationReason}
                  onChange={() => setReason(cancellationReason)}
                />
                <span>{cancellationReason}</span>
              </label>
            ))}
          </fieldset>
          <label className="block">
            <span className="px-h text-[0.55rem]">Anything else you&apos;d like to share? (Optional)</span>
            <textarea
              className="px-input mt-2 min-h-24"
              maxLength={300}
              value={details}
              onChange={(event) => setDetails(event.target.value)}
            />
          </label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <button type="submit" className="px-btn px-btn-brand">Continue</button>
            <button type="button" className="px-btn px-btn-light" onClick={() => setStep("closed")}>
              Keep quest
            </button>
          </div>
        </form>
      )}
      {step === "confirm" && (
        <div className="space-y-4 border-4 border-ink bg-blush p-4" role="group" aria-labelledby="cancel-confirm-title">
          <h2 id="cancel-confirm-title" className="px-h text-[0.6rem]">Confirm cancellation</h2>
          <p>You selected: <strong>{reason}</strong>.</p>
          <p>Are you sure you want to cancel this quest? Your place will be released.</p>
          <div className="flex flex-col justify-center gap-3 sm:flex-row">
            <button type="button" className="px-btn px-btn-brand disabled:opacity-50" disabled={busy} onClick={() => void confirmCancellation()}>
              {busy ? "Cancelling..." : "Yes, cancel quest"}
            </button>
            <button type="button" className="px-btn px-btn-light" onClick={() => setStep("closed")}>
              Keep quest
            </button>
          </div>
        </div>
      )}
      {error && <p role="alert" className="text-maroon">{error}</p>}
    </div>
  );
}
