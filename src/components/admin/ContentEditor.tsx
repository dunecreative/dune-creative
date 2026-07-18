"use client";

import React, { useState } from "react";
import type {
  AboutBioContent,
  AboutMediaContent,
  BackgroundImage,
  ContactFormContent,
  ContactInfoContent,
  FooterContent,
  HeaderContent,
  HomeBackgroundContent,
  HomeHeroContent,
  MotionGridContent,
  MotionGridItem,
  MotionIntroContent,
  NavChild,
  NavLink,
  PageKey,
  PortfoliosIntroContent,
  PortfoliosSettingsContent,
  SeoContent,
  ServiceAddon,
  ServicePackage,
  ServicesAddonsContent,
  ServicesCtaContent,
  ServicesIntroContent,
  ServicesPackagesContent,
  SocialLink,
  SocialLinksContent,
  SocialPlatform,
} from "@/lib/page-content-defaults";
import { newId, SEO_PAGE_KEYS } from "@/lib/page-content-defaults";
import {
  CrudListEditor,
  Field,
  SaveButton,
  inputClass,
  textareaClass,
} from "@/components/admin/content-editor-ui";

type ContentState = Record<string, Record<string, unknown>>;

type Tab =
  | "site"
  | "home"
  | "about"
  | "services"
  | "contact"
  | "portfolios"
  | "motion"
  | "seo";

interface Props {
  initialContent: ContentState;
}

export default function ContentEditor({ initialContent }: Props) {
  const [content, setContent] = useState<ContentState>(initialContent);
  const [tab, setTab] = useState<Tab>("site");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: "success" | "error" } | null>(
    null
  );
  const [expandedNav, setExpandedNav] = useState<string | null>(null);

  const notify = (text: string, type: "success" | "error") => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 4000);
  };

  const getSection = <T,>(pageKey: string, sectionKey: string): T =>
    content[pageKey]?.[sectionKey] as T;

  const updateSection = (pageKey: string, sectionKey: string, value: unknown) => {
    setContent((prev) => ({
      ...prev,
      [pageKey]: { ...prev[pageKey], [sectionKey]: value },
    }));
  };

  const saveSection = async (pageKey: string, sectionKey: string) => {
    setSaving(true);
    try {
      const res = await fetch("/api/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pageKey,
          sectionKey,
          content: content[pageKey][sectionKey],
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        notify(data.error || "Save failed", "error");
        return;
      }
      notify(`${pageKey} / ${sectionKey} saved`, "success");
    } catch {
      notify("Save failed", "error");
    } finally {
      setSaving(false);
    }
  };

  const tabs: { key: Tab; label: string }[] = [
    { key: "site", label: "Site & Nav" },
    { key: "home", label: "Home" },
    { key: "about", label: "About" },
    { key: "services", label: "Services" },
    { key: "contact", label: "Contact" },
    { key: "portfolios", label: "Portfolios" },
    { key: "motion", label: "Motion" },
    { key: "seo", label: "SEO" },
  ];

  const header = getSection<HeaderContent>("site", "header");
  const social = getSection<SocialLinksContent>("site", "social");
  const footer = getSection<FooterContent>("site", "footer");
  const homeHero = getSection<HomeHeroContent>("home", "hero");
  const homeBackground = getSection<HomeBackgroundContent>("home", "background");
  const aboutBio = getSection<AboutBioContent>("about", "bio");
  const aboutMedia = getSection<AboutMediaContent>("about", "media");
  const servicesIntro = getSection<ServicesIntroContent>("services", "intro");
  const servicesPackages = getSection<ServicesPackagesContent>("services", "packages");
  const servicesAddons = getSection<ServicesAddonsContent>("services", "addons");
  const servicesCta = getSection<ServicesCtaContent>("services", "cta");
  const contactInfo = getSection<ContactInfoContent>("contact", "info");
  const contactForm = getSection<ContactFormContent>("contact", "form");
  const portfoliosIntro = getSection<PortfoliosIntroContent>("portfolios", "intro");
  const portfoliosSettings = getSection<PortfoliosSettingsContent>("portfolios", "settings");
  const motionIntro = getSection<MotionIntroContent>("motion", "intro");
  const motionGrid = getSection<MotionGridContent>("motion", "grid");

  const updateNavLink = (index: number, patch: Partial<NavLink>) => {
    const links = [...header.navLinks];
    links[index] = { ...links[index], ...patch };
    updateSection("site", "header", { ...header, navLinks: links });
  };

  const addNavChild = (navIndex: number) => {
    const links = [...header.navLinks];
    const link = links[navIndex];
    const children = [...(link.children || [])];
    children.push({ id: newId("nav-child"), label: "New Item", href: "/" });
    links[navIndex] = { ...link, children, usePortfolioCategories: false };
    updateSection("site", "header", { ...header, navLinks: links });
  };

  const updateNavChild = (navIndex: number, childIndex: number, patch: Partial<NavChild>) => {
    const links = [...header.navLinks];
    const children = [...(links[navIndex].children || [])];
    children[childIndex] = { ...children[childIndex], ...patch };
    links[navIndex] = { ...links[navIndex], children };
    updateSection("site", "header", { ...header, navLinks: links });
  };

  const removeNavChild = (navIndex: number, childIndex: number) => {
    const links = [...header.navLinks];
    const children = (links[navIndex].children || []).filter((_, i) => i !== childIndex);
    links[navIndex] = { ...links[navIndex], children };
    updateSection("site", "header", { ...header, navLinks: links });
  };

  const platforms: SocialPlatform[] = [
    "instagram",
    "facebook",
    "twitter",
    "youtube",
    "linkedin",
    "tiktok",
    "custom",
  ];

  return (
    <div className="max-w-5xl relative">
      {message && (
        <div
          className={`mb-6 px-4 py-3 text-sm border ${message.type === "success"
            ? "bg-green-950/50 border-green-700 text-green-200"
            : "bg-red-950/50 border-red-700 text-red-200"
            }`}
        >
          {message.text}
        </div>
      )}

      <div className="flex flex-wrap gap-2 mb-8 border-b border-white/10 pb-4">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`px-4 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors ${tab === t.key
              ? "bg-gold text-black"
              : "bg-zinc-900 text-zinc-400 hover:text-white border border-white/10"
              }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* SITE & NAV */}
      {tab === "site" && (
        <div className="space-y-10">
          <section className="space-y-6">
            <h2 className="font-editorial text-2xl uppercase tracking-widest">Logo</h2>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Line 1">
                <input
                  className={inputClass}
                  value={header.logoLine1}
                  onChange={(e) =>
                    updateSection("site", "header", { ...header, logoLine1: e.target.value })
                  }
                />
              </Field>
              <Field label="Line 2">
                <input
                  className={inputClass}
                  value={header.logoLine2}
                  onChange={(e) =>
                    updateSection("site", "header", { ...header, logoLine2: e.target.value })
                  }
                />
              </Field>
            </div>
          </section>

          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-editorial text-2xl uppercase tracking-widest">
                Navigation Links
              </h2>
              <button
                type="button"
                onClick={() =>
                  updateSection("site", "header", {
                    ...header,
                    navLinks: [
                      ...header.navLinks,
                      { id: newId("nav"), label: "NEW", href: "/", children: [] },
                    ],
                  })
                }
                className="text-xs font-bold uppercase tracking-widest text-gold"
              >
                + Add Nav Link
              </button>
            </div>

            {header.navLinks.map((link, navIndex) => (
              <div key={link.id} className="bg-zinc-900/50 border border-white/10 p-5 space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] text-zinc-500 uppercase tracking-widest">
                    Nav {navIndex + 1}
                  </span>
                  {header.navLinks.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        updateSection("site", "header", {
                          ...header,
                          navLinks: header.navLinks.filter((_, i) => i !== navIndex),
                        })
                      }
                      className="text-red-500 text-xs uppercase tracking-widest"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Label">
                    <input
                      className={inputClass}
                      value={link.label}
                      onChange={(e) => updateNavLink(navIndex, { label: e.target.value })}
                    />
                  </Field>
                  <Field label="URL">
                    <input
                      className={inputClass}
                      value={link.href}
                      onChange={(e) => updateNavLink(navIndex, { href: e.target.value })}
                    />
                  </Field>
                </div>
                <label className="flex items-center gap-2 text-xs uppercase tracking-wider cursor-pointer">
                  <input
                    type="checkbox"
                    checked={!!link.usePortfolioCategories}
                    onChange={(e) =>
                      updateNavLink(navIndex, { usePortfolioCategories: e.target.checked })
                    }
                    className="accent-gold"
                  />
                  Auto-fill dropdown from Portfolio Categories (DB)
                </label>

                {!link.usePortfolioCategories && (
                  <div className="border-t border-white/10 pt-4 space-y-3">
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedNav(expandedNav === link.id ? null : link.id)
                      }
                      className="text-xs text-zinc-400 uppercase tracking-widest"
                    >
                      {expandedNav === link.id ? "▼" : "▶"} Dropdown children (
                      {link.children?.length || 0})
                    </button>
                    {expandedNav === link.id && (
                      <div className="space-y-3 pl-4 border-l border-white/10">
                        {(link.children || []).map((child, childIndex) => (
                          <div key={child.id} className="grid grid-cols-2 gap-3">
                            <input
                              className={inputClass}
                              value={child.label}
                              placeholder="Label"
                              onChange={(e) =>
                                updateNavChild(navIndex, childIndex, { label: e.target.value })
                              }
                            />
                            <div className="flex gap-2">
                              <input
                                className={inputClass}
                                value={child.href}
                                placeholder="/path"
                                onChange={(e) =>
                                  updateNavChild(navIndex, childIndex, { href: e.target.value })
                                }
                              />
                              <button
                                type="button"
                                onClick={() => removeNavChild(navIndex, childIndex)}
                                className="text-red-500 px-2"
                              >
                                ×
                              </button>
                            </div>
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={() => addNavChild(navIndex)}
                          className="text-xs text-gold uppercase tracking-widest"
                        >
                          + Add dropdown item
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
            <SaveButton
              saving={saving}
              label="Save Header & Navigation"
              onClick={() => saveSection("site", "header")}
            />
          </section>

          <section className="space-y-4 border-t border-white/10 pt-8">
            <h2 className="font-editorial text-2xl uppercase tracking-widest">Social Links</h2>
            <CrudListEditor<SocialLink>
              items={social.links}
              onChange={(links) => updateSection("site", "social", { links })}
              onAdd={() =>
                updateSection("site", "social", {
                  links: [
                    ...social.links,
                    {
                      id: newId("social"),
                      label: "New Link",
                      href: "https://",
                      platform: "custom" as SocialPlatform,
                    },
                  ],
                })
              }
              addLabel="+ Add Social Link"
              minItems={0}
              renderItem={(item, _i, update) => (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Field label="Label">
                    <input
                      className={inputClass}
                      value={item.label}
                      onChange={(e) => update({ label: e.target.value })}
                    />
                  </Field>
                  <Field label="URL">
                    <input
                      className={inputClass}
                      value={item.href}
                      onChange={(e) => update({ href: e.target.value })}
                    />
                  </Field>
                  <Field label="Platform (icon)">
                    <select
                      className={inputClass}
                      value={item.platform}
                      onChange={(e) =>
                        update({ platform: e.target.value as SocialPlatform })
                      }
                    >
                      {platforms.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>
              )}
            />
            <SaveButton
              saving={saving}
              label="Save Social Links"
              onClick={() => saveSection("site", "social")}
            />
          </section>

          <section className="space-y-4 border-t border-white/10 pt-8">
            <h2 className="font-editorial text-2xl uppercase tracking-widest">Footer</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Copyright">
                <input
                  className={inputClass}
                  value={footer?.copyright || ""}
                  onChange={(e) =>
                    updateSection("site", "footer", { ...footer, copyright: e.target.value })
                  }
                />
              </Field>
              <Field label="Tagline">
                <input
                  className={inputClass}
                  value={footer?.tagline || ""}
                  onChange={(e) =>
                    updateSection("site", "footer", { ...footer, tagline: e.target.value })
                  }
                />
              </Field>
            </div>
            <SaveButton
              saving={saving}
              label="Save Footer"
              onClick={() => saveSection("site", "footer")}
            />
          </section>
        </div>
      )}

      {/* HOME */}
      {tab === "home" && (
        <div className="space-y-10">
          <section className="space-y-6">
            <h2 className="font-editorial text-2xl uppercase tracking-widest">Home Hero</h2>
            <Field label="Heading Line 1">
              <input
                className={inputClass}
                value={homeHero.line1}
                onChange={(e) =>
                  updateSection("home", "hero", { ...homeHero, line1: e.target.value })
                }
              />
            </Field>
            <Field label="Heading Line 2">
              <input
                className={inputClass}
                value={homeHero.line2}
                onChange={(e) =>
                  updateSection("home", "hero", { ...homeHero, line2: e.target.value })
                }
              />
            </Field>
            <Field label="Subtext">
              <textarea
                className={textareaClass}
                value={homeHero.subtext}
                onChange={(e) =>
                  updateSection("home", "hero", { ...homeHero, subtext: e.target.value })
                }
              />
            </Field>
            <SaveButton saving={saving} label="Save Home Hero" onClick={() => saveSection("home", "hero")} />
          </section>

          <section className="space-y-4 border-t border-white/10 pt-8">
            <h2 className="font-editorial text-2xl uppercase tracking-widest">Background Images</h2>
            <p className="text-zinc-500 text-sm">
              Manage the scrolling background images on the home page.
            </p>
            <CrudListEditor<BackgroundImage>
              items={homeBackground?.images || []}
              onChange={(images) => updateSection("home", "background", { images })}
              onAdd={() =>
                updateSection("home", "background", {
                  images: [
                    ...(homeBackground?.images || []),
                    { id: newId("bg"), url: "" },
                  ],
                })
              }
              addLabel="+ Add Image"
              minItems={1}
              renderItem={(img, _i, update) => (
                <Field label="Image URL">
                  <input
                    className={inputClass}
                    value={img.url}
                    onChange={(e) => update({ url: e.target.value })}
                  />
                </Field>
              )}
            />
            <SaveButton
              saving={saving}
              label="Save Background Images"
              onClick={() => saveSection("home", "background")}
            />
          </section>
        </div>
      )}

      {/* ABOUT */}
      {tab === "about" && (
        <div className="space-y-10">
          <section className="space-y-6">
            <h2 className="font-editorial text-2xl uppercase tracking-widest">About Page</h2>
            <Field label="Heading (line breaks = new lines)">
              <textarea
                className={textareaClass}
                value={aboutBio.heading}
                onChange={(e) =>
                  updateSection("about", "bio", { ...aboutBio, heading: e.target.value })
                }
              />
            </Field>
            <Field label="Bio (blank line between paragraphs)">
              <textarea
                className={`${textareaClass} min-h-[240px]`}
                value={aboutBio.body}
                onChange={(e) =>
                  updateSection("about", "bio", { ...aboutBio, body: e.target.value })
                }
              />
            </Field>
            <SaveButton saving={saving} label="Save About Bio" onClick={() => saveSection("about", "bio")} />
          </section>

          <section className="space-y-4 border-t border-white/10 pt-8">
            <h2 className="font-editorial text-2xl uppercase tracking-widest">Media Settings</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Portrait URL">
                <input
                  className={inputClass}
                  value={aboutMedia?.portraitUrl || ""}
                  onChange={(e) =>
                    updateSection("about", "media", { ...aboutMedia, portraitUrl: e.target.value })
                  }
                />
              </Field>
              <Field label="Accent Color">
                <input
                  className={inputClass}
                  type="color"
                  value={aboutMedia?.accentColor || "#E52D3D"}
                  onChange={(e) =>
                    updateSection("about", "media", { ...aboutMedia, accentColor: e.target.value })
                  }
                />
              </Field>
            </div>
            <SaveButton
              saving={saving}
              label="Save About Media"
              onClick={() => saveSection("about", "media")}
            />
          </section>
        </div>
      )}

      {/* SERVICES */}
      {tab === "services" && (
        <div className="space-y-10">
          <section className="space-y-6">
            <h2 className="font-editorial text-2xl uppercase tracking-widest">Intro</h2>
            <Field label="Eyebrow">
              <input
                className={inputClass}
                value={servicesIntro.eyebrow}
                onChange={(e) =>
                  updateSection("services", "intro", { ...servicesIntro, eyebrow: e.target.value })
                }
              />
            </Field>
            <Field label="Heading">
              <input
                className={inputClass}
                value={servicesIntro.heading}
                onChange={(e) =>
                  updateSection("services", "intro", { ...servicesIntro, heading: e.target.value })
                }
              />
            </Field>
            <Field label="Subtext">
              <textarea
                className={textareaClass}
                value={servicesIntro.subtext}
                onChange={(e) =>
                  updateSection("services", "intro", { ...servicesIntro, subtext: e.target.value })
                }
              />
            </Field>
            <SaveButton
              saving={saving}
              label="Save Intro"
              onClick={() => saveSection("services", "intro")}
            />
          </section>

          <section className="space-y-4 border-t border-white/10 pt-8">
            <h2 className="font-editorial text-2xl uppercase tracking-widest">Packages</h2>
            <CrudListEditor<ServicePackage>
              items={servicesPackages.packages}
              onChange={(packages) => updateSection("services", "packages", { packages })}
              onAdd={() =>
                updateSection("services", "packages", {
                  packages: [
                    ...servicesPackages.packages,
                    {
                      id: newId("pkg"),
                      title: "New Package",
                      description: "",
                      price: "",
                      featured: false,
                    },
                  ],
                })
              }
              addLabel="+ Add Package"
              minItems={1}
              renderItem={(pkg, _i, update) => (
                <>
                  <Field label="Title">
                    <input
                      className={inputClass}
                      value={pkg.title}
                      onChange={(e) => update({ title: e.target.value })}
                    />
                  </Field>
                  <Field label="Description">
                    <textarea
                      className={textareaClass}
                      value={pkg.description}
                      onChange={(e) => update({ description: e.target.value })}
                    />
                  </Field>
                  <Field label="Price">
                    <input
                      className={inputClass}
                      value={pkg.price}
                      onChange={(e) => update({ price: e.target.value })}
                    />
                  </Field>
                  <label className="flex items-center gap-2 text-xs uppercase tracking-wider cursor-pointer">
                    <input
                      type="checkbox"
                      checked={pkg.featured}
                      onChange={(e) => update({ featured: e.target.checked })}
                      className="accent-gold"
                    />
                    Featured card
                  </label>
                </>
              )}
            />
            <SaveButton
              saving={saving}
              label="Save Packages"
              onClick={() => saveSection("services", "packages")}
            />
          </section>

          <section className="space-y-4 border-t border-white/10 pt-8">
            <h2 className="font-editorial text-2xl uppercase tracking-widest">Add-Ons</h2>
            <CrudListEditor<ServiceAddon>
              items={servicesAddons.addons}
              onChange={(addons) => updateSection("services", "addons", { addons })}
              onAdd={() =>
                updateSection("services", "addons", {
                  addons: [
                    ...servicesAddons.addons,
                    { id: newId("addon"), name: "", detail: "", price: "" },
                  ],
                })
              }
              addLabel="+ Add Add-On"
              minItems={0}
              renderItem={(addon, _i, update) => (
                <div className="grid grid-cols-1 gap-4">
                  <Field label="Name">
                    <input
                      className={inputClass}
                      value={addon.name}
                      onChange={(e) => update({ name: e.target.value })}
                    />
                  </Field>
                  <Field label="Detail">
                    <input
                      className={inputClass}
                      value={addon.detail}
                      onChange={(e) => update({ detail: e.target.value })}
                    />
                  </Field>
                  <Field label="Price">
                    <input
                      className={inputClass}
                      value={addon.price}
                      onChange={(e) => update({ price: e.target.value })}
                    />
                  </Field>
                </div>
              )}
            />
            <SaveButton
              saving={saving}
              label="Save Add-Ons"
              onClick={() => saveSection("services", "addons")}
            />
          </section>

          <section className="space-y-6 border-t border-white/10 pt-8">
            <h2 className="font-editorial text-2xl uppercase tracking-widest">Bottom CTA</h2>
            {(["eyebrow", "heading", "subtext", "buttonLabel"] as const).map((key) => (
              <Field key={key} label={key}>
                {key === "subtext" ? (
                  <textarea
                    className={textareaClass}
                    value={servicesCta[key]}
                    onChange={(e) =>
                      updateSection("services", "cta", { ...servicesCta, [key]: e.target.value })
                    }
                  />
                ) : (
                  <input
                    className={inputClass}
                    value={servicesCta[key]}
                    onChange={(e) =>
                      updateSection("services", "cta", { ...servicesCta, [key]: e.target.value })
                    }
                  />
                )}
              </Field>
            ))}
            <SaveButton
              saving={saving}
              label="Save CTA"
              onClick={() => saveSection("services", "cta")}
            />
          </section>
        </div>
      )}

      {/* CONTACT */}
      {tab === "contact" && (
        <div className="space-y-10">
          <section className="space-y-6">
            <h2 className="font-editorial text-2xl uppercase tracking-widest">Contact Info</h2>
            <Field label="Heading">
              <textarea
                className={textareaClass}
                value={contactInfo.heading}
                onChange={(e) =>
                  updateSection("contact", "info", { ...contactInfo, heading: e.target.value })
                }
              />
            </Field>
            <Field label="Subtext">
              <textarea
                className={textareaClass}
                value={contactInfo.subtext}
                onChange={(e) =>
                  updateSection("contact", "info", { ...contactInfo, subtext: e.target.value })
                }
              />
            </Field>
            <Field label="Studio Address">
              <textarea
                className={textareaClass}
                value={contactInfo.studioAddress}
                onChange={(e) =>
                  updateSection("contact", "info", {
                    ...contactInfo,
                    studioAddress: e.target.value,
                  })
                }
              />
            </Field>
            <Field label="Email">
              <input
                className={inputClass}
                value={contactInfo.email}
                onChange={(e) =>
                  updateSection("contact", "info", { ...contactInfo, email: e.target.value })
                }
              />
            </Field>
            <Field label="Phone">
              <input
                className={inputClass}
                value={contactInfo.phone}
                onChange={(e) =>
                  updateSection("contact", "info", { ...contactInfo, phone: e.target.value })
                }
              />
            </Field>
            <SaveButton
              saving={saving}
              label="Save Contact Info"
              onClick={() => saveSection("contact", "info")}
            />
          </section>

          <section className="space-y-6 border-t border-white/10 pt-8">
            <h2 className="font-editorial text-2xl uppercase tracking-widest">Form Labels</h2>
            {(
              [
                "nameLabel",
                "emailLabel",
                "subjectLabel",
                "messageLabel",
                "submitLabel",
                "successMessage",
              ] as const
            ).map((key) => (
              <Field key={key} label={key}>
                <input
                  className={inputClass}
                  value={contactForm[key]}
                  onChange={(e) =>
                    updateSection("contact", "form", { ...contactForm, [key]: e.target.value })
                  }
                />
              </Field>
            ))}
            <SaveButton
              saving={saving}
              label="Save Form Settings"
              onClick={() => saveSection("contact", "form")}
            />
          </section>
        </div>
      )}

      {/* PORTFOLIOS */}
      {tab === "portfolios" && (
        <div className="space-y-10">
          <section className="space-y-6">
            <h2 className="font-editorial text-2xl uppercase tracking-widest">
              Portfolios Page Header
            </h2>
            <p className="text-zinc-500 text-sm">
              Media items are managed in{" "}
              <a href="/admin/portfolios" className="text-gold hover:underline">
                Public Portfolios
              </a>
              . Categories come from the portfolio category manager.
            </p>
            <Field label="Eyebrow">
              <input
                className={inputClass}
                value={portfoliosIntro.eyebrow}
                onChange={(e) =>
                  updateSection("portfolios", "intro", {
                    ...portfoliosIntro,
                    eyebrow: e.target.value,
                  })
                }
              />
            </Field>
            <Field label="Title">
              <input
                className={inputClass}
                value={portfoliosIntro.title}
                onChange={(e) =>
                  updateSection("portfolios", "intro", {
                    ...portfoliosIntro,
                    title: e.target.value,
                  })
                }
              />
            </Field>
            <SaveButton
              saving={saving}
              label="Save Portfolios Header"
              onClick={() => saveSection("portfolios", "intro")}
            />
          </section>

          <section className="space-y-6 border-t border-white/10 pt-8">
            <h2 className="font-editorial text-2xl uppercase tracking-widest">Settings</h2>
            <Field label="All Filter Label">
              <input
                className={inputClass}
                value={portfoliosSettings?.allFilterLabel || ""}
                onChange={(e) =>
                  updateSection("portfolios", "settings", { ...portfoliosSettings, allFilterLabel: e.target.value })
                }
              />
            </Field>
            <Field label="Empty Grid Message">
              <textarea
                className={textareaClass}
                value={portfoliosSettings?.emptyGridMessage || ""}
                onChange={(e) =>
                  updateSection("portfolios", "settings", { ...portfoliosSettings, emptyGridMessage: e.target.value })
                }
              />
            </Field>
            <Field label="Empty Category Message">
              <textarea
                className={textareaClass}
                value={portfoliosSettings?.emptyCategoryMessage || ""}
                onChange={(e) =>
                  updateSection("portfolios", "settings", { ...portfoliosSettings, emptyCategoryMessage: e.target.value })
                }
              />
            </Field>
            <SaveButton
              saving={saving}
              label="Save Settings"
              onClick={() => saveSection("portfolios", "settings")}
            />
          </section>
        </div>
      )}

      {/* MOTION */}
      {tab === "motion" && (
        <div className="space-y-10">
          <section className="space-y-6">
            <h2 className="font-editorial text-2xl uppercase tracking-widest">Motion Page</h2>
            <Field label="Eyebrow">
              <input
                className={inputClass}
                value={motionIntro.eyebrow}
                onChange={(e) =>
                  updateSection("motion", "intro", { ...motionIntro, eyebrow: e.target.value })
                }
              />
            </Field>
            <Field label="Title">
              <input
                className={inputClass}
                value={motionIntro.title}
                onChange={(e) =>
                  updateSection("motion", "intro", { ...motionIntro, title: e.target.value })
                }
              />
            </Field>
            <Field label="Subtext">
              <textarea
                className={textareaClass}
                value={motionIntro.subtext}
                onChange={(e) =>
                  updateSection("motion", "intro", { ...motionIntro, subtext: e.target.value })
                }
              />
            </Field>
            <Field label="Featured Video URL (MP4, optional)" hint="Leave empty to use placeholder image">
              <input
                className={inputClass}
                value={motionIntro.featuredVideoUrl}
                onChange={(e) =>
                  updateSection("motion", "intro", {
                    ...motionIntro,
                    featuredVideoUrl: e.target.value,
                  })
                }
                placeholder="https://..."
              />
            </Field>
            <SaveButton
              saving={saving}
              label="Save Motion Page"
              onClick={() => saveSection("motion", "intro")}
            />
          </section>

          <section className="space-y-4 border-t border-white/10 pt-8">
            <h2 className="font-editorial text-2xl uppercase tracking-widest">Grid Items</h2>
            <CrudListEditor<MotionGridItem>
              items={motionGrid?.items || []}
              onChange={(items) => updateSection("motion", "grid", { items })}
              onAdd={() =>
                updateSection("motion", "grid", {
                  items: [
                    ...(motionGrid?.items || []),
                    { id: newId("m"), url: "", type: "image" },
                  ],
                })
              }
              addLabel="+ Add Grid Item"
              minItems={0}
              renderItem={(item, _i, update) => (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Field label="URL">
                    <input
                      className={inputClass}
                      value={item.url}
                      onChange={(e) => update({ url: e.target.value })}
                    />
                  </Field>
                  <Field label="Type">
                    <select
                      className={inputClass}
                      value={item.type}
                      onChange={(e) => update({ type: e.target.value as "image" | "video" })}
                    >
                      <option value="image">Image</option>
                      <option value="video">Video</option>
                    </select>
                  </Field>
                </div>
              )}
            />
            <SaveButton
              saving={saving}
              label="Save Grid Items"
              onClick={() => saveSection("motion", "grid")}
            />
          </section>
        </div>
      )}

      {/* SEO */}
      {tab === "seo" && (
        <section className="space-y-8">
          <h2 className="font-editorial text-2xl uppercase tracking-widest">SEO — All Pages</h2>
          {SEO_PAGE_KEYS.map((pageKey) => {
            const seo = getSection<SeoContent>(pageKey, "seo");
            const label = pageKey.charAt(0).toUpperCase() + pageKey.slice(1);
            return (
              <div
                key={pageKey}
                className="bg-zinc-900/50 border border-white/10 p-6 space-y-4"
              >
                <h3 className="text-sm font-bold uppercase tracking-widest text-gold">
                  {label}
                </h3>
                <Field label="Meta Title">
                  <input
                    className={inputClass}
                    value={seo.title}
                    onChange={(e) =>
                      updateSection(pageKey, "seo", { ...seo, title: e.target.value })
                    }
                  />
                </Field>
                <Field label="Meta Description">
                  <textarea
                    className={textareaClass}
                    value={seo.description}
                    onChange={(e) =>
                      updateSection(pageKey, "seo", { ...seo, description: e.target.value })
                    }
                  />
                </Field>
                <SaveButton
                  saving={saving}
                  label={`Save ${label} SEO`}
                  onClick={() => saveSection(pageKey, "seo")}
                />
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
}
