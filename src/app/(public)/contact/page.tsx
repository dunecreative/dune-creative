"use client";

import React, { useState } from "react";
import Header from "../../components/Header";

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, handle form submission here
    console.log("Form submitted:", formData);
    alert("Thank you for reaching out! We'll get back to you soon.");
    setFormData({ name: "", email: "", subject: "", message: "" });
  };

  return (
    <main className="relative min-h-screen bg-black select-none text-white overflow-hidden">
      <Header />

      {/* Decorative Background Blur */}
      <div className="absolute top-1/4 -left-1/4 w-1/2 h-1/2 bg-red-900/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-1/2 h-1/2 bg-zinc-800/20 rounded-full blur-[120px] pointer-events-none" />

      <div className="pt-[160px] pb-20 px-6 md:px-10 lg:px-20 max-w-[1920px] mx-auto min-h-screen flex items-center relative z-10">

        <div className="flex flex-col lg:flex-row gap-20 lg:gap-32 w-full max-w-6xl mx-auto">

          {/* Left Contact Info */}
          <div className="w-full lg:w-5/12 flex flex-col gap-12">
            <div>
              <h1 className="font-editorial text-5xl md:text-6xl lg:text-7xl leading-none uppercase tracking-wide mb-6">
                GET IN <br /> TOUCH
              </h1>
              <p className="text-zinc-400 text-lg leading-relaxed font-sans max-w-md">
                Whether you have a project in mind, a collaboration proposal, or just want to say hello, we'd love to hear from you.
              </p>
            </div>

            <div className="flex flex-col gap-8">
              <div>
                <h3 className="text-sm font-semibold tracking-widest text-zinc-500 uppercase mb-2">Studio</h3>
                <p className="text-lg text-zinc-200">
                  123 Dune Creative<br />
                  Delhi, India 122201
                </p>
              </div>

              <div>
                <h3 className="text-sm font-semibold tracking-widest text-zinc-500 uppercase mb-2">Contact</h3>
                <p className="text-lg text-zinc-200">
                  <a href="mailto:hello@lindsayadler.com" className="hover:text-white transition-colors block mb-1">
                    hello@dunecreative.in
                  </a>
                  <a href="tel:+12125550199" className="hover:text-white transition-colors">
                    +91 9999999999
                  </a>
                </p>
              </div>

              <div>
                <h3 className="text-sm font-semibold tracking-widest text-zinc-500 uppercase mb-4">Follow Us</h3>
                <div className="flex gap-6">
                  <a href="#" className="text-zinc-400 hover:text-white transition-colors">Instagram</a>
                  <a href="#" className="text-zinc-400 hover:text-white transition-colors">Twitter</a>
                  <a href="#" className="text-zinc-400 hover:text-white transition-colors">Facebook</a>
                </div>
              </div>
            </div>
          </div>

          {/* Right Contact Form */}
          <div className="w-full lg:w-7/12">
            <form onSubmit={handleSubmit} className="flex flex-col gap-8 bg-zinc-900/50 backdrop-blur-sm p-8 md:p-12 border border-white/5">

              <div className="flex flex-col md:flex-row gap-8">
                <div className="flex flex-col gap-2 w-full">
                  <label htmlFor="name" className="text-xs font-semibold tracking-widest text-zinc-400 uppercase">Your Name</label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="w-full bg-transparent border-b border-white/20 pb-3 text-white focus:outline-none focus:border-white transition-colors placeholder:text-zinc-700 font-sans"
                    placeholder="Jane Doe"
                  />
                </div>
                <div className="flex flex-col gap-2 w-full">
                  <label htmlFor="email" className="text-xs font-semibold tracking-widest text-zinc-400 uppercase">Your Email</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="w-full bg-transparent border-b border-white/20 pb-3 text-white focus:outline-none focus:border-white transition-colors placeholder:text-zinc-700 font-sans"
                    placeholder="jane@example.com"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="subject" className="text-xs font-semibold tracking-widest text-zinc-400 uppercase">Subject</label>
                <input
                  type="text"
                  id="subject"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  required
                  className="w-full bg-transparent border-b border-white/20 pb-3 text-white focus:outline-none focus:border-white transition-colors placeholder:text-zinc-700 font-sans"
                  placeholder="Project Inquiry"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="message" className="text-xs font-semibold tracking-widest text-zinc-400 uppercase">Message</label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  rows={5}
                  className="w-full bg-transparent border-b border-white/20 pb-3 text-white focus:outline-none focus:border-white transition-colors placeholder:text-zinc-700 font-sans resize-none"
                  placeholder="Tell us about your project..."
                />
              </div>

              <button
                type="submit"
                className="mt-4 self-start font-editorial text-xl tracking-widest text-white uppercase border border-white/30 px-10 py-4 hover:bg-white hover:text-black transition-colors duration-300"
              >
                Send Message
              </button>

            </form>
          </div>

        </div>

      </div>
    </main>
  );
}
