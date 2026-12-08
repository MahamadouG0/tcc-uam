// import {useEffect,useMemo,useState} from 'react';
// import QRCode from 'qrcode';
// import {Link,useParams} from 'react-router-dom';
// import {CalendarDays,Users,UsersRound,ArrowRight,ShieldCheck,Search,MapPin,Clock,CheckCircle2,BookOpen,ChevronRight,History} from 'lucide-react';
// import {supabase} from '../../lib/supabase';
// import {Section,Card,Button,Empty} from '../../components/ui/UI';
// import type {Event,Profile,Certificate} from '../../types';
// import {formatDate} from '../../lib/utils';

// export function HomePage(){
//  const [events,setEvents]=useState<Event[]>([]);
//  useEffect(()=>{supabase.from('events').select('*').eq('status','published').order('start_at').limit(3).then(({data})=>setEvents(data||[]))},[]);
//  return <><section className="bg-gradient-to-br from-white via-pink-50 to-blue-50 dark:from-gray-950 dark:via-gray-950 dark:to-gray-900"><div className="mx-auto max-w-7xl px-4 py-20 md:py-28"><span className="rounded-full bg-tcc-pink/10 px-3 py-1 text-sm font-bold text-tcc-pink">Tech Campus Club · UAM</span><h1 className="mt-5 max-w-4xl text-4xl font-black tracking-tight md:text-6xl">Découvrir. Rejoindre. <span className="text-tcc-pink">Participer.</span> Contribuer. Se former. Évoluer.</h1><p className="mt-5 max-w-2xl text-lg text-gray-600 dark:text-gray-300">La plateforme numérique centrale de la communauté TCC-UAM et sa mémoire académique.</p><div className="mt-8 flex flex-wrap gap-3"><Link to="/inscription" className="rounded-xl bg-tcc-pink px-5 py-3 font-bold text-white">Rejoindre la communauté</Link><Link to="/evenements" className="rounded-xl border border-gray-300 px-5 py-3 font-bold dark:border-gray-700">Découvrir les événements</Link></div></div></section><Section title="La communauté en un seul espace"><div className="grid gap-4 md:grid-cols-4"><Stat icon={<Users/>} label="Membres"/><Stat icon={<CalendarDays/>} label="Événements"/><Stat icon={<ShieldCheck/>} label="Certificats vérifiables"/><Stat icon={<CheckCircle2/>} label="Participations"/></div></Section><Section title="Prochains événements" action={<Link to="/evenements" className="text-sm font-bold text-tcc-pink">Tout voir <ArrowRight className="inline" size={16}/></Link>}><div className="grid gap-5 md:grid-cols-3">{events.length?events.map(e=><EventCard key={e.id} event={e}/>):<Empty text="Aucun événement publié pour le moment."/>}</div></Section></>;
// }
// function Stat({icon,label}:{icon:any;label:string}){return <Card><div className="mb-3 text-tcc-pink">{icon}</div><div className="font-bold">{label}</div><div className="mt-1 text-sm text-gray-500">Données mises à jour depuis Supabase</div></Card>}
// function EventCard({event}:{event:Event}){return <Card><div className="mb-4 h-32 rounded-xl bg-gradient-to-br from-tcc-pink/20 via-tcc-blue/20 to-tcc-green/20"/><h3 className="font-bold">{event.title}</h3><p className="mt-2 line-clamp-2 text-sm text-gray-500">{event.description}</p><div className="mt-4 space-y-1 text-sm text-gray-500"><div><Clock className="mr-1 inline" size={15}/>{formatDate(event.start_at)}</div>{event.location&&<div><MapPin className="mr-1 inline" size={15}/>{event.location}</div>}</div><Link to={`/evenements/${event.slug}`} className="mt-4 inline-block font-bold text-tcc-pink">Voir l'événement →</Link></Card>}
// export function CommunityPage(){
//  const [members,setMembers]=useState<Profile[]>([]),[years,setYears]=useState<any[]>([]),[teams,setTeams]=useState<any[]>([]),[teamMembers,setTeamMembers]=useState<any[]>([]),[q,setQ]=useState('');
//  useEffect(()=>{(async()=>{const [{data:m},{data:y},{data:t},{data:tm}]=await Promise.all([supabase.from('profiles').select('*').eq('is_public',true).order('display_name').limit(1000),supabase.from('academic_years').select('*').order('name',{ascending:false}),supabase.from('core_teams').select('*').order('created_at',{ascending:false}),supabase.from('core_team_members').select('*')]);setMembers(m||[]);setYears(y||[]);setTeams(t||[]);setTeamMembers(tm||[])})()},[]);
//  const filtered=members.filter(m=>`${m.display_name||''} ${m.public_id||''} ${m.city||''} ${(m.skills||[]).join(' ')}`.toLowerCase().includes(q.toLowerCase()));
//  return <Section title="Communauté TCC-UAM"><div className="grid gap-4 md:grid-cols-4"><Card><Users className="text-tcc-pink"/><div className="mt-2 text-3xl font-black">{members.length}</div><div className="text-sm text-gray-500">Membres publics</div></Card><Card><UsersRound className="text-tcc-pink"/><div className="mt-2 text-3xl font-black">{teams.length}</div><div className="text-sm text-gray-500">Équipes enregistrées</div></Card><Card><History className="text-tcc-pink"/><div className="mt-2 text-3xl font-black">{years.length}</div><div className="text-sm text-gray-500">Années académiques</div></Card><Card><ShieldCheck className="text-tcc-pink"/><div className="mt-2 font-black">Historique conservé</div><div className="text-sm text-gray-500">Core Team, rôles et mandats</div></Card></div><Card className="mt-6"><h2 className="text-xl font-black">Tous les membres de la communauté</h2><p className="mt-1 text-sm text-gray-500">Recherchez un membre par nom, identifiant, ville ou compétence.</p><div className="mt-4 relative"><Search className="absolute left-3 top-3 text-gray-400" size={18}/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Rechercher un membre..." className="w-full rounded-xl border border-gray-300 bg-white py-2.5 pl-10 pr-3 dark:border-gray-700 dark:bg-gray-900"/></div></Card><div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{filtered.map(m=><Link to={`/membres/${m.public_id}`} key={m.id}><Card className="h-full hover:-translate-y-1 hover:shadow-md"><div className="flex items-center gap-3"><div className="grid h-12 w-12 place-items-center rounded-full bg-tcc-pink/10 font-bold text-tcc-pink">{(m.display_name||m.first_name||'?').slice(0,1)}</div><div className="min-w-0"><div className="truncate font-bold">{m.display_name||`${m.first_name||''} ${m.last_name||''}`}</div><div className="text-xs text-gray-500">{m.public_id}</div></div></div><p className="mt-3 line-clamp-2 text-sm text-gray-500">{m.bio||'Membre de la communauté TCC-UAM'}</p></Card></Link>)}{!filtered.length&&<Empty text="Aucun membre public trouvé."/>}</div><div className="mt-10"><div className="mb-4"><h2 className="text-xl font-black">Core Teams par année académique</h2><p className="text-sm text-gray-500">Chaque année constitue une équipe distincte et son historique est conservé.</p></div><div className="space-y-6">{years.map(y=>{const teamsForYear=teams.filter(t=>t.academic_year_id===y.id);return <Card key={y.id}><div className="flex flex-wrap items-center justify-between gap-3"><div><h3 className="text-lg font-black">{y.name}</h3><div className="text-xs text-gray-500">{y.start_date||'—'} → {y.end_date||'—'} {y.is_current?'· Année courante':''}</div></div><span className="rounded-full bg-tcc-pink/10 px-3 py-1 text-xs font-bold text-tcc-pink">{teamsForYear.length} équipe(s)</span></div><div className="mt-4 grid gap-4 lg:grid-cols-2">{teamsForYear.map(t=>{const tm=teamMembers.filter(m=>m.core_team_id===t.id);return <div key={t.id} className="rounded-xl border p-4 dark:border-gray-700"><div className="font-black">{t.name}</div><div className="mt-1 text-sm text-gray-500">{t.description||'Core Team TCC-UAM'}</div><div className="mt-4 space-y-2">{tm.map(m=>{const p=members.find(x=>x.id===m.user_id);return <div key={m.id} className="flex items-center justify-between rounded-lg bg-gray-50 p-3 dark:bg-gray-800"><div><div className="font-semibold">{p?.display_name||p?.public_id||'Membre'}</div><div className="text-xs text-tcc-pink">{m.position}</div></div><div className="text-right text-xs text-gray-500">{m.start_date||'—'} → {m.end_date||'En cours'}</div></div>})}{!tm.length&&<div className="text-sm text-gray-500">Aucun membre affecté.</div>}</div></div>})}</div>{!teamsForYear.length&&<div className="mt-4 text-sm text-gray-500">Aucune Core Team enregistrée pour cette année.</div>}</Card>})}</div></div><div className="mt-8"><Link className="font-bold text-tcc-pink" to="/inscription">Rejoindre la communauté →</Link></div></Section>}

// export function MembersPage(){const [q,setQ]=useState('');const [members,setMembers]=useState<Profile[]>([]);useEffect(()=>{supabase.from('profiles').select('*').eq('is_public',true).order('display_name').limit(1000).then(({data})=>setMembers(data||[]))},[]);const filtered=members.filter(m=>(m.display_name||`${m.first_name} ${m.last_name}`).toLowerCase().includes(q.toLowerCase()));return <Section title="Membres"><div className="mb-6 relative"><Search className="absolute left-3 top-3 text-gray-400" size={18}/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Rechercher un membre..." className="w-full rounded-xl border border-gray-300 bg-white py-2.5 pl-10 pr-3 dark:border-gray-700 dark:bg-gray-900"/></div><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{filtered.map(m=><Link to={`/membres/${m.public_id}`} key={m.id}><Card className="h-full hover:-translate-y-1 hover:shadow-md"><div className="flex items-center gap-3"><div className="grid h-12 w-12 place-items-center rounded-full bg-tcc-pink/10 font-bold text-tcc-pink">{(m.display_name||m.first_name||'?').slice(0,1)}</div><div><div className="font-bold">{m.display_name||`${m.first_name||''} ${m.last_name||''}`}</div><div className="text-xs text-gray-500">{m.public_id}</div></div></div><p className="mt-3 line-clamp-2 text-sm text-gray-500">{m.bio||'Membre TCC-UAM'}</p></Card></Link>)}</div>{!filtered.length&&<Empty text="Aucun membre public trouvé."/>}</Section>}
// export function MemberPage(){const {publicId}=useParams();const [m,setM]=useState<Profile|null>(null);useEffect(()=>{if(publicId)supabase.from('profiles').select('*').eq('public_id',publicId).eq('is_public',true).maybeSingle().then(({data})=>setM(data))},[publicId]);if(!m)return <Section title="Profil public"><Empty text="Profil introuvable ou privé."/></Section>;return <Section title={m.display_name||`${m.first_name} ${m.last_name}`}><Card><div className="flex flex-wrap items-center gap-4"><div className="grid h-20 w-20 place-items-center rounded-full bg-tcc-pink/10 text-2xl font-black text-tcc-pink">{(m.display_name||m.first_name||'?').slice(0,1)}</div><div><div className="text-sm text-gray-500">Identifiant public</div><div className="font-mono font-bold">{m.public_id}</div></div></div><p className="mt-6 text-gray-600 dark:text-gray-300">{m.bio||'Membre de la communauté TCC-UAM.'}</p>{m.skills?.length>0&&<div className="mt-5 flex flex-wrap gap-2">{m.skills.map(s=><span key={s} className="rounded-full bg-blue-50 px-3 py-1 text-sm text-blue-700 dark:bg-blue-950 dark:text-blue-200">{s}</span>)}</div>}</Card></Section>}
// export function EventsPage(){const [events,setEvents]=useState<Event[]>([]);useEffect(()=>{supabase.from('events').select('*').eq('status','published').order('start_at').then(({data})=>setEvents(data||[]))},[]);return <Section title="Événements"><div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{events.map(e=><EventCard key={e.id} event={e}/>)}</div>{!events.length&&<Empty text="Aucun événement publié."/>}</Section>}
// export function EventPage(){
//  const {slug}=useParams();
//  const [event,setEvent]=useState<Event|null>(null);
//  const [message,setMessage]=useState('');
//  const [qr,setQr]=useState('');
//  const [code,setCode]=useState('');
//  useEffect(()=>{if(slug){supabase.from('events').select('*').eq('slug',slug).maybeSingle().then(({data})=>setEvent(data))}},[slug]);
//  async function register(){
//   setMessage('Inscription en cours...');
//   const {data:{user}}=await supabase.auth.getUser();
//   if(!user){setMessage('Connectez-vous ou créez votre compte pour vous inscrire.');return;}
//   const {data,error}=await supabase.rpc('register_to_event',{p_event_id:event?.id});
//   if(error){setMessage(error.message);return;}
//   const r=data?.[0];
//   if(r){setCode(r.registration_code);setQr(await QRCode.toDataURL(r.qr_token,{width:220,margin:2}));setMessage('Inscription confirmée. Conservez ce QR pour le contrôle de présence.')}
//  }
//  if(!event)return <Section title="Événement"><Empty text="Événement introuvable."/></Section>;
//  return <Section title={event.title}><div className="grid gap-6 lg:grid-cols-3"><Card className="lg:col-span-2"><p className="whitespace-pre-wrap text-gray-600 dark:text-gray-300">{event.description}</p></Card><Card><div className="space-y-3 text-sm"><div><Clock className="mr-2 inline" size={16}/>{formatDate(event.start_at)}</div>{event.location&&<div><MapPin className="mr-2 inline" size={16}/>{event.location}</div>}</div><Button onClick={register} className="mt-6 w-full">S'inscrire</Button>{message&&<p className="mt-3 text-sm text-tcc-pink">{message}</p>}{code&&<div className="mt-5 rounded-xl bg-gray-50 p-4 text-center dark:bg-gray-800"><div className="font-mono font-bold">{code}</div>{qr&&<img src={qr} alt="QR d'inscription" className="mx-auto mt-3 h-52 w-52"/>}</div>}</Card></div></Section>;
// }

// export function ActivitiesPage({detail=false}:{detail?:boolean}) {
//   const {slug}=useParams();
//   const [rows,setRows]=useState<any[]>([]);
//   const [loading,setLoading]=useState(true);
//   useEffect(()=>{
//     let query=supabase.from('activities').select('*').eq('status','published').is('deleted_at',null).order('published_at',{ascending:false}).order('created_at',{ascending:false});
//     if(detail && slug) query=query.eq('slug',slug).limit(1);
//     query.then(({data})=>{setRows(data||[]);setLoading(false)});
//   },[detail,slug]);
//   if(detail){
//     const a=rows[0];
//     if(loading)return <Section title="Activité"><p className="text-sm text-gray-500">Chargement...</p></Section>;
//     if(!a)return <Section title="Activité"><Empty text="Activité introuvable ou non publiée."/></Section>;
//     return <Section title={a.title}><Card><div className="text-sm font-semibold text-tcc-pink">{a.category||'Activité TCC-UAM'}</div><p className="mt-4 whitespace-pre-wrap text-gray-600 dark:text-gray-300">{a.description||'Aucune description disponible.'}</p><Link to="/activites" className="mt-6 inline-flex items-center gap-2 font-semibold text-tcc-pink"><ChevronRight className="rotate-180" size={17}/>Retour aux activités</Link></Card></Section>;
//   }
//   return <Section title="Activités & actualités"><div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{rows.map(a=><Card key={a.id}><div className="mb-3 flex items-center justify-between gap-3"><span className="rounded-full bg-tcc-pink/10 px-2.5 py-1 text-xs font-bold text-tcc-pink">{a.category||'Activité'}</span><BookOpen size={18} className="text-gray-400"/></div><h3 className="text-lg font-black">{a.title}</h3><p className="mt-2 line-clamp-4 text-sm text-gray-600 dark:text-gray-300">{a.description||'Aucune description disponible.'}</p><Link to={`/activites/${a.slug}`} className="mt-4 inline-flex items-center gap-1 font-bold text-tcc-pink">Lire la suite <ArrowRight size={16}/></Link></Card>)}{!loading&&!rows.length&&<Empty text="Aucune activité publiée pour le moment."/>}</div></Section>;
// }

// export function TrainingsPage() {
//   const {slug}=useParams();
//   const [rows,setRows]=useState<any[]>([]);
//   const [loading,setLoading]=useState(true);
//   useEffect(()=>{
//     let query=supabase.from('trainings').select('*').eq('status','published').order('start_at',{ascending:true,nullsFirst:false}).order('created_at',{ascending:false});
//     if(slug) query=query.eq('slug',slug).limit(1);
//     query.then(({data})=>{setRows(data||[]);setLoading(false)});
//   },[slug]);
//   if(slug){
//     const t=rows[0];
//     if(loading)return <Section title="Formation"><p className="text-sm text-gray-500">Chargement...</p></Section>;
//     if(!t)return <Section title="Formation"><Empty text="Formation introuvable ou non publiée."/></Section>;
//     return <Section title={t.title}><Card><div className="flex flex-wrap gap-2 text-sm text-gray-500"><span>{t.duration||'Durée non définie'}</span>{t.start_at&&<span>· Début {formatDate(t.start_at)}</span>}</div><p className="mt-5 whitespace-pre-wrap text-gray-600 dark:text-gray-300">{t.description||'Aucune description disponible.'}</p><Link to="/formations" className="mt-6 inline-flex items-center gap-2 font-semibold text-tcc-pink"><ChevronRight className="rotate-180" size={17}/>Retour aux formations</Link></Card></Section>;
//   }
//   return <Section title="Formations"><div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{rows.map(t=><Card key={t.id}><div className="mb-3 text-tcc-blue"><BookOpen size={22}/></div><h3 className="text-lg font-black">{t.title}</h3><div className="mt-2 text-sm text-gray-500">{t.duration||'Durée non définie'}</div><p className="mt-3 line-clamp-4 text-sm text-gray-600 dark:text-gray-300">{t.description||'Aucune description disponible.'}</p><Link to={`/formations/${t.slug}`} className="mt-4 inline-flex items-center gap-1 font-bold text-tcc-pink">Voir la formation <ArrowRight size={16}/></Link></Card>)}{!loading&&!rows.length&&<Empty text="Aucune formation publiée pour le moment."/>}</div></Section>;
// }

// export function VerifyCertificatePage(){const {certificateNumber}=useParams();const [q,setQ]=useState(certificateNumber||'');const [cert,setCert]=useState<Certificate|null>(null);const [loading,setLoading]=useState(false);async function verify(){setLoading(true);const {data}=await supabase.rpc('verify_certificate',{p_certificate_number:q});setCert(data?.[0]||null);setLoading(false)}return <Section title="Vérifier un certificat"><Card className="mx-auto max-w-2xl"><label className="text-sm font-semibold">Numéro du certificat</label><div className="mt-2 flex gap-2"><input value={q} onChange={e=>setQ(e.target.value)} placeholder="TCC-CERT-2027-000001" className="min-w-0 flex-1 rounded-xl border border-gray-300 px-3 py-2 dark:border-gray-700 dark:bg-gray-900"/><Button onClick={verify} disabled={loading}>{loading?'Vérification...':'Vérifier'}</Button></div>{cert&&<div className="mt-6 rounded-xl bg-green-50 p-5 dark:bg-green-950/30"><CheckCircle2 className="text-green-600"/><h3 className="mt-2 font-bold">CERTIFICAT {cert.status==='valid'?'AUTHENTIQUE':'RÉVOQUÉ'}</h3><p className="mt-2">{cert.title}</p><p className="text-sm text-gray-500">{cert.certificate_number}</p></div>}{!cert&&q&&<p className="mt-5 text-sm text-gray-500">Aucun certificat trouvé.</p>}</Card></Section>}
// export function CoreTeamPage(){
//  const [years,setYears]=useState<any[]>([]),[teams,setTeams]=useState<any[]>([]),[members,setMembers]=useState<any[]>([]),[profiles,setProfiles]=useState<any[]>([]);
//  useEffect(()=>{(async()=>{const [{data:y},{data:t},{data:m},{data:p}]=await Promise.all([supabase.from('academic_years').select('*').order('name',{ascending:false}),supabase.from('core_teams').select('*').order('created_at',{ascending:false}),supabase.from('core_team_members').select('*'),supabase.from('profiles').select('id,public_id,display_name,first_name,last_name').eq('is_public',true).limit(1000)]);setYears(y||[]);setTeams(t||[]);setMembers(m||[]);setProfiles(p||[])})()},[]);
//  return <Section title="Core Team"><p className="mb-6 text-gray-600 dark:text-gray-300">Les Core Teams sont regroupées par année académique. Les mandats terminés restent consultables.</p><div className="space-y-6">{years.map(y=><Card key={y.id}><h2 className="text-xl font-black">{y.name}</h2><div className="mt-1 text-xs text-gray-500">{y.start_date||'—'} → {y.end_date||'—'} {y.is_current?'· Année courante':''}</div><div className="mt-5 grid gap-4 md:grid-cols-2">{teams.filter(t=>t.academic_year_id===y.id).map(t=><div key={t.id} className="rounded-xl border p-4 dark:border-gray-700"><h3 className="font-black">{t.name}</h3><p className="mt-1 text-sm text-gray-500">{t.description||'—'}</p><div className="mt-4 space-y-2">{members.filter(m=>m.core_team_id===t.id).map(m=>{const p=profiles.find(x=>x.id===m.user_id);return <div key={m.id} className="rounded-lg bg-gray-50 p-3 dark:bg-gray-800"><div className="font-semibold">{p?.display_name||p?.public_id||'Membre'}</div><div className="text-sm text-tcc-pink">{m.position}</div><div className="text-xs text-gray-500">{m.start_date||'—'} → {m.end_date||'En cours'}</div></div>})}{!members.filter(m=>m.core_team_id===t.id).length&&<div className="text-sm text-gray-500">Aucun membre.</div>}</div></div>)}{!teams.filter(t=>t.academic_year_id===y.id).length&&<Empty text="Aucune équipe pour cette année."/>}</div></Card>)}{!years.length&&<Empty text="Aucune Core Team archivée pour le moment."/>}</div></Section>}

// export function ArchivesPage(){
//  const [years,setYears]=useState<any[]>([]),[teams,setTeams]=useState<any[]>([]),[events,setEvents]=useState<any[]>([]),[activities,setActivities]=useState<any[]>([]),[trainings,setTrainings]=useState<any[]>([]);
//  useEffect(()=>{(async()=>{const [{data:y},{data:t},{data:e},{data:a},{data:tr}]=await Promise.all([supabase.from('academic_years').select('*').order('name',{ascending:false}),supabase.from('core_teams').select('*'),supabase.from('events').select('id,title,academic_year_id,status,start_at'),supabase.from('activities').select('id,title,status,created_at'),supabase.from('trainings').select('id,title,status,created_at')]);setYears(y||[]);setTeams(t||[]);setEvents(e||[]);setActivities(a||[]);setTrainings(tr||[])})()},[]);
//  return <Section title="Archives"><p className="mb-6 text-gray-600 dark:text-gray-300">Les années académiques et leurs historiques restent consultables sans suppression des données.</p><div className="space-y-6">{years.map(y=>{const ev=events.filter(e=>e.academic_year_id===y.id);const tm=teams.filter(t=>t.academic_year_id===y.id);return <Card key={y.id}><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-black">{y.name}</h2><div className="text-sm text-gray-500">{y.start_date||'—'} → {y.end_date||'—'}</div></div>{y.is_current?<span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">Année courante</span>:<span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600 dark:bg-gray-800 dark:text-gray-300">Archivée</span>}</div><div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"><div className="rounded-xl bg-gray-50 p-4 dark:bg-gray-800"><b>{tm.length}</b><div className="text-xs text-gray-500">Core Team</div></div><div className="rounded-xl bg-gray-50 p-4 dark:bg-gray-800"><b>{ev.length}</b><div className="text-xs text-gray-500">Événements</div></div><div className="rounded-xl bg-gray-50 p-4 dark:bg-gray-800"><b>{activities.length}</b><div className="text-xs text-gray-500">Activités enregistrées</div></div><div className="rounded-xl bg-gray-50 p-4 dark:bg-gray-800"><b>{trainings.length}</b><div className="text-xs text-gray-500">Formations enregistrées</div></div></div>{ev.length>0&&<div className="mt-5"><h3 className="font-black">Événements de l'année</h3><div className="mt-2 grid gap-2 md:grid-cols-2">{ev.map(e=><div key={e.id} className="rounded-lg border p-3 dark:border-gray-700"><b>{e.title}</b><div className="text-xs text-gray-500">{e.status} · {formatDate(e.start_at)}</div></div>)}</div></div>}</Card>})}{!years.length&&<Empty text="Aucune année académique enregistrée."/>}</div></Section>}





import {
  ArrowLeft,
  ArrowRight,
  Award,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock3,
  ExternalLink,
  GraduationCap,
  History,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
  Trophy,
  Users,
  UserRound,
  BookOpen,
  Code2,
  Github,
  Linkedin,
  Mail,
  Phone,
  Globe,
  BriefcaseBusiness,
  CalendarRange,
  Loader2,
  AlertCircle,
  Building2,
  Layers3,
  FileCheck2,
  HeartHandshake,
  Lightbulb,
  Rocket,
} from "lucide-react";

import { Link, useParams } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";

import { supabase } from "../../lib/supabase";

/* ============================================================
   TYPES
============================================================ */

type AnyRecord = Record<string, any>;

interface ActivitiesPageProps {
  detail?: boolean;
}

/* ============================================================
   HELPERS
============================================================ */

const formatDate = (value?: string | null) => {
  if (!value) return "Date non précisée";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(date);
};

const formatDateTime = (value?: string | null) => {
  if (!value) return "Date non précisée";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
};

const getTitle = (item: AnyRecord) =>
  item.title ||
  item.name ||
  item.label ||
  item.nom ||
  "Sans titre";

const getDescription = (item: AnyRecord) =>
  item.description ||
  item.excerpt ||
  item.summary ||
  item.content ||
  "";

const getSlug = (item: AnyRecord) =>
  item.slug ||
  item.id ||
  "";

const getImage = (item: AnyRecord) =>
  item.image_url ||
  item.cover_url ||
  item.poster_url ||
  item.thumbnail_url ||
  item.photo_url ||
  "";

const getStatus = (item: AnyRecord) =>
  String(
    item.status ||
      item.statut ||
      item.state ||
      ""
  ).toLowerCase();

const isPublished = (item: AnyRecord) => {
  const status = getStatus(item);

  if (!status) return true;

  return [
    "published",
    "publish",
    "published",
    "active",
    "actif",
    "visible",
    "public",
  ].includes(status);
};

const getDate = (item: AnyRecord) =>
  item.starts_at ||
  item.start_at ||
  item.event_date ||
  item.date ||
  item.scheduled_at ||
  item.created_at ||
  null;

const getProfileName = (profile: AnyRecord) =>
  profile.full_name ||
  profile.name ||
  profile.display_name ||
  profile.username ||
  "Membre TCC-UAM";

const getProfileId = (profile: AnyRecord) =>
  profile.public_id ||
  profile.member_id ||
  profile.id ||
  "";

const getMemberRole = (profile: AnyRecord) =>
  profile.current_role ||
  profile.role ||
  profile.position ||
  profile.function ||
  "Membre";

const cleanText = (value: string, max = 180) => {
  if (!value) return "";

  const text = value
    .replace(/<[^>]*>/g, "")
    .replace(/\s+/g, " ")
    .trim();

  if (text.length <= max) return text;

  return `${text.substring(0, max).trim()}…`;
};

/* ============================================================
   GENERIC UI
============================================================ */

function PageContainer({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <main className={`min-h-screen bg-slate-50 ${className}`}>
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </div>
    </main>
  );
}

function PageHeader({
  eyebrow,
  title,
  description,
  icon: Icon = Sparkles,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  icon?: React.ElementType;
}) {
  return (
    <div className="mb-8">
      {eyebrow && (
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-cyan-200 bg-cyan-50 px-3 py-1 text-xs font-semibold text-cyan-700">
          <Icon size={14} />
          {eyebrow}
        </div>
      )}

      <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
        {title}
      </h1>

      {description && (
        <p className="mt-3 max-w-3xl text-base leading-7 text-slate-600">
          {description}
        </p>
      )}
    </div>
  );
}

function LoadingState({
  label = "Chargement...",
}: {
  label?: string;
}) {
  return (
    <div className="flex min-h-[260px] items-center justify-center rounded-2xl border border-slate-200 bg-white">
      <div className="flex items-center gap-3 text-sm font-medium text-slate-500">
        <Loader2 className="animate-spin" size={20} />
        {label}
      </div>
    </div>
  );
}

function ErrorState({
  message,
}: {
  message: string;
}) {
  return (
    <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-red-700">
      <div className="flex gap-3">
        <AlertCircle className="mt-0.5 shrink-0" size={20} />

        <div>
          <p className="font-semibold">
            Impossible de charger les données
          </p>

          <p className="mt-1 text-sm">
            {message}
          </p>
        </div>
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

      <h3 className="font-semibold text-slate-900">
        {title}
      </h3>

      {description && (
        <p className="mx-auto mt-2 max-w-lg text-sm text-slate-500">
          {description}
        </p>
      )}
    </div>
  );
}

function SectionTitle({
  icon: Icon,
  title,
  description,
  href,
  linkLabel = "Voir tout",
}: {
  icon: React.ElementType;
  title: string;
  description?: string;
  href?: string;
  linkLabel?: string;
}) {
  return (
    <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
      <div>
        <div className="flex items-center gap-2">
          <Icon className="text-cyan-600" size={20} />

          <h2 className="text-xl font-bold text-slate-900">
            {title}
          </h2>
        </div>

        {description && (
          <p className="mt-1 text-sm text-slate-500">
            {description}
          </p>
        )}
      </div>

      {href && (
        <Link
          to={href}
          className="inline-flex items-center gap-1 text-sm font-semibold text-cyan-700 hover:text-cyan-800"
        >
          {linkLabel}
          <ArrowRight size={16} />
        </Link>
      )}
    </div>
  );
}

/* ============================================================
   HOME
============================================================ */

export function HomePage() {
  const [stats, setStats] = useState({
    members: 0,
    events: 0,
    trainings: 0,
    activities: 0,
  });

  const [events, setEvents] = useState<AnyRecord[]>([]);
  const [activities, setActivities] = useState<AnyRecord[]>([]);
  const [trainings, setTrainings] = useState<AnyRecord[]>([]);
  const [members, setMembers] = useState<AnyRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);

      const [
        membersResult,
        eventsResult,
        activitiesResult,
        trainingsResult,
      ] = await Promise.all([
        supabase.from("profiles").select("*"),
        supabase.from("events").select("*"),
        supabase.from("activities").select("*"),
        supabase.from("trainings").select("*"),
      ]);

      const membersData = membersResult.data || [];
      const eventsData = (eventsResult.data || []).filter(isPublished);
      const activitiesData = (activitiesResult.data || []).filter(isPublished);
      const trainingsData = (trainingsResult.data || []).filter(isPublished);

      setMembers(membersData.slice(0, 6));

      setEvents(
        [...eventsData]
          .sort(
            (a, b) =>
              new Date(getDate(a) || 0).getTime() -
              new Date(getDate(b) || 0).getTime()
          )
          .slice(0, 3)
      );

      setActivities(
        [...activitiesData]
          .sort(
            (a, b) =>
              new Date(getDate(b) || 0).getTime() -
              new Date(getDate(a) || 0).getTime()
          )
          .slice(0, 3)
      );

      setTrainings(
        [...trainingsData]
          .sort(
            (a, b) =>
              new Date(getDate(b) || 0).getTime() -
              new Date(getDate(a) || 0).getTime()
          )
          .slice(0, 3)
      );

      setStats({
        members: membersData.length,
        events: eventsData.length,
        trainings: trainingsData.length,
        activities: activitiesData.length,
      });

      setLoading(false);
    };

    load();
  }, []);

  if (loading) {
    return (
      <PageContainer>
        <LoadingState />
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      {/* HERO */}
      <section className="relative overflow-hidden rounded-3xl bg-slate-950 px-6 py-12 text-white shadow-xl sm:px-10 lg:px-14">
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-cyan-500/20 blur-3xl" />
        <div className="absolute -bottom-24 -left-10 h-64 w-64 rounded-full bg-orange-500/10 blur-3xl" />

        <div className="relative max-w-3xl">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-xs font-semibold text-cyan-300">
            <Sparkles size={14} />
            Tech Campus Club
          </div>

          <h1 className="text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl">
            TCC-UAM
          </h1>

          <p className="mt-4 text-xl font-semibold text-slate-200">
            Une communauté technologique à l’Université Abdou Moumouni.
          </p>

          <p className="mt-4 max-w-2xl leading-7 text-slate-400">
            Un espace pour apprendre, collaborer, partager des compétences,
            participer à des activités et développer des projets numériques.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/inscription"
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-5 py-3 font-semibold text-white transition hover:bg-cyan-400"
            >
              Rejoindre la communauté
              <ArrowRight size={18} />
            </Link>

            <Link
              to="/evenements"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-white/5 px-5 py-3 font-semibold text-white transition hover:bg-white/10"
            >
              Découvrir les événements
            </Link>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: "Membres",
            value: stats.members,
            icon: Users,
          },
          {
            label: "Événements",
            value: stats.events,
            icon: CalendarDays,
          },
          {
            label: "Formations",
            value: stats.trainings,
            icon: GraduationCap,
          },
          {
            label: "Activités",
            value: stats.activities,
            icon: Layers3,
          },
        ].map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">
                    {item.label}
                  </p>

                  <p className="mt-1 text-3xl font-bold text-slate-900">
                    {item.value}
                  </p>
                </div>

                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-50 text-cyan-600">
                  <Icon size={22} />
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* EVENTS */}
      <section className="mt-12">
        <SectionTitle
          icon={CalendarDays}
          title="Prochains événements"
          description="Découvrez les prochaines activités de la communauté."
          href="/evenements"
        />

        {events.length === 0 ? (
          <EmptyState
            icon={CalendarDays}
            title="Aucun événement"
            description="Les prochains événements seront affichés ici."
          />
        ) : (
          <div className="grid gap-5 md:grid-cols-3">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </section>

      {/* ACTIVITIES */}
      <section className="mt-12">
        <SectionTitle
          icon={Layers3}
          title="Activités"
          description="Les dernières activités de TCC-UAM."
          href="/activites"
        />

        {activities.length === 0 ? (
          <EmptyState
            icon={Layers3}
            title="Aucune activité"
          />
        ) : (
          <div className="grid gap-5 md:grid-cols-3">
            {activities.map((activity) => (
              <ActivityCard
                key={activity.id}
                activity={activity}
              />
            ))}
          </div>
        )}
      </section>

      {/* TRAININGS */}
      <section className="mt-12">
        <SectionTitle
          icon={GraduationCap}
          title="Formations"
          description="Développez vos compétences avec la communauté."
          href="/formations"
        />

        {trainings.length === 0 ? (
          <EmptyState
            icon={GraduationCap}
            title="Aucune formation"
          />
        ) : (
          <div className="grid gap-5 md:grid-cols-3">
            {trainings.map((training) => (
              <TrainingCard
                key={training.id}
                training={training}
              />
            ))}
          </div>
        )}
      </section>

      {/* COMMUNITY */}
      <section className="mt-12">
        <SectionTitle
          icon={Users}
          title="Notre communauté"
          description="Des étudiants et passionnés du numérique réunis autour de la technologie."
          href="/communaute"
        />

        {members.length === 0 ? (
          <EmptyState
            icon={Users}
            title="La communauté sera bientôt visible"
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {members.map((member) => (
              <MemberCard
                key={member.id}
                member={member}
              />
            ))}
          </div>
        )}
      </section>
    </PageContainer>
  );
}

/* ============================================================
   EVENT CARD
============================================================ */

function EventCard({
  event,
}: {
  event: AnyRecord;
}) {
  const slug = getSlug(event);

  return (
    <Link
      to={`/evenements/${slug}`}
      className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
    >
      <div className="relative h-44 overflow-hidden bg-slate-100">
        {getImage(event) ? (
          <img
            src={getImage(event)}
            alt={getTitle(event)}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-slate-900 to-cyan-900 text-white">
            <CalendarDays size={42} />
          </div>
        )}
      </div>

      <div className="p-5">
        <div className="mb-3 flex items-center gap-2 text-xs font-medium text-cyan-700">
          <CalendarDays size={14} />
          {formatDate(getDate(event))}
        </div>

        <h3 className="line-clamp-2 font-bold text-slate-900">
          {getTitle(event)}
        </h3>

        <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-500">
          {cleanText(getDescription(event), 130)}
        </p>

        <div className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-cyan-700">
          Voir l'événement
          <ChevronRight size={16} />
        </div>
      </div>
    </Link>
  );
}

/* ============================================================
   ACTIVITY CARD
============================================================ */

function ActivityCard({
  activity,
}: {
  activity: AnyRecord;
}) {
  const slug = getSlug(activity);

  return (
    <Link
      to={`/activites/${slug}`}
      className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
    >
      <div className="h-40 overflow-hidden bg-slate-100">
        {getImage(activity) ? (
          <img
            src={getImage(activity)}
            alt={getTitle(activity)}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-cyan-700 to-slate-900 text-white">
            <Layers3 size={40} />
          </div>
        )}
      </div>

      <div className="p-5">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-cyan-700">
          Activité
        </p>

        <h3 className="font-bold text-slate-900">
          {getTitle(activity)}
        </h3>

        <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-500">
          {cleanText(getDescription(activity), 140)}
        </p>

        <div className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-cyan-700">
          Découvrir
          <ChevronRight size={16} />
        </div>
      </div>
    </Link>
  );
}

/* ============================================================
   TRAINING CARD
============================================================ */

function TrainingCard({
  training,
}: {
  training: AnyRecord;
}) {
  const slug = getSlug(training);

  return (
    <Link
      to={`/formations/${slug}`}
      className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
        <GraduationCap size={24} />
      </div>

      <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-orange-600">
        Formation
      </p>

      <h3 className="mt-1 font-bold text-slate-900">
        {getTitle(training)}
      </h3>

      <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-500">
        {cleanText(getDescription(training), 150)}
      </p>

      <div className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-orange-600">
        Voir la formation
        <ChevronRight size={16} />
      </div>
    </Link>
  );
}

/* ============================================================
   COMMUNITY
============================================================ */

export function CommunityPage() {
  const [members, setMembers] = useState<AnyRecord[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadMembers = async () => {
      setLoading(true);
      setError("");

      const { data, error } = await supabase
        .from("profiles")
        .select("*");

      if (error) {
        console.error("Community profiles error:", error);
        setError(error.message);
        setMembers([]);
      } else {
        setMembers(data || []);
      }

      setLoading(false);
    };

    loadMembers();
  }, []);

  const filteredMembers = useMemo(() => {
    const value = search.toLowerCase().trim();

    if (!value) return members;

    return members.filter((member) => {
      const content = [
        getProfileName(member),
        member.public_id,
        member.email,
        member.university,
        member.field_of_study,
        getMemberRole(member),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return content.includes(value);
    });
  }, [members, search]);

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Communauté"
        title="Notre communauté"
        description="Découvrez les membres de la communauté Tech Campus Club de l’Université Abdou Moumouni."
        icon={Users}
      />

      <div className="mb-7 rounded-2xl border border-slate-200 bg-white p-4">
        <div className="relative">
          <Search
            size={19}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Rechercher un membre..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
          />
        </div>
      </div>

      {loading && <LoadingState label="Chargement des membres..." />}

      {!loading && error && (
        <ErrorState message={error} />
      )}

      {!loading && !error && filteredMembers.length === 0 && (
        <EmptyState
          icon={Users}
          title={
            search
              ? "Aucun membre trouvé"
              : "Aucun membre public"
          }
          description={
            search
              ? "Essayez avec un autre nom ou identifiant."
              : "Les membres publics apparaîtront ici."
          }
        />
      )}

      {!loading && !error && filteredMembers.length > 0 && (
        <>
          <div className="mb-5 text-sm text-slate-500">
            <strong className="text-slate-900">
              {filteredMembers.length}
            </strong>{" "}
            membre{filteredMembers.length > 1 ? "s" : ""}
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredMembers.map((member) => (
              <MemberCard
                key={member.id}
                member={member}
              />
            ))}
          </div>
        </>
      )}
    </PageContainer>
  );
}

/* ============================================================
   MEMBER CARD
============================================================ */

function MemberCard({
  member,
}: {
  member: AnyRecord;
}) {
  const publicId = getProfileId(member);

  return (
    <Link
      to={`/membres/${publicId}`}
      className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
    >
      <div className="flex items-start gap-4">
        {member.avatar_url ? (
          <img
            src={member.avatar_url}
            alt={getProfileName(member)}
            className="h-14 w-14 rounded-full object-cover"
          />
        ) : (
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-cyan-100 text-cyan-700">
            <UserRound size={25} />
          </div>
        )}

        <div className="min-w-0">
          <h3 className="truncate font-bold text-slate-900">
            {getProfileName(member)}
          </h3>

          <p className="mt-1 text-sm text-cyan-700">
            {getMemberRole(member)}
          </p>
        </div>
      </div>

      <div className="mt-5 space-y-2 text-sm text-slate-500">
        {member.field_of_study && (
          <div className="flex items-center gap-2">
            <BookOpen size={15} />
            <span className="truncate">
              {member.field_of_study}
            </span>
          </div>
        )}

        {member.university && (
          <div className="flex items-center gap-2">
            <Building2 size={15} />
            <span className="truncate">
              {member.university}
            </span>
          </div>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs">
        <span className="font-mono text-slate-400">
          {member.public_id || "TCC-UAM"}
        </span>

        <span className="flex items-center gap-1 font-semibold text-cyan-700">
          Profil
          <ArrowRight size={14} />
        </span>
      </div>
    </Link>
  );
}

/* ============================================================
   MEMBER DETAIL
============================================================ */

export function MemberPage() {
  const { publicId } = useParams();

  const [member, setMember] = useState<AnyRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadMember = async () => {
      setLoading(true);

      let query = supabase
        .from("profiles")
        .select("*");

      if (publicId) {
        query = query.eq("public_id", publicId);
      }

      const { data, error } = await query.maybeSingle();

      if (error) {
        setError(error.message);
        setMember(null);
      } else {
        setMember(data);
      }

      setLoading(false);
    };

    loadMember();
  }, [publicId]);

  if (loading) {
    return (
      <PageContainer>
        <LoadingState />
      </PageContainer>
    );
  }

  if (error) {
    return (
      <PageContainer>
        <ErrorState message={error} />
      </PageContainer>
    );
  }

  if (!member) {
    return (
      <PageContainer>
        <EmptyState
          icon={UserRound}
          title="Membre introuvable"
          description="Ce profil n'existe pas ou n'est pas accessible publiquement."
        />
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <Link
        to="/communaute"
        className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-cyan-700 hover:text-cyan-800"
      >
        <ArrowLeft size={17} />
        Retour à la communauté
      </Link>

      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="h-32 bg-gradient-to-r from-slate-950 via-slate-900 to-cyan-900" />

        <div className="-mt-12 px-6 pb-8 sm:px-10">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end">
            {member.avatar_url ? (
              <img
                src={member.avatar_url}
                alt={getProfileName(member)}
                className="h-28 w-28 rounded-2xl border-4 border-white object-cover shadow-md"
              />
            ) : (
              <div className="flex h-28 w-28 items-center justify-center rounded-2xl border-4 border-white bg-cyan-100 text-cyan-700 shadow-md">
                <UserRound size={48} />
              </div>
            )}

            <div className="pb-1">
              <h1 className="text-3xl font-bold text-slate-900">
                {getProfileName(member)}
              </h1>

              <p className="mt-1 font-medium text-cyan-700">
                {getMemberRole(member)}
              </p>

              {member.public_id && (
                <p className="mt-2 font-mono text-xs text-slate-400">
                  {member.public_id}
                </p>
              )}
            </div>
          </div>

          {member.bio && (
            <div className="mt-8 max-w-3xl">
              <h2 className="font-semibold text-slate-900">
                À propos
              </h2>

              <p className="mt-2 leading-7 text-slate-600">
                {member.bio}
              </p>
            </div>
          )}

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {member.field_of_study && (
              <InfoItem
                icon={BookOpen}
                label="Domaine d'étude"
                value={member.field_of_study}
              />
            )}

            {member.university && (
              <InfoItem
                icon={Building2}
                label="Université"
                value={member.university}
              />
            )}

            {member.email && (
              <InfoItem
                icon={Mail}
                label="Email"
                value={member.email}
              />
            )}

            {member.phone && (
              <InfoItem
                icon={Phone}
                label="Téléphone"
                value={member.phone}
              />
            )}
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            {member.github_url && (
              <a
                href={member.github_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Github size={17} />
                GitHub
                <ExternalLink size={13} />
              </a>
            )}

            {member.linkedin_url && (
              <a
                href={member.linkedin_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Linkedin size={17} />
                LinkedIn
                <ExternalLink size={13} />
              </a>
            )}

            {member.website_url && (
              <a
                href={member.website_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Globe size={17} />
                Site web
                <ExternalLink size={13} />
              </a>
            )}
          </div>
        </div>
      </div>
    </PageContainer>
  );
}

function InfoItem({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
        <Icon size={15} />
        {label}
      </div>

      <p className="mt-2 text-sm font-medium text-slate-800">
        {value}
      </p>
    </div>
  );
}

/* ============================================================
   MEMBERS
============================================================ */

export function MembersPage() {
  const [members, setMembers] = useState<AnyRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase
        .from("profiles")
        .select("*");

      setMembers(data || []);
      setLoading(false);
    };

    load();
  }, []);

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Membres"
        title="Les membres de TCC-UAM"
        description="Découvrez les membres qui participent à la vie de la communauté."
        icon={Users}
      />

      {loading ? (
        <LoadingState />
      ) : members.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Aucun membre"
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {members.map((member) => (
            <MemberCard
              key={member.id}
              member={member}
            />
          ))}
        </div>
      )}
    </PageContainer>
  );
}

/* ============================================================
   EVENTS
============================================================ */

export function EventsPage() {
  const [events, setEvents] = useState<AnyRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase
        .from("events")
        .select("*");

      setEvents(
        (data || [])
          .filter(isPublished)
          .sort(
            (a, b) =>
              new Date(getDate(a) || 0).getTime() -
              new Date(getDate(b) || 0).getTime()
          )
      );

      setLoading(false);
    };

    load();
  }, []);

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Événements"
        title="Événements TCC-UAM"
        description="Retrouvez les événements, rencontres et rendez-vous de la communauté."
        icon={CalendarDays}
      />

      {loading ? (
        <LoadingState label="Chargement des événements..." />
      ) : events.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title="Aucun événement disponible"
        />
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <EventCard
              key={event.id}
              event={event}
            />
          ))}
        </div>
      )}
    </PageContainer>
  );
}

/* ============================================================
   EVENT DETAIL
============================================================ */

export function EventPage() {
  const { slug } = useParams();

  const [event, setEvent] = useState<AnyRecord | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      let query = supabase
        .from("events")
        .select("*");

      if (slug) {
        query = query.eq("slug", slug);
      }

      let result = await query.maybeSingle();

      if (!result.data && slug) {
        result = await supabase
          .from("events")
          .select("*")
          .eq("id", slug)
          .maybeSingle();
      }

      setEvent(result.data);
      setLoading(false);
    };

    load();
  }, [slug]);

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

      <article className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="h-64 bg-slate-900 sm:h-80">
          {getImage(event) ? (
            <img
              src={getImage(event)}
              alt={getTitle(event)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-gradient-to-br from-slate-950 to-cyan-900 text-white">
              <CalendarDays size={72} />
            </div>
          )}
        </div>

        <div className="p-6 sm:p-10">
          <div className="flex flex-wrap gap-3 text-sm">
            <span className="inline-flex items-center gap-2 rounded-full bg-cyan-50 px-3 py-1.5 font-medium text-cyan-700">
              <CalendarDays size={15} />
              {formatDateTime(getDate(event))}
            </span>

            {event.location && (
              <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5 font-medium text-slate-700">
                <MapPin size={15} />
                {event.location}
              </span>
            )}
          </div>

          <h1 className="mt-5 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            {getTitle(event)}
          </h1>

          <div className="prose prose-slate mt-6 max-w-none">
            <p className="whitespace-pre-line leading-8 text-slate-600">
              {getDescription(event) ||
                "Aucune description disponible pour cet événement."}
            </p>
          </div>

          <div className="mt-8">
            <Link
              to="/connexion"
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-600 px-5 py-3 font-semibold text-white hover:bg-cyan-700"
            >
              Participer à cet événement
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </article>
    </PageContainer>
  );
}

/* ============================================================
   ACTIVITIES
============================================================ */

export function ActivitiesPage({
  detail = false,
}: ActivitiesPageProps) {
  const { slug } = useParams();

  const [activities, setActivities] = useState<AnyRecord[]>([]);
  const [activity, setActivity] = useState<AnyRecord | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);

      if (detail && slug) {
        let result = await supabase
          .from("activities")
          .select("*")
          .eq("slug", slug)
          .maybeSingle();

        if (!result.data) {
          result = await supabase
            .from("activities")
            .select("*")
            .eq("id", slug)
            .maybeSingle();
        }

        setActivity(result.data);
      } else {
        const { data } = await supabase
          .from("activities")
          .select("*");

        setActivities(
          (data || [])
            .filter(isPublished)
            .sort(
              (a, b) =>
                new Date(getDate(b) || 0).getTime() -
                new Date(getDate(a) || 0).getTime()
            )
        );
      }

      setLoading(false);
    };

    load();
  }, [detail, slug]);

  if (detail) {
    if (loading) {
      return (
        <PageContainer>
          <LoadingState />
        </PageContainer>
      );
    }

    if (!activity) {
      return (
        <PageContainer>
          <EmptyState
            icon={Layers3}
            title="Activité introuvable"
          />
        </PageContainer>
      );
    }

    return (
      <PageContainer>
        <Link
          to="/activites"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-cyan-700"
        >
          <ArrowLeft size={17} />
          Retour aux activités
        </Link>

        <article className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
          <div className="h-64 bg-slate-900 sm:h-80">
            {getImage(activity) ? (
              <img
                src={getImage(activity)}
                alt={getTitle(activity)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center bg-gradient-to-br from-cyan-700 to-slate-950 text-white">
                <Layers3 size={72} />
              </div>
            )}
          </div>

          <div className="p-6 sm:p-10">
            <span className="inline-flex rounded-full bg-cyan-50 px-3 py-1.5 text-xs font-semibold text-cyan-700">
              Activité TCC-UAM
            </span>

            <h1 className="mt-4 text-3xl font-bold text-slate-900 sm:text-4xl">
              {getTitle(activity)}
            </h1>

            {getDate(activity) && (
              <p className="mt-3 flex items-center gap-2 text-sm text-slate-500">
                <CalendarDays size={16} />
                {formatDate(getDate(activity))}
              </p>
            )}

            <div className="mt-7 whitespace-pre-line leading-8 text-slate-600">
              {getDescription(activity) ||
                "Aucune description disponible."}
            </div>
          </div>
        </article>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Activités"
        title="Les activités de TCC-UAM"
        description="Découvrez les activités organisées par et pour la communauté."
        icon={Layers3}
      />

      {loading ? (
        <LoadingState label="Chargement des activités..." />
      ) : activities.length === 0 ? (
        <EmptyState
          icon={Layers3}
          title="Aucune activité disponible"
          description="Les activités publiées apparaîtront ici."
        />
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {activities.map((item) => (
            <ActivityCard
              key={item.id}
              activity={item}
            />
          ))}
        </div>
      )}
    </PageContainer>
  );
}

/* ============================================================
   TRAININGS
============================================================ */

export function TrainingsPage() {
  const { slug } = useParams();

  const [trainings, setTrainings] = useState<AnyRecord[]>([]);
  const [training, setTraining] = useState<AnyRecord | null>(null);
  const [loading, setLoading] = useState(true);

  const detail = Boolean(slug);

  useEffect(() => {
    const load = async () => {
      setLoading(true);

      if (slug) {
        let result = await supabase
          .from("trainings")
          .select("*")
          .eq("slug", slug)
          .maybeSingle();

        if (!result.data) {
          result = await supabase
            .from("trainings")
            .select("*")
            .eq("id", slug)
            .maybeSingle();
        }

        setTraining(result.data);
      } else {
        const { data } = await supabase
          .from("trainings")
          .select("*");

        setTrainings(
          (data || [])
            .filter(isPublished)
            .sort(
              (a, b) =>
                new Date(getDate(b) || 0).getTime() -
                new Date(getDate(a) || 0).getTime()
            )
        );
      }

      setLoading(false);
    };

    load();
  }, [slug]);

  if (detail) {
    if (loading) {
      return (
        <PageContainer>
          <LoadingState />
        </PageContainer>
      );
    }

    if (!training) {
      return (
        <PageContainer>
          <EmptyState
            icon={GraduationCap}
            title="Formation introuvable"
          />
        </PageContainer>
      );
    }

    return (
      <PageContainer>
        <Link
          to="/formations"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-cyan-700"
        >
          <ArrowLeft size={17} />
          Retour aux formations
        </Link>

        <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-50 text-orange-600">
            <GraduationCap size={28} />
          </div>

          <p className="mt-6 text-xs font-bold uppercase tracking-widest text-orange-600">
            Formation TCC-UAM
          </p>

          <h1 className="mt-2 text-3xl font-bold text-slate-900 sm:text-4xl">
            {getTitle(training)}
          </h1>

          {getDate(training) && (
            <div className="mt-4 flex flex-wrap gap-3 text-sm text-slate-500">
              <span className="inline-flex items-center gap-2">
                <CalendarDays size={16} />
                {formatDateTime(getDate(training))}
              </span>

              {training.instructor && (
                <span className="inline-flex items-center gap-2">
                  <UserRound size={16} />
                  {training.instructor}
                </span>
              )}
            </div>
          )}

          <div className="mt-8 whitespace-pre-line leading-8 text-slate-600">
            {getDescription(training) ||
              "Aucune description disponible."}
          </div>
        </article>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Formations"
        title="Formations"
        description="Développez vos compétences techniques et professionnelles avec TCC-UAM."
        icon={GraduationCap}
      />

      {loading ? (
        <LoadingState label="Chargement des formations..." />
      ) : trainings.length === 0 ? (
        <EmptyState
          icon={GraduationCap}
          title="Aucune formation disponible"
        />
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {trainings.map((item) => (
            <TrainingCard
              key={item.id}
              training={item}
            />
          ))}
        </div>
      )}
    </PageContainer>
  );
}

/* ============================================================
   CERTIFICATE VERIFICATION
============================================================ */

export function VerifyCertificatePage() {
  const { certificateNumber } = useParams();

  const [number, setNumber] = useState(certificateNumber || "");
  const [certificate, setCertificate] = useState<AnyRecord | null>(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(Boolean(certificateNumber));

  const verify = async () => {
    const value = number.trim();

    if (!value) return;

    setLoading(true);
    setSearched(true);
    setCertificate(null);

    const { data } = await supabase
      .from("certificates")
      .select("*")
      .or(
        `certificate_number.eq.${value},verification_id.eq.${value}`
      )
      .maybeSingle();

    setCertificate(data);
    setLoading(false);
  };

  useEffect(() => {
    if (certificateNumber) {
      verify();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [certificateNumber]);

  return (
    <PageContainer>
      <div className="mx-auto max-w-3xl">
        <PageHeader
          eyebrow="Vérification"
          title="Vérifier un certificat"
          description="Utilisez le numéro de certificat ou l’identifiant de vérification pour contrôler son authenticité."
          icon={ShieldCheck}
        />

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex gap-3">
            <div className="relative flex-1">
              <FileCheck2
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                value={number}
                onChange={(event) =>
                  setNumber(event.target.value)
                }
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    verify();
                  }
                }}
                placeholder="Ex. TCC-CERT-000001"
                className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
              />
            </div>

            <button
              onClick={verify}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-3 font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
            >
              {loading ? (
                <Loader2 className="animate-spin" size={18} />
              ) : (
                <Search size={18} />
              )}
              Vérifier
            </button>
          </div>

          {searched && !loading && (
            <div className="mt-7">
              {certificate ? (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
                  <div className="flex items-center gap-3">
                    <CheckCircle2
                      className="text-emerald-600"
                      size={28}
                    />

                    <div>
                      <h2 className="font-bold text-emerald-900">
                        Certificat authentique
                      </h2>

                      <p className="text-sm text-emerald-700">
                        Ce certificat a été retrouvé dans la base TCC-UAM.
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    <CertificateInfo
                      label="Numéro"
                      value={
                        certificate.certificate_number ||
                        certificate.verification_id ||
                        number
                      }
                    />

                    <CertificateInfo
                      label="Titulaire"
                      value={
                        certificate.recipient_name ||
                        certificate.full_name ||
                        certificate.name ||
                        "Non renseigné"
                      }
                    />

                    <CertificateInfo
                      label="Formation / activité"
                      value={
                        certificate.title ||
                        certificate.training_title ||
                        certificate.event_title ||
                        "Non renseigné"
                      }
                    />

                    <CertificateInfo
                      label="Date"
                      value={formatDate(
                        certificate.issued_at ||
                          certificate.created_at
                      )}
                    />
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
                  <div className="flex items-center gap-3">
                    <AlertCircle
                      className="text-red-600"
                      size={25}
                    />

                    <div>
                      <h2 className="font-bold text-red-900">
                        Certificat introuvable
                      </h2>

                      <p className="mt-1 text-sm text-red-700">
                        Aucun certificat ne correspond à cet identifiant.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </PageContainer>
  );
}

function CertificateInfo({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl bg-white/70 p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
        {label}
      </p>

      <p className="mt-1 font-medium text-slate-800">
        {value}
      </p>
    </div>
  );
}

/* ============================================================
   ARCHIVES
============================================================ */

export function ArchivesPage() {
  const { academicYear } = useParams();

  const [years, setYears] = useState<AnyRecord[]>([]);
  const [selectedYear, setSelectedYear] = useState<AnyRecord | null>(null);
  const [teams, setTeams] = useState<AnyRecord[]>([]);
  const [teamMembers, setTeamMembers] = useState<AnyRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);

      const { data: yearsData } = await supabase
        .from("academic_years")
        .select("*");

      const allYears = yearsData || [];

      setYears(
        [...allYears].sort(
          (a, b) =>
            new Date(
              b.start_date ||
                b.created_at ||
                0
            ).getTime() -
            new Date(
              a.start_date ||
                a.created_at ||
                0
            ).getTime()
        )
      );

      if (academicYear) {
        const found =
          allYears.find(
            (year) =>
              year.label === academicYear ||
              year.name === academicYear ||
              year.id === academicYear
          ) || null;

        setSelectedYear(found);

        if (found) {
          await loadTeams(found.id);
        }
      }

      setLoading(false);
    };

    load();
  }, [academicYear]);

  const loadTeams = async (yearId: string) => {
    const { data: teamsData } = await supabase
      .from("core_teams")
      .select("*")
      .eq("academic_year_id", yearId);

    const teamData = teamsData || [];

    setTeams(teamData);

    if (teamData.length === 0) {
      setTeamMembers([]);
      return;
    }

    const teamIds = teamData.map((team) => team.id);

    const { data: membersData } = await supabase
      .from("core_team_members")
      .select("*")
      .in("core_team_id", teamIds);

    const rows = membersData || [];

    const profileIds = rows
      .map(
        (row) =>
          row.profile_id ||
          row.user_id ||
          row.member_id ||
          row.profileId ||
          null
      )
      .filter(Boolean);

    let profiles: AnyRecord[] = [];

    if (profileIds.length > 0) {
      const result = await supabase
        .from("profiles")
        .select("*")
        .in("id", profileIds);

      profiles = result.data || [];
    }

    const merged = rows.map((row) => {
      const profileId =
        row.profile_id ||
        row.user_id ||
        row.member_id ||
        row.profileId;

      const profile =
        profiles.find(
          (item) => item.id === profileId
        ) || {};

      return {
        ...row,
        profile,
      };
    });

    setTeamMembers(merged);
  };

  if (loading) {
    return (
      <PageContainer>
        <LoadingState label="Chargement des archives..." />
      </PageContainer>
    );
  }

  if (academicYear && selectedYear) {
    return (
      <PageContainer>
        <Link
          to="/archives"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-cyan-700"
        >
          <ArrowLeft size={17} />
          Toutes les années
        </Link>

        <PageHeader
          eyebrow="Archives"
          title={
            selectedYear.label ||
            selectedYear.name ||
            academicYear
          }
          description="Historique de la communauté et de la Core Team pour cette année académique."
          icon={History}
        />

        {teams.length === 0 ? (
          <EmptyState
            icon={Users}
            title="Aucune Core Team archivée"
            description="Aucune équipe n'a encore été enregistrée pour cette année."
          />
        ) : (
          <div className="space-y-8">
            {teams.map((team) => {
              const members = teamMembers.filter(
                (member) =>
                  member.core_team_id === team.id
              );

              return (
                <section
                  key={team.id}
                  className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <Users
                          className="text-cyan-600"
                          size={21}
                        />

                        <h2 className="text-xl font-bold text-slate-900">
                          {team.name ||
                            `Core Team ${selectedYear.label || ""}`}
                        </h2>
                      </div>

                      {team.description && (
                        <p className="mt-2 text-sm text-slate-500">
                          {team.description}
                        </p>
                      )}
                    </div>

                    <span className="rounded-full bg-cyan-50 px-3 py-1 text-xs font-semibold text-cyan-700">
                      Archives
                    </span>
                  </div>

                  {members.length === 0 ? (
                    <p className="mt-6 text-sm text-slate-500">
                      Aucun membre enregistré.
                    </p>
                  ) : (
                    <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {members.map((member) => (
                        <div
                          key={member.id}
                          className="rounded-2xl border border-slate-200 p-4"
                        >
                          <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-cyan-100 text-cyan-700">
                              <UserRound size={20} />
                            </div>

                            <div className="min-w-0">
                              <p className="truncate font-semibold text-slate-900">
                                {getProfileName(
                                  member.profile || {}
                                )}
                              </p>

                              <p className="mt-1 text-sm text-cyan-700">
                                {member.position ||
                                  member.role ||
                                  member.function ||
                                  member.title ||
                                  "Membre de la Core Team"}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        )}
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Archives"
        title="Archives TCC-UAM"
        description="Consultez l'histoire de la communauté et les différentes Core Teams par année académique."
        icon={History}
      />

      {years.length === 0 ? (
        <EmptyState
          icon={History}
          title="Aucune archive disponible"
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {years.map((year) => {
            const label =
              year.label ||
              year.name ||
              `${year.start_date || ""}`;

            return (
              <Link
                key={year.id}
                to={`/archives/${label}`}
                className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-50 text-cyan-600">
                    <CalendarRange size={24} />
                  </div>

                  <ChevronRight
                    className="text-slate-300 transition group-hover:translate-x-1 group-hover:text-cyan-600"
                    size={20}
                  />
                </div>

                <h2 className="mt-5 text-xl font-bold text-slate-900">
                  {label}
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  Voir la Core Team et l'historique de cette année.
                </p>

                {year.is_current && (
                  <span className="mt-4 inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                    Année actuelle
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      )}
    </PageContainer>
  );
}

/* ============================================================
   ABOUT
============================================================ */

export function AboutPage() {
  return (
    <PageContainer>
      <PageHeader
        eyebrow="À propos"
        title="Tech Campus Club — UAM"
        description="Une communauté universitaire dédiée à la technologie, à l'apprentissage et à la collaboration."
        icon={HeartHandshake}
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <AboutCard
          icon={Target}
          title="Notre mission"
          text="Créer un environnement où les étudiants peuvent apprendre, partager leurs connaissances, développer leurs compétences et collaborer sur des projets numériques."
        />

        <AboutCard
          icon={Lightbulb}
          title="Notre vision"
          text="Construire une communauté technologique universitaire dynamique, collaborative et capable de contribuer au développement numérique."
        />

        <AboutCard
          icon={Rocket}
          title="Notre ambition"
          text="Encourager l'innovation, les projets, la formation pratique et l'engagement communautaire au sein de l'Université Abdou Moumouni."
        />
      </div>

      <section className="mt-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
        <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
          <div>
            <div className="flex items-center gap-2 text-cyan-600">
              <Code2 size={21} />
              <span className="text-sm font-semibold">
                Tech Campus Club
              </span>
            </div>

            <h2 className="mt-3 text-2xl font-bold text-slate-900">
              Apprendre. Collaborer. Construire.
            </h2>

            <p className="mt-4 leading-8 text-slate-600">
              TCC-UAM rassemble les étudiants intéressés par le numérique,
              l'informatique, l'innovation et les nouvelles technologies.
              La communauté favorise les échanges, les formations,
              les événements, les projets et la contribution collective.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <AboutStat
              icon={Users}
              title="Communauté"
              text="Des membres réunis autour du numérique."
            />

            <AboutStat
              icon={GraduationCap}
              title="Formation"
              text="Des activités pour développer les compétences."
            />

            <AboutStat
              icon={BriefcaseBusiness}
              title="Projets"
              text="Des initiatives et réalisations concrètes."
            />

            <AboutStat
              icon={HeartHandshake}
              title="Collaboration"
              text="Un réseau basé sur le partage et l'entraide."
            />
          </div>
        </div>
      </section>
    </PageContainer>
  );
}

function AboutCard({
  icon: Icon,
  title,
  text,
}: {
  icon: React.ElementType;
  title: string;
  text: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-50 text-cyan-600">
        <Icon size={24} />
      </div>

      <h2 className="mt-5 text-xl font-bold text-slate-900">
        {title}
      </h2>

      <p className="mt-3 text-sm leading-7 text-slate-600">
        {text}
      </p>
    </div>
  );
}

function AboutStat({
  icon: Icon,
  title,
  text,
}: {
  icon: React.ElementType;
  title: string;
  text: string;
}) {
  return (
    <div className="rounded-2xl bg-slate-50 p-5">
      <Icon className="text-cyan-600" size={21} />

      <h3 className="mt-3 font-bold text-slate-900">
        {title}
      </h3>

      <p className="mt-1 text-sm leading-6 text-slate-500">
        {text}
      </p>
    </div>
  );
}