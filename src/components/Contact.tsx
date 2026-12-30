import { useState, type FormEvent } from "react";
import { PORTFOLIO_PROFILE as profile } from "../data/portfolio";
import {
  buildGmailHref,
  buildMailtoHref,
  validateContactField,
  validateContactForm,
  type ContactFormErrors,
  type ContactFormValues,
} from "../utils/contact";

const FIELDS = [
  { name: "name", label: "Nama", type: "text", autoComplete: "name" },
  { name: "email", label: "Email", type: "email", autoComplete: "email" },
  { name: "message", label: "Pesan", type: "textarea", autoComplete: "off" },
] as const;

export function Contact() {
  const [values, setValues] = useState<ContactFormValues>({ name: "", email: "", message: "" });
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [notice, setNotice] = useState("");
  const [copied, setCopied] = useState("");

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied("Alamat email disalin.");
    } catch {
      setCopied("Browser menolak menyalin. Pilih alamatnya lalu salin manual.");
    }
  };

  const update = (field: keyof ContactFormValues, next: string) => {
    setValues((prev) => ({ ...prev, [field]: next }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: validateContactField(field, next) }));
    }
    setNotice("");
  };

  const openDraft = (via: "app" | "gmail") => {
    const found = validateContactForm(values);
    setErrors(found);
    const firstInvalid = FIELDS.find((f) => found[f.name]);
    if (firstInvalid) {
      setNotice("");
      document.getElementById(`kontak-${firstInvalid.name}`)?.focus();
      return;
    }
    if (via === "gmail") {
      window.open(buildGmailHref(profile.email, values), "_blank", "noopener");
      setNotice("Draf dibuka di Gmail. Pesan terkirim setelah kamu menekan Kirim di sana.");
      return;
    }
    setNotice("Draf dibuka di aplikasi email. Tidak muncul apa-apa? Pakai tombol Gmail.");
    window.location.href = buildMailtoHref(profile.email, values);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    openDraft("app");
  };

  return (
    <section id="kontak" className="contact" data-contact>
      <div className="contact-day" data-contact-day>
        <div className="contact-grid">
          <div>
            <h2 className="contact-title">Mulai diskusi proyek</h2>
            <p className="contact-lead">
              Punya ide aplikasi, situs web, atau alat IoT? Ceritakan kebutuhannya lewat email.
            </p>
            <p>
              <a href={`mailto:${profile.email}`} className="contact-email link">
                {profile.email}
              </a>
            </p>
            <p className="contact-actions">
              <button type="button" className="link" onClick={copyEmail}>
                Salin alamat email
              </button>
              <a href={profile.githubUrl} target="_blank" rel="noreferrer" className="link">
                {profile.githubHandle}
              </a>
            </p>
            <p className="notice" aria-live="polite">
              {copied}
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            {FIELDS.map((field) => {
              const id = `kontak-${field.name}`;
              const error = errors[field.name];
              const shared = {
                id,
                name: field.name,
                autoComplete: field.autoComplete,
                value: values[field.name],
                "aria-invalid": Boolean(error),
                "aria-describedby": error ? `${id}-error` : undefined,
              };
              return (
                <div key={field.name} className="field">
                  <label htmlFor={id}>{field.label}</label>
                  {field.type === "textarea" ? (
                    <textarea {...shared} rows={4} onChange={(e) => update(field.name, e.target.value)} />
                  ) : (
                    <input
                      {...shared}
                      type={field.type}
                      onChange={(e) => update(field.name, e.target.value)}
                    />
                  )}
                  {error && (
                    <p id={`${id}-error`} className="field-error" role="alert">
                      {error}
                    </p>
                  )}
                </div>
              );
            })}
            <div className="form-actions">
              <button type="submit" className="button">
                Buka draf email
              </button>
              <button type="button" className="link" onClick={() => openDraft("gmail")}>
                Buka di Gmail
              </button>
            </div>
            <p className="notice" aria-live="polite">
              {notice}
            </p>
          </form>
        </div>
        <footer className="footer">
          <span>{profile.footerText}</span>
          <a href="#beranda" className="link">
            Kembali ke atas
          </a>
        </footer>
      </div>
    </section>
  );
}
