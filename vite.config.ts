import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { PORTFOLIO_PROFILE as profile, SELECTED_PROJECTS } from "./src/data/portfolio";

const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/**
 * Menulis isi portofolio ke HTML awal untuk mesin pencari dan browser tanpa JavaScript.
 * Pengunjung biasa tidak melihatnya (lihat .static-content di index.html), dan React
 * menggantinya begitu aplikasi berjalan.
 */
function staticContent(): Plugin {
  return {
    name: "portfolio-static-content",
    transformIndexHtml(html) {
      const projects = SELECTED_PROJECTS.map(
        (p) =>
          `<li style="margin-top:1rem"><a href="${escapeHtml(p.liveUrl)}"><strong>${escapeHtml(p.title)}</strong></a><br>${escapeHtml(p.summary)}</li>`
      ).join("");
      const body = `<main class="static-content" style="max-width:44rem;padding:4.5rem 1.5rem;line-height:1.6">
<h1 style="font-size:2.5rem;line-height:1.1;font-weight:800">${escapeHtml(profile.fullName)}</h1>
<p style="margin-top:1rem"><strong>${escapeHtml(profile.role)}</strong></p>
<p>${escapeHtml(profile.heroIntro)}</p>
<ul>${projects}</ul>
<p style="margin-top:1.5rem"><a href="mailto:${profile.email}">${profile.email}</a>, <a href="${profile.githubUrl}">${profile.githubHandle}</a></p>
</main>`;
      const person = {
        "@context": "https://schema.org",
        "@type": "Person",
        name: profile.fullName,
        url: profile.siteUrl,
        image: new URL(profile.portraitSrc, profile.siteUrl).href,
        jobTitle: profile.role,
        affiliation: {
          "@type": "CollegeOrUniversity",
          name: "Universitas Muhammadiyah Surakarta",
        },
        sameAs: [profile.githubUrl],
      };
      return {
        html: html.replace("<!--static-content-->", () => body),
        tags: [
          {
            tag: "script",
            attrs: { type: "application/ld+json" },
            children: JSON.stringify(person).replace(/</g, "\\u003c"),
            injectTo: "head",
          },
        ],
      };
    },
  };
}

export default defineConfig({
  plugins: [react(), staticContent()],
});
