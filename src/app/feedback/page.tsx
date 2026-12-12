import PixelDrop from "@/components/PixelDrop";

// Google Form that collects tester feedback during user testing.
const FEEDBACK_FORM_URL = "https://forms.gle/bds8Ud2iBZPG6NS68";

export const metadata = { title: "Feedback | BloodQuest" };

export default function FeedbackPage() {
  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="px-h text-sm md:text-lg">Tell us what you think</h1>
        <p className="text-muted">Thanks for testing BloodQuest! Your feedback helps us build a better quest.</p>
      </header>

      <section className="px-card-brand space-y-4 p-6" aria-labelledby="feedback-heading">
        <div className="flex items-start justify-between gap-4">
          <h2 id="feedback-heading" className="px-h text-xs leading-relaxed">
            Final quest:
            <br />
            Share feedback
          </h2>
          <PixelDrop size={48} />
        </div>
        <p className="text-sm">It takes about 3 minutes. Tell us what was fun, what was confusing and what we should add.</p>
        <a
          href={FEEDBACK_FORM_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="px-btn px-btn-light"
        >
          Open feedback form
        </a>
        <p className="text-xs opacity-90">Opens Google Forms in a new tab. Please don&apos;t share real health details.</p>
      </section>
    </div>
  );
}
