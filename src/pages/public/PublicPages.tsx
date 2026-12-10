import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock,
  ExternalLink,
  Facebook,
  Globe,
  GraduationCap,
  History,
  Layers3,
  Linkedin,
  Loader2,
  MapPin,
  Search,
  ShieldCheck,
  UserRound,
  Users,
  UsersRound,
  Github,
} from "lucide-react";
import QRCode from "qrcode";
import { supabase } from "../../lib/supabase";

type AnyRecord = Record<string, any>;

export interface ActivitiesPageProps {
  detail?: boolean;
}

const formatDate = (value?: string | null) => {
  if (!value) return "Date non précisée";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(d);
};

const formatDateTime = (value?: string | null) => {
  if (!value) return "Date non précisée";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
};

const titleOf = (x: AnyRecord) => x.title || x.name || x.label || "Sans titre";
const descOf = (x: AnyRecord) =>
  x.description || x.excerpt || x.summary || x.content || "";
const slugOf = (x: AnyRecord) => x.slug || x.id || "";
const imageOf = (x: AnyRecord) =>
  x.image_url || x.cover_url || x.poster_url || x.thumbnail_url || "";
const dateOf = (x: AnyRecord) =>
  x.start_at || x.starts_at || x.event_date || x.date || x.scheduled_at || x.created_at;

const published = (x: AnyRecord) => {
  const s = String(x.status || x.statut || "").toLowerCase();
  if (!s) return true;
  return ["published", "active", "actif", "visible", "public"].includes(s);
};

const memberName = (x: AnyRecord) =>
  x.full_name ||
  x.display_name ||
  x.name ||
  ([x.first_name, x.last_name].filter(Boolean).join(" ")) ||
  x.username ||
  "Membre TCC-UAM";

const memberRole = (x: AnyRecord) =>
  x.current_role || x.role || x.position || x.function || "Membre";

const shorten = (value: string, max = 160) => {
  const t = String(value || "").replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
  return t.length > max ? `${t.slice(0, max).trim()}…` : t;
};

function PageContainer({ children }: { children: React.ReactNode }) {
  return <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">{children}</main>;
}

function PageHeader({
  eyebrow,
  title,
  description,
  icon: Icon,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  icon: React.ElementType;
}) {
  return (
    <div className="mb-8">
      {eyebrow && (
        <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-cyan-700">
          <Icon size={17} />
          {eyebrow}
        </div>
      )}
      <h1 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">{title}</h1>
      {description && <p className="mt-3 max-w-3xl leading-7 text-slate-600">{description}</p>}
    </div>
  );
}

function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-sm ${className}`}>{children}</div>;
}

function LoadingState({ label = "Chargement..." }: { label?: string }) {
  return (
    <div className="flex min-h-[240px] items-center justify-center rounded-2xl border border-slate-200 bg-white">
      <div className="flex items-center gap-3 text-sm font-medium text-slate-500">
        <Loader2 className="animate-spin" size={20} />
        {label}
      </div>
    </div>
  );
}

function EmptyState({
  icon: Icon = Search,
  title,
  description,
}: {
  icon?: React.ElementType;
  title: string;
  description?: string;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-500">
        <Icon size={25} />
      </div>
      <h3 className="font-semibold text-slate-900">{title}</h3>
      {description && <p className="mx-auto mt-2 max-w-lg text-sm text-slate-500">{description}</p>}
    </div>
  );
}

function ErrorState({ message }: { message: string }) {
  return (
    <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-red-700">
      <p className="font-semibold">Impossible de charger les données</p>
      <p className="mt-1 text-sm">{message}</p>
    </div>
  );
}

function SectionTitle({
  icon: Icon,
  title,
  description,
  href,
}: {
  icon: React.ElementType;
  title: string;
  description?: string;
  href?: string;
}) {
  return (
    <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
      <div>
        <div className="flex items-center gap-2">
          <Icon className="text-cyan-600" size={20} />
          <h2 className="text-xl font-bold text-slate-900">{title}</h2>
        </div>
        {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}
      </div>
      {href && (
        <Link to={href} className="inline-flex items-center gap-1 text-sm font-semibold text-cyan-700">
          Voir tout <ArrowRight size={16} />
        </Link>
      )}
    </div>
  );
}

function MemberCard({ member }: { member: AnyRecord }) {
  const publicId = member.public_id || member.member_id || member.id;
  return (
    <Link
      to={`/membres/${publicId}`}
      className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
    >
      <div className="flex items-start gap-4">
        {member.avatar_url ? (
          <img src={member.avatar_url} alt={memberName(member)} className="h-14 w-14 rounded-full object-cover" />
        ) : (
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-cyan-100 text-cyan-700">
            <UserRound size={25} />
          </div>
        )}
        <div className="min-w-0">
          <h3 className="truncate font-bold text-slate-900">{memberName(member)}</h3>
          <p className="mt-1 text-sm text-cyan-700">{memberRole(member)}</p>
        </div>
      </div>
      <div className="mt-5 space-y-2 text-sm text-slate-500">
        {member.field_of_study && (
          <div className="flex items-center gap-2"><BookOpen size={15} /><span className="truncate">{member.field_of_study}</span></div>
        )}
        {member.university && (
          <div className="flex items-center gap-2"><UsersRound size={15} /><span className="truncate">{member.university}</span></div>
        )}
      </div>
      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs">
        <span className="font-mono text-slate-400">{member.public_id || "TCC-UAM"}</span>
        <span className="flex items-center gap-1 font-semibold text-cyan-700">Profil <ArrowRight size={14} /></span>
      </div>
    </Link>
  );
}

function EventCard({ event }: { event: AnyRecord }) {
  return (
    <Link
      to={`/evenements/${slugOf(event)}`}
      className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
    >
      <div className="h-40 overflow-hidden bg-slate-100">
        {imageOf(event) ? (
          <img src={imageOf(event)} alt={titleOf(event)} className="h-full w-full object-cover transition group-hover:scale-105" />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-slate-950 to-cyan-900 text-white"><CalendarDays size={42} /></div>
        )}
      </div>
      <div className="p-5">
        <div className="mb-3 flex items-center gap-2 text-xs font-medium text-cyan-700"><CalendarDays size={14} />{formatDate(dateOf(event))}</div>
        <h3 className="line-clamp-2 font-bold text-slate-900">{titleOf(event)}</h3>
        <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-500">{shorten(descOf(event))}</p>
        <div className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-cyan-700">Voir l'événement <ChevronRight size={16} /></div>
      </div>
    </Link>
  );
}

function ActivityCard({ activity }: { activity: AnyRecord }) {
  return (
    <Link to={`/activites/${slugOf(activity)}`} className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-50 text-cyan-600"><Layers3 size={24} /></div>
      <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-cyan-700">Activité</p>
      <h3 className="mt-1 font-bold text-slate-900">{titleOf(activity)}</h3>
      <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-500">{shorten(descOf(activity))}</p>
      <div className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-cyan-700">Découvrir <ChevronRight size={16} /></div>
    </Link>
  );
}

function TrainingCard({ training }: { training: AnyRecord }) {
  return (
    <Link to={`/formations/${slugOf(training)}`} className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-50 text-orange-600"><GraduationCap size={24} /></div>
      <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-orange-600">Formation</p>
      <h3 className="mt-1 font-bold text-slate-900">{titleOf(training)}</h3>
      <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-500">{shorten(descOf(training))}</p>
      <div className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-orange-600">Voir la formation <ChevronRight size={16} /></div>
    </Link>
  );
}

/* HOME */
export function HomePage() {
  const [events, setEvents] = useState<AnyRecord[]>([]);
  const [activities, setActivities] = useState<AnyRecord[]>([]);
  const [trainings, setTrainings] = useState<AnyRecord[]>([]);
  const [members, setMembers] = useState<AnyRecord[]>([]);
  const [stats, setStats] = useState({ members: 0, events: 0, activities: 0, trainings: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [m, e, a, t] = await Promise.all([
        supabase.from("profiles").select("*"),
        supabase.from("events").select("*"),
        supabase.from("activities").select("*"),
        supabase.from("trainings").select("*"),
      ]);
      const md = m.data || [];
      const ed = (e.data || []).filter(published);
      const ad = (a.data || []).filter(published);
      const td = (t.data || []).filter(published);
      setMembers(md.slice(0, 6));
      setEvents([...ed].sort((x, y) => new Date(dateOf(x) || 0).getTime() - new Date(dateOf(y) || 0).getTime()).slice(0, 3));
      setActivities([...ad].sort((x, y) => new Date(dateOf(y) || 0).getTime() - new Date(dateOf(x) || 0).getTime()).slice(0, 3));
      setTrainings([...td].sort((x, y) => new Date(dateOf(y) || 0).getTime() - new Date(dateOf(x) || 0).getTime()).slice(0, 3));
      setStats({ members: md.length, events: ed.length, activities: ad.length, trainings: td.length });
      setLoading(false);
    })();
  }, []);

  if (loading) return <PageContainer><LoadingState /></PageContainer>;

  return (
    <PageContainer>
      <section className="relative overflow-hidden rounded-3xl bg-slate-950 px-6 py-14 text-white shadow-xl sm:px-10 lg:px-14">
        <div className="relative max-w-3xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-xs font-semibold text-cyan-300"><SparklesFallback />Tech Campus Club</div>
          <h1 className="text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl">TCC-UAM</h1>
          <p className="mt-4 text-xl font-semibold text-slate-200">Une communauté technologique à l’Université Abdou Moumouni.</p>
          <p className="mt-4 max-w-2xl leading-7 text-slate-400">Un espace pour apprendre, collaborer, partager des compétences, participer à des activités et développer des projets numériques.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/inscription" className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-3 font-semibold text-white hover:bg-cyan-400">Rejoindre la communauté <ArrowRight size={18} /></Link>
            <Link to="/evenements" className="rounded-xl border border-slate-700 bg-white/5 px-5 py-3 font-semibold hover:bg-white/10">Découvrir les événements</Link>
          </div>
        </div>
      </section>

      <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["Membres", stats.members, Users],
          ["Événements", stats.events, CalendarDays],
          ["Formations", stats.trainings, GraduationCap],
          ["Activités", stats.activities, Layers3],
        ].map(([label, value, Icon]: any) => (
          <Card key={label}><div className="flex items-center justify-between"><div><p className="text-sm text-slate-500">{label}</p><p className="mt-1 text-3xl font-bold text-slate-900">{value}</p></div><div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-50 text-cyan-600"><Icon size={22} /></div></div></Card>
        ))}
      </section>

      <section className="mt-12"><SectionTitle icon={CalendarDays} title="Prochains événements" href="/evenements" /><div className="grid gap-5 md:grid-cols-3">{events.length ? events.map(x => <EventCard key={x.id} event={x} />) : <EmptyState icon={CalendarDays} title="Aucun événement" />}</div></section>
      <section className="mt-12"><SectionTitle icon={Layers3} title="Activités" href="/activites" /><div className="grid gap-5 md:grid-cols-3">{activities.length ? activities.map(x => <ActivityCard key={x.id} activity={x} />) : <EmptyState icon={Layers3} title="Aucune activité" />}</div></section>
      <section className="mt-12"><SectionTitle icon={GraduationCap} title="Formations" href="/formations" /><div className="grid gap-5 md:grid-cols-3">{trainings.length ? trainings.map(x => <TrainingCard key={x.id} training={x} />) : <EmptyState icon={GraduationCap} title="Aucune formation" />}</div></section>
      <section className="mt-12"><SectionTitle icon={Users} title="Notre communauté" href="/communaute" /><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{members.map(x => <MemberCard key={x.id} member={x} />)}</div></section>
    </PageContainer>
  );
}

function SparklesFallback() {
  return <span className="h-2 w-2 rounded-full bg-cyan-300" />;
}

/* COMMUNITY */
export function CommunityPage() {
  const [members, setMembers] = useState<AnyRecord[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from("profiles").select("*").order("display_name").then(({ data }) => {
      setMembers(data || []);
      setLoading(false);
    });
  }, []);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return members;
    return members.filter(m => `${memberName(m)} ${m.public_id || ""} ${m.university || ""} ${m.field_of_study || ""} ${memberRole(m)}`.toLowerCase().includes(q));
  }, [members, search]);

  return (
    <PageContainer>
      <PageHeader eyebrow="Communauté" title="Notre communauté" description="Découvrez les membres de la communauté Tech Campus Club de l’Université Abdou Moumouni." icon={Users} />
      <Card className="mb-7"><div className="relative"><Search size={19} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher un membre..." className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm outline-none focus:border-cyan-500" /></div></Card>
      {loading ? <LoadingState label="Chargement des membres..." /> : filtered.length === 0 ? <EmptyState icon={Users} title="Aucun membre trouvé" /> : <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{filtered.map(m => <MemberCard key={m.id} member={m} />)}</div>}
    </PageContainer>
  );
}

/* MEMBERS */
export function MembersPage() {
  const [members, setMembers] = useState<AnyRecord[]>([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => { supabase.from("profiles").select("*").order("display_name").then(({ data }) => { setMembers(data || []); setLoading(false); }); }, []);
  const filtered = useMemo(() => members.filter(m => `${memberName(m)} ${m.public_id || ""}`.toLowerCase().includes(q.toLowerCase())), [members, q]);
  return <PageContainer><PageHeader eyebrow="Membres" title="Les membres de TCC-UAM" description="Découvrez les membres de la communauté." icon={Users} /><Card className="mb-7"><input value={q} onChange={e => setQ(e.target.value)} placeholder="Rechercher un membre..." className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-cyan-500" /></Card>{loading ? <LoadingState /> : filtered.length ? <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{filtered.map(m => <MemberCard key={m.id} member={m} />)}</div> : <EmptyState icon={Users} title="Aucun membre public trouvé" />}</PageContainer>;
}

/* MEMBER DETAIL + SOCIAL LINKS */
export function MemberPage() {
  const { publicId } = useParams();
  const [member, setMember] = useState<AnyRecord | null>(null);
  const [socials, setSocials] = useState<AnyRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      setLoading(true);
      const { data, error: memberError } = await supabase.from("profiles").select("*").eq("public_id", publicId).maybeSingle();
      if (memberError) setError(memberError.message);
      setMember(data || null);
      if (data?.id) {
        const { data: links } = await supabase.from("social_links").select("platform,url").eq("user_id", data.id);
        setSocials(links || []);
      }
      setLoading(false);
    })();
  }, [publicId]);

  if (loading) return <PageContainer><LoadingState label="Chargement du profil..." /></PageContainer>;
  if (error) return <PageContainer><ErrorState message={error} /></PageContainer>;
  if (!member) return <PageContainer><EmptyState icon={UserRound} title="Profil introuvable" description="Ce profil n'existe pas ou n'est pas accessible publiquement." /></PageContainer>;

  const social = (platform: string) => socials.find(s => s.platform === platform)?.url;

  return (
    <PageContainer>
      <Link to="/communaute" className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-cyan-700"><ArrowLeft size={17} />Retour à la communauté</Link>
      <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="relative h-36 overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-cyan-900 sm:h-44">
          <div className="absolute -right-16 -top-24 h-56 w-56 rounded-full bg-cyan-400/15 blur-3xl" />
          <div className="absolute -bottom-20 left-1/3 h-48 w-48 rounded-full bg-blue-500/10 blur-3xl" />
          <div className="absolute inset-x-0 bottom-0 h-px bg-white/10" />
        </div>

        <div className="relative px-5 pb-8 sm:px-8 lg:px-10">
          <div className="relative -mt-14 flex min-w-0 flex-col gap-5 sm:-mt-16 sm:grid sm:grid-cols-[8rem_minmax(0,1fr)] sm:items-end sm:gap-6">
            <div className="relative z-10 shrink-0">
              {member.avatar_url ? (
                <img
                  src={member.avatar_url}
                  alt={memberName(member)}
                  className="h-28 w-28 rounded-2xl border-4 border-white object-cover shadow-lg sm:h-32 sm:w-32"
                />
              ) : (
                <div className="flex h-28 w-28 items-center justify-center rounded-2xl border-4 border-white bg-cyan-100 text-cyan-700 shadow-lg sm:h-32 sm:w-32">
                  <UserRound size={48} />
                </div>
              )}
            </div>

            <div className="min-w-0 pt-0 sm:pb-1 sm:pt-16">
              <h1 className="max-w-full break-words text-2xl font-black leading-tight tracking-tight text-slate-950 sm:text-3xl lg:text-4xl">
                {memberName(member)}
              </h1>
              <p className="mt-2 max-w-full break-words text-base font-semibold text-cyan-700">
                {memberRole(member)}
              </p>
              {member.public_id && (
                <p className="mt-1 max-w-full break-all font-mono text-xs font-medium text-slate-400">
                  {member.public_id}
                </p>
              )}
            </div>
          </div>

          {member.bio && (
            <div className="mt-7 max-w-4xl rounded-2xl border border-slate-100 bg-slate-50/80 p-5">
              <p className="break-words whitespace-pre-wrap text-sm leading-7 text-slate-600 sm:text-base">
                {member.bio}
              </p>
            </div>
          )}

          {member.skills?.length > 0 && (
            <div className="mt-6">
              <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-500">Compétences</h2>
              <div className="flex flex-wrap gap-2">
                {member.skills.map((skill: string) => (
                  <span
                    key={skill}
                    className="max-w-full break-words rounded-full bg-cyan-50 px-3 py-1.5 text-sm text-cyan-700"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="mt-7 grid min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {member.field_of_study && <InfoBox label="Domaine" value={member.field_of_study} icon={BookOpen} />}
            {member.university && <InfoBox label="Université" value={member.university} icon={Users} />}
            {member.city && <InfoBox label="Ville" value={member.city} icon={MapPin} />}
            {member.email && <InfoBox label="Email" value={member.email} icon={Globe} />}
          </div>

          {socials.length > 0 && (
            <div className="mt-8 min-w-0">
              <h2 className="mb-3 text-lg font-bold text-slate-900">Présence en ligne</h2>
              <div className="flex flex-wrap gap-3">
                {social("github") && <SocialButton href={social("github")!} label="GitHub" icon={Github} />}
                {social("portfolio") && <SocialButton href={social("portfolio")!} label="Portfolio" icon={Globe} />}
                {social("linkedin") && <SocialButton href={social("linkedin")!} label="LinkedIn" icon={Linkedin} />}
                {social("facebook") && <SocialButton href={social("facebook")!} label="Facebook" icon={Facebook} />}
                {social("website") && <SocialButton href={social("website")!} label="Website" icon={Globe} />}
              </div>
            </div>
          )}
        </div>
      </div>
    </PageContainer>
  );
}

function InfoBox({ label, value, icon: Icon }: { label: string; value: string; icon: React.ElementType }) {
  return <div className="rounded-xl border border-slate-200 bg-slate-50 p-4"><div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-400"><Icon size={15} />{label}</div><p className="mt-2 break-words text-sm font-medium text-slate-800">{value}</p></div>;
}

function SocialButton({ href, label, icon: Icon }: { href: string; label: string; icon: React.ElementType }) {
  return <a href={href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">{<Icon size={17} />}{label}<ExternalLink size={13} /></a>;
}

/* EVENTS */
export function EventsPage() {
  const [events, setEvents] = useState<AnyRecord[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { supabase.from("events").select("*").then(({ data }) => { setEvents((data || []).filter(published).sort((a, b) => new Date(dateOf(a) || 0).getTime() - new Date(dateOf(b) || 0).getTime())); setLoading(false); }); }, []);
  return <PageContainer><PageHeader eyebrow="Événements" title="Événements TCC-UAM" description="Retrouvez les événements, rencontres et rendez-vous de la communauté." icon={CalendarDays} />{loading ? <LoadingState /> : events.length ? <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{events.map(e => <EventCard key={e.id} event={e} />)}</div> : <EmptyState icon={CalendarDays} title="Aucun événement publié" />}</PageContainer>;
}

export function EventPage() {
  const { slug } = useParams();
  const [event, setEvent] = useState<AnyRecord | null>(null);
  const [message, setMessage] = useState("");
  const [code, setCode] = useState("");
  const [qr, setQr] = useState("");
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);
  const [alreadyRegistered, setAlreadyRegistered] = useState(false);
  const [registrationStatus, setRegistrationStatus] = useState("registered");
  const [registeredAt, setRegisteredAt] = useState("");
  const [profile, setProfile] = useState<AnyRecord | null>(null);

  useEffect(() => {
    supabase
      .from("events")
      .select("*")
      .eq("slug", slug)
      .maybeSingle()
      .then(async ({ data }) => {
        setEvent(data);
        const { data: auth } = await supabase.auth.getUser();
        if (auth.user && data?.id) {
          const { data: memberProfile } = await supabase
            .from("profiles")
            .select("display_name, first_name, last_name, public_id")
            .eq("id", auth.user.id)
            .maybeSingle();
          setProfile(memberProfile || null);
          await showRegistration(auth.user.id, data.id);
        }
        setLoading(false);
      });
  }, [slug]);

  async function showRegistration(userId: string, eventId: string) {
    const { data: registration, error } = await supabase
      .from("event_registrations")
      .select("registration_code, qr_token, status, registered_at")
      .eq("event_id", eventId)
      .eq("user_id", userId)
      .maybeSingle();

    if (error) {
      console.error("Erreur récupération inscription :", error);
      return false;
    }

    if (!registration) {
      return false;
    }

    setAlreadyRegistered(true);
    setCode(registration.registration_code || "");
    setRegistrationStatus(registration.status || "registered");
    setRegisteredAt(registration.registered_at || "");

    if (registration.qr_token) {
      setQr(
        await QRCode.toDataURL(registration.qr_token, {
          width: 240,
          margin: 2,
        })
      );
    }

    return true;
  }

  async function register() {
    if (registering) return;

    setRegistering(true);
    setMessage("Vérification de votre inscription...");

    const { data: auth } = await supabase.auth.getUser();

    if (!auth.user) {
      setMessage("Connectez-vous ou créez votre compte pour vous inscrire.");
      setRegistering(false);
      return;
    }

    const { data: memberProfile } = await supabase
      .from("profiles")
      .select("display_name, first_name, last_name, public_id")
      .eq("id", auth.user.id)
      .maybeSingle();
    setProfile(memberProfile || null);

    if (!event?.id) {
      setMessage("Événement introuvable.");
      setRegistering(false);
      return;
    }

    // Vérifier si l'utilisateur est déjà inscrit.
    const existing = await showRegistration(auth.user.id, event.id);

    if (existing) {
      setMessage("Vous êtes déjà inscrit à cet événement.");
      setRegistering(false);
      return;
    }

    // Création de l'inscription.
    const { data, error } = await supabase.rpc("register_to_event", {
      p_event_id: event.id,
    });

    if (error) {
      // Protection contre une double inscription concurrente.
      if (error.code === "23505") {
        const existingAfterConflict = await showRegistration(
          auth.user.id,
          event.id
        );

        if (existingAfterConflict) {
          setMessage("Vous êtes déjà inscrit à cet événement.");
        } else {
          setMessage("Une inscription existe déjà pour cet événement.");
        }

        setRegistering(false);
        return;
      }

      console.error("Erreur inscription :", error);
      setMessage("Impossible de finaliser l'inscription. Veuillez réessayer.");
      setRegistering(false);
      return;
    }

    const row = data?.[0];

    if (!row) {
      setMessage("Inscription impossible.");
      setRegistering(false);
      return;
    }

    setAlreadyRegistered(true);
    setCode(row.registration_code || "");
    setRegistrationStatus("registered");
    setRegisteredAt(new Date().toISOString());

    if (row.qr_token) {
      setQr(
        await QRCode.toDataURL(row.qr_token, {
          width: 240,
          margin: 2,
        })
      );
    }

    setMessage(
      "Inscription confirmée. Conservez ce QR pour le contrôle de présence."
    );

    setRegistering(false);
  }

  if (loading) {
    return (
      <PageContainer>
        <LoadingState />
      </PageContainer>
    );
  }

  if (!event) {
    return (
      <PageContainer>
        <EmptyState
          icon={CalendarDays}
          title="Événement introuvable"
        />
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <Link
        to="/evenements"
        className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-cyan-700"
      >
        <ArrowLeft size={17} />
        Retour aux événements
      </Link>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <h1 className="text-3xl font-black text-slate-900">
            {titleOf(event)}
          </h1>

          <p className="mt-5 whitespace-pre-wrap leading-7 text-slate-600">
            {descOf(event) || "Aucune description disponible."}
          </p>
        </Card>

        <Card>
          <div className="space-y-3 text-sm text-slate-600">
            <div>
              <Clock className="mr-2 inline" size={16} />
              {formatDateTime(event.start_at || event.starts_at)}
            </div>

            {event.location && (
              <div>
                <MapPin className="mr-2 inline" size={16} />
                {event.location}
              </div>
            )}
          </div>

          <button
            onClick={register}
            disabled={registering}
            className="mt-6 w-full rounded-xl bg-cyan-600 px-4 py-3 font-semibold text-white hover:bg-cyan-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {registering
              ? "Vérification..."
              : alreadyRegistered
                ? "Voir mon inscription"
                : "S'inscrire"}
          </button>

          {message && (
            <p
              className={`mt-3 text-sm ${
                alreadyRegistered
                  ? "text-amber-700"
                  : "text-cyan-700"
              }`}
            >
              {message}
            </p>
          )}

          {code && (
            <div className="mt-5 rounded-xl bg-slate-50 p-4 text-center">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Ticket d'inscription
              </p>
              {profile && (
                <p className="mt-3 text-sm text-slate-600">Participant : <span className="font-semibold text-slate-900">{memberName(profile)}</span></p>
              )}
              <p className="mt-3 text-sm font-bold text-slate-900">{titleOf(event)}</p>
              <p className="mt-1 text-xs text-slate-500">{formatDateTime(event.start_at || event.starts_at)}</p>
              {event.location && <p className="mt-1 text-xs text-slate-500">{event.location}</p>}
              <div className="mt-3 font-mono font-bold text-slate-900">{code}</div>
              <p className="mt-2 text-xs text-slate-500">Statut : {registrationStatus === "registered" ? "Inscrit" : registrationStatus}</p>
              {registeredAt && <p className="mt-1 text-xs text-slate-500">Inscrit le {formatDateTime(registeredAt)}</p>}
              {qr && (
                <>
                  <p className="mt-4 text-xs text-slate-500">Présentez ce QR lors du contrôle de présence.</p>
                  <img src={qr} alt="QR d'inscription" className="mx-auto mt-3 h-52 w-52" />
                  <p className="mt-2 text-xs text-slate-500">Le QR contient uniquement un jeton sécurisé lié à cette inscription.</p>
                </>
              )}
            </div>
          )}
        </Card>
      </div>
    </PageContainer>
  );
}


/* ACTIVITIES */
export function ActivitiesPage({ detail = false }: ActivitiesPageProps) {
  const { slug } = useParams();
  const [rows, setRows] = useState<AnyRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let query = supabase.from("activities").select("*");
    if (detail && slug) query = query.eq("slug", slug);
    query.then(({ data }) => { setRows((data || []).filter(published)); setLoading(false); });
  }, [detail, slug]);

  if (loading) return <PageContainer><LoadingState /></PageContainer>;

  if (detail) {
    const activity = rows[0];
    if (!activity) return <PageContainer><EmptyState icon={Layers3} title="Activité introuvable" /></PageContainer>;
    return <PageContainer><Link to="/activites" className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-cyan-700"><ArrowLeft size={17} />Retour aux activités</Link><Card><p className="text-xs font-bold uppercase tracking-wide text-cyan-700">Activité TCC-UAM</p><h1 className="mt-2 text-3xl font-black text-slate-900">{titleOf(activity)}</h1><p className="mt-6 whitespace-pre-wrap leading-7 text-slate-600">{descOf(activity) || "Aucune description disponible."}</p></Card></PageContainer>;
  }

  return <PageContainer><PageHeader eyebrow="Activités" title="Activités & actualités" description="Découvrez les activités de la communauté TCC-UAM." icon={Layers3} />{rows.length ? <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{rows.map(a => <ActivityCard key={a.id} activity={a} />)}</div> : <EmptyState icon={Layers3} title="Aucune activité publiée" />}</PageContainer>;
}

/* TRAININGS */
export function TrainingsPage() {
  const { slug } = useParams();
  const [rows, setRows] = useState<AnyRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);
  const [message, setMessage] = useState("");
  const [registration, setRegistration] = useState<AnyRecord | null>(null);
  const [profile, setProfile] = useState<AnyRecord | null>(null);
  const [qr, setQr] = useState("");

  useEffect(() => {
    let query = supabase.from("trainings").select("*");
    if (slug) query = query.eq("slug", slug);
    query.then(async ({ data }) => {
      const trainingRows = (data || []).filter(published);
      setRows(trainingRows);

      if (slug && trainingRows[0]) {
        const { data: auth } = await supabase.auth.getUser();
        if (auth.user) {
          const [{ data: p }, { data: r }] = await Promise.all([
            supabase.from("profiles").select("display_name,first_name,last_name,public_id").eq("id", auth.user.id).maybeSingle(),
            supabase.from("training_registrations").select("*").eq("training_id", trainingRows[0].id).eq("user_id", auth.user.id).neq("status", "cancelled").maybeSingle(),
          ]);
          setProfile(p || null);
          if (r) {
            setRegistration(r);
            if (r.qr_token) {
              setQr(await QRCode.toDataURL(r.qr_token, { width: 240, margin: 2 }));
            }
          }
        }
      }
      setLoading(false);
    });
  }, [slug]);

  async function register() {
    if (registering) return;
    setRegistering(true);
    setMessage("Vérification de votre inscription...");

    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) {
      setMessage("Connectez-vous ou créez votre compte pour vous inscrire.");
      setRegistering(false);
      return;
    }

    const training = rows[0];
    if (!training?.id) {
      setMessage("Formation introuvable.");
      setRegistering(false);
      return;
    }

    const { data, error } = await supabase.rpc("register_to_training", {
      p_training_id: training.id,
    });

    if (error) {
      if (error.code === "23505") {
        const { data: existing } = await supabase
          .from("training_registrations")
          .select("*")
          .eq("training_id", training.id)
          .eq("user_id", auth.user.id)
          .neq("status", "cancelled")
          .maybeSingle();
        if (existing) {
          setRegistration(existing);
          if (existing.qr_token) setQr(await QRCode.toDataURL(existing.qr_token, { width: 240, margin: 2 }));
          setMessage("Vous êtes déjà inscrit à cette formation.");
        } else {
          setMessage("Impossible de finaliser l'inscription.");
        }
      } else {
        console.error("Erreur inscription formation :", error);
        setMessage("Impossible de finaliser l'inscription. Veuillez réessayer.");
      }
      setRegistering(false);
      return;
    }

    const row = data?.[0];
    if (!row) {
      setMessage("Inscription impossible.");
      setRegistering(false);
      return;
    }

    setRegistration({
      id: row.registration_id,
      registration_code: row.registration_code,
      qr_token: row.qr_token,
      status: "registered",
      registered_at: new Date().toISOString(),
    });
    if (row.qr_token) setQr(await QRCode.toDataURL(row.qr_token, { width: 240, margin: 2 }));
    setMessage("Inscription confirmée. Conservez ce QR pour votre ticket.");
    setRegistering(false);
  }

  if (loading) return <PageContainer><LoadingState /></PageContainer>;

  if (slug) {
    const training = rows[0];
    if (!training) return <PageContainer><EmptyState icon={GraduationCap} title="Formation introuvable" /></PageContainer>;
    const name = profile ? memberName(profile) : "";
    return <PageContainer>
      <Link to="/formations" className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-cyan-700"><ArrowLeft size={17} />Retour aux formations</Link>
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <p className="text-xs font-bold uppercase tracking-wide text-orange-600">Formation</p>
          <h1 className="mt-2 text-3xl font-black text-slate-900">{titleOf(training)}</h1>
          {training.start_at && <p className="mt-4 text-sm text-slate-500">{formatDateTime(training.start_at)}{training.end_at ? ` → ${formatDateTime(training.end_at)}` : ""}</p>}
          {training.duration && <p className="mt-2 text-sm text-slate-500">Durée : {training.duration}</p>}
          <p className="mt-6 whitespace-pre-wrap leading-7 text-slate-600">{descOf(training) || "Aucune description disponible."}</p>
        </Card>
        <Card>
          <h2 className="text-lg font-black">Inscription</h2>
          {name && <p className="mt-3 text-sm text-slate-500">Participant : <span className="font-semibold text-slate-900">{name}</span></p>}
          <button onClick={register} disabled={registering || !!registration} className="mt-5 w-full rounded-xl bg-orange-600 px-4 py-3 font-semibold text-white hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-60">
            {registering ? "Vérification..." : registration ? "Voir mon inscription" : "S'inscrire"}
          </button>
          {message && <p className="mt-3 text-sm text-cyan-700">{message}</p>}
          {registration && <div className="mt-5 rounded-xl bg-slate-50 p-4 text-center">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Ticket de formation</p>
            <div className="mt-2 font-mono font-bold text-slate-900">{registration.registration_code || "—"}</div>
            <p className="mt-2 text-xs text-slate-500">Statut : {registration.status === "registered" ? "Inscrit" : registration.status}</p>
            {qr && <img src={qr} alt="QR d'inscription" className="mx-auto mt-4 h-52 w-52" />}
          </div>}
        </Card>
      </div>
    </PageContainer>;
  }

  return <PageContainer><PageHeader eyebrow="Formations" title="Formations" description="Développez vos compétences avec la communauté." icon={GraduationCap} />{rows.length ? <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{rows.map(t => <TrainingCard key={t.id} training={t} />)}</div> : <EmptyState icon={GraduationCap} title="Aucune formation publiée" />}</PageContainer>;
}

/* CERTIFICATE VIEW / PRINT */
export function CertificatePage() {
  const { certificateNumber } = useParams();
  const [certificate, setCertificate] = useState<AnyRecord | null>(null);
  const [qr, setQr] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      const q = (certificateNumber || "").trim();
      if (!q) { setLoading(false); return; }
      const { data, error } = await supabase.rpc("verify_certificate", { p_certificate_number: q });
      const row = Array.isArray(data) ? data[0] || null : data || null;
      if (!active) return;
      if (error) setMessage("Impossible de vérifier ce certificat.");
      else if (!row) setMessage("Certificat introuvable ou non valide.");
      else {
        setCertificate(row);
        const verifyUrl = `${window.location.origin}/certificats/verifier/${encodeURIComponent(q)}`;
        try { setQr(await QRCode.toDataURL(verifyUrl, { width: 220, margin: 2 })); } catch { setQr(""); }
      }
      setLoading(false);
    })();
    return () => { active = false; };
  }, [certificateNumber]);

  function printCertificate() { window.print(); }

  if (loading) return <PageContainer><PageHeader eyebrow="Certificats" title="Certificat TCC-UAM" description="Chargement du certificat..." icon={ShieldCheck} /></PageContainer>;
  if (message || !certificate) return <PageContainer><PageHeader eyebrow="Certificats" title="Certificat introuvable" description="Le document demandé ne peut pas être affiché." icon={ShieldCheck} /><Card className="mx-auto max-w-2xl"><p className="text-sm text-red-600">{message || "Certificat introuvable ou non valide."}</p><Link className="mt-5 inline-flex rounded-xl border px-4 py-2 font-semibold" to="/certificats/verifier">Vérifier un autre certificat</Link></Card></PageContainer>;

  const valid = certificate.status === "valid";
  return <PageContainer>
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 print:hidden">
      <Link to="/certificats/verifier" className="inline-flex items-center gap-2 text-sm font-semibold text-tcc-pink"><ArrowLeft size={16}/> Vérifier un certificat</Link>
      <button onClick={printCertificate} className="rounded-xl bg-gray-900 px-4 py-2 text-sm font-semibold text-white dark:bg-white dark:text-gray-900">Imprimer / Enregistrer en PDF</button>
    </div>
    <div className="certificate-sheet mx-auto max-w-4xl rounded-2xl border-4 border-double border-cyan-700 bg-white p-6 text-slate-900 shadow-xl sm:p-10 print:max-w-none print:rounded-none print:border-4 print:shadow-none">
      <div className="border border-cyan-100 p-6 sm:p-10">
        <div className="text-center">
          <div className="text-xs font-bold uppercase tracking-[0.3em] text-cyan-700">Tech Campus Club</div>
          <div className="mt-2 text-sm font-semibold text-slate-500">Université Abdou Moumouni</div>
          <div className="mx-auto mt-6 h-px max-w-xl bg-cyan-200" />
          <h1 className="mt-7 text-3xl font-black uppercase tracking-wide sm:text-5xl">Certificat</h1>
          <p className="mt-2 text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">de participation / formation</p>
          <p className="mt-10 text-sm text-slate-500">Ce certificat est officiellement attribué à</p>
          <div className="mt-3 break-words text-3xl font-black sm:text-4xl">{certificate.display_name || "Membre TCC-UAM"}</div>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-slate-600">Pour avoir satisfait aux conditions requises et complété l'activité de formation indiquée ci-dessous.</p>
          <div className="mx-auto mt-8 max-w-2xl rounded-2xl bg-slate-50 p-6">
            <div className="text-xl font-black break-words sm:text-2xl">{certificate.title || "Formation TCC-UAM"}</div>
            <div className="mt-3 text-sm text-slate-500">Délivré le {certificate.issued_at ? new Date(certificate.issued_at).toLocaleDateString("fr-FR", { dateStyle: "long" }) : "—"}</div>
          </div>
        </div>
        <div className="mt-10 flex flex-col items-center justify-between gap-8 border-t border-slate-200 pt-8 sm:flex-row">
          <div className="text-sm text-slate-500">
            <div className="font-bold text-slate-800">Numéro du certificat</div>
            <div className="mt-1 font-mono break-all">{certificate.certificate_number}</div>
            {certificate.member_public_id && <div className="mt-3"><span className="font-bold text-slate-800">ID membre :</span> {certificate.member_public_id}</div>}
            <div className={`mt-3 font-bold ${valid ? "text-green-700" : "text-red-700"}`}>{valid ? "CERTIFICAT VALIDE" : "CERTIFICAT RÉVOQUÉ"}</div>
          </div>
          <div className="text-center">
            {qr && <img src={qr} alt="QR de vérification du certificat" className="h-44 w-44" />}
            <div className="mt-2 text-xs font-semibold text-slate-500">Scanner pour vérifier</div>
          </div>
        </div>
        <div className="mt-8 text-center text-xs text-slate-400">Vérification publique : {window.location.origin}/certificats/verifier/{certificate.certificate_number}</div>
      </div>
    </div>
  </PageContainer>;
}

/* CERTIFICATE VERIFICATION */
export function VerifyCertificatePage() {
  const { certificateNumber } = useParams();
  const [number, setNumber] = useState(certificateNumber || "");
  const [certificate, setCertificate] = useState<AnyRecord | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => { if (certificateNumber) verify(certificateNumber); }, [certificateNumber]);

  async function verify(value = number) {
    const q = value.trim();
    if (!q) return;
    setLoading(true);
    setMessage("");
    const { data, error } = await supabase.rpc("verify_certificate", { p_certificate_number: q });
    if (error) setMessage(error.message);
    else setCertificate(Array.isArray(data) ? data[0] || null : data || null);
    setLoading(false);
  }

  return <PageContainer><PageHeader eyebrow="Certificats" title="Vérifier un certificat" description="Vérifiez l'authenticité d'un certificat TCC-UAM." icon={ShieldCheck} /><Card className="mx-auto max-w-2xl"><div className="flex flex-col gap-3 sm:flex-row"><input value={number} onChange={e => setNumber(e.target.value)} placeholder="Numéro du certificat" className="min-w-0 flex-1 rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-cyan-500" /><button onClick={() => verify()} disabled={loading} className="rounded-xl bg-cyan-600 px-5 py-3 font-semibold text-white">{loading ? "Vérification..." : "Vérifier"}</button></div>{message && <p className="mt-4 text-sm text-red-600">{message}</p>}{certificate && <div className="mt-6 rounded-xl border border-green-200 bg-green-50 p-5"><CheckCircle2 className="text-green-600" /><h3 className="mt-2 font-bold">{certificate.status === "valid" ? "CERTIFICAT AUTHENTIQUE" : "CERTIFICAT NON VALIDE"}</h3><p className="mt-2">{certificate.title || "Certificat TCC-UAM"}</p><p className="text-sm text-slate-500">{certificate.certificate_number || number}</p></div>}{!loading && !certificate && number && !message && <p className="mt-5 text-sm text-slate-500">Aucun certificat trouvé.</p>}</Card></PageContainer>;
}

/* ARCHIVES */
export function ArchivesPage() {
  const [years, setYears] = useState<AnyRecord[]>([]);
  const [teams, setTeams] = useState<AnyRecord[]>([]);
  const [teamMembers, setTeamMembers] = useState<AnyRecord[]>([]);
  const [members, setMembers] = useState<AnyRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [y, t, tm, p] = await Promise.all([
        supabase.from("academic_years").select("*").order("name", { ascending: false }),
        supabase.from("core_teams").select("*").order("created_at", { ascending: false }),
        supabase.from("core_team_members").select("*"),
        supabase.from("profiles").select("*"),
      ]);
      setYears(y.data || []);
      setTeams(t.data || []);
      setTeamMembers(tm.data || []);
      setMembers(p.data || []);
      setLoading(false);
    })();
  }, []);

  if (loading) return <PageContainer><LoadingState label="Chargement des archives..." /></PageContainer>;

  return <PageContainer><PageHeader eyebrow="Archives" title="Archives TCC-UAM" description="Consultez les années académiques et l'historique des Core Teams." icon={History} />{years.length === 0 ? <EmptyState icon={History} title="Aucune année académique archivée" /> : <div className="space-y-6">{years.map(year => { const yearTeams = teams.filter(t => t.academic_year_id === year.id); return <Card key={year.id}><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-black text-slate-900">{year.name}</h2><p className="mt-1 text-sm text-slate-500">{year.start_date || "—"} → {year.end_date || "—"} {year.is_current ? "· Année courante" : ""}</p></div><span className="rounded-full bg-cyan-50 px-3 py-1 text-xs font-bold text-cyan-700">{yearTeams.length} équipe(s)</span></div>{yearTeams.length === 0 ? <p className="mt-5 text-sm text-slate-500">Aucune Core Team enregistrée.</p> : <div className="mt-5 grid gap-4 lg:grid-cols-2">{yearTeams.map(team => { const tms = teamMembers.filter(tm => tm.core_team_id === team.id); return <div key={team.id} className="rounded-xl border border-slate-200 p-4"><h3 className="font-bold">{team.name || "Core Team TCC-UAM"}</h3><p className="mt-1 text-sm text-slate-500">{team.description || ""}</p><div className="mt-4 space-y-2">{tms.map(tm => { const p = members.find(x => x.id === tm.user_id); return <div key={tm.id} className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 p-3"><div><div className="font-semibold">{p ? memberName(p) : "Membre"}</div><div className="text-xs font-semibold text-cyan-700">{tm.position || tm.role || "Membre"}</div></div><div className="text-right text-xs text-slate-500">{tm.start_date || "—"} → {tm.end_date || "En cours"}</div></div>; })}</div></div>; })}</div>}</Card>; })}</div>}</PageContainer>;
}

/* ABOUT */
export function AboutPage() {
  return <PageContainer><PageHeader eyebrow="À propos" title="TCC-UAM" description="Tech Campus Club — Université Abdou Moumouni." icon={UsersRound} /><div className="grid gap-6 lg:grid-cols-3"><Card className="lg:col-span-2"><h2 className="text-2xl font-black text-slate-900">Une communauté universitaire tournée vers le numérique</h2><p className="mt-4 leading-8 text-slate-600">TCC-UAM est l’espace communautaire du Tech Campus Club à l’Université Abdou Moumouni. La communauté favorise l’apprentissage, le partage de connaissances, les projets numériques, les rencontres et la collaboration entre étudiants et passionnés de technologie.</p><p className="mt-4 leading-8 text-slate-600">Cette plateforme centralise les membres, événements, activités, formations, participations, certificats et archives de la communauté.</p></Card><Card><ShieldCheck className="text-cyan-600" size={28} /><h3 className="mt-4 font-bold">Notre principe</h3><p className="mt-2 text-sm leading-6 text-slate-500">Construire une communauté active, collaborative et durable tout en conservant la mémoire des années académiques et des équipes.</p></Card></div></PageContainer>;
}

