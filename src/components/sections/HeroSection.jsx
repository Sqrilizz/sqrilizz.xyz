import { motion } from "framer-motion";
import { FaGithub, FaTelegram, FaDiscord, FaGlobe } from "react-icons/fa";
import { SiModrinth } from "react-icons/si";
import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import WeatherWidget from "../ui/WeatherWidget";
import GitHubGraph from "../ui/GitHubGraph";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import { copyText } from "../../utils/clipboard";
import {
  getDefaultDiscordAvatarUrl,
  getDiscordAvatarUrl,
} from "../../config/discord";

const FALLBACK_ROLES = [
  "developer",
  "minecraft modder",
  "bot builder",
  "arch user",
  "open source enthusiast",
];

function useTypingEffect(
  words,
  enabled = true,
  typingSpeed = 80,
  deletingSpeed = 50,
  pauseTime = 2000,
) {
  const [display, setDisplay] = useState(enabled ? "" : words[0] || "");
  const [wordIndex, setWordIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (!enabled) {
      setDisplay(words[0] || "");
      return;
    }

    const current = words[wordIndex];
    if (!current) return;
    let timeout;

    if (!isDeleting && charIndex < current.length) {
      timeout = setTimeout(() => {
        setDisplay(current.slice(0, charIndex + 1));
        setCharIndex(charIndex + 1);
      }, typingSpeed);
    } else if (!isDeleting && charIndex === current.length) {
      timeout = setTimeout(() => setIsDeleting(true), pauseTime);
    } else if (isDeleting && charIndex > 0) {
      timeout = setTimeout(() => {
        setDisplay(current.slice(0, charIndex - 1));
        setCharIndex(charIndex - 1);
      }, deletingSpeed);
    } else if (isDeleting && charIndex === 0) {
      setIsDeleting(false);
      setWordIndex((wordIndex + 1) % words.length);
    }

    return () => clearTimeout(timeout);
  }, [
    charIndex,
    enabled,
    isDeleting,
    pauseTime,
    deletingSpeed,
    typingSpeed,
    wordIndex,
    words,
  ]);

  return display;
}

export default function HeroSection({ commits }) {
  const { t } = useTranslation();
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const roles = useMemo(() => {
    const translated = t("roles", { returnObjects: true });
    return Array.isArray(translated) && translated.length > 0
      ? translated
      : FALLBACK_ROLES;
  }, [t]);
  const typedRole = useTypingEffect(roles, !reduceMotion);
  const [avatar, setAvatar] = useState("/avatar.webp");
  const [copyState, setCopyState] = useState("idle");
  const [discordStatus, setDiscordStatus] = useState("offline");
  const copyTimerRef = useRef(null);

  useEffect(() => {
    return () => clearTimeout(copyTimerRef.current);
  }, []);

  const handleDiscordClick = async () => {
    const copied = await copyText("sqrilizz");
    setCopyState(copied ? "copied" : "error");
    clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopyState("idle"), 2400);
  };

  const statusColors = {
    online: "#43b581",
    idle: "#faa61a",
    dnd: "#f04747",
    offline: "#747f8d",
  };
  const statusLabels = {
    online: "statusOnline",
    idle: "statusIdle",
    dnd: "statusDnd",
    offline: "statusOffline",
  };

  useEffect(() => {
    const handleDiscordUpdate = (event) => {
      const data = event.detail;
      if (data?.discord_status) setDiscordStatus(data.discord_status);
      if (data?.discord_user) {
        setAvatar(
          getDiscordAvatarUrl(data.discord_user, 128) ||
            getDefaultDiscordAvatarUrl(data.discord_user, 128) ||
            "/avatar.webp",
        );
      }
    };
    window.addEventListener("discord-update", handleDiscordUpdate);
    return () =>
      window.removeEventListener("discord-update", handleDiscordUpdate);
  }, []);

  const socials = [
    { icon: FaGithub, href: "https://github.com/Sqrilizz", label: "GitHub" },
    { icon: FaTelegram, href: "https://t.me/sqrilizz", label: "Telegram" },
    { icon: FaDiscord, onClick: handleDiscordClick, label: "Discord" },
    {
      icon: SiModrinth,
      href: "https://modrinth.com/user/Sqrilizz",
      label: "Modrinth",
    },
    { icon: FaGlobe, href: "https://sqrilizz.tech", label: "sqrilizz.tech" },
  ];

  return (
    <section className="min-h-[85vh] flex items-center px-6 py-16 sm:py-20">
      <div className="max-w-3xl mx-auto w-full">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="flex flex-col items-start gap-6"
        >
          <div className="relative">
            <img
              src={avatar}
              alt="Matvei"
              width="80"
              height="80"
              className="h-20 w-20 rounded-2xl border border-zinc-800 bg-zinc-900 object-cover"
              onError={() => setAvatar("/avatar.webp")}
            />
            <span
              role="img"
              aria-label={t(statusLabels[discordStatus] || statusLabels.offline)}
              title={t(statusLabels[discordStatus] || statusLabels.offline)}
              className="absolute -bottom-0.5 -right-0.5 h-4 w-4 rounded-full border-[2.5px] border-zinc-950"
              style={{ backgroundColor: statusColors[discordStatus] }}
            />
          </div>

          <div>
            <h1 className="text-5xl md:text-6xl font-bold tracking-tight text-white">
              Matvei
            </h1>
            <p className="mt-2 h-5 font-mono text-sm text-zinc-400">
              <span aria-hidden="true">
                {typedRole}
                {!reduceMotion && <span className="animate-pulse">|</span>}
              </span>
              <span className="sr-only">{roles[0]}</span>
            </p>
            <p className="mt-3 max-w-lg text-lg leading-relaxed text-zinc-400">
              {t("heroTagline")}
            </p>
          </div>

          <div className="flex items-center gap-2 text-sm text-zinc-500">
            <svg
              className="h-3.5 w-3.5"
              fill="currentColor"
              viewBox="0 0 20 20"
              aria-hidden="true"
            >
              <path
                fillRule="evenodd"
                d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z"
                clipRule="evenodd"
              />
            </svg>
            <span>{t("heroLocation")}</span>
            <span className="mx-1 text-zinc-700">·</span>
            <WeatherWidget />
          </div>

          <div className="relative flex items-center gap-2">
            {socials.map((social) => {
              const Icon = social.icon;
              const content = <Icon size={17} aria-hidden="true" />;
              const className =
                "flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900/80 text-zinc-500 transition-colors hover:border-zinc-700 hover:text-white";

              if (social.onClick) {
                return (
                  <motion.button
                    key={social.label}
                    type="button"
                    onClick={social.onClick}
                    whileHover={reduceMotion ? undefined : { y: -2 }}
                    whileTap={reduceMotion ? undefined : { scale: 0.95 }}
                    className={`${className} cursor-pointer`}
                    title={social.label}
                    aria-label={t("copyDiscord")}
                  >
                    {content}
                  </motion.button>
                );
              }

              return (
                <motion.a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={reduceMotion ? undefined : { y: -2 }}
                  whileTap={reduceMotion ? undefined : { scale: 0.95 }}
                  className={className}
                  title={social.label}
                  aria-label={social.label}
                >
                  {content}
                </motion.a>
              );
            })}

            <span
              aria-live="polite"
              className={`ml-2 text-xs ${
                copyState === "error" ? "text-red-400" : "text-emerald-400"
              }`}
            >
              {copyState === "copied"
                ? t("copied")
                : copyState === "error"
                  ? t("copyFailed")
                  : ""}
            </span>
          </div>

          <div className="w-full pt-1">
            <GitHubGraph commits={commits} />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
