import { useState, type CSSProperties, type FormEvent } from "react";
import { PORTFOLIO_PROFILE } from "../data/portfolio";
import {
  buildMailtoHref,
  validateContactField,
  validateContactForm,
  type ContactFormErrors,
  type ContactFormValues,
} from "../utils/contact";
import type { ResolvedTheme } from "../utils/theme";

interface ContactDeskProps {
  polarity: ResolvedTheme;
  onReturnCore?: () => void;
  idPrefix?: string;
}

export function ContactDesk({
  polarity,
  onReturnCore,
  idPrefix = "contact",
}: ContactDeskProps) {
  const [values, setValues] = useState<ContactFormValues>({
    name: "",
    email: "",
    message: "",
  });
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [copyStatus, setCopyStatus] = useState<string>("");
  const [submitNotice, setSubmitNotice] = useState<string>("");

  const isLight = polarity === "light";

  const surfaceCls = isLight
    ? "bg-[#FFFFFF] text-[#080808] border-[#6B6B66]"
    : "bg-[#141414] text-[#F5F5F2] border-[#767676]";
  const mutedCls = isLight ? "text-[#575752]" : "text-[#A6A6A2]";
  const bodyCls = isLight ? "text-[#3A3A36]" : "text-[#C8C8C4]";
  const inputCls = isLight
    ? "bg-[#F4F4F0] text-[#080808] border-[#6B6B66] placeholder:text-[#575752]"
    : "bg-[#080808] text-[#F5F5F2] border-[#767676] placeholder:text-[#A6A6A2]";
  const primaryBtnCls = isLight
    ? "bg-[#080808] text-[#F4F4F0] hover:bg-[#222220] active:bg-[#3A3A36]"
    : "bg-[#F5F5F2] text-[#080808] hover:bg-[#DCDCD6] active:bg-[#C8C8C4]";
  const secondaryBtnCls = isLight
    ? "bg-[#FFFFFF] text-[#080808] border border-[#6B6B66] hover:bg-[#EAEAE4] active:bg-[#DCDCD4]"
    : "bg-[#080808] text-[#F5F5F2] border border-[#767676] hover:bg-[#1E1E1E] active:bg-[#2A2A2A]";

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PORTFOLIO_PROFILE.email);
      setCopyStatus("Alamat email disalin ke papan klip.");
    } catch {
      setCopyStatus(`Salin manual: ${PORTFOLIO_PROFILE.email}`);
    }
  };

  const handleChange = (field: keyof ContactFormValues, next: string) => {
    setValues((prev) => ({ ...prev, [field]: next }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: validateContactField(field, next) }));
    }
    if (submitNotice) setSubmitNotice("");
  };

  const handleBlur = (field: keyof ContactFormValues) => {
    setErrors((prev) => ({
      ...prev,
      [field]: validateContactField(field, values[field]),
    }));
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const validation = validateContactForm(values);
    setErrors(validation);
    if (Object.keys(validation).length > 0) {
      setSubmitNotice("Periksa kembali kolom yang masih belum valid.");
      return;
    }
    const href = buildMailtoHref(PORTFOLIO_PROFILE.email, values);
    setSubmitNotice("Membuka draf email di aplikasi email perangkat kamu.");
    window.location.href = href;
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
      <div
        style={{ "--stagger": 0 } as CSSProperties}
        className="stagger-item flex flex-col justify-between gap-6 lg:col-span-5"
      >
        <div>
          <p className={`text-[13px] font-semibold ${mutedCls}`}>
            04 / Pavilion Kontak
          </p>
          <h2 className="font-display mt-2 text-3xl leading-[1.15] font-extrabold tracking-[-0.025em] sm:text-4xl">
            Mulai Diskusi Proyek
          </h2>
          <p className={`mt-3 max-w-md text-[15px] leading-[1.65] sm:text-base ${bodyCls}`}>
            Terbuka untuk kolaborasi pengembangan aplikasi, situs web modern, dan sistem IoT.
          </p>

          <div
            className={`mt-6 border-t pt-5 ${
              isLight ? "border-[#D4D4CE]" : "border-[#2A2A2A]"
            }`}
          >
            <p className={`text-xs font-bold tracking-[0.12em] uppercase ${mutedCls}`}>
              Email Langsung
            </p>
            <a
              href={`mailto:${PORTFOLIO_PROFILE.email}`}
              className="mt-1 inline-block text-lg font-bold underline underline-offset-4 sm:text-xl"
            >
              {PORTFOLIO_PROFILE.email}
            </a>

            <div className="mt-3 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleCopyEmail}
                className={`min-h-[44px] rounded-[2px] px-4 py-2 text-sm font-bold transition-colors ${secondaryBtnCls}`}
              >
                Salin Email
              </button>
              <a
                href={PORTFOLIO_PROFILE.githubUrl}
                target="_blank"
                rel="noreferrer"
                className={`inline-flex min-h-[44px] items-center rounded-[2px] px-4 py-2 text-sm font-semibold transition-colors ${secondaryBtnCls}`}
              >
                {PORTFOLIO_PROFILE.githubHandle}
              </a>
            </div>

            <p className={`mt-2 min-h-[1.25rem] text-xs font-semibold ${mutedCls}`} aria-live="polite">
              {copyStatus}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          {onReturnCore ? (
            <button
              type="button"
              onClick={onReturnCore}
              className={`min-h-[44px] rounded-[2px] px-4 py-2 text-sm font-semibold transition-colors ${secondaryBtnCls}`}
            >
              Kembali ke Inti Atrium
            </button>
          ) : (
            <a
              href="#top"
              className={`inline-flex min-h-[44px] items-center rounded-[2px] px-4 py-2 text-sm font-semibold transition-colors ${secondaryBtnCls}`}
            >
              Kembali ke atas
            </a>
          )}
          <p className={`text-xs ${mutedCls}`}>{PORTFOLIO_PROFILE.footerText}</p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        style={{ "--stagger": 1 } as CSSProperties}
        className={`stagger-item rounded-[2px] border p-5 sm:p-6 lg:col-span-7 ${surfaceCls}`}
      >
        <div className="space-y-4">
          <div>
            <label htmlFor={`${idPrefix}-name`} className="block text-sm font-bold">
              Nama
            </label>
            <input
              id={`${idPrefix}-name`}
              name="name"
              type="text"
              autoComplete="name"
              placeholder="Nama Anda"
              value={values.name}
              onChange={(e) => handleChange("name", e.target.value)}
              onBlur={() => handleBlur("name")}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? `${idPrefix}-name-err` : undefined}
              className={`mt-1.5 min-h-[44px] w-full rounded-[2px] border px-3.5 py-2.5 text-sm ${inputCls}`}
            />
            {errors.name && (
              <p id={`${idPrefix}-name-err`} className="mt-1 text-xs font-bold" role="alert">
                Kesalahan: {errors.name}
              </p>
            )}
          </div>

          <div>
            <label htmlFor={`${idPrefix}-email`} className="block text-sm font-bold">
              Email
            </label>
            <input
              id={`${idPrefix}-email`}
              name="email"
              type="email"
              autoComplete="email"
              placeholder="nama@email.com"
              value={values.email}
              onChange={(e) => handleChange("email", e.target.value)}
              onBlur={() => handleBlur("email")}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? `${idPrefix}-email-err` : undefined}
              className={`mt-1.5 min-h-[44px] w-full rounded-[2px] border px-3.5 py-2.5 text-sm ${inputCls}`}
            />
            {errors.email && (
              <p id={`${idPrefix}-email-err`} className="mt-1 text-xs font-bold" role="alert">
                Kesalahan: {errors.email}
              </p>
            )}
          </div>

          <div>
            <label htmlFor={`${idPrefix}-message`} className="block text-sm font-bold">
              Pesan
            </label>
            <textarea
              id={`${idPrefix}-message`}
              name="message"
              rows={4}
              placeholder="Tulis pesan atau detail proyek..."
              value={values.message}
              onChange={(e) => handleChange("message", e.target.value)}
              onBlur={() => handleBlur("message")}
              aria-invalid={Boolean(errors.message)}
              aria-describedby={errors.message ? `${idPrefix}-message-err` : undefined}
              className={`mt-1.5 w-full rounded-[2px] border px-3.5 py-2.5 text-sm ${inputCls}`}
            />
            {errors.message && (
              <p id={`${idPrefix}-message-err`} className="mt-1 text-xs font-bold" role="alert">
                Kesalahan: {errors.message}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <button
              type="submit"
              className={`min-h-[46px] rounded-[2px] px-6 py-2.5 text-sm font-bold transition-colors ${primaryBtnCls}`}
            >
              Buka Draf Email
            </button>
            <p className={`text-xs font-semibold ${mutedCls}`} aria-live="polite">
              {submitNotice}
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
