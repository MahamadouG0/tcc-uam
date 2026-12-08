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



import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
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
  UserRound,
  Users,
  BookOpen,
} from 'lucide-react';
import QRCode from 'qrcode';
import { supabase } from '../../lib/supabase';

/* ============================================================
   TYPES
============================================================ */

type Profile = {
  id: string;
  public_id?: string | null;
  full_name?: string | null;
  first_name?: string | null;
  last_name?: string | null;
  avatar_url?: string | null;
  bio?: string | null;
  university?: string | null;
  faculty?: string | null;
  field_of_study?: string | null;
  level?: string | null;
  city?: string | null;
  skills?: string[] | null;
  is_public?: boolean | null;
};

type Activity = {
  id: string;
  title: string;
  slug?: string | null;
  description?: string | null;
  image_url?: string | null;
  category?: string | null;
  published?: boolean | null;
  status?: string | null;
  created_at?: string | null;
  published_at?: string | null;
};

type Training = {
  id: string;
  title: string;
  slug?: string | null;
  description?: string | null;
  image_url?: string | null;
  level?: string | null;
  duration?: string | null;
  published?: boolean | null;
  status?: string | null;
  start_at?: string | null;
  created_at?: string | null;
};

type Event = {
  id: string;
  title: string;
  slug?: string | null;
  description?: string | null;
  image_url?: string | null;
  location?: string | null;
  start_at?: string | null;
  end_at?: string | null;
  registration_code?: string | null;
  published?: boolean | null;
  status?: string | null;
  academic_year_id?: string | null;
  created_at?: string | null;
};

type AcademicYear = {
  id: string;
  name: string;
  start_date?: string | null;
  end_date?: string | null;
  is_current?: boolean | null;
};

type Certificate = {
  id: string;
  certificate_number: string;
  title?: string | null;
  issued_at?: string | null;
  status?: string | null;
  holder_name?: string | null;
};

type CoreTeam = {
  id: string;
  academic_year_id: string;
  name?: string | null;
  description?: string | null;
  created_at?: string | null;
};

type CoreTeamMember = {
  id: string;
  core_team_id: string;
  profile_id?: string | null;
  user_id?: string | null;
  position?: string | null;
  start_date?: string | null;
  end_date?: string | null;
  is_active?: boolean | null;
  profile?: Profile | null;
};

/* ============================================================
   THEME
============================================================ */

const campusTech = {
  navy: '#0F172A',
  cyan: '#06B6D4',
  orange: '#F97316',
};

/* ============================================================
   HELPERS
============================================================ */

function formatDate(value?: string | null) {
  if (!value) return 'Date non précisée';

  try {
    return new Intl.DateTimeFormat('fr-FR', {
      dateStyle: 'medium',
    }).format(new Date(value));
  } catch {
    return value;
  }
}

function formatDateTime(value?: string | null) {
  if (!value) return 'Date non précisée';

  try {
    return new Intl.DateTimeFormat('fr-FR', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(value));
  } catch {
    return value;
  }
}

function displayName(member: Profile) {
  if (member.full_name?.trim()) {
    return member.full_name;
  }

  const name = `${member.first_name ?? ''} ${member.last_name ?? ''}`.trim();

  return name || 'Membre TCC-UAM';
}

/* ============================================================
   PAGE CONTAINER
============================================================ */

function PageContainer({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {children}
    </div>
  );
}

/* ============================================================
   IMPORTANT
   App.tsx possède déjà le Header et le Footer.
   On ne doit donc PAS en créer un deuxième ici.
============================================================ */

function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}

/* ============================================================
   SECTION TITLE
============================================================ */

function SectionTitle({
  eyebrow,
  title,
  description,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="mb-10 max-w-3xl">
      {eyebrow && (
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-200 bg-cyan-50 px-4 py-2 text-sm font-semibold text-cyan-700">
          <Sparkles size={15} />
          {eyebrow}
        </div>
      )}

      <h1 className="text-3xl font-black tracking-tight text-slate-950 sm:text-4xl lg:text-5xl">
        {title}
      </h1>

      {description && (
        <p className="mt-4 text-base leading-7 text-slate-600 sm:text-lg">
          {description}
        </p>
      )}
    </div>
  );
}

/* ============================================================
   EMPTY STATE
============================================================ */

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
    <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
        <Icon size={28} />
      </div>

      <h3 className="mt-5 text-lg font-bold text-slate-900">
        {title}
      </h3>

      {description && (
        <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-slate-500">
          {description}
        </p>
      )}
    </div>
  );
}

/* ============================================================
   LOADING
============================================================ */

function LoadingState() {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {[1, 2, 3].map((item) => (
        <div
          key={item}
          className="animate-pulse rounded-3xl border border-slate-200 bg-white p-6"
        >
          <div className="h-40 rounded-2xl bg-slate-200" />
          <div className="mt-5 h-5 w-3/4 rounded bg-slate-200" />
          <div className="mt-3 h-4 w-full rounded bg-slate-100" />
          <div className="mt-2 h-4 w-2/3 rounded bg-slate-100" />
        </div>
      ))}
    </div>
  );
}

/* ============================================================
   HOME
============================================================ */

export function HomePage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [trainings, setTrainings] = useState<Training[]>([]);
  const [memberCount, setMemberCount] = useState(0);

  useEffect(() => {
    async function load() {
      const [
        eventsResult,
        activitiesResult,
        trainingsResult,
        membersResult,
      ] = await Promise.all([
        supabase
          .from('events')
          .select('*')
          .eq('published', true)
          .order('start_at', { ascending: true })
          .limit(3),

        supabase
          .from('activities')
          .select('*')
          .eq('published', true)
          .order('created_at', { ascending: false })
          .limit(3),

        supabase
          .from('trainings')
          .select('*')
          .eq('published', true)
          .order('created_at', { ascending: false })
          .limit(3),

        supabase
          .from('profiles')
          .select('*', { count: 'exact', head: true }),
      ]);

      setEvents(eventsResult.data ?? []);
      setActivities(activitiesResult.data ?? []);
      setTrainings(trainingsResult.data ?? []);
      setMemberCount(membersResult.count ?? 0);
    }

    load();
  }, []);

  return (
    <PageContainer>
      <PublicLayout>
        <section className="relative overflow-hidden bg-white">
          <div className="absolute -right-32 -top-32 h-80 w-80 rounded-full bg-cyan-100 blur-3xl" />
          <div className="absolute -bottom-32 -left-32 h-80 w-80 rounded-full bg-orange-100 blur-3xl" />

          <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
            <div className="max-w-4xl">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-200 bg-cyan-50 px-4 py-2 text-sm font-semibold text-cyan-700">
                <Sparkles size={16} />
                Tech Campus Club — UAM
              </div>

              <h1 className="text-4xl font-black tracking-tight text-slate-950 sm:text-6xl">
                Une communauté étudiante tournée vers la{' '}
                <span style={{ color: campusTech.cyan }}>
                  technologie
                </span>
                , l'apprentissage et l'innovation.
              </h1>

              <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">
                TCC-UAM rassemble les étudiants, passionnés, formateurs,
                bénévoles et acteurs du numérique autour d'activités,
                d'événements, de formations et de projets communautaires.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  to="/inscription"
                  className="inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 font-semibold text-white"
                  style={{ backgroundColor: campusTech.navy }}
                >
                  Rejoindre la communauté
                  <ArrowRight size={18} />
                </Link>

                <Link
                  to="/evenements"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 font-semibold text-slate-700"
                >
                  Voir les événements
                  <CalendarDays size={18} />
                </Link>
              </div>
            </div>

            <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  icon: Users,
                  value: memberCount,
                  label: 'Membres',
                },
                {
                  icon: CalendarDays,
                  value: events.length,
                  label: 'Événements',
                },
                {
                  icon: BookOpen,
                  value: trainings.length,
                  label: 'Formations',
                },
                {
                  icon: Sparkles,
                  value: activities.length,
                  label: 'Activités',
                },
              ].map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.label}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                  >
                    <Icon size={22} className="text-cyan-600" />

                    <div className="mt-4 text-3xl font-black text-slate-950">
                      {item.value}
                    </div>

                    <div className="mt-1 text-sm text-slate-500">
                      {item.label}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionTitle
            eyebrow="Agenda"
            title="Prochains événements"
            description="Découvrez les prochaines activités organisées par TCC-UAM."
          />

          {events.length === 0 ? (
            <EmptyState
              icon={CalendarDays}
              title="Aucun événement à venir"
              description="Les prochains événements seront affichés ici."
            />
          ) : (
            <div className="grid gap-6 md:grid-cols-3">
              {events.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          )}

          <div className="mt-8">
            <Link
              to="/evenements"
              className="inline-flex items-center gap-2 font-semibold text-cyan-700"
            >
              Voir tous les événements
              <ArrowRight size={17} />
            </Link>
          </div>
        </section>

        <section className="bg-white">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <SectionTitle
              eyebrow="TCC-UAM"
              title="Apprendre, participer et contribuer"
              description="Plusieurs moyens de participer à la vie numérique du campus."
            />

            <div className="grid gap-6 md:grid-cols-3">
              {[
                {
                  icon: Users,
                  title: 'Communauté',
                  text: 'Rencontrer d’autres étudiants, partager ses connaissances et développer son réseau.',
                  to: '/communaute',
                },
                {
                  icon: GraduationCap,
                  title: 'Formations',
                  text: 'Développer ses compétences techniques et découvrir de nouvelles technologies.',
                  to: '/formations',
                },
                {
                  icon: Award,
                  title: 'Activités',
                  text: 'Participer aux événements, projets et initiatives du club.',
                  to: '/activites',
                },
              ].map((item) => {
                const Icon = item.icon;

                return (
                  <Link
                    key={item.title}
                    to={item.to}
                    className="group rounded-3xl border border-slate-200 bg-slate-50 p-7 transition hover:-translate-y-1 hover:border-cyan-200 hover:bg-white hover:shadow-lg"
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-cyan-600 shadow-sm">
                      <Icon size={23} />
                    </div>

                    <h3 className="mt-6 text-xl font-bold text-slate-950">
                      {item.title}
                    </h3>

                    <p className="mt-3 text-sm leading-6 text-slate-600">
                      {item.text}
                    </p>

                    <div className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-cyan-700">
                      Découvrir
                      <ChevronRight
                        size={16}
                        className="transition group-hover:translate-x-1"
                      />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      </PublicLayout>
    </PageContainer>
  );
}

/* ============================================================
   EVENT CARD
============================================================ */

function EventCard({ event }: { event: Event }) {
  return (
    <Link
      to={`/evenements/${event.slug || event.id}`}
      className="group overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
    >
      {event.image_url ? (
        <img
          src={event.image_url}
          alt={event.title}
          className="h-48 w-full object-cover"
        />
      ) : (
        <div className="flex h-48 items-center justify-center bg-slate-900 text-cyan-400">
          <CalendarDays size={42} />
        </div>
      )}

      <div className="p-6">
        <div className="flex items-center gap-2 text-xs font-semibold text-cyan-700">
          <CalendarDays size={14} />
          {formatDateTime(event.start_at)}
        </div>

        <h3 className="mt-3 line-clamp-2 text-lg font-bold text-slate-950">
          {event.title}
        </h3>

        <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-500">
          {event.description || 'Découvrez cet événement TCC-UAM.'}
        </p>

        {event.location && (
          <div className="mt-3 flex items-center gap-2 text-sm text-slate-500">
            <MapPin size={15} />
            <span>{event.location}</span>
          </div>
        )}

        <div className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-900">
          Voir l'événement
          <ArrowRight size={16} />
        </div>
      </div>
    </Link>
  );
}

/* ============================================================
   COMMUNITY
============================================================ */

export function CommunityPage() {
  const [members, setMembers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    async function loadMembers() {
      setLoading(true);

      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('full_name', { ascending: true })
        .limit(1000);

      if (error) {
        console.error('Erreur chargement membres:', error);
        setMembers([]);
      } else {
        setMembers(data ?? []);
      }

      setLoading(false);
    }

    loadMembers();
  }, []);

  const filteredMembers = useMemo(() => {
    const value = search.trim().toLowerCase();

    if (!value) {
      return members;
    }

    return members.filter((member) =>
      [
        displayName(member),
        member.public_id,
        member.university,
        member.faculty,
        member.field_of_study,
        member.level,
        member.city,
        ...(member.skills ?? []),
      ]
        .filter(Boolean)
        .some((field) =>
          String(field).toLowerCase().includes(value)
        )
    );
  }, [members, search]);

  return (
    <PageContainer>
      <PublicLayout>
        <section className="bg-white">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <SectionTitle
              eyebrow="Notre communauté"
              title="Une communauté ouverte et collaborative"
              description="Découvrez tous les membres de la communauté TCC-UAM et leurs profils publics."
            />

            <div className="mb-8 flex max-w-xl items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
              <Search size={19} className="text-slate-400" />

              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Rechercher un membre..."
                className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
              />
            </div>

            {loading ? (
              <LoadingState />
            ) : filteredMembers.length === 0 ? (
              <EmptyState
                icon={Users}
                title="Aucun membre trouvé"
                description={
                  members.length === 0
                    ? 'Aucun profil n’est actuellement accessible depuis la base publique.'
                    : 'Aucun membre ne correspond à votre recherche.'
                }
              />
            ) : (
              <>
                <div className="mb-5 text-sm text-slate-500">
                  <strong className="text-slate-900">
                    {filteredMembers.length}
                  </strong>{' '}
                  membre(s) affiché(s)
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
          </div>
        </section>
      </PublicLayout>
    </PageContainer>
  );
}

/* ============================================================
   MEMBER CARD
============================================================ */

function MemberCard({ member }: { member: Profile }) {
  return (
    <Link
      to={`/membres/${member.public_id || member.id}`}
      className="group rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-cyan-200 hover:shadow-lg"
    >
      <div className="flex items-center gap-4">
        {member.avatar_url ? (
          <img
            src={member.avatar_url}
            alt={displayName(member)}
            className="h-14 w-14 rounded-2xl object-cover"
          />
        ) : (
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
            <UserRound size={25} />
          </div>
        )}

        <div className="min-w-0">
          <h3 className="truncate font-bold text-slate-950">
            {displayName(member)}
          </h3>

          {member.public_id && (
            <p className="mt-1 text-xs font-medium text-cyan-700">
              {member.public_id}
            </p>
          )}
        </div>
      </div>

      <div className="mt-5 space-y-2 text-sm text-slate-500">
        {member.field_of_study && (
          <p className="line-clamp-1">
            {member.field_of_study}
          </p>
        )}

        {member.level && (
          <p className="line-clamp-1">
            {member.level}
          </p>
        )}

        {member.university && (
          <p className="line-clamp-1">
            {member.university}
          </p>
        )}

        {member.city && (
          <p className="line-clamp-1">
            {member.city}
          </p>
        )}
      </div>

      <div className="mt-5 flex items-center gap-2 text-sm font-semibold text-cyan-700">
        Voir le profil
        <ArrowRight size={16} />
      </div>
    </Link>
  );
}

/* ============================================================
   MEMBERS
============================================================ */

export function MembersPage() {
  return <CommunityPage />;
}

/* ============================================================
   MEMBER PROFILE
============================================================ */

export function MemberPage() {
  const { publicId } = useParams();

  const [member, setMember] = useState<Profile | null>(null);
  const [teamHistory, setTeamHistory] = useState<
    Array<{
      position: string;
      teamName: string;
      academicYear: string;
      startDate?: string | null;
      endDate?: string | null;
    }>
  >([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!publicId) {
        setLoading(false);
        return;
      }

      setLoading(true);

      let profileResult = await supabase
        .from('profiles')
        .select('*')
        .eq('public_id', publicId)
        .maybeSingle();

      if (!profileResult.data) {
        profileResult = await supabase
          .from('profiles')
          .select('*')
          .eq('id', publicId)
          .maybeSingle();
      }

      const profile = profileResult.data ?? null;

      setMember(profile);

      if (profile?.id) {
        const { data } = await supabase
          .from('core_team_members')
          .select(`
            id,
            profile_id,
            position,
            start_date,
            end_date,
            core_teams (
              id,
              name,
              academic_years (
                name
              )
            )
          `)
          .eq('profile_id', profile.id);

        const history = (data ?? []).map((item: any) => ({
          position: item.position || 'Membre',
          teamName: item.core_teams?.name || 'Core Team',
          academicYear:
            item.core_teams?.academic_years?.name ||
            'Année inconnue',
          startDate: item.start_date,
          endDate: item.end_date,
        }));

        setTeamHistory(history);
      }

      setLoading(false);
    }

    load();
  }, [publicId]);

  if (loading) {
    return (
      <PageContainer>
        <PublicLayout>
          <div className="mx-auto max-w-6xl px-4 py-20">
            <LoadingState />
          </div>
        </PublicLayout>
      </PageContainer>
    );
  }

  if (!member) {
    return (
      <PageContainer>
        <PublicLayout>
          <div className="mx-auto max-w-3xl px-4 py-20">
            <EmptyState
              icon={UserRound}
              title="Profil introuvable"
              description="Ce profil n'existe pas ou n'est pas accessible publiquement."
            />
          </div>
        </PublicLayout>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <PublicLayout>
        <section className="bg-white">
          <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
            <Link
              to="/communaute"
              className="inline-flex items-center gap-2 text-sm font-semibold text-cyan-700"
            >
              <ArrowLeft size={16} />
              Retour à la communauté
            </Link>

            <div className="mt-8 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
                {member.avatar_url ? (
                  <img
                    src={member.avatar_url}
                    alt={displayName(member)}
                    className="h-28 w-28 rounded-3xl object-cover"
                  />
                ) : (
                  <div className="flex h-28 w-28 items-center justify-center rounded-3xl bg-slate-100 text-slate-500">
                    <UserRound size={45} />
                  </div>
                )}

                <div>
                  <div className="mb-2 inline-flex rounded-full bg-cyan-50 px-3 py-1 text-xs font-semibold text-cyan-700">
                    Membre TCC-UAM
                  </div>

                  <h1 className="text-3xl font-black text-slate-950 sm:text-4xl">
                    {displayName(member)}
                  </h1>

                  {member.public_id && (
                    <p className="mt-2 font-mono text-sm text-cyan-700">
                      {member.public_id}
                    </p>
                  )}
                </div>
              </div>

              {member.bio && (
                <p className="mt-8 max-w-3xl text-base leading-7 text-slate-600">
                  {member.bio}
                </p>
              )}

              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                {member.university && (
                  <InfoItem
                    label="Université"
                    value={member.university}
                  />
                )}

                {member.faculty && (
                  <InfoItem
                    label="Faculté"
                    value={member.faculty}
                  />
                )}

                {member.field_of_study && (
                  <InfoItem
                    label="Domaine d'étude"
                    value={member.field_of_study}
                  />
                )}

                {member.level && (
                  <InfoItem
                    label="Niveau"
                    value={member.level}
                  />
                )}

                {member.city && (
                  <InfoItem
                    label="Ville"
                    value={member.city}
                  />
                )}
              </div>

              {member.skills && member.skills.length > 0 && (
                <div className="mt-8">
                  <h2 className="font-bold text-slate-950">
                    Compétences
                  </h2>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {member.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full bg-cyan-50 px-3 py-1.5 text-sm font-medium text-cyan-700"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {teamHistory.length > 0 && (
              <div className="mt-12">
                <SectionTitle
                  eyebrow="Historique"
                  title="Parcours au sein du Tech Campus Club"
                  description="Les fonctions occupées sont conservées année après année."
                />

                <div className="space-y-4">
                  {teamHistory.map((history, index) => (
                    <div
                      key={`${history.academicYear}-${history.position}-${index}`}
                      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                    >
                      <div className="flex flex-col justify-between gap-3 sm:flex-row">
                        <div>
                          <div className="text-sm font-semibold text-cyan-700">
                            {history.academicYear}
                          </div>

                          <h3 className="mt-1 font-bold text-slate-950">
                            {history.position}
                          </h3>

                          <p className="mt-1 text-sm text-slate-500">
                            {history.teamName}
                          </p>
                        </div>

                        <div className="text-sm text-slate-500">
                          {formatDate(history.startDate)} —{' '}
                          {history.endDate
                            ? formatDate(history.endDate)
                            : 'En cours'}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      </PublicLayout>
    </PageContainer>
  );
}

function InfoItem({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-2xl bg-slate-50 p-4">
      <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
        {label}
      </div>
      <div className="mt-1 font-semibold text-slate-900">
        {value}
      </div>
    </div>
  );
}

/* ============================================================
   EVENTS
============================================================ */

export function EventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const { data, error } = await supabase
        .from('events')
        .select('*')
        .eq('published', true)
        .order('start_at', { ascending: true });

      if (error) {
        console.error('Erreur événements:', error);
        setEvents([]);
      } else {
        setEvents(data ?? []);
      }

      setLoading(false);
    }

    load();
  }, []);

  return (
    <PageContainer>
      <PublicLayout>
        <section className="bg-white">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <SectionTitle
              eyebrow="Agenda TCC-UAM"
              title="Événements"
              description="Retrouvez les événements publics organisés par le Tech Campus Club."
            />

            {loading ? (
              <LoadingState />
            ) : events.length === 0 ? (
              <EmptyState
                icon={CalendarDays}
                title="Aucun événement"
                description="Aucun événement public n'est actuellement disponible."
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
          </div>
        </section>
      </PublicLayout>
    </PageContainer>
  );
}

/* ============================================================
   EVENT DETAIL
============================================================ */

export function EventPage() {
  const { slug } = useParams();

  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [registrationCode, setRegistrationCode] = useState('');
  const [qrCode, setQrCode] = useState('');

  useEffect(() => {
    async function load() {
      if (!slug) {
        setLoading(false);
        return;
      }

      let result = await supabase
        .from('events')
        .select('*')
        .eq('slug', slug)
        .maybeSingle();

      if (!result.data) {
        result = await supabase
          .from('events')
          .select('*')
          .eq('id', slug)
          .maybeSingle();
      }

      setEvent(result.data ?? null);
      setLoading(false);
    }

    load();
  }, [slug]);

  async function registerToEvent() {
    if (!event) return;

    setMessage('Inscription en cours...');

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setMessage(
        'Connectez-vous ou créez votre compte pour vous inscrire.'
      );
      return;
    }

    const { data, error } = await supabase.rpc(
      'register_to_event',
      {
        p_event_id: event.id,
      }
    );

    if (error) {
      setMessage(error.message);
      return;
    }

    const registration = Array.isArray(data)
      ? data[0]
      : data;

    if (!registration) {
      setMessage('Inscription effectuée.');
      return;
    }

    const code =
      registration.registration_code ||
      registration.code ||
      '';

    const token =
      registration.qr_token ||
      registration.token ||
      '';

    setRegistrationCode(code);

    if (token) {
      try {
        const qr = await QRCode.toDataURL(token, {
          width: 260,
          margin: 2,
        });

        setQrCode(qr);
      } catch (qrError) {
        console.error(qrError);
      }
    }

    setMessage(
      'Inscription confirmée. Conservez votre QR code pour le contrôle de présence.'
    );
  }

  if (loading) {
    return (
      <PageContainer>
        <PublicLayout>
          <div className="mx-auto max-w-6xl px-4 py-20">
            <LoadingState />
          </div>
        </PublicLayout>
      </PageContainer>
    );
  }

  if (!event) {
    return (
      <PageContainer>
        <PublicLayout>
          <div className="mx-auto max-w-3xl px-4 py-20">
            <EmptyState
              icon={CalendarDays}
              title="Événement introuvable"
              description="Cet événement n'existe pas ou n'est plus disponible."
            />
          </div>
        </PublicLayout>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <PublicLayout>
        <section className="bg-white">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
            <Link
              to="/evenements"
              className="inline-flex items-center gap-2 text-sm font-semibold text-cyan-700"
            >
              <ArrowLeft size={16} />
              Retour aux événements
            </Link>

            <div className="mt-8 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
              {event.image_url ? (
                <img
                  src={event.image_url}
                  alt={event.title}
                  className="h-64 w-full object-cover sm:h-80"
                />
              ) : (
                <div className="flex h-64 items-center justify-center bg-slate-900 text-cyan-400 sm:h-80">
                  <CalendarDays size={64} />
                </div>
              )}

              <div className="grid gap-8 p-7 lg:grid-cols-3 lg:p-10">
                <div className="lg:col-span-2">
                  <div className="inline-flex rounded-full bg-cyan-50 px-3 py-1 text-sm font-semibold text-cyan-700">
                    Événement TCC-UAM
                  </div>

                  <h1 className="mt-4 text-3xl font-black text-slate-950 sm:text-4xl">
                    {event.title}
                  </h1>

                  <div className="mt-6 space-y-3 text-sm text-slate-600">
                    <div className="flex items-center gap-2">
                      <Clock3
                        size={18}
                        className="text-cyan-600"
                      />
                      {formatDateTime(event.start_at)}
                    </div>

                    {event.location && (
                      <div className="flex items-center gap-2">
                        <MapPin
                          size={18}
                          className="text-cyan-600"
                        />
                        {event.location}
                      </div>
                    )}
                  </div>

                  <div className="mt-8 whitespace-pre-wrap leading-8 text-slate-600">
                    {event.description ||
                      'Aucune description disponible.'}
                  </div>
                </div>

                <div className="rounded-3xl bg-slate-50 p-6">
                  <h2 className="font-bold text-slate-950">
                    Participer
                  </h2>

                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    Inscrivez-vous pour participer à cet événement.
                  </p>

                  <button
                    type="button"
                    onClick={registerToEvent}
                    className="mt-6 w-full rounded-xl px-4 py-3 font-semibold text-white transition hover:opacity-90"
                    style={{
                      backgroundColor: campusTech.navy,
                    }}
                  >
                    S'inscrire à l'événement
                  </button>

                  {message && (
                    <p className="mt-4 text-sm leading-6 text-slate-600">
                      {message}
                    </p>
                  )}

                  {registrationCode && (
                    <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 text-center">
                      <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                        Code d'inscription
                      </div>

                      <div className="mt-2 font-mono font-bold text-slate-950">
                        {registrationCode}
                      </div>

                      {qrCode && (
                        <img
                          src={qrCode}
                          alt="QR code d'inscription"
                          className="mx-auto mt-4 h-56 w-56"
                        />
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      </PublicLayout>
    </PageContainer>
  );
}

/* ============================================================
   ACTIVITIES
   IMPORTANT : detail est accepté pour App.tsx
============================================================ */

export function ActivitiesPage({
  detail = false,
}: {
  detail?: boolean;
}) {
  const { slug } = useParams();

  const [rows, setRows] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);

      let query = supabase
        .from('activities')
        .select('*')
        .eq('published', true)
        .order('created_at', {
          ascending: false,
        });

      if (detail && slug) {
        query = query.eq('slug', slug).limit(1);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Erreur activités:', error);
        setRows([]);
      } else {
        setRows(data ?? []);
      }

      setLoading(false);
    }

    load();
  }, [detail, slug]);

  if (detail) {
    const activity = rows[0];

    if (loading) {
      return (
        <PageContainer>
          <PublicLayout>
            <div className="mx-auto max-w-5xl px-4 py-20">
              <LoadingState />
            </div>
          </PublicLayout>
        </PageContainer>
      );
    }

    if (!activity) {
      return (
        <PageContainer>
          <PublicLayout>
            <div className="mx-auto max-w-3xl px-4 py-20">
              <EmptyState
                icon={BookOpen}
                title="Activité introuvable"
                description="Cette activité n'existe pas ou n'est plus publiée."
              />
            </div>
          </PublicLayout>
        </PageContainer>
      );
    }

    return (
      <PageContainer>
        <PublicLayout>
          <section className="bg-white">
            <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
              <Link
                to="/activites"
                className="inline-flex items-center gap-2 text-sm font-semibold text-cyan-700"
              >
                <ArrowLeft size={16} />
                Retour aux activités
              </Link>

              <article className="mt-8 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
                {activity.image_url && (
                  <img
                    src={activity.image_url}
                    alt={activity.title}
                    className="h-64 w-full object-cover"
                  />
                )}

                <div className="p-8 sm:p-10">
                  <div className="inline-flex rounded-full bg-cyan-50 px-3 py-1 text-sm font-semibold text-cyan-700">
                    {activity.category || 'Activité TCC-UAM'}
                  </div>

                  <h1 className="mt-4 text-3xl font-black text-slate-950 sm:text-4xl">
                    {activity.title}
                  </h1>

                  <p className="mt-8 whitespace-pre-wrap leading-8 text-slate-600">
                    {activity.description ||
                      'Aucune description disponible.'}
                  </p>
                </div>
              </article>
            </div>
          </section>
        </PublicLayout>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <PublicLayout>
        <section className="bg-white">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <SectionTitle
              eyebrow="Vie du club"
              title="Activités & actualités"
              description="Découvrez les activités, initiatives et actualités du Tech Campus Club."
            />

            {loading ? (
              <LoadingState />
            ) : rows.length === 0 ? (
              <EmptyState
                icon={BookOpen}
                title="Aucune activité publiée"
                description="Les prochaines activités seront affichées ici."
              />
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {rows.map((activity) => (
                  <Link
                    key={activity.id}
                    to={`/activites/${activity.slug || activity.id}`}
                    className="group overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                  >
                    {activity.image_url ? (
                      <img
                        src={activity.image_url}
                        alt={activity.title}
                        className="h-48 w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-48 items-center justify-center bg-slate-900 text-cyan-400">
                        <BookOpen size={42} />
                      </div>
                    )}

                    <div className="p-6">
                      <span className="inline-flex rounded-full bg-cyan-50 px-3 py-1 text-xs font-semibold text-cyan-700">
                        {activity.category || 'Activité'}
                      </span>

                      <h2 className="mt-4 line-clamp-2 text-xl font-bold text-slate-950">
                        {activity.title}
                      </h2>

                      <p className="mt-3 line-clamp-4 text-sm leading-6 text-slate-500">
                        {activity.description ||
                          'Aucune description disponible.'}
                      </p>

                      <div className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-cyan-700">
                        Lire la suite
                        <ArrowRight size={16} />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>
      </PublicLayout>
    </PageContainer>
  );
}

/* ============================================================
   TRAININGS
============================================================ */

export function TrainingsPage() {
  const { slug } = useParams();

  const [rows, setRows] = useState<Training[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);

      let query = supabase
        .from('trainings')
        .select('*')
        .eq('published', true)
        .order('created_at', {
          ascending: false,
        });

      if (slug) {
        query = query.eq('slug', slug).limit(1);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Erreur formations:', error);
        setRows([]);
      } else {
        setRows(data ?? []);
      }

      setLoading(false);
    }

    load();
  }, [slug]);

  if (loading) {
    return (
      <PageContainer>
        <PublicLayout>
          <div className="mx-auto max-w-6xl px-4 py-20">
            <LoadingState />
          </div>
        </PublicLayout>
      </PageContainer>
    );
  }

  if (slug) {
    const training = rows[0];

    if (!training) {
      return (
        <PageContainer>
          <PublicLayout>
            <div className="mx-auto max-w-3xl px-4 py-20">
              <EmptyState
                icon={GraduationCap}
                title="Formation introuvable"
                description="Cette formation n'existe pas ou n'est plus publiée."
              />
            </div>
          </PublicLayout>
        </PageContainer>
      );
    }

    return (
      <PageContainer>
        <PublicLayout>
          <section className="bg-white">
            <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
              <Link
                to="/formations"
                className="inline-flex items-center gap-2 text-sm font-semibold text-cyan-700"
              >
                <ArrowLeft size={16} />
                Retour aux formations
              </Link>

              <article className="mt-8 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
                {training.image_url && (
                  <img
                    src={training.image_url}
                    alt={training.title}
                    className="h-64 w-full object-cover"
                  />
                )}

                <div className="p-8 sm:p-10">
                  <div className="inline-flex items-center gap-2 rounded-full bg-cyan-50 px-3 py-1 text-sm font-semibold text-cyan-700">
                    <GraduationCap size={15} />
                    Formation
                  </div>

                  <h1 className="mt-4 text-3xl font-black text-slate-950 sm:text-4xl">
                    {training.title}
                  </h1>

                  <div className="mt-5 flex flex-wrap gap-3 text-sm text-slate-500">
                    {training.level && (
                      <span className="rounded-full bg-slate-100 px-3 py-1.5">
                        Niveau : {training.level}
                      </span>
                    )}

                    {training.duration && (
                      <span className="rounded-full bg-slate-100 px-3 py-1.5">
                        Durée : {training.duration}
                      </span>
                    )}

                    {training.start_at && (
                      <span className="rounded-full bg-slate-100 px-3 py-1.5">
                        Début : {formatDate(training.start_at)}
                      </span>
                    )}
                  </div>

                  <p className="mt-8 whitespace-pre-wrap leading-8 text-slate-600">
                    {training.description ||
                      'Aucune description disponible.'}
                  </p>
                </div>
              </article>
            </div>
          </section>
        </PublicLayout>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <PublicLayout>
        <section className="bg-white">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <SectionTitle
              eyebrow="Apprentissage"
              title="Formations"
              description="Développez vos compétences grâce aux formations proposées par TCC-UAM."
            />

            {rows.length === 0 ? (
              <EmptyState
                icon={GraduationCap}
                title="Aucune formation publiée"
                description="Les prochaines formations seront affichées ici."
              />
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {rows.map((training) => (
                  <Link
                    key={training.id}
                    to={`/formations/${training.slug || training.id}`}
                    className="group overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                  >
                    {training.image_url ? (
                      <img
                        src={training.image_url}
                        alt={training.title}
                        className="h-48 w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-48 items-center justify-center bg-slate-900 text-cyan-400">
                        <GraduationCap size={42} />
                      </div>
                    )}

                    <div className="p-6">
                      <div className="flex items-center gap-2 text-cyan-600">
                        <GraduationCap size={20} />
                        <span className="text-xs font-semibold uppercase tracking-wide">
                          Formation
                        </span>
                      </div>

                      <h2 className="mt-4 text-xl font-bold text-slate-950">
                        {training.title}
                      </h2>

                      {training.duration && (
                        <div className="mt-2 text-sm text-slate-500">
                          Durée : {training.duration}
                        </div>
                      )}

                      <p className="mt-3 line-clamp-4 text-sm leading-6 text-slate-500">
                        {training.description ||
                          'Aucune description disponible.'}
                      </p>

                      <div className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-cyan-700">
                        Voir la formation
                        <ArrowRight size={16} />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>
      </PublicLayout>
    </PageContainer>
  );
}

/* ============================================================
   CERTIFICATE VERIFICATION
============================================================ */

export function VerifyCertificatePage() {
  const { certificateNumber } = useParams();

  const [query, setQuery] = useState(
    certificateNumber || ''
  );
  const [certificate, setCertificate] =
    useState<Certificate | null>(null);
  const [loading, setLoading] = useState(false);
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    if (certificateNumber) {
      setQuery(certificateNumber);
      verifyCertificate(certificateNumber);
    }
  }, [certificateNumber]);

  async function verifyCertificate(number = query) {
    const value = number.trim();

    if (!value) {
      setCertificate(null);
      setVerified(false);
      return;
    }

    setLoading(true);

    const { data, error } = await supabase.rpc(
      'verify_certificate',
      {
        p_certificate_number: value,
      }
    );

    if (error) {
      console.error('Erreur vérification certificat:', error);
      setCertificate(null);
    } else {
      const result = Array.isArray(data)
        ? data[0]
        : data;

      setCertificate(result ?? null);
    }

    setVerified(true);
    setLoading(false);
  }

  return (
    <PageContainer>
      <PublicLayout>
        <section className="bg-white">
          <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
            <SectionTitle
              eyebrow="Authentification"
              title="Vérifier un certificat"
              description="Vérifiez l'authenticité d'un certificat délivré par TCC-UAM."
            />

            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <label className="text-sm font-semibold text-slate-900">
                Numéro du certificat
              </label>

              <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                <input
                  value={query}
                  onChange={(event) =>
                    setQuery(event.target.value)
                  }
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      verifyCertificate();
                    }
                  }}
                  placeholder="TCC-CERT-2027-000001"
                  className="min-w-0 flex-1 rounded-xl border border-slate-300 px-4 py-3 outline-none transition focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
                />

                <button
                  type="button"
                  onClick={() => verifyCertificate()}
                  disabled={loading}
                  className="rounded-xl px-5 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
                  style={{
                    backgroundColor: campusTech.navy,
                  }}
                >
                  {loading
                    ? 'Vérification...'
                    : 'Vérifier'}
                </button>
              </div>

              {verified && certificate && (
                <div className="mt-8 rounded-2xl border border-green-200 bg-green-50 p-6">
                  <div className="flex items-start gap-4">
                    <div className="rounded-xl bg-green-100 p-3 text-green-700">
                      <CheckCircle2 size={25} />
                    </div>

                    <div>
                      <h2 className="font-bold text-green-900">
                        {certificate.status === 'valid'
                          ? 'Certificat authentique'
                          : 'Certificat révoqué'}
                      </h2>

                      <p className="mt-2 text-sm text-green-800">
                        {certificate.title ||
                          'Certificat TCC-UAM'}
                      </p>

                      <p className="mt-1 font-mono text-sm text-green-700">
                        {certificate.certificate_number}
                      </p>

                      {certificate.holder_name && (
                        <p className="mt-3 text-sm text-green-800">
                          Titulaire :{' '}
                          <strong>
                            {certificate.holder_name}
                          </strong>
                        </p>
                      )}

                      {certificate.issued_at && (
                        <p className="mt-1 text-sm text-green-800">
                          Délivré le :{' '}
                          {formatDate(certificate.issued_at)}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {verified && !certificate && (
                <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-6">
                  <div className="flex items-center gap-3 text-red-700">
                    <ShieldCheck size={23} />
                    <div>
                      <h2 className="font-bold">
                        Certificat introuvable
                      </h2>

                      <p className="mt-1 text-sm">
                        Aucun certificat correspondant à ce
                        numéro n'a été trouvé.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      </PublicLayout>
    </PageContainer>
  );
}

/* ============================================================
   ARCHIVES
============================================================ */

export function ArchivesPage() {
  const { academicYear } = useParams();

  if (academicYear) {
    return <ArchiveYearContent />;
  }

  const [years, setYears] = useState<AcademicYear[]>([]);
  const [teams, setTeams] = useState<CoreTeam[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [yearsResult, teamsResult] = await Promise.all([
        supabase
          .from('academic_years')
          .select('*')
          .order('name', { ascending: false }),

        supabase
          .from('core_teams')
          .select('*')
          .order('created_at', { ascending: false }),
      ]);

      setYears(yearsResult.data ?? []);
      setTeams(teamsResult.data ?? []);
      setLoading(false);
    }

    load();
  }, []);

  return (
    <PageContainer>
      <PublicLayout>
        <section className="bg-white">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
            <SectionTitle
              eyebrow="Mémoire du club"
              title="Archives TCC-UAM"
              description="Consultez les différentes années académiques et l'historique des équipes du Tech Campus Club. L'historique est conservé sans suppression."
            />

            {loading ? (
              <LoadingState />
            ) : years.length === 0 ? (
              <EmptyState
                icon={History}
                title="Aucune année académique"
                description="Les archives seront affichées ici."
              />
            ) : (
              <div className="space-y-6">
                {years.map((year) => {
                  const yearTeams = teams.filter(
                    (team) =>
                      team.academic_year_id === year.id
                  );

                  return (
                    <div
                      key={year.id}
                      className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"
                    >
                      <div className="flex flex-col justify-between gap-5 bg-slate-50 p-6 sm:flex-row sm:items-center">
                        <div className="flex items-center gap-4">
                          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-cyan-600 shadow-sm">
                            <History size={25} />
                          </div>

                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h2 className="text-2xl font-black text-slate-950">
                                {year.name}
                              </h2>

                              {year.is_current && (
                                <span className="rounded-full bg-cyan-100 px-3 py-1 text-xs font-semibold text-cyan-700">
                                  Année actuelle
                                </span>
                              )}
                            </div>

                            <p className="mt-1 text-sm text-slate-500">
                              {year.start_date
                                ? formatDate(year.start_date)
                                : '—'}{' '}
                              →{' '}
                              {year.end_date
                                ? formatDate(year.end_date)
                                : '—'}
                            </p>
                          </div>
                        </div>

                        <Link
                          to={`/archives/${encodeURIComponent(
                            year.name
                          )}`}
                          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-cyan-300 hover:text-cyan-700"
                        >
                          Voir l'année
                          <ArrowRight size={16} />
                        </Link>
                      </div>

                      <div className="p-6">
                        {yearTeams.length === 0 ? (
                          <p className="text-sm text-slate-500">
                            Aucune Core Team enregistrée pour
                            cette année.
                          </p>
                        ) : (
                          <div className="grid gap-4 sm:grid-cols-2">
                            {yearTeams.map((team) => (
                              <div
                                key={team.id}
                                className="rounded-2xl border border-slate-200 p-5"
                              >
                                <h3 className="font-bold text-slate-950">
                                  {team.name ||
                                    `Core Team ${year.name}`}
                                </h3>

                                <p className="mt-2 text-sm leading-6 text-slate-500">
                                  {team.description ||
                                    'Équipe dirigeante du Tech Campus Club.'}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </PublicLayout>
    </PageContainer>
  );
}

/* ============================================================
   ARCHIVE YEAR
============================================================ */

function ArchiveYearContent() {
  const { academicYear } = useParams();

  const [year, setYear] =
    useState<AcademicYear | null>(null);

  const [teams, setTeams] = useState<CoreTeam[]>([]);
  const [members, setMembers] = useState<
    CoreTeamMember[]
  >([]);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!academicYear) {
        setLoading(false);
        return;
      }

      const decoded = decodeURIComponent(academicYear);

      const { data: yearData } = await supabase
        .from('academic_years')
        .select('*')
        .eq('name', decoded)
        .maybeSingle();

      setYear(yearData);

      if (!yearData) {
        setLoading(false);
        return;
      }

      const { data: teamData } = await supabase
        .from('core_teams')
        .select('*')
        .eq('academic_year_id', yearData.id)
        .order('created_at', {
          ascending: false,
        });

      const loadedTeams = teamData ?? [];

      setTeams(loadedTeams);

      if (loadedTeams.length > 0) {
        const teamIds = loadedTeams.map(
          (team) => team.id
        );

        const { data: memberData } = await supabase
          .from('core_team_members')
          .select(`
            *,
            profiles (*)
          `)
          .in('core_team_id', teamIds)
          .order('position', {
            ascending: true,
          });

        setMembers(
          (memberData ?? []).map((item: any) => ({
            ...item,
            profile:
              item.profiles ?? null,
          }))
        );
      }

      setLoading(false);
    }

    load();
  }, [academicYear]);

  if (loading) {
    return (
      <PageContainer>
        <PublicLayout>
          <div className="mx-auto max-w-6xl px-4 py-20">
            <LoadingState />
          </div>
        </PublicLayout>
      </PageContainer>
    );
  }

  if (!year) {
    return (
      <PageContainer>
        <PublicLayout>
          <div className="mx-auto max-w-3xl px-4 py-20">
            <EmptyState
              icon={History}
              title="Année académique introuvable"
              description="Cette année n'existe pas dans les archives TCC-UAM."
            />
          </div>
        </PublicLayout>
      </PageContainer>
    );
  }

  return (
    <PageContainer>
      <PublicLayout>
        <section className="bg-white">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
            <Link
              to="/archives"
              className="inline-flex items-center gap-2 text-sm font-semibold text-cyan-700"
            >
              <ArrowLeft size={16} />
              Retour aux archives
            </Link>

            <div className="mt-8 rounded-3xl bg-slate-900 p-8 text-white sm:p-10">
              <div className="inline-flex rounded-full bg-white/10 px-3 py-1 text-sm font-semibold text-cyan-300">
                Archives
              </div>

              <h1 className="mt-4 text-3xl font-black sm:text-5xl">
                TCC-UAM — {year.name}
              </h1>

              <p className="mt-4 max-w-2xl leading-7 text-slate-300">
                Historique de la Core Team et de l'organisation
                du Tech Campus Club pour l'année académique{' '}
                {year.name}.
              </p>
            </div>

            {teams.length === 0 ? (
              <div className="mt-10">
                <EmptyState
                  icon={Users}
                  title="Aucune Core Team"
                  description="Aucune équipe n'est enregistrée pour cette année."
                />
              </div>
            ) : (
              <div className="mt-10 space-y-10">
                {teams.map((team) => {
                  const teamMembers = members.filter(
                    (member) =>
                      member.core_team_id === team.id
                  );

                  return (
                    <div key={team.id}>
                      <SectionTitle
                        eyebrow="Core Team"
                        title={
                          team.name ||
                          `Core Team ${year.name}`
                        }
                        description={
                          team.description ||
                          `Membres de la Core Team durant ${year.name}.`
                        }
                      />

                      {teamMembers.length === 0 ? (
                        <EmptyState
                          icon={Users}
                          title="Aucun membre enregistré"
                          description="Aucun membre n'est encore associé à cette équipe."
                        />
                      ) : (
                        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                          {teamMembers.map((member) => {
                            const profile =
                              member.profile;

                            return (
                              <div
                                key={member.id}
                                className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
                              >
                                <div className="flex items-center gap-4">
                                  {profile?.avatar_url ? (
                                    <img
                                      src={
                                        profile.avatar_url
                                      }
                                      alt={displayName(
                                        profile
                                      )}
                                      className="h-14 w-14 rounded-2xl object-cover"
                                    />
                                  ) : (
                                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
                                      <UserRound
                                        size={24}
                                      />
                                    </div>
                                  )}

                                  <div className="min-w-0">
                                    <h3 className="font-bold text-slate-950">
                                      {profile
                                        ? displayName(
                                            profile
                                          )
                                        : 'Membre TCC-UAM'}
                                    </h3>

                                    <p className="mt-1 text-sm font-semibold text-cyan-700">
                                      {member.position ||
                                        'Membre'}
                                    </p>
                                  </div>
                                </div>

                                {(member.start_date ||
                                  member.end_date) && (
                                  <p className="mt-4 text-xs text-slate-500">
                                    {member.start_date
                                      ? formatDate(
                                          member.start_date
                                        )
                                      : '—'}{' '}
                                    —{' '}
                                    {member.end_date
                                      ? formatDate(
                                          member.end_date
                                        )
                                      : 'En cours'}
                                  </p>
                                )}

                                {profile?.public_id && (
                                  <Link
                                    to={`/membres/${profile.public_id}`}
                                    className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-cyan-700"
                                  >
                                    Voir le profil
                                    <ExternalLink
                                      size={15}
                                    />
                                  </Link>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </PublicLayout>
    </PageContainer>
  );
}

/* ============================================================
   ABOUT
============================================================ */

export function AboutPage() {
  return (
    <PageContainer>
      <PublicLayout>
        <section className="bg-white">
          <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-12">
              <div className="inline-flex items-center gap-2 rounded-full bg-cyan-50 px-4 py-2 text-sm font-semibold text-cyan-700">
                <Sparkles size={16} />
                Tech Campus Club — UAM
              </div>

              <h1 className="mt-6 text-3xl font-black tracking-tight text-slate-950 sm:text-5xl">
                À propos de TCC-UAM
              </h1>

              <p className="mt-6 text-lg leading-8 text-slate-600">
                Le Tech Campus Club de l'Université Abdou
                Moumouni est une communauté étudiante
                technologique qui rassemble les étudiants,
                passionnés, bénévoles, formateurs et
                responsables autour du numérique et de
                l'innovation.
              </p>

              <div className="mt-10 grid gap-6 md:grid-cols-3">
                <AboutCard
                  icon={Users}
                  title="Communauté"
                  text="Construire une communauté active, inclusive et collaborative autour des technologies."
                />

                <AboutCard
                  icon={GraduationCap}
                  title="Formation"
                  text="Favoriser l'apprentissage pratique et le développement des compétences numériques."
                />

                <AboutCard
                  icon={Award}
                  title="Innovation"
                  text="Encourager les projets, les contributions et les initiatives technologiques."
                />
              </div>

              <div className="mt-10 rounded-3xl bg-slate-900 p-7 text-white sm:p-8">
                <div className="flex items-start gap-4">
                  <div className="rounded-2xl bg-cyan-400/10 p-3 text-cyan-300">
                    <Sparkles size={25} />
                  </div>

                  <div>
                    <h2 className="text-xl font-bold">
                      Notre vision
                    </h2>

                    <p className="mt-3 leading-7 text-slate-300">
                      Faire du campus universitaire un
                      environnement où chaque étudiant peut
                      apprendre, expérimenter, collaborer et
                      contribuer à des projets technologiques
                      utiles à la communauté.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-10 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 p-5">
                  <h3 className="font-bold text-slate-950">
                    Mission
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    Faciliter l'accès à la formation, aux
                    événements, aux projets et aux opportunités
                    technologiques pour les étudiants.
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 p-5">
                  <h3 className="font-bold text-slate-950">
                    Mémoire du club
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    Préserver l'historique des membres, des
                    équipes, des activités et des années
                    académiques sans supprimer les traces du
                    passé.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </PublicLayout>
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
    <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-cyan-600 shadow-sm">
        <Icon size={23} />
      </div>

      <h2 className="mt-5 text-lg font-bold text-slate-950">
        {title}
      </h2>

      <p className="mt-2 text-sm leading-6 text-slate-600">
        {text}
      </p>
    </div>
  );
}