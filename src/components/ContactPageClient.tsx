"use client";

import React, { useState } from "react";
import type {
  ContactFormContent,
  ContactInfoContent,
  SocialLinksContent,
} from "@/lib/page-content-defaults";

interface Props {
  info: ContactInfoContent;
  form: ContactFormContent;
  social: SocialLinksContent;
}

export default function ContactPageClient({ info, form, social }: Props) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Failed to send message");
        return;
      }
      alert(form.successMessage);
      setFormData({ name: "", email: "", subject: "", message: "" });
    } catch {
      alert("Failed to send message. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const headingLines = info.heading.split("\n").filter(Boolean);
  const addressLines = info.studioAddress.split("\n").filter(Boolean);
  const visibleSocial = social.links.filter((s) => s.href && s.href !== "#");

  return (
    <div className="pt-[160px] pb-20 px-6 md:px-10 lg:px-20 max-w-[1920px] mx-auto min-h-screen flex items-center relative z-10">
      <div className="flex flex-col lg:flex-row gap-20 lg:gap-32 w-full max-w-6xl mx-auto">
        <div className="w-full lg:w-5/12 flex flex-col gap-12">
          <div>
            <h1 className="font-editorial text-5xl md:text-6xl lg:text-7xl leading-none uppercase tracking-wide mb-6">
              {headingLines.map((line, i) => (
                <React.Fragment key={i}>
                  {line}
                  {i < headingLines.length - 1 && <br />}
                </React.Fragment>
              ))}
            </h1>
            <p className="text-zinc-400 text-lg leading-relaxed font-sans max-w-md">
              {info.subtext}
            </p>
          </div>

          <div className="flex flex-col gap-8">
            <div>
              <h3 className="text-sm font-semibold tracking-widest text-zinc-500 uppercase mb-2">
                {info.studioLabel}
              </h3>
              <p className="text-lg text-zinc-200">
                {addressLines.map((line, i) => (
                  <React.Fragment key={i}>
                    {line}
                    {i < addressLines.length - 1 && <br />}
                  </React.Fragment>
                ))}
              </p>
            </div>

            <div>
              <h3 className="text-sm font-semibold tracking-widest text-zinc-500 uppercase mb-2">
                {info.contactLabel}
              </h3>
              <p className="text-lg text-zinc-200">
                <a
                  href={`mailto:${info.email}`}
                  className="hover:text-white transition-colors block mb-1"
                >
                  {info.email}
                </a>
                <a href={`tel:${info.phone.replace(/\s/g, "")}`} className="hover:text-white transition-colors">
                  {info.phone}
                </a>
              </p>
            </div>

            {visibleSocial.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold tracking-widest text-zinc-500 uppercase mb-4">
                  Follow Us
                </h3>
                <div className="flex flex-wrap gap-6">
                  {visibleSocial.map((s) => (
                    <a
                      key={s.id}
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-zinc-400 hover:text-white transition-colors"
                    >
                      {s.label}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="w-full lg:w-7/12">
          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-8 bg-zinc-900/50 backdrop-blur-sm p-8 md:p-12 border border-white/5"
          >
            <div className="flex flex-col md:flex-row gap-8">
              <div className="flex flex-col gap-2 w-full">
                <label htmlFor="name" className="text-xs font-semibold tracking-widest text-zinc-400 uppercase">
                  {form.nameLabel}
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full bg-transparent border-b border-white/20 pb-3 text-white focus:outline-none focus:border-white transition-colors font-sans"
                />
              </div>
              <div className="flex flex-col gap-2 w-full">
                <label htmlFor="email" className="text-xs font-semibold tracking-widest text-zinc-400 uppercase">
                  {form.emailLabel}
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="w-full bg-transparent border-b border-white/20 pb-3 text-white focus:outline-none focus:border-white transition-colors font-sans"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="subject" className="text-xs font-semibold tracking-widest text-zinc-400 uppercase">
                {form.subjectLabel}
              </label>
              <input
                type="text"
                id="subject"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                required
                className="w-full bg-transparent border-b border-white/20 pb-3 text-white focus:outline-none focus:border-white transition-colors font-sans"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="message" className="text-xs font-semibold tracking-widest text-zinc-400 uppercase">
                {form.messageLabel}
              </label>
              <textarea
                id="message"
                name="message"
                value={formData.message}
                onChange={handleChange}
                required
                rows={5}
                className="w-full bg-transparent border-b border-white/20 pb-3 text-white focus:outline-none focus:border-white transition-colors font-sans resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-4 self-start font-editorial text-xl tracking-widest text-white uppercase border border-white/30 px-10 py-4 hover:bg-white hover:text-black transition-colors duration-300 disabled:opacity-50"
            >
              {submitting ? "Sending…" : form.submitLabel}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
