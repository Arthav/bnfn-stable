"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import { FaArrowUp, FaEnvelope, FaGithub, FaLinkedin } from "react-icons/fa";
import styles from "./ContactSection.module.css";

const email = "christianbonafena7@gmail.com";
const emailHref = `mailto:${email}`;
const linkedIn = "https://www.linkedin.com/in/cbonz/";

const socials = [
  {
    icon: FaLinkedin,
    label: "LinkedIn",
    href: linkedIn,
    color: "hover:text-blue-400",
  },
  {
    icon: FaGithub,
    label: "GitHub",
    href: "https://github.com/Arthav",
    color: "hover:text-gray-300",
  },
  {
    icon: FaEnvelope,
    label: "Email",
    href: emailHref,
    color: "hover:text-pink-400",
  },
];

type CopyState = "idle" | "copied" | "error";

export default function ContactFooter() {
  const [copyState, setCopyState] = useState<CopyState>("idle");
  const copyAttempt = useRef(0);

  async function copyEmail() {
    const attempt = ++copyAttempt.current;
    let result: CopyState;

    try {
      await navigator.clipboard.writeText(email);
      result = "copied";
    } catch {
      result = "error";
    }

    if (attempt === copyAttempt.current) setCopyState(result);
  }

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="mt-24 w-full">
      <section id="contact" className={styles.contact} aria-labelledby="contact-title">
        <div className={styles.inner}>
          <div className={styles.content}>
            <h2 id="contact-title" className={styles.title}>Contact</h2>
            <p className={styles.availability}>Open to remote work and collaborations.</p>

            <address className={styles.routes}>
              <div className={styles.emailRow}>
                <a
                  className={styles.emailLink}
                  href={emailHref}
                  aria-label={`Email Christian Bonafena at ${email}`}
                >
                  {email}
                </a>
                <button
                  type="button"
                  className={styles.copy}
                  data-copy-state={copyState}
                  onClick={copyEmail}
                  aria-label="Copy email address"
                >
                  <span className={styles.copyGlyph} aria-hidden="true">
                    <Copy className={styles.copyIcon} size={15} />
                    <Check className={styles.checkIcon} size={16} />
                  </span>
                  <span>{copyState === "copied" ? "Copied" : "Copy"}</span>
                </button>
              </div>
              <p role="status" className={copyState === "error" ? styles.copyError : "sr-only"}>
                {copyState === "copied" && "Email address copied."}
                {copyState === "error" && "Select the email address to copy it."}
              </p>
              <a
                className={styles.linkedIn}
                href={linkedIn}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Connect on LinkedIn"
              >
                LinkedIn
                <ArrowUpRight size={17} aria-hidden="true" />
              </a>
            </address>
          </div>
          <div className={styles.artwork}>
            <Image
              src="/images/contact/correspondence.webp"
              alt=""
              width={1050}
              height={788}
              unoptimized
            />
          </div>
        </div>
      </section>

      <footer className="mt-16 pb-8 px-4 sm:px-8 md:px-16">
        <div className="flex flex-col items-center justify-between gap-6 border-t border-white/10 pt-8 md:flex-row">
          <div className="flex flex-col items-center gap-1 md:items-start">
            <span className="bg-gradient-to-r from-pink-500 to-purple-500 bg-clip-text text-lg font-bold text-transparent">
              Christian Bonafena
            </span>
            <span className="text-sm text-gray-500">
              &copy; {new Date().getFullYear()} All rights reserved.
            </span>
          </div>

          <div className="flex gap-5">
            {socials.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={social.label}
                className={`text-xl text-gray-500 transition-colors duration-300 ${social.color}`}
              >
                <social.icon />
              </a>
            ))}
          </div>

          <button
            onClick={scrollToTop}
            className="flex items-center gap-2 text-sm text-white/60 transition-colors duration-300 hover:text-purple-400"
          >
            Back to top
            <FaArrowUp className="text-xs" />
          </button>
        </div>
      </footer>
    </div>
  );
}
