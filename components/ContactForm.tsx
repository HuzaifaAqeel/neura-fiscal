"use client";
/**
 * Consultation request.
 *
 * Online sending is NOT configured yet, and this form will not pretend
 * otherwise. Set CONTACT_EMAIL to a verified mailbox and the submit step
 * becomes a prefilled mailto draft; while it is empty the visitor gets their
 * message back, ready to copy. Replace this with a real endpoint (and only
 * then a success state) when the CRM is connected.
 */
import { useRef, useState, type FormEvent } from "react";
import { PRACTICES } from "./nav-data";

export const CONTACT_EMAIL = ""; // ← verified mailbox goes here. Do not guess one.

type Values = {
  name: string; email: string; company: string; service: string;
  deadline: string; systems: string; message: string; consent: boolean;
};
const EMPTY: Values = {
  name: "", email: "", company: "", service: "", deadline: "",
  systems: "", message: "", consent: false,
};

export default function ContactForm({ defaultService = "" }: { defaultService?: string }) {
  const [v, setV] = useState<Values>({ ...EMPTY, service: defaultService });
  const [errors, setErrors] = useState<Partial<Record<keyof Values, string>>>({});
  const [draft, setDraft] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const summary = useRef<HTMLDivElement>(null);
  const draftRef = useRef<HTMLTextAreaElement>(null);

  const set = (k: keyof Values, value: string | boolean) => {
    setV((p) => ({ ...p, [k]: value }));
    setErrors((p) => ({ ...p, [k]: undefined }));
  };

  const validate = () => {
    const e: Partial<Record<keyof Values, string>> = {};
    if (v.name.trim().length < 2) e.name = "Tell us your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim()))
      e.email = "That email address does not look complete.";
    if (!v.service) e.service = "Choose the closest practice — “not sure yet” is a fine answer.";
    if (v.message.trim().length < 12)
      e.message = "One or two sentences about the decision you face is enough.";
    if (!v.consent) e.consent = "We need your permission to reply to this enquiry.";
    return e;
  };

  const submit = (ev: FormEvent) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      setDraft(null);
      requestAnimationFrame(() => summary.current?.focus());
      return;
    }
    setCopied(false);
    setDraft(
      [
        `Consultation request — ${v.service}`,
        "",
        `Name: ${v.name.trim()}`,
        `Email: ${v.email.trim()}`,
        v.company.trim() ? `Company: ${v.company.trim()}` : "",
        `Practice: ${v.service}`,
        v.deadline.trim() ? `Decision deadline: ${v.deadline.trim()}` : "",
        v.systems.trim() ? `Current systems: ${v.systems.trim()}` : "",
        "",
        v.message.trim(),
      ].filter(Boolean).join("\n"),
    );
    requestAnimationFrame(() => draftRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }));
  };

  const copy = async () => {
    if (!draft) return;
    try {
      await navigator.clipboard.writeText(draft);
      setCopied(true);
    } catch {
      draftRef.current?.focus();
      draftRef.current?.select();
    }
  };

  const field = (
    key: "name" | "email" | "company" | "deadline" | "systems",
    label: string, opts: { type?: string; required?: boolean; hint?: string; auto?: string } = {},
  ) => (
    <div className="field">
      <label htmlFor={`cf-${key}`}>{label}{opts.required && <span className="req" aria-hidden="true"> *</span>}</label>
      <input id={`cf-${key}`} name={key} type={opts.type || "text"} value={v[key]}
        autoComplete={opts.auto} required={opts.required}
        aria-invalid={errors[key] ? true : undefined}
        aria-describedby={errors[key] ? `cf-${key}-err` : opts.hint ? `cf-${key}-hint` : undefined}
        onChange={(e) => set(key, e.target.value)} />
      {opts.hint && !errors[key] && <span className="field__hint" id={`cf-${key}-hint`}>{opts.hint}</span>}
      {errors[key] && <span className="field__error" id={`cf-${key}-err`}>{errors[key]}</span>}
    </div>
  );

  const errorList = Object.entries(errors).filter(([, m]) => m);

  return (
    <form className="form" onSubmit={submit} noValidate aria-label="Consultation request">
      {errorList.length > 0 && (
        <div className="form__summary" ref={summary} tabIndex={-1} role="alert">
          <b>Almost there — {errorList.length} {errorList.length === 1 ? "thing" : "things"} to fix.</b>
          <ul>
            {errorList.map(([k, m]) => (
              <li key={k}><a href={`#cf-${k}`}>{m}</a></li>
            ))}
          </ul>
        </div>
      )}

      <div className="form__grid">
        {field("name", "Your name", { required: true, auto: "name" })}
        {field("email", "Work email", { type: "email", required: true, auto: "email" })}
        {field("company", "Company", { auto: "organization" })}
        <div className="field">
          <label htmlFor="cf-service">What is this about?<span className="req" aria-hidden="true"> *</span></label>
          <select id="cf-service" name="service" value={v.service} required
            aria-invalid={errors.service ? true : undefined}
            aria-describedby={errors.service ? "cf-service-err" : undefined}
            onChange={(e) => set("service", e.target.value)}>
            <option value="">Choose a practice</option>
            {PRACTICES.map((p) => <option key={p.href} value={p.label}>{p.label}</option>)}
            <option value="Not sure yet">Not sure yet</option>
          </select>
          {errors.service && <span className="field__error" id="cf-service-err">{errors.service}</span>}
        </div>
        {field("deadline", "When do you need to decide?", { hint: "A month is plenty. “No deadline” works too." })}
        {field("systems", "Current systems", { hint: "Accounting software, billing, CRM — whatever you already use." })}
      </div>

      <div className="field">
        <label htmlFor="cf-message">The decision you face<span className="req" aria-hidden="true"> *</span></label>
        <textarea id="cf-message" name="message" value={v.message} required
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={errors.message ? "cf-message-err" : "cf-message-hint"}
          onChange={(e) => set("message", e.target.value)} />
        {!errors.message && (
          <span className="field__hint" id="cf-message-hint">
            Please do not send passwords, bank details or client records here.
          </span>
        )}
        {errors.message && <span className="field__error" id="cf-message-err">{errors.message}</span>}
      </div>

      <div className="field field--check">
        <input id="cf-consent" name="consent" type="checkbox" checked={v.consent}
          aria-invalid={errors.consent ? true : undefined}
          aria-describedby={errors.consent ? "cf-consent-err" : undefined}
          onChange={(e) => set("consent", e.target.checked)} />
        <label htmlFor="cf-consent">
          You may use these details to reply to this enquiry. Nothing is added to a
          marketing list unless I ask for it separately.
          {errors.consent && <span className="field__error" id="cf-consent-err" style={{ display: "block" }}>{errors.consent}</span>}
        </label>
      </div>

      <div className="cluster">
        <button type="submit" className="btn btn--gold btn--lg">
          Prepare my request <span className="btn__arrow" aria-hidden="true">→</span>
        </button>
        <span className="caption">A free consultation. No obligation, no invented urgency.</span>
      </div>

      {draft && (
        <div className="form__notice" role="status">
          <h3 className="h4">Your request is ready — it has not been sent yet.</h3>
          <p>
            Online sending is not connected on this site yet, so we would rather say
            so than show you a success message that is not true.{" "}
            {CONTACT_EMAIL
              ? "Open it as an email draft below and send it from your own mailbox."
              : "Copy the message below and send it through whichever channel brought you here. Nothing you typed has left this page."}
          </p>
          <textarea className="form__draft" ref={draftRef} readOnly value={draft}
            aria-label="Your consultation request, ready to copy" />
          <div className="cluster" style={{ marginTop: 18 }}>
            {CONTACT_EMAIL ? (
              <a className="btn btn--gold"
                href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`Consultation request — ${v.service}`)}&body=${encodeURIComponent(draft)}`}>
                Open email draft →
              </a>
            ) : null}
            <button type="button" className={`btn ${CONTACT_EMAIL ? "btn--ghost" : "btn--gold"}`} onClick={copy}>
              {copied ? "Copied ✓" : "Copy my message"}
            </button>
          </div>
        </div>
      )}
    </form>
  );
}
