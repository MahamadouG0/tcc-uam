import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../../lib/supabase";
import { Section, Card, Button, Empty } from "../../components/ui/UI";
import {
  CalendarDays,
  Award,
  Bell,
  User,
  Settings,
  Edit3,
} from "lucide-react";
import type { Profile } from "../../types";
import {
  SocialLinks,
  EMPTY_SOCIALS,
  type SocialLinksMap,
  type SocialPlatform,
} from "../../components/profile/SocialLinks";

async function me() {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return user;
}

async function loadSocialLinks(userId: string): Promise<SocialLinksMap> {
  const { data, error } = await supabase
    .from("social_links")
    .select("platform,url")
    .eq("user_id", userId);

  if (error) {
    console.error("Erreur chargement social_links:", error);
    return { ...EMPTY_SOCIALS };
  }

  const links = { ...EMPTY_SOCIALS };

  (data || []).forEach((row: any) => {
    if (row.platform in links) {
      links[row.platform as SocialPlatform] = row.url || "";
    }
  });

  return links;
}

export function DashboardPage() {
  const [p, setP] = useState<Profile | null>(null);
  const [socials, setSocials] = useState<SocialLinksMap>(EMPTY_SOCIALS);

  useEffect(() => {
    me().then(async (u) => {
      if (!u) return;

      const [{ data: profile }, links] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", u.id).maybeSingle(),
        loadSocialLinks(u.id),
      ]);

      setP(profile);
      setSocials(links);
    });
  }, []);

  return (
    <Section title={`Bonjour${p?.first_name ? `, ${p.first_name}` : ""}`}>
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <div className="text-sm text-gray-500">Identifiant</div>
          <div className="mt-2 font-mono font-bold">{p?.public_id || "—"}</div>
        </Card>

        <Card>
          <div className="text-sm text-gray-500">Événements</div>
          <div className="mt-2 text-2xl font-black">—</div>
        </Card>

        <Card>
          <div className="text-sm text-gray-500">Badges</div>
          <div className="mt-2 text-2xl font-black">—</div>
        </Card>

        <Card>
          <div className="text-sm text-gray-500">Certificats</div>
          <div className="mt-2 text-2xl font-black">—</div>
        </Card>
      </div>

      <Card className="mt-8">
        <div className="mb-4">
          <h2 className="text-lg font-black">Présence en ligne</h2>
          <p className="mt-1 text-sm text-gray-500">
            Vos liens professionnels visibles sur votre profil.
          </p>
        </div>
        <SocialLinks links={socials} />
      </Card>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[
          ["/profil", User, "Mon profil"],
          ["/mes-evenements", CalendarDays, "Mes événements"],
          ["/mes-badges", Award, "Mes badges"],
          ["/notifications", Bell, "Notifications"],
          ["/profil/modifier", Edit3, "Modifier mon profil"],
          ["/parametres", Settings, "Paramètres"],
        ].map(([to, I, label]: any) => (
          <Link key={to} to={to}>
            <Card className="hover:shadow-md">
              <I className="text-tcc-pink" />
              <div className="mt-3 font-bold">{label}</div>
            </Card>
          </Link>
        ))}
      </div>
    </Section>
  );
}

export function ProfilePage() {
  const [p, setP] = useState<Profile | null>(null);
  const [socials, setSocials] = useState<SocialLinksMap>(EMPTY_SOCIALS);

  useEffect(() => {
    me().then(async (u) => {
      if (!u) return;

      const [{ data: profile }, links] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", u.id).single(),
        loadSocialLinks(u.id),
      ]);

      setP(profile);
      setSocials(links);
    });
  }, []);

  return (
    <Section title="Mon profil">
      <Card>
        {p ? (
          <>
            <div className="text-2xl font-black">
              {p.display_name || `${p.first_name || ""} ${p.last_name || ""}`}
            </div>

            <div className="mt-2 font-mono text-sm">{p.public_id}</div>

            <p className="mt-5 text-gray-600 dark:text-gray-300">
              {p.bio || "Aucune biographie."}
            </p>

            <SocialLinks links={socials} />

            <Link
              to="/profil/modifier"
              className="mt-6 inline-block text-tcc-pink"
            >
              Modifier →
            </Link>
          </>
        ) : (
          <Empty text="Chargement..." />
        )}
      </Card>
    </Section>
  );
}

export function EditProfilePage() {
  const [p, setP] = useState<any>({});
  const [socials, setSocials] = useState<SocialLinksMap>(EMPTY_SOCIALS);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    me().then(async (u) => {
      if (!u) return;

      const [{ data: profile }, links] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", u.id).single(),
        loadSocialLinks(u.id),
      ]);

      setP(profile || {});
      setSocials(links);
    });
  }, []);

  function setSocial(key: SocialPlatform, value: string) {
    setSocials((current: SocialLinksMap) => ({
      ...current,
      [key]: value,
    }));
    setSaved(false);
  }

  async function save(e: FormEvent) {
    e.preventDefault();

    const u = await me();

    if (!u) {
      setError("Vous devez être connecté.");
      return;
    }

    setSaved(false);
    setError("");

    const { error: profileError } = await supabase
      .from("profiles")
      .update({
        first_name: p.first_name,
        last_name: p.last_name,
        display_name: p.display_name,
        bio: p.bio,
        city: p.city,
        country: p.country,
        skills: p.skills,
      })
      .eq("id", u.id);

    if (profileError) {
      setError(profileError.message);
      return;
    }

    for (const platform of Object.keys(socials) as SocialPlatform[]) {
      const url = socials[platform].trim();

      if (!url) {
        const { error: deleteError } = await supabase
          .from("social_links")
          .delete()
          .eq("user_id", u.id)
          .eq("platform", platform);

        if (deleteError) {
          setError(deleteError.message);
          return;
        }

        continue;
      }

      const { error: linkError } = await supabase
        .from("social_links")
        .upsert(
          {
            user_id: u.id,
            platform,
            url,
          },
          {
            onConflict: "user_id,platform",
          }
        );

      if (linkError) {
        setError(linkError.message);
        return;
      }
    }

    setSaved(true);
  }

  return (
    <Section title="Modifier mon profil">
      <Card>
        <form onSubmit={save} className="space-y-5">
          <Input
            label="Prénom"
            v={p.first_name || ""}
            set={(v) => setP({ ...p, first_name: v })}
          />

          <Input
            label="Nom"
            v={p.last_name || ""}
            set={(v) => setP({ ...p, last_name: v })}
          />

          <Input
            label="Nom affiché"
            v={p.display_name || ""}
            set={(v) => setP({ ...p, display_name: v })}
          />

          <label className="block">
            <span className="text-sm font-semibold">Biographie</span>
            <textarea
              value={p.bio || ""}
              onChange={(e) => setP({ ...p, bio: e.target.value })}
              className="mt-1 w-full rounded-xl border p-3 dark:border-gray-700 dark:bg-gray-900"
              rows={4}
            />
          </label>

          <div className="border-t border-gray-200 pt-5 dark:border-gray-700">
            <h2 className="text-lg font-black">Réseaux et liens professionnels</h2>
            <p className="mt-1 text-sm text-gray-500">
              Ajoutez les liens que vous souhaitez rendre visibles sur votre
              profil public.
            </p>

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <Input
                label="GitHub"
                placeholder="https://github.com/votre-identifiant"
                v={socials.github}
                set={(v) => setSocial("github", v)}
              />

              <Input
                label="Portfolio"
                placeholder="https://votre-portfolio.com"
                v={socials.portfolio}
                set={(v) => setSocial("portfolio", v)}
              />

              <Input
                label="LinkedIn"
                placeholder="https://linkedin.com/in/votre-profil"
                v={socials.linkedin}
                set={(v) => setSocial("linkedin", v)}
              />

              <Input
                label="Facebook"
                placeholder="https://facebook.com/votre-profil"
                v={socials.facebook}
                set={(v) => setSocial("facebook", v)}
              />

              <Input
                label="Website"
                placeholder="https://votre-site.com"
                v={socials.website}
                set={(v) => setSocial("website", v)}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit">Enregistrer</Button>

            {saved && (
              <span className="text-sm font-medium text-green-600">
                Profil et liens enregistrés.
              </span>
            )}

            {error && (
              <span className="text-sm font-medium text-red-600">
                {error}
              </span>
            )}
          </div>
        </form>
      </Card>
    </Section>
  );
}

function Input({
  label,
  v,
  set,
  placeholder,
  type = "text",
}: {
  label: string;
  v: string;
  set: (v: string) => void;
  placeholder?: string;
  type?: "text" | "url" | "email" | "tel";
}) {
  return (
    <label className="block">
      <span className="text-sm font-semibold">{label}</span>
      <input
        type={type}
        value={v}
        onChange={(e) => set(e.target.value)}
        placeholder={placeholder}
        className="mt-1 w-full rounded-xl border p-2.5 dark:border-gray-700 dark:bg-gray-900"
      />
    </label>
  );
}

export function MyEventsPage() {
  return (
    <Section title="Mes événements">
      <Empty text="Vos inscriptions et participations apparaîtront ici." />
    </Section>
  );
}

export function MyBadgesPage() {
  return (
    <Section title="Mes badges">
      <Empty text="Vos badges validés apparaîtront ici." />
    </Section>
  );
}

export function MyCertificatesPage() {
  return (
    <Section title="Mes certificats">
      <Empty text="Vos certificats seront accessibles ici." />
    </Section>
  );
}

export function NotificationsPage() {
  return (
    <Section title="Notifications">
      <Empty text="Aucune notification." />
    </Section>
  );
}

export function SettingsPage() {
  return (
    <Section title="Paramètres">
      <Empty text="Préférences du compte et de confidentialité." />
    </Section>
  );
}
