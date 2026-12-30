import { describe, expect, it } from "vitest";
import {
  validateContactField,
  validateContactForm,
  buildGmailHref,
  buildMailtoHref,
} from "../contact";

describe("contact form utilities", () => {
  it("validates individual fields cleanly", () => {
    expect(validateContactField("name", "  ")).toBeTruthy();
    expect(validateContactField("name", "A")).toBeTruthy();
    expect(validateContactField("name", "Budi Santoso")).toBeUndefined();

    expect(validateContactField("email", "")).toBeTruthy();
    expect(validateContactField("email", "bukan-email")).toBeTruthy();
    expect(validateContactField("email", "budi@contoh.id")).toBeUndefined();

    expect(validateContactField("message", "Halo")).toBeTruthy();
    expect(
      validateContactField("message", "Halo Atnan, saya ingin berdiskusi tentang proyek web.")
    ).toBeUndefined();
  });

  it("returns field errors map on invalid submission and empty object when valid", () => {
    const invalid = validateContactForm({
      name: "",
      email: "invalid",
      message: "tes",
    });
    expect(invalid.name).toBeTruthy();
    expect(invalid.email).toBeTruthy();
    expect(invalid.message).toBeTruthy();

    const valid = validateContactForm({
      name: "Raka Pratama",
      email: "raka@domain.id",
      message: "Mari berdiskusi mengenai integrasi IoT dan web dashboard.",
    });
    expect(valid).toEqual({});
  });

  it("builds a Gmail compose link carrying the same draft", () => {
    const url = new URL(
      buildGmailHref("penerima@contoh.id", {
        name: "Nama & Contoh",
        email: "pengirim@contoh.id",
        message: "Halo, bisa bantu proyek web?",
      })
    );
    expect(url.searchParams.get("to")).toBe("penerima@contoh.id");
    expect(url.searchParams.get("su")).toBe("Diskusi Proyek dari Nama & Contoh");
    expect(url.searchParams.get("body")).toContain("Halo, bisa bantu proyek web?");
  });

  it("builds a properly URL-encoded mailto href", () => {
    const href = buildMailtoHref("atnanseptian1@gmail.com", {
      name: "Raka Pratama",
      email: "raka@domain.id",
      message: "Halo, apakah bersedia kolaborasi proyek web?",
    });
    expect(href.startsWith("mailto:atnanseptian1@gmail.com?subject=")).toBe(true);
    expect(href).toContain(encodeURIComponent("Raka Pratama"));
    expect(href).toContain(encodeURIComponent("raka@domain.id"));
    expect(href).toContain(encodeURIComponent("kolaborasi proyek web?"));
  });
});
