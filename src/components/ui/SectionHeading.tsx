import Reveal from "./Reveal";

type Props = {
  eyebrow?: string;
  title: string;
  text?: string;
  align?: "left" | "center";
  dark?: boolean;
  className?: string;
};

export default function SectionHeading({
  eyebrow,
  title,
  text,
  align = "left",
  dark = false,
  className = "",
}: Props) {
  const center = align === "center";
  return (
    <Reveal
      className={`${center ? "mx-auto text-center" : ""} max-w-2xl ${className}`}
    >
      {eyebrow && (
        <span
          className={`eyebrow ${center ? "justify-center" : ""} ${
            dark ? "text-brand-400" : ""
          }`}
        >
          {eyebrow}
        </span>
      )}
      <h2
        className={`heading-lg mt-2.5 ${dark ? "text-white" : "text-ink-900"}`}
      >
        {title}
      </h2>
      {text && (
        <p
          className={`mt-2.5 text-base leading-relaxed sm:text-lg ${
            dark ? "text-slate-300" : "text-slate-600"
          }`}
        >
          {text}
        </p>
      )}
    </Reveal>
  );
}
