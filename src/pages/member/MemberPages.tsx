import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { Link } from "react-router-dom";
import QRCode from "qrcode";
import { supabase } from "../../lib/supabase";
import { Section, Card, Button, Empty } from "../../components/ui/UI";
import {
  ArrowLeft,
  Award,
  Bell,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Edit3,
  ExternalLink,
  GraduationCap,
  IdCard,
  MapPin,
  QrCode,
  Settings,
  Ticket,
  User,
  Users,
} from "lucide-react";
import type { Profile } from "../../types";
import {
  SocialLinks,
  EMPTY_SOCIALS,
  type SocialLinksMap,
  type SocialPlatform,
} from "../../components/profile/SocialLinks";
import {
  formatDate,
  fullName,
  getCurrentUser,
  loadBadges,
  loadCertificates,
  loadMemberProfile,
  loadMemberRegistrations,
  statusClass,
  statusLabel,
  type MemberRegistration,
} from "../../features/registrations/registration.service";

async function me() {
  return getCurrentUser();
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
    if (row.platform in links) links[row.platform as SocialPlatform] = row.url || "";
  });
  return links;
}

function BackLink({ to = "/dashboard", children = "Retour à l'espace membre" }: { to?: string; children?: ReactNode }) {
  return (
    <Link to={to} className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-tcc-pink">
      <ArrowLeft size={16} />
      {children}
    </Link>
  );
}

function StatusBadge({ status, attended = false }: { status: string; attended?: boolean }) {
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${statusClass(status, attended)}`}>{statusLabel(status, attended)}</span>;
}

function RegistrationTicket({ registration, name, compact = false }: { registration: MemberRegistration; name: string; compact?: boolean }) {
  const [qr, setQr] = useState("");

  useEffect(() => {
    let active = true;
    if (registration.qr_token) {
      QRCode.toDataURL(registration.qr_token, { width: 240, margin: 2 }).then((value) => {
        if (active) setQr(value);
      });
    } else setQr("");
    return () => { active = false; };
  }, [registration.qr_token]);

  function printTicket() {
    window.print();
  }

  return (
    <Card className={compact ? "p-4" : "overflow-hidden"}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-wide text-gray-500">{registration.type}</div>
          <h3 className="mt-1 text-xl font-black">{registration.title}</h3>
          <p className="mt-1 text-sm text-gray-500">Participant : <span className="font-semibold text-gray-900 dark:text-white">{name}</span></p>
        </div>
        <StatusBadge status={registration.status} attended={registration.attended} />
      </div>

      <div className="mt-5 grid gap-3 text-sm md:grid-cols-2">
        <div><CalendarDays className="mr-2 inline" size={16} />{formatDate(registration.start_at)}</div>
        {registration.location && <div><MapPin className="mr-2 inline" size={16} />{registration.location}</div>}
        <div><IdCard className="mr-2 inline" size={16} />{registration.registration_code || "Identifiant en préparation"}</div>
        <div><Clock3 className="mr-2 inline" size={16} />Inscrit le {formatDate(registration.registered_at)}</div>
      </div>

      {!compact && registration.qr_token && (
        <div className="mt-5 rounded-xl border border-dashed border-gray-300 p-4 text-center dark:border-gray-700">
          <p className="text-xs font-bold uppercase tracking-wide text-gray-500">QR du ticket</p>
          {qr ? <img src={qr} alt={`QR de ${registration.title}`} className="mx-auto mt-3 h-52 w-52" /> : <div className="mx-auto mt-3 h-52 w-52 animate-pulse rounded-xl bg-gray-100 dark:bg-gray-800" />}
          <p className="mt-2 text-xs text-gray-500">Le QR contient uniquement un jeton sécurisé lié à cette inscription.</p>
        </div>
      )}

      <div className="mt-5 flex flex-wrap gap-2 print:hidden">
        {registration.source === "event" && <Link to={`/evenements/${registration.slug || registration.source_id}`} className="rounded-xl border px-3 py-2 text-sm font-semibold">Voir l'événement</Link>}
        {registration.source === "training" && <Link to={`/formations/${registration.slug || registration.source_id}`} className="rounded-xl border px-3 py-2 text-sm font-semibold">Voir la formation</Link>}
        <button onClick={printTicket} className="rounded-xl bg-gray-900 px-3 py-2 text-sm font-semibold text-white dark:bg-white dark:text-gray-900">Imprimer</button>
      </div>
    </Card>
  );
}

export function DashboardPage() {
  const [p, setP] = useState<Profile | null>(null);
  const [socials, setSocials] = useState<SocialLinksMap>(EMPTY_SOCIALS);
  const [registrations, setRegistrations] = useState<MemberRegistration[]>([]);
  const [certificates, setCertificates] = useState<any[]>([]);
  const [badges, setBadges] = useState<any[]>([]);

  useEffect(() => {
    me().then(async (u) => {
      if (!u) return;
      const [{ data: profile }, links, regs, certs, b] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", u.id).maybeSingle(),
        loadSocialLinks(u.id),
        loadMemberRegistrations(u.id),
        loadCertificates(u.id),
        loadBadges(u.id),
      ]);
      setP(profile);
      setSocials(links);
      setRegistrations(regs);
      setCertificates(certs);
      setBadges(b);
    });
  }, []);

  const upcoming = registrations.filter((r) => r.start_at && new Date(r.start_at).getTime() >= Date.now() && r.status !== "cancelled").length;
  const participations = registrations.filter((r) => r.attended).length;
  const trainings = registrations.filter((r) => r.source === "training").length;
  const tickets = registrations.filter((r) => !!r.registration_code).length;

  const stats = [
    ["Inscriptions", registrations.length],
    ["À venir", upcoming],
    ["Participations", participations],
    ["Tickets", tickets],
    ["Formations suivies", trainings],
    ["Certificats", certificates.length],
    ["Badges", badges.length],
  ];

  return (
    <Section title={`Bonjour${p?.first_name ? `, ${p.first_name}` : ""}`}>
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card><div className="text-sm text-gray-500">Identifiant public</div><div className="mt-2 font-mono font-bold">{p?.public_id || "—"}</div></Card>
        {stats.map(([label, value]) => <Card key={label as string}><div className="text-sm text-gray-500">{label}</div><div className="mt-2 text-2xl font-black">{value}</div></Card>)}
      </div>

      <Card>
        <div className="mb-4"><h2 className="text-lg font-black">Présence en ligne</h2><p className="mt-1 text-sm text-gray-500">Vos liens professionnels visibles sur votre profil.</p></div>
        <SocialLinks links={socials} />
      </Card>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[
          ["/profil", User, "Mon profil"],
          ["/mes-inscriptions", IdCard, "Mes inscriptions"],
          ["/mes-tickets", Ticket, "Mes tickets"],
          ["/mes-qr-codes", QrCode, "Mes QR codes"],
          ["/mes-evenements", CalendarDays, "Mes événements"],
          ["/mes-activites", Users, "Mes activités"],
          ["/mes-formations", GraduationCap, "Mes formations"],
          ["/mes-participations", CheckCircle2, "Mes participations"],
          ["/mes-certificats", Award, "Mes certificats"],
          ["/mes-badges", Award, "Mes badges"],
          ["/notifications", Bell, "Notifications"],
          ["/profil/modifier", Edit3, "Modifier mon profil"],
          ["/parametres", Settings, "Paramètres"],
        ].map(([to, I, label]: any) => <Link key={to} to={to}><Card className="h-full hover:shadow-md"><I className="text-tcc-pink" /><div className="mt-3 font-bold">{label}</div></Card></Link>)}
      </div>
    </Section>
  );
}

export function ProfilePage() {
  const [p, setP] = useState<Profile | null>(null);
  const [socials, setSocials] = useState<SocialLinksMap>(EMPTY_SOCIALS);
  useEffect(() => { me().then(async (u) => { if (!u) return; const [{ data: profile }, links] = await Promise.all([supabase.from("profiles").select("*").eq("id", u.id).single(), loadSocialLinks(u.id)]); setP(profile); setSocials(links); }); }, []);
  return <Section title="Mon profil"><BackLink /><Card>{p ? <><div className="text-2xl font-black">{fullName(p)}</div><div className="mt-2 font-mono text-sm">{p.public_id}</div><p className="mt-5 text-gray-600 dark:text-gray-300">{p.bio || "Aucune biographie."}</p><SocialLinks links={socials} /><Link to="/profil/modifier" className="mt-6 inline-block text-tcc-pink">Modifier →</Link></> : <Empty text="Chargement..." />}</Card></Section>;
}

export function EditProfilePage() {
  const [p, setP] = useState<any>({});
  const [socials, setSocials] = useState<SocialLinksMap>(EMPTY_SOCIALS);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => { me().then(async (u) => { if (!u) return; const [{ data: profile }, links] = await Promise.all([supabase.from("profiles").select("*").eq("id", u.id).single(), loadSocialLinks(u.id)]); setP(profile || {}); setSocials(links); }); }, []);
  function setSocial(key: SocialPlatform, value: string) { setSocials((current) => ({ ...current, [key]: value })); setSaved(false); }
  async function save(e: FormEvent) {
    e.preventDefault(); const u = await me(); if (!u) { setError("Vous devez être connecté."); return; } setSaved(false); setError("");
    const { error: profileError } = await supabase.from("profiles").update({ first_name:p.first_name,last_name:p.last_name,display_name:p.display_name,bio:p.bio,city:p.city,country:p.country,skills:p.skills }).eq("id",u.id);
    if (profileError) { setError(profileError.message); return; }
    for (const platform of Object.keys(socials) as SocialPlatform[]) { const url=socials[platform].trim(); if (!url) { const {error:e}=await supabase.from("social_links").delete().eq("user_id",u.id).eq("platform",platform); if(e){setError(e.message);return;} continue; } const {error:e}=await supabase.from("social_links").upsert({user_id:u.id,platform,url},{onConflict:"user_id,platform"}); if(e){setError(e.message);return;} }
    setSaved(true);
  }
  return <Section title="Modifier mon profil"><BackLink /><Card><form onSubmit={save} className="space-y-5"><Input label="Prénom" v={p.first_name||""} set={(v)=>setP({...p,first_name:v})}/><Input label="Nom" v={p.last_name||""} set={(v)=>setP({...p,last_name:v})}/><Input label="Nom affiché" v={p.display_name||""} set={(v)=>setP({...p,display_name:v})}/><label className="block"><span className="text-sm font-semibold">Biographie</span><textarea value={p.bio||""} onChange={(e)=>setP({...p,bio:e.target.value})} className="mt-1 w-full rounded-xl border p-3 dark:border-gray-700 dark:bg-gray-900" rows={4}/></label><div className="border-t border-gray-200 pt-5 dark:border-gray-700"><h2 className="text-lg font-black">Réseaux et liens professionnels</h2><p className="mt-1 text-sm text-gray-500">Ajoutez les liens que vous souhaitez rendre visibles sur votre profil public.</p><div className="mt-5 grid gap-4 md:grid-cols-2"><Input label="GitHub" placeholder="https://github.com/votre-identifiant" v={socials.github} set={(v)=>setSocial("github",v)}/><Input label="Portfolio" placeholder="https://votre-portfolio.com" v={socials.portfolio} set={(v)=>setSocial("portfolio",v)}/><Input label="LinkedIn" placeholder="https://linkedin.com/in/votre-profil" v={socials.linkedin} set={(v)=>setSocial("linkedin",v)}/><Input label="Facebook" placeholder="https://facebook.com/votre-profil" v={socials.facebook} set={(v)=>setSocial("facebook",v)}/><Input label="Website" placeholder="https://votre-site.com" v={socials.website} set={(v)=>setSocial("website",v)}/></div></div><div className="flex flex-wrap items-center gap-3"><Button type="submit">Enregistrer</Button>{saved&&<span className="text-sm font-medium text-green-600">Profil et liens enregistrés.</span>}{error&&<span className="text-sm font-medium text-red-600">{error}</span>}</div></form></Card></Section>;
}

function Input({label,v,set,placeholder,type="text"}:{label:string;v:string;set:(v:string)=>void;placeholder?:string;type?:"text"|"url"|"email"|"tel"}) { return <label className="block"><span className="text-sm font-semibold">{label}</span><input type={type} value={v} onChange={(e)=>set(e.target.value)} placeholder={placeholder} className="mt-1 w-full rounded-xl border p-2.5 dark:border-gray-700 dark:bg-gray-900"/></label>; }

function MemberPageShell({ title, children, back = "/dashboard" }: { title: string; children: ReactNode; back?: string }) {
  return <Section title={title}><BackLink to={back} />{children}</Section>;
}

export function MyRegistrationsPage() {
  const [rows,setRows]=useState<MemberRegistration[]>([]); const [profile,setProfile]=useState<any>(null); const [loading,setLoading]=useState(true);
  useEffect(()=>{me().then(async u=>{if(!u)return; const [r,p]=await Promise.all([loadMemberRegistrations(u.id),loadMemberProfile(u.id)]);setRows(r);setProfile(p);setLoading(false);});},[]);
  return <MemberPageShell title="Mes inscriptions">{loading?<Empty text="Chargement..."/>:rows.length?<div className="space-y-5">{rows.map(r=><RegistrationTicket key={`${r.source}-${r.id}`} registration={r} name={fullName(profile)}/>)}</div>:<Empty text="Aucune inscription enregistrée."/>}</MemberPageShell>;
}

export function MyTicketsPage() {
  const [rows,setRows]=useState<MemberRegistration[]>([]); const [profile,setProfile]=useState<any>(null); const [loading,setLoading]=useState(true);
  useEffect(()=>{me().then(async u=>{if(!u)return;const [r,p]=await Promise.all([loadMemberRegistrations(u.id),loadMemberProfile(u.id)]);setRows(r.filter(x=>!!x.registration_code));setProfile(p);setLoading(false);});},[]);
  return <MemberPageShell title="Mes tickets">{loading?<Empty text="Chargement..."/>:rows.length?<div className="space-y-5">{rows.map(r=><RegistrationTicket key={`${r.source}-${r.id}`} registration={r} name={fullName(profile)}/>)}</div>:<Empty text="Aucun ticket disponible."/>}</MemberPageShell>;
}

export function MyQrCodesPage() {
  const [rows,setRows]=useState<MemberRegistration[]>([]); const [profile,setProfile]=useState<any>(null); const [loading,setLoading]=useState(true);
  useEffect(()=>{me().then(async u=>{if(!u)return;const [r,p]=await Promise.all([loadMemberRegistrations(u.id),loadMemberProfile(u.id)]);setRows(r.filter(x=>!!x.qr_token));setProfile(p);setLoading(false);});},[]);
  return <MemberPageShell title="Mes QR codes">{loading?<Empty text="Chargement..."/>:rows.length?<div className="grid gap-5 md:grid-cols-2">{rows.map(r=><RegistrationTicket key={`${r.source}-${r.id}`} registration={r} name={fullName(profile)}/>)}</div>:<Empty text="Aucun QR code disponible."/>}</MemberPageShell>;
}

export function MyEventsPage() {
  const [rows,setRows]=useState<MemberRegistration[]>([]); const [profile,setProfile]=useState<any>(null); const [loading,setLoading]=useState(true);
  useEffect(()=>{me().then(async u=>{if(!u)return;const [r,p]=await Promise.all([loadMemberRegistrations(u.id),loadMemberProfile(u.id)]);setRows(r.filter(x=>x.source==="event"));setProfile(p);setLoading(false);});},[]);
  const upcoming=rows.filter(r=>r.start_at&&new Date(r.start_at).getTime()>=Date.now()); const past=rows.filter(r=>!r.start_at||new Date(r.start_at).getTime()<Date.now());
  return <MemberPageShell title="Mes événements"><div className="space-y-8">{loading?<Empty text="Chargement..."/>:<>{<EventGroup title="À venir" rows={upcoming} profile={profile}/>}<EventGroup title="Passés" rows={past} profile={profile}/></>}</div></MemberPageShell>;
}

function EventGroup({title,rows,profile}:{title:string;rows:MemberRegistration[];profile:any}) { return <div><h2 className="mb-3 text-lg font-black">{title}</h2>{rows.length?<div className="space-y-4">{rows.map(r=><RegistrationTicket key={r.id} registration={r} name={fullName(profile)} compact/>)}</div>:<Empty text={`Aucun événement ${title.toLowerCase()}.`}/>}</div>; }

export function MyActivitiesPage() {
  const [rows,setRows]=useState<any[]>([]); const [loading,setLoading]=useState(true);
  useEffect(()=>{me().then(async u=>{if(!u)return;const {data,error}=await supabase.from("contributions").select("id,type,description,validated_at,created_at,activity:activities(id,title,slug)").eq("user_id",u.id).order("created_at",{ascending:false});if(error)console.error(error);setRows(data||[]);setLoading(false);});},[]);
  return <MemberPageShell title="Mes activités">{loading?<Empty text="Chargement..."/>:rows.length?<div className="grid gap-4 md:grid-cols-2">{rows.map(x=><Card key={x.id}><div className="text-xs font-bold uppercase tracking-wide text-gray-500">Contribution / activité</div><h3 className="mt-2 text-lg font-black">{x.activity?.title||"Activité TCC-UAM"}</h3><p className="mt-2 text-sm text-gray-600 dark:text-gray-300">{x.description||"Aucune description."}</p><p className="mt-3 text-xs text-gray-500">{x.validated_at?`Validée le ${formatDate(x.validated_at)}`:`Créée le ${formatDate(x.created_at)}`}</p>{x.activity?.slug&&<Link className="mt-4 inline-block text-sm font-semibold text-tcc-pink" to={`/activites/${x.activity.slug}`}>Voir l'activité →</Link>}</Card>)}</div>:<Empty text="Aucune activité ou contribution enregistrée."/>}</MemberPageShell>;
}

export function MyTrainingsPage() {
  const [rows,setRows]=useState<MemberRegistration[]>([]); const [profile,setProfile]=useState<any>(null); const [loading,setLoading]=useState(true);
  useEffect(()=>{me().then(async u=>{if(!u)return;const [r,p]=await Promise.all([loadMemberRegistrations(u.id),loadMemberProfile(u.id)]);setRows(r.filter(x=>x.source==="training"));setProfile(p);setLoading(false);});},[]);
  return <MemberPageShell title="Mes formations">{loading?<Empty text="Chargement..."/>:rows.length?<div className="space-y-4">{rows.map(r=><RegistrationTicket key={r.id} registration={r} name={fullName(profile)} compact/>)}</div>:<Empty text="Aucune formation suivie ou inscription enregistrée."/>}</MemberPageShell>;
}

export function MyParticipationsPage() {
  const [rows, setRows] = useState<MemberRegistration[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    me().then(async (u) => {
      if (!u) return;
      const registrations = await loadMemberRegistrations(u.id);
      setRows(registrations.filter((registration) => registration.attended));
      setLoading(false);
    });
  }, []);

  return (
    <MemberPageShell title="Mes participations">
      {loading ? (
        <Empty text="Chargement..." />
      ) : rows.length ? (
        <div className="space-y-4">
          {rows.map((registration) => (
            <Card key={`${registration.source}-${registration.id}`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs font-bold uppercase tracking-wide text-gray-500">
                    Participation · {registration.type}
                  </div>
                  <h3 className="mt-1 break-words text-lg font-black">{registration.title}</h3>
                </div>
                <StatusBadge status={registration.status} attended />
              </div>

              <div className="mt-4 grid gap-3 text-sm md:grid-cols-2">
                <div>
                  <CalendarDays className="mr-2 inline" size={16} />
                  {formatDate(registration.start_at)}
                </div>
                {registration.location && (
                  <div>
                    <MapPin className="mr-2 inline" size={16} />
                    {registration.location}
                  </div>
                )}
                <div>
                  <CheckCircle2 className="mr-2 inline" size={16} />
                  Présence validée
                </div>
                <div>
                  <Clock3 className="mr-2 inline" size={16} />
                  Check-in : {formatDate(registration.checked_in_at)}
                </div>
                <div>
                  <QrCode className="mr-2 inline" size={16} />
                  Méthode : {registration.attendance_method || "—"}
                </div>
                <div>
                  <IdCard className="mr-2 inline" size={16} />
                  Inscription : {registration.registration_code || "—"}
                </div>
              </div>

              {registration.source === "event" && registration.slug && (
                <Link
                  className="mt-4 inline-block text-sm font-semibold text-tcc-pink"
                  to={`/evenements/${registration.slug}`}
                >
                  Voir l'événement →
                </Link>
              )}
              {registration.source === "training" && registration.slug && (
                <Link
                  className="mt-4 inline-block text-sm font-semibold text-tcc-pink"
                  to={`/formations/${registration.slug}`}
                >
                  Voir la formation →
                </Link>
              )}
            </Card>
          ))}
        </div>
      ) : (
        <Empty text="Aucune participation validée. Une inscription ne vaut pas présence : seules les présences enregistrées apparaissent ici." />
      )}
    </MemberPageShell>
  );
}

export function MyBadgesPage() { const [rows,setRows]=useState<any[]>([]); const [loading,setLoading]=useState(true); useEffect(()=>{me().then(async u=>{if(!u)return;setRows(await loadBadges(u.id));setLoading(false);});},[]); return <MemberPageShell title="Mes badges">{loading?<Empty text="Chargement..."/>:rows.length?<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{rows.map(x=><Card key={x.id}><Award className="text-tcc-pink" size={28}/><h3 className="mt-3 font-black">{x.badge?.name||"Badge TCC-UAM"}</h3><p className="mt-2 text-sm text-gray-500">{x.badge?.description||"Badge obtenu par le membre."}</p><p className="mt-3 text-xs text-gray-500">Obtenu le {formatDate(x.earned_at)}</p></Card>)}</div>:<Empty text="Aucun badge attribué pour le moment."/>}</MemberPageShell>; }

export function MyCertificatesPage() { const [rows,setRows]=useState<any[]>([]); const [loading,setLoading]=useState(true); useEffect(()=>{me().then(async u=>{if(!u)return;setRows(await loadCertificates(u.id));setLoading(false);});},[]); return <MemberPageShell title="Mes certificats"><p className="mb-5 text-sm text-gray-500">Consultez, imprimez et vérifiez vos certificats officiels TCC-UAM.</p>{loading?<Empty text="Chargement..."/>:rows.length?<div className="grid gap-4 md:grid-cols-2">{rows.map(x=><Card key={x.id}><Award className="text-tcc-pink" size={28}/><h3 className="mt-3 text-lg font-black break-words">{x.title}</h3><p className="mt-2 text-sm text-gray-500">N° {x.certificate_number}</p><p className="mt-1 text-sm text-gray-500">Émis le {formatDate(x.issued_at)}</p><div className="mt-2"><StatusBadge status={x.status}/></div><div className="mt-4 flex flex-wrap gap-2">{x.status === "valid" && <Link className="rounded-xl bg-gray-900 px-3 py-2 text-sm font-semibold text-white dark:bg-white dark:text-gray-900" to={`/certificats/${x.certificate_number}`}>Voir / imprimer</Link>}{x.pdf_url&&<a className="rounded-xl border px-3 py-2 text-sm font-semibold" href={x.pdf_url} target="_blank" rel="noreferrer"><ExternalLink className="mr-1 inline" size={15}/>PDF</a>}<Link className="rounded-xl border px-3 py-2 text-sm font-semibold" to={`/certificats/verifier/${x.certificate_number}`}>Vérifier</Link></div></Card>)}</div>:<Empty text="Aucun certificat disponible."/>}</MemberPageShell>; }

export function NotificationsPage() {
  const [rows,setRows]=useState<any[]>([]);
  const [loading,setLoading]=useState(true);
  const [filter,setFilter]=useState("all");
  async function load(){
    const u=await me(); if(!u)return;
    const {data,error}=await supabase.from("notifications").select("*").eq("user_id",u.id).order("created_at",{ascending:false}).limit(100);
    if(error) console.error("Erreur notifications:",error);
    setRows(data||[]); setLoading(false);
  }
  useEffect(()=>{
    let channel:any;
    me().then(async u=>{
      if(!u)return; await load();
      channel=supabase.channel(`member-notifications-${u.id}`).on("postgres_changes",{event:"*",schema:"public",table:"notifications",filter:`user_id=eq.${u.id}`},()=>load()).subscribe();
    });
    return()=>{if(channel)supabase.removeChannel(channel);};
  },[]);
  async function markRead(id?:string){
    const u=await me(); if(!u)return;
    if(id) await supabase.from("notifications").update({read_at:new Date().toISOString()}).eq("id",id).eq("user_id",u.id);
    else await supabase.from("notifications").update({read_at:new Date().toISOString()}).eq("user_id",u.id).is("read_at",null);
    load();
  }
  const filtered=filter==="unread"?rows.filter(x=>!x.read_at):rows;
  return <MemberPageShell title="Notifications">
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-gray-500">Retrouvez ici les confirmations, présences, badges et certificats liés à votre activité TCC-UAM.</p>
      <div className="flex gap-2">
        <button onClick={()=>setFilter("all")} className={`rounded-xl border px-3 py-2 text-sm font-semibold ${filter==="all"?"bg-gray-900 text-white dark:bg-white dark:text-gray-900":""}`}>Toutes</button>
        <button onClick={()=>setFilter("unread")} className={`rounded-xl border px-3 py-2 text-sm font-semibold ${filter==="unread"?"bg-gray-900 text-white dark:bg-white dark:text-gray-900":""}`}>Non lues</button>
        {rows.some(x=>!x.read_at)&&<button onClick={()=>markRead()} className="rounded-xl border px-3 py-2 text-sm font-semibold">Tout marquer comme lu</button>}
      </div>
    </div>
    {loading?<Empty text="Chargement..."/>:filtered.length?<div className="space-y-3">{filtered.map(x=><button key={x.id} onClick={()=>!x.read_at&&markRead(x.id)} className={`w-full rounded-2xl border p-4 text-left transition hover:shadow-sm ${x.read_at?"bg-white dark:bg-[#11161d]":"border-tcc-pink/40 bg-tcc-pink/5"}`}>
      <div className="flex items-start gap-3"><div className="mt-1 rounded-xl bg-gray-100 p-2 dark:bg-gray-800"><Bell size={17}/></div><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-bold break-words">{x.title}</h3>{!x.read_at&&<span className="rounded-full bg-tcc-pink px-2 py-1 text-[10px] font-bold text-white">NOUVELLE</span>}</div><p className="mt-1 text-sm text-gray-600 dark:text-gray-300 break-words">{x.message}</p><p className="mt-2 text-xs text-gray-500">{formatDate(x.created_at)}</p></div></div>
    </button>)}</div>:<Empty text={filter==="unread"?"Aucune notification non lue.":"Aucune notification pour le moment."}/>}
  </MemberPageShell>; }
export function SettingsPage() { return <MemberPageShell title="Paramètres"><Empty text="Préférences du compte et de confidentialité."/></MemberPageShell>; }
