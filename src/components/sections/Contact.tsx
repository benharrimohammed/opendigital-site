import { useEffect, useId, useState, type FormEvent, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { HiggsfieldMedia } from "@/components/ui/HiggsfieldMedia";
import { TiltCard } from "@/components/ui/TiltCard";
import { HudCorners, Reveal, SectionLabel, StatusDot } from "@/components/ui/Hud";
import { contactInfo, projectScopes } from "@/data/site";
import {
  MESSAGE_MAX,
  submitContact,
  validateContact,
  type ContactErrors,
  type ContactPayload,
} from "@/lib/contact";

type Status = "idle" | "sending" | "success" | "error";

const empty: ContactPayload = { name: "", email: "", scope: "", message: "", company_url: "" };

export function Contact() {
  return (
    <section id="contact" className="relative scroll-mt-[72px] py-28 md:py-40">
      <div aria-hidden className="hud-grid absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_bottom,black,transparent_70%)]" />
      <div className="relative mx-auto max-w-[1400px] px-5 md:px-8">
        <SectionLabel index="03" label="Contact" status="Channel open" />

        <div className="mt-14 grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <Reveal>
              <h2 className="font-display text-[clamp(2.4rem,6vw,5rem)] font-bold leading-[0.95] tracking-tight">
                Open a <span className="text-gradient">channel.</span>
              </h2>
              <p className="mt-6 max-w-lg text-ink-dim">
                Tell us what you are building. A strategist, not a bot, replies within one business day.
              </p>
            </Reveal>
            <Reveal delay={0.1} className="mt-10">
              <ContactTerminal />
            </Reveal>
          </div>

          <Reveal delay={0.2} className="lg:col-span-5">
            <ContactInfo />
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function ContactTerminal() {
  const [values, setValues] = useState<ContactPayload>(empty);
  const [touched, setTouched] = useState<Partial<Record<keyof ContactPayload, boolean>>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [log, setLog] = useState<string[]>([]);
  const [ticket, setTicket] = useState<string>("");
  const [serverError, setServerError] = useState<string>("");

  const errors = validateContact(values);
  const visibleErrors: ContactErrors = Object.fromEntries(
    Object.entries(errors).filter(([k]) => touched[k as keyof ContactPayload]),
  );

  const set = <K extends keyof ContactPayload>(k: K, v: ContactPayload[K]) =>
    setValues((prev) => ({ ...prev, [k]: v }));
  const blur = (k: keyof ContactPayload) => setTouched((t) => ({ ...t, [k]: true }));

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setTouched({ name: true, email: true, scope: true, message: true });
    if (Object.keys(errors).length) {
      const first = Object.keys(errors)[0];
      document.getElementById(`field-${first}`)?.focus();
      return;
    }
    setStatus("sending");
    setServerError("");
    setLog([]);
    const res = await submitContact(values, (line) => setLog((l) => [...l, line]));
    if (res.ok) {
      setTicket(res.ticket ?? "");
      setStatus("success");
    } else {
      setServerError(res.error ?? "Unknown error.");
      setStatus("error");
    }
  };

  const reset = () => {
    setValues(empty);
    setTouched({});
    setStatus("idle");
    setLog([]);
  };

  return (
    <div className="panel relative">
      <HudCorners />
      {/* Terminal chrome */}
      <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-3">
        <div className="flex items-center gap-3">
          <span className="flex gap-1.5" aria-hidden>
            <span className="h-2 w-2 rounded-full bg-white/15" />
            <span className="h-2 w-2 rounded-full bg-white/15" />
            <span className="h-2 w-2 rounded-full bg-cyan-signal/70" />
          </span>
          <span className="font-mono text-[11px] uppercase tracking-hud text-ink-dim">
            terminal <span className="text-ink-faint">//</span> transmit
          </span>
        </div>
        <span className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-hud text-ink-faint">
          <StatusDot tone={status === "error" ? "amber" : "green"} />
          {status === "sending" ? "TX…" : status === "success" ? "DELIVERED" : status === "error" ? "FAULT" : "READY"}
        </span>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {status === "success" ? (
          <motion.div
            key="success"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="px-5 py-14 text-center md:px-10"
            role="status"
          >
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-full border border-brand-green/50 text-2xl text-brand-green shadow-[0_0_30px_-6px_#2FD6A0]">
              ✓
            </div>
            <h3 className="mt-6 font-display text-2xl font-semibold">Transmission received.</h3>
            <p className="mx-auto mt-3 max-w-md text-ink-dim">
              Thanks {values.name.split(" ")[0]}. Your ticket is{" "}
              <span className="font-mono text-cyan-signal">{ticket}</span>. Expect a reply at{" "}
              <span className="text-ink">{values.email}</span> within {contactInfo.responseTime.replace("<", "").trim()}.
            </p>
            <p className="mt-2 font-mono text-[10px] uppercase tracking-hud text-amber-warn">
              Test mode: nothing was actually sent
            </p>
            <button type="button" onClick={reset} className="btn btn-ghost mt-8">
              Send another
            </button>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onSubmit={onSubmit}
            noValidate
            className="space-y-6 p-5 md:p-8"
          >
            <div className="grid gap-6 md:grid-cols-2">
              <Field label="Name" name="name" error={visibleErrors.name} index="01">
                {(p) => (
                  <input
                    {...p}
                    type="text"
                    autoComplete="name"
                    placeholder="Salma Bennani"
                    value={values.name}
                    onChange={(e) => set("name", e.target.value)}
                    onBlur={() => blur("name")}
                    className="field"
                  />
                )}
              </Field>
              <Field label="Email" name="email" error={visibleErrors.email} index="02">
                {(p) => (
                  <input
                    {...p}
                    type="email"
                    autoComplete="email"
                    inputMode="email"
                    placeholder="salma@company.ma"
                    value={values.email}
                    onChange={(e) => set("email", e.target.value)}
                    onBlur={() => blur("email")}
                    className="field"
                  />
                )}
              </Field>
            </div>

            <fieldset>
              <legend className="mb-3 flex items-center gap-3 font-mono text-[11px] uppercase tracking-hud text-ink-dim">
                <span className="text-cyan-signal">03</span> Project scope
              </legend>
              <div className="flex flex-wrap gap-2" role="radiogroup" aria-describedby="err-scope">
                {projectScopes.map((s) => {
                  const checked = values.scope === s;
                  return (
                    <label
                      key={s}
                      className={`cursor-pointer border px-3 py-2 font-mono text-[11px] transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-1 has-[:focus-visible]:outline-cyan-signal ${
                        checked
                          ? "border-cyan-signal bg-cyan-signal/10 text-cyan-signal"
                          : "border-white/10 text-ink-dim hover:border-white/30 hover:text-ink"
                      }`}
                    >
                      <input
                        id={s === projectScopes[0] ? "field-scope" : undefined}
                        type="radio"
                        name="scope"
                        value={s}
                        checked={checked}
                        onChange={() => {
                          set("scope", s);
                          blur("scope");
                        }}
                        className="sr-only"
                      />
                      {checked ? "◆ " : "◇ "}
                      {s}
                    </label>
                  );
                })}
              </div>
              <FieldError id="err-scope" error={visibleErrors.scope} />
            </fieldset>

            <Field
              label="Message"
              name="message"
              error={visibleErrors.message}
              index="04"
              aside={
                <span className={values.message.length > MESSAGE_MAX ? "text-amber-warn" : ""}>
                  {values.message.length}/{MESSAGE_MAX}
                </span>
              }
            >
              {(p) => (
                <textarea
                  {...p}
                  rows={5}
                  placeholder="We're launching a new product in Q2 and need a site, a brand refresh and social content…"
                  value={values.message}
                  onChange={(e) => set("message", e.target.value)}
                  onBlur={() => blur("message")}
                  className="field resize-y"
                />
              )}
            </Field>

            {/* Honeypot */}
            <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
              <label>
                Company URL
                <input
                  tabIndex={-1}
                  autoComplete="off"
                  value={values.company_url}
                  onChange={(e) => set("company_url", e.target.value)}
                />
              </label>
            </div>

            {/* Transmission log */}
            <AnimatePresence>
              {(status === "sending" || status === "error") && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden border border-white/[0.06] bg-void/70 p-4 font-mono text-[12px] leading-relaxed"
                  aria-live="polite"
                >
                  {log.map((l, i) => (
                    <div key={i} className="text-ink-dim">
                      <span className="text-cyan-signal">&gt;</span> {l}{" "}
                      {(i < log.length - 1 || status !== "sending") && <span className="text-brand-green">ok</span>}
                    </div>
                  ))}
                  {status === "sending" && <span className="inline-block h-3 w-2 bg-cyan-signal animate-blink" />}
                  {status === "error" && (
                    <div className="mt-1 text-amber-warn" role="alert">
                      <span>!</span> ERR: {serverError}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex flex-col-reverse items-start justify-between gap-4 border-t border-white/[0.06] pt-6 sm:flex-row sm:items-center">
              <p className="font-mono text-[10px] uppercase tracking-hud text-ink-faint">
                Test build: submissions are simulated. Use <span className="text-ink-dim">fail@…</span> to test errors.
              </p>
              <button
                type="submit"
                disabled={status === "sending"}
                data-cursor="SEND"
                className="btn btn-primary disabled:cursor-wait disabled:opacity-60"
              >
                {status === "sending" ? "Transmitting…" : status === "error" ? "Retry transmission" : "Transmit"}
                <span aria-hidden>↗</span>
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}

interface FieldRenderProps {
  id: string;
  name: string;
  "aria-invalid": boolean;
  "aria-describedby": string | undefined;
}

function Field({
  label,
  name,
  error,
  index,
  aside,
  children,
}: {
  label: string;
  name: keyof ContactPayload;
  error?: string;
  index: string;
  aside?: ReactNode;
  children: (p: FieldRenderProps) => ReactNode;
}) {
  const errId = `err-${name}`;
  return (
    <div>
      <label
        htmlFor={`field-${name}`}
        className="mb-2 flex items-center justify-between font-mono text-[11px] uppercase tracking-hud text-ink-dim"
      >
        <span className="flex items-center gap-3">
          <span className="text-cyan-signal">{index}</span> {label}
        </span>
        {aside && <span className="normal-case tracking-normal text-ink-faint">{aside}</span>}
      </label>
      <div className={error ? "[&_.field]:border-amber-warn/60" : ""}>
        {children({
          id: `field-${name}`,
          name,
          "aria-invalid": !!error,
          "aria-describedby": error ? errId : undefined,
        })}
      </div>
      <FieldError id={errId} error={error} />
    </div>
  );
}

function FieldError({ id, error }: { id: string; error?: string }) {
  return (
    <AnimatePresence>
      {error && (
        <motion.p
          id={id}
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="mt-2 font-mono text-[11px] text-amber-warn"
        >
          ERR: {error}
        </motion.p>
      )}
    </AnimatePresence>
  );
}

function ContactInfo() {
  const localTime = useLocalTime(contactInfo.timezone);
  const rowId = useId();
  const rows: { k: string; v: ReactNode }[] = [
    {
      k: "Email",
      v: (
        <a href={`mailto:${contactInfo.email}`} className="hover:text-cyan-signal">
          {contactInfo.email}
        </a>
      ),
    },
    {
      k: "Phone",
      v: (
        <a href={`tel:${contactInfo.phoneHref}`} className="hover:text-cyan-signal">
          {contactInfo.phone}
        </a>
      ),
    },
    { k: "Base", v: contactInfo.location },
    {
      k: "Local time",
      v: (
        <span className="tabular-nums">
          {localTime} <span className="text-ink-faint">({contactInfo.timezone})</span>
        </span>
      ),
    },
    { k: "Hours", v: contactInfo.hours },
  ];

  return (
    <TiltCard max={4} className="panel h-full overflow-hidden">
      <HudCorners />
      <div aria-hidden className="absolute inset-0 opacity-40">
        <HiggsfieldMedia slot="contactBeacon" className="h-full w-full" />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-panel/40 via-slate-panel/80 to-slate-panel" />
      </div>

      <div className="relative p-6 md:p-8">
        <div className="flex items-center justify-between">
          <span className="hud-label text-cyan-signal">Comms array</span>
          <span className="flex items-center gap-2 border border-brand-green/30 bg-brand-green/10 px-2 py-1 font-mono text-[10px] uppercase tracking-hud text-brand-green">
            <StatusDot tone="green" /> Online
          </span>
        </div>

        <div className="mt-8 border border-white/[0.06] bg-void/50 p-4">
          <div className="hud-label !text-[10px]">Avg. response time</div>
          <div className="mt-1 font-display text-4xl font-bold text-ink">
            {contactInfo.responseTime}
          </div>
          <div className="mt-3 h-1 bg-white/5">
            <div className="h-full w-[78%] bg-gradient-to-r from-brand-green to-cyan-signal" />
          </div>
        </div>

        <dl className="mt-8 divide-y divide-white/[0.06]">
          {rows.map((r) => (
            <div key={r.k} className="grid grid-cols-[110px_1fr] gap-4 py-3.5 text-sm" id={`${rowId}-${r.k}`}>
              <dt className="font-mono text-[11px] uppercase tracking-hud text-ink-faint">{r.k}</dt>
              <dd className="text-ink">{r.v}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-8">
          <div className="hud-label mb-3 !text-[10px]">Frequencies</div>
          <ul className="flex flex-wrap gap-2">
            {contactInfo.socials.map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="btn btn-ghost !px-3 !py-2 !text-[10px]"
                  aria-label={`${s.label}: ${s.handle}`}
                >
                  {s.label} <span className="normal-case tracking-normal text-ink-faint">{s.handle}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
        <p className="mt-6 font-mono text-[10px] uppercase tracking-hud text-amber-warn/80">
          Test data: replace in src/data/site.ts
        </p>
      </div>
    </TiltCard>
  );
}

function useLocalTime(tz: string) {
  const fmt = () =>
    new Date().toLocaleTimeString("en-GB", { timeZone: tz, hour: "2-digit", minute: "2-digit", hour12: false });
  const [t, setT] = useState(fmt);
  useEffect(() => {
    const id = setInterval(() => setT(fmt()), 15_000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tz]);
  return t;
}
