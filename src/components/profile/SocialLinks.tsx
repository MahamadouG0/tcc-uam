import {
  ExternalLink,
  Facebook,
  Github,
  Linkedin,
  Globe,
} from "lucide-react";

export type SocialPlatform =
  | "github"
  | "portfolio"
  | "linkedin"
  | "facebook"
  | "website";

export type SocialLinksMap = Record<SocialPlatform, string>;

export const EMPTY_SOCIALS: SocialLinksMap = {
  github: "",
  portfolio: "",
  linkedin: "",
  facebook: "",
  website: "",
};

export const SOCIAL_PLATFORMS: {
  key: SocialPlatform;
  label: string;
  icon: typeof Github | typeof Facebook | typeof Linkedin | typeof Globe | typeof ExternalLink;
}[] = [
  { key: "github", label: "GitHub", icon: Github },
  { key: "portfolio", label: "Portfolio", icon: ExternalLink },
  { key: "linkedin", label: "LinkedIn", icon: Linkedin },
  { key: "facebook", label: "Facebook", icon: Facebook },
  { key: "website", label: "Website", icon: Globe },
];

export function SocialLinks({
  links,
  compact = false,
}: {
  links: SocialLinksMap;
  compact?: boolean;
}) {
  const visible = SOCIAL_PLATFORMS.filter(({ key }) => Boolean(links[key]));

  if (!visible.length) {
    return (
      <p className="text-sm text-slate-500">
        Aucun lien social renseigné.
      </p>
    );
  }

  return (
    <div className={compact ? "flex flex-wrap gap-2" : "flex flex-wrap gap-3"}>
      {visible.map(({ key, label, icon: Icon }) => (
        <a
          key={key}
          href={links[key]}
          target="_blank"
          rel="noopener noreferrer"
          className={
            compact
              ? "inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-semibold text-gray-700 transition hover:border-cyan-400 hover:text-cyan-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"
              : "inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:-translate-y-0.5 hover:border-cyan-400 hover:text-cyan-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"
          }
        >
          <Icon size={17} />
          {label}
          <ExternalLink size={13} className="text-slate-400" />
        </a>
      ))}
    </div>
  );
}
