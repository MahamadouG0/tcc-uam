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
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  Code2,
  GraduationCap,
  History,
  Mail,
  MapPin,
  Search,
  Sparkles,
  Users,
  UserRound,
  UsersRound,
  XCircle,
} from 'lucide-react';

import { supabase } from '../../lib/supabase';

/* =========================================================
   TYPES
========================================================= */

type Row = Record<string, any>;

type PublicPageProps = {
  detail?: boolean;
};

/* =========================================================
   HELPERS
========================================================= */

function getName(row: Row) {
  return (
    row.full_name ||
    row.name ||
    row.display_name ||
    row.title ||
    'Membre TCC-UAM'
  );
}

function getInitials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

function formatDate(value?: string | null) {
  if (!value) return '';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

function getSlug(row: Row) {
  return row.slug || row.id;
}

/* =========================================================
   SHARED UI
   IMPORTANT :
   Aucun header/navigation ici.
   App.tsx possède déjà la navigation globale.
========================================================= */

function PageSection({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={`bg-white ${className}`}>
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        {children}
      </div>
    </section>
  );
}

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
    <div className="mb-10">
      {eyebrow && (
        <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-cyan-50 px-4 py-2 text-sm font-semibold text-cyan-700">
          <Sparkles className="h-4 w-4" />
          {eyebrow}
        </div>
      )}

      <h1 className="text-3xl font-black tracking-tight text-slate-950 sm:text-5xl">
        {title}
      </h1>

      {description && (
        <p className="mt-4 max-w-3xl text-lg leading-8 text-slate-600">
          {description}
        </p>
      )}
    </div>
  );
}

function LoadingState({ text = 'Chargement...' }: { text?: string }) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-slate-50 p-12 text-center">
      <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-cyan-600" />
      <p className="mt-4 text-sm text-slate-500">{text}</p>
    </div>
  );
}

function EmptyState({
  icon: Icon = UsersRound,
  title,
  description,
}: {
  icon?: React.ElementType;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 px-6 py-16 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white shadow-sm">
        <Icon className="h-8 w-8 text-slate-400" />
      </div>

      <h2 className="mt-5 text-xl font-bold text-slate-900">{title}</h2>

      <p className="mx-auto mt-2 max-w-xl text-slate-500">
        {description}
      </p>
    </div>
  );
}

function Avatar({
  name,
  src,
  size = 'md',
}: {
  name: string;
  src?: string | null;
  size?: 'sm' | 'md' | 'lg';
}) {
  const sizes = {
    sm: 'h-10 w-10 text-sm',
    md: 'h-14 w-14 text-lg',
    lg: 'h-24 w-24 text-2xl',
  };

  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={`${sizes[size]} rounded-2xl object-cover`}
      />
    );
  }

  return (
    <div
      className={`${sizes[size]} flex items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 font-bold text-white`}
    >
      {getInitials(name)}
    </div>
  );
}

/* =========================================================
   HOME
========================================================= */

export function HomePage() {
  return (
    <>
      <section className="overflow-hidden bg-white">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:items-center lg:px-8 lg:py-28">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-cyan-50 px-4 py-2 text-sm font-semibold text-cyan-700">
              <Sparkles className="h-4 w-4" />
              Tech Campus Club — UAM
            </div>

            <h1 className="mt-6 max-w-4xl text-4xl font-black tracking-tight text-slate-950 sm:text-6xl">
              Une communauté universitaire tournée vers la technologie.
            </h1>

            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">
              Le Tech Campus Club de l'Université Abdou Moumouni rassemble les
              étudiants autour de la formation, de l'innovation, de la
              collaboration et des projets numériques.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/inscription"
                className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-5 py-3 font-semibold text-white transition hover:bg-slate-800"
              >
                Rejoindre TCC-UAM
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                to="/communaute"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-5 py-3 font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Découvrir la communauté
              </Link>
            </div>
          </div>

          <div className="relative">
            <div className="rounded-[2rem] border border-slate-200 bg-slate-50 p-6 shadow-sm">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl bg-white p-6">
                  <Users className="h-7 w-7 text-cyan-600" />
                  <p className="mt-5 text-3xl font-black text-slate-950">
                    Communauté
                  </p>
                  <p className="mt-2 text-sm text-slate-500">
                    Des étudiants et passionnés réunis autour du numérique.
                  </p>
                </div>

                <div className="rounded-2xl bg-white p-6">
                  <GraduationCap className="h-7 w-7 text-blue-600" />
                  <p className="mt-5 text-3xl font-black text-slate-950">
                    Formation
                  </p>
                  <p className="mt-2 text-sm text-slate-500">
                    Des apprentissages pratiques et accessibles.
                  </p>
                </div>

                <div className="rounded-2xl bg-white p-6">
                  <Code2 className="h-7 w-7 text-orange-500" />
                  <p className="mt-5 text-3xl font-black text-slate-950">
                    Technologie
                  </p>
                  <p className="mt-2 text-sm text-slate-500">
                    Développement, IA, cybersécurité, cloud et innovation.
                  </p>
                </div>

                <div className="rounded-2xl bg-white p-6">
                  <UsersRound className="h-7 w-7 text-emerald-600" />
                  <p className="mt-5 text-3xl font-black text-slate-950">
                    Collaboration
                  </p>
                  <p className="mt-2 text-sm text-slate-500">
                    Des projets et initiatives portés collectivement.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <PageSection className="border-t border-slate-100 bg-slate-50">
        <SectionTitle
          eyebrow="TCC-UAM"
          title="Apprendre, expérimenter et contribuer"
          description="Le Tech Campus Club crée un espace où les étudiants peuvent développer leurs compétences, rencontrer d'autres passionnés et participer à des initiatives technologiques."
        />

        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              icon: GraduationCap,
              title: 'Apprendre',
              text: 'Participer à des formations, ateliers et sessions de partage de connaissances.',
            },
            {
              icon: Code2,
              title: 'Construire',
              text: 'Mettre les connaissances en pratique à travers des projets et activités.',
            },
            {
              icon: Users,
              title: 'Contribuer',
              text: 'S'impliquer dans la communauté et contribuer à son développement.',
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="rounded-3xl border border-slate-200 bg-white p-7"
              >
                <Icon className="h-8 w-8 text-cyan-600" />
                <h2 className="mt-5 text-xl font-bold text-slate-950">
                  {item.title}
                </h2>
                <p className="mt-3 leading-7 text-slate-600">{item.text}</p>
              </div>
            );
          })}
        </div>
      </PageSection>
    </>
  );
}

/* =========================================================
   COMMUNITY
========================================================= */

export function CommunityPage() {
  const [members, setMembers] = useState<Row[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadMembers() {
      setLoading(true);

      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('full_name', { ascending: true });

      if (error) {
        console.error('Erreur chargement communauté:', error);
        setMembers([]);
      } else {
        setMembers(data || []);
      }

      setLoading(false);
    }

    loadMembers();
  }, []);

  const filteredMembers = useMemo(() => {
    const value = search.trim().toLowerCase();

    if (!value) return members;

    return members.filter((member) => {
      const name = getName(member).toLowerCase();
      const publicId = String(member.public_id || '').toLowerCase();
      const bio = String(member.bio || '').toLowerCase();

      return (
        name.includes(value) ||
        publicId.includes(value) ||
        bio.includes(value)
      );
    });
  }, [members, search]);

  return (
    <PageSection>
      <SectionTitle
        eyebrow="Notre communauté"
        title="Une communauté ouverte et collaborative"
        description="Découvrez les membres de la communauté TCC-UAM et leurs profils publics."
      />

      <div className="mb-10 max-w-2xl">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher un membre..."
            className="w-full rounded-2xl border border-slate-200 bg-white py-4 pl-12 pr-4 outline-none transition focus:border-cyan-500 focus:ring-4 focus:ring-cyan-100"
          />

          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
              aria-label="Effacer"
            >
              <XCircle className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <LoadingState text="Chargement des membres..." />
      ) : filteredMembers.length === 0 ? (
        <EmptyState
          icon={UsersRound}
          title={
            members.length === 0
              ? 'Aucun membre trouvé'
              : 'Aucun résultat'
          }
          description={
            members.length === 0
              ? "Les profils publics de la communauté seront affichés ici."
              : "Aucun membre ne correspond à votre recherche."
          }
        />
      ) : (
        <>
          <div className="mb-5 text-sm font-medium text-slate-500">
            {filteredMembers.length} membre
            {filteredMembers.length > 1 ? 's' : ''} affiché
            {filteredMembers.length > 1 ? 's' : ''}
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredMembers.map((member) => {
              const name = getName(member);

              return (
                <Link
                  key={member.id}
                  to={`/membres/${member.public_id || member.id}`}
                  className="group rounded-3xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:border-cyan-200 hover:shadow-lg"
                >
                  <Avatar
                    name={name}
                    src={member.avatar_url || member.photo_url}
                  />

                  <h2 className="mt-5 font-bold text-slate-950 group-hover:text-cyan-700">
                    {name}
                  </h2>

                  {member.public_id && (
                    <p className="mt-1 text-xs font-medium text-slate-400">
                      {member.public_id}
                    </p>
                  )}

                  {member.bio && (
                    <p className="mt-4 line-clamp-3 text-sm leading-6 text-slate-500">
                      {member.bio}
                    </p>
                  )}

                  <div className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-cyan-700">
                    Voir le profil
                    <ChevronRight className="h-4 w-4" />
                  </div>
                </Link>
              );
            })}
          </div>
        </>
      )}
    </PageSection>
  );
}

/* =========================================================
   MEMBERS
========================================================= */

export function MembersPage() {
  return <CommunityPage />;
}

/* =========================================================
   MEMBER DETAIL
========================================================= */

export function MemberPage() {
  const { publicId } = useParams();

  const [member, setMember] = useState<Row | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadMember() {
      setLoading(true);

      let query = await supabase
        .from('profiles')
        .select('*')
        .eq('public_id', publicId)
        .maybeSingle();

      if (!query.data && publicId) {
        query = await supabase
          .from('profiles')
          .select('*')
          .eq('id', publicId)
          .maybeSingle();
      }

      setMember(query.data || null);
      setLoading(false);
    }

    loadMember();
  }, [publicId]);

  if (loading) {
    return (
      <PageSection>
        <LoadingState />
      </PageSection>
    );
  }

  if (!member) {
    return (
      <PageSection>
        <EmptyState
          icon={UserRound}
          title="Membre introuvable"
          description="Ce profil n'existe pas ou n'est plus disponible."
        />
      </PageSection>
    );
  }

  const name = getName(member);

  return (
    <PageSection>
      <Link
        to="/communaute"
        className="mb-8 inline-flex items-center gap-2 font-semibold text-slate-600 hover:text-cyan-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Retour à la communauté
      </Link>

      <div className="rounded-[2rem] border border-slate-200 bg-white p-7 shadow-sm sm:p-10">
        <div className="flex flex-col gap-7 sm:flex-row sm:items-center">
          <Avatar
            name={name}
            src={member.avatar_url || member.photo_url}
            size="lg"
          />

          <div>
            <p className="text-sm font-semibold text-cyan-700">
              Profil public TCC-UAM
            </p>

            <h1 className="mt-2 text-3xl font-black text-slate-950">
              {name}
            </h1>

            {member.public_id && (
              <p className="mt-2 font-mono text-sm text-slate-400">
                {member.public_id}
              </p>
            )}
          </div>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {member.email && (
            <div className="rounded-2xl bg-slate-50 p-5">
              <Mail className="h-5 w-5 text-cyan-600" />
              <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
                Email
              </p>
              <p className="mt-1 break-all text-slate-700">
                {member.email}
              </p>
            </div>
          )}

          {member.location && (
            <div className="rounded-2xl bg-slate-50 p-5">
              <MapPin className="h-5 w-5 text-cyan-600" />
              <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
                Localisation
              </p>
              <p className="mt-1 text-slate-700">{member.location}</p>
            </div>
          )}
        </div>

        {member.bio && (
          <div className="mt-8 rounded-2xl border border-slate-200 p-6">
            <h2 className="text-xl font-bold text-slate-950">À propos</h2>
            <p className="mt-4 whitespace-pre-line leading-8 text-slate-600">
              {member.bio}
            </p>
          </div>
        )}
      </div>
    </PageSection>
  );
}

/* =========================================================
   ACTIVITIES
========================================================= */

export function ActivitiesPage({ detail = false }: PublicPageProps) {
  const { slug } = useParams();

  const [activities, setActivities] = useState<Row[]>([]);
  const [activity, setActivity] = useState<Row | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);

      if (detail && slug) {
        let query = await supabase
          .from('activities')
          .select('*')
          .eq('slug', slug)
          .maybeSingle();

        if (!query.data) {
          query = await supabase
            .from('activities')
            .select('*')
            .eq('id', slug)
            .maybeSingle();
        }

        setActivity(query.data || null);
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from('activities')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Erreur activités:', error);
      }

      setActivities(data || []);
      setLoading(false);
    }

    load();
  }, [detail, slug]);

  if (detail) {
    if (loading) {
      return (
        <PageSection>
          <LoadingState />
        </PageSection>
      );
    }

    if (!activity) {
      return (
        <PageSection>
          <EmptyState
            icon={Sparkles}
            title="Activité introuvable"
            description="Cette activité n'existe pas ou n'est plus disponible."
          />
        </PageSection>
      );
    }

    return (
      <PageSection>
        <Link
          to="/activites"
          className="mb-8 inline-flex items-center gap-2 font-semibold text-slate-600 hover:text-cyan-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Retour aux activités
        </Link>

        {activity.image_url && (
          <img
            src={activity.image_url}
            alt={activity.title}
            className="h-64 w-full rounded-3xl object-cover sm:h-96"
          />
        )}

        <div className="mt-8 max-w-4xl">
          {activity.category && (
            <div className="inline-flex rounded-full bg-cyan-50 px-4 py-2 text-sm font-semibold text-cyan-700">
              {activity.category}
            </div>
          )}

          <h1 className="mt-5 text-3xl font-black text-slate-950 sm:text-5xl">
            {activity.title}
          </h1>

          {activity.created_at && (
            <p className="mt-4 text-sm text-slate-400">
              {formatDate(activity.created_at)}
            </p>
          )}

          <div className="mt-8 rounded-3xl bg-slate-50 p-7">
            <p className="whitespace-pre-line leading-8 text-slate-600">
              {activity.description ||
                'Aucune description détaillée pour cette activité.'}
            </p>
          </div>
        </div>
      </PageSection>
    );
  }

  return (
    <PageSection>
      <SectionTitle
        eyebrow="Vie du club"
        title="Activités"
        description="Découvrez les activités et initiatives du Tech Campus Club."
      />

      {loading ? (
        <LoadingState />
      ) : activities.length === 0 ? (
        <EmptyState
          icon={Sparkles}
          title="Aucune activité"
          description="Les activités du Tech Campus Club seront affichées ici."
        />
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {activities.map((item) => (
            <Link
              key={item.id}
              to={`/activites/${getSlug(item)}`}
              className="group overflow-hidden rounded-3xl border border-slate-200 bg-white transition hover:-translate-y-1 hover:shadow-lg"
            >
              {item.image_url ? (
                <img
                  src={item.image_url}
                  alt={item.title}
                  className="h-48 w-full object-cover"
                />
              ) : (
                <div className="flex h-48 items-center justify-center bg-slate-50">
                  <Sparkles className="h-10 w-10 text-cyan-500" />
                </div>
              )}

              <div className="p-6">
                {item.category && (
                  <span className="text-xs font-semibold uppercase tracking-wide text-cyan-700">
                    {item.category}
                  </span>
                )}

                <h2 className="mt-2 text-xl font-bold text-slate-950 group-hover:text-cyan-700">
                  {item.title}
                </h2>

                {item.description && (
                  <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-500">
                    {item.description}
                  </p>
                )}

                <div className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-cyan-700">
                  Découvrir
                  <ChevronRight className="h-4 w-4" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </PageSection>
  );
}

/* =========================================================
   EVENTS
========================================================= */

export function EventsPage() {
  const [events, setEvents] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const { data, error } = await supabase
        .from('events')
        .select('*')
        .order('start_at', { ascending: true });

      if (error) console.error('Erreur événements:', error);

      setEvents(data || []);
      setLoading(false);
    }

    load();
  }, []);

  return (
    <PageSection>
      <SectionTitle
        eyebrow="Agenda"
        title="Événements"
        description="Découvrez les événements, rencontres et rendez-vous du Tech Campus Club."
      />

      {loading ? (
        <LoadingState />
      ) : events.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="Aucun événement"
          description="Les prochains événements seront affichés ici."
        />
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <Link
              key={event.id}
              to={`/evenements/${getSlug(event)}`}
              className="group rounded-3xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="rounded-2xl bg-cyan-50 p-3">
                  <Calendar className="h-6 w-6 text-cyan-700" />
                </div>

                {event.status && (
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                    {event.status}
                  </span>
                )}
              </div>

              <h2 className="mt-6 text-xl font-bold text-slate-950 group-hover:text-cyan-700">
                {event.title}
              </h2>

              {event.description && (
                <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-500">
                  {event.description}
                </p>
              )}

              {event.start_at && (
                <div className="mt-5 flex items-center gap-2 text-sm text-slate-500">
                  <Clock className="h-4 w-4" />
                  {formatDate(event.start_at)}
                </div>
              )}
            </Link>
          ))}
        </div>
      )}
    </PageSection>
  );
}

/* =========================================================
   EVENT DETAIL
========================================================= */

export function EventPage() {
  const { slug } = useParams();

  const [event, setEvent] = useState<Row | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      let query = await supabase
        .from('events')
        .select('*')
        .eq('slug', slug)
        .maybeSingle();

      if (!query.data && slug) {
        query = await supabase
          .from('events')
          .select('*')
          .eq('id', slug)
          .maybeSingle();
      }

      setEvent(query.data || null);
      setLoading(false);
    }

    load();
  }, [slug]);

  if (loading) {
    return (
      <PageSection>
        <LoadingState />
      </PageSection>
    );
  }

  if (!event) {
    return (
      <PageSection>
        <EmptyState
          icon={Calendar}
          title="Événement introuvable"
          description="Cet événement n'existe pas ou n'est plus disponible."
        />
      </PageSection>
    );
  }

  return (
    <PageSection>
      <Link
        to="/evenements"
        className="mb-8 inline-flex items-center gap-2 font-semibold text-slate-600 hover:text-cyan-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Retour aux événements
      </Link>

      {event.image_url && (
        <img
          src={event.image_url}
          alt={event.title}
          className="h-64 w-full rounded-3xl object-cover sm:h-96"
        />
      )}

      <div className="mt-8 max-w-4xl">
        <div className="inline-flex items-center gap-2 rounded-full bg-cyan-50 px-4 py-2 text-sm font-semibold text-cyan-700">
          <Calendar className="h-4 w-4" />
          Événement TCC-UAM
        </div>

        <h1 className="mt-5 text-3xl font-black text-slate-950 sm:text-5xl">
          {event.title}
        </h1>

        {event.start_at && (
          <p className="mt-4 text-slate-500">
            {formatDate(event.start_at)}
          </p>
        )}

        {event.location && (
          <p className="mt-2 flex items-center gap-2 text-slate-500">
            <MapPin className="h-4 w-4" />
            {event.location}
          </p>
        )}

        <div className="mt-8 rounded-3xl bg-slate-50 p-7">
          <p className="whitespace-pre-line leading-8 text-slate-600">
            {event.description ||
              'Aucune description détaillée pour cet événement.'}
          </p>
        </div>
      </div>
    </PageSection>
  );
}

/* =========================================================
   TRAININGS
========================================================= */

export function TrainingsPage({ detail = false }: PublicPageProps) {
  const { slug } = useParams();

  const [trainings, setTrainings] = useState<Row[]>([]);
  const [training, setTraining] = useState<Row | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);

      if (slug) {
        let query = await supabase
          .from('trainings')
          .select('*')
          .eq('slug', slug)
          .maybeSingle();

        if (!query.data) {
          query = await supabase
            .from('trainings')
            .select('*')
            .eq('id', slug)
            .maybeSingle();
        }

        if (query.data) {
          setTraining(query.data);
          setLoading(false);
          return;
        }
      }

      const { data, error } = await supabase
        .from('trainings')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) console.error('Erreur formations:', error);

      setTrainings(data || []);
      setLoading(false);
    }

    load();
  }, [slug, detail]);

  if (slug && training) {
    return (
      <PageSection>
        <Link
          to="/formations"
          className="mb-8 inline-flex items-center gap-2 font-semibold text-slate-600 hover:text-cyan-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Retour aux formations
        </Link>

        {training.image_url && (
          <img
            src={training.image_url}
            alt={training.title}
            className="h-64 w-full rounded-3xl object-cover sm:h-96"
          />
        )}

        <div className="mt-8 max-w-4xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-cyan-50 px-4 py-2 text-sm font-semibold text-cyan-700">
            <GraduationCap className="h-4 w-4" />
            Formation
          </div>

          <h1 className="mt-5 text-3xl font-black text-slate-950 sm:text-5xl">
            {training.title}
          </h1>

          <div className="mt-8 rounded-3xl bg-slate-50 p-7">
            <p className="whitespace-pre-line leading-8 text-slate-600">
              {training.description ||
                'Aucune description détaillée pour cette formation.'}
            </p>
          </div>
        </div>
      </PageSection>
    );
  }

  if (loading) {
    return (
      <PageSection>
        <LoadingState text="Chargement des formations..." />
      </PageSection>
    );
  }

  return (
    <PageSection>
      <SectionTitle
        eyebrow="Apprentissage"
        title="Formations"
        description="Développez vos compétences grâce aux formations proposées par TCC-UAM."
      />

      {trainings.length === 0 ? (
        <EmptyState
          icon={GraduationCap}
          title="Aucune formation publiée"
          description="Les prochaines formations seront affichées ici."
        />
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {trainings.map((item) => (
            <Link
              key={item.id}
              to={`/formations/${getSlug(item)}`}
              className="group overflow-hidden rounded-3xl border border-slate-200 bg-white transition hover:-translate-y-1 hover:shadow-lg"
            >
              {item.image_url ? (
                <img
                  src={item.image_url}
                  alt={item.title}
                  className="h-48 w-full object-cover"
                />
              ) : (
                <div className="flex h-48 items-center justify-center bg-slate-50">
                  <GraduationCap className="h-12 w-12 text-cyan-600" />
                </div>
              )}

              <div className="p-6">
                <span className="text-xs font-semibold uppercase tracking-wide text-cyan-700">
                  Formation
                </span>

                <h2 className="mt-2 text-xl font-bold text-slate-950 group-hover:text-cyan-700">
                  {item.title}
                </h2>

                {item.description && (
                  <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-500">
                    {item.description}
                  </p>
                )}

                <div className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-cyan-700">
                  Voir la formation
                  <ChevronRight className="h-4 w-4" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </PageSection>
  );
}

/* =========================================================
   CERTIFICATE VERIFICATION
========================================================= */

export function VerifyCertificatePage() {
  const { certificateNumber } = useParams();

  const [number, setNumber] = useState(certificateNumber || '');
  const [certificate, setCertificate] = useState<Row | null>(null);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  async function verify(value = number) {
    const clean = value.trim();

    if (!clean) return;

    setLoading(true);
    setSearched(true);

    const { data } = await supabase
      .from('certificates')
      .select('*')
      .eq('certificate_number', clean)
      .maybeSingle();

    setCertificate(data || null);
    setLoading(false);
  }

  useEffect(() => {
    if (certificateNumber) {
      verify(certificateNumber);
    }
  }, [certificateNumber]);

  return (
    <PageSection>
      <div className="mx-auto max-w-3xl">
        <SectionTitle
          eyebrow="Authentification"
          title="Vérifier un certificat"
          description="Saisissez le numéro du certificat pour vérifier son authenticité."
        />

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              value={number}
              onChange={(e) => setNumber(e.target.value)}
              placeholder="Ex. TCC-UAM-CERT-000001"
              className="flex-1 rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-cyan-500 focus:ring-4 focus:ring-cyan-100"
            />

            <button
              onClick={() => verify()}
              disabled={loading}
              className="rounded-xl bg-slate-950 px-6 py-3 font-semibold text-white disabled:opacity-50"
            >
              {loading ? 'Vérification...' : 'Vérifier'}
            </button>
          </div>
        </div>

        {searched && !loading && (
          <div className="mt-6">
            {certificate ? (
              <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-7">
                <CheckCircle2 className="h-10 w-10 text-emerald-600" />

                <h2 className="mt-5 text-2xl font-black text-emerald-950">
                  Certificat valide
                </h2>

                <div className="mt-5 space-y-3 text-sm text-emerald-900">
                  <p>
                    <strong>Numéro :</strong>{' '}
                    {certificate.certificate_number}
                  </p>

                  {certificate.title && (
                    <p>
                      <strong>Intitulé :</strong> {certificate.title}
                    </p>
                  )}

                  {certificate.issued_at && (
                    <p>
                      <strong>Date :</strong>{' '}
                      {formatDate(certificate.issued_at)}
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <div className="rounded-3xl border border-red-200 bg-red-50 p-7">
                <XCircle className="h-10 w-10 text-red-600" />

                <h2 className="mt-5 text-2xl font-black text-red-950">
                  Certificat introuvable
                </h2>

                <p className="mt-2 text-red-800">
                  Aucun certificat ne correspond au numéro fourni.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </PageSection>
  );
}

/* =========================================================
   ARCHIVES
========================================================= */

export function ArchivesPage() {
  const { academicYear } = useParams();

  const [years, setYears] = useState<Row[]>([]);
  const [teams, setTeams] = useState<Row[]>([]);
  const [selectedYear, setSelectedYear] = useState<Row | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);

      const { data: yearData, error: yearError } = await supabase
        .from('academic_years')
        .select('*')
        .order('name', { ascending: false });

      if (yearError) {
        console.error('Erreur années académiques:', yearError);
      }

      const allYears = yearData || [];
      setYears(allYears);

      const current =
        allYears.find(
          (year) =>
            String(year.name) === String(academicYear) ||
            String(year.year) === String(academicYear)
        ) || null;

      setSelectedYear(current);

      if (current) {
        const { data: teamData, error: teamError } = await supabase
          .from('core_teams')
          .select('*')
          .eq('academic_year_id', current.id);

        if (teamError) {
          console.error('Erreur Core Team:', teamError);
        }

        const loadedTeams = teamData || [];
        setTeams(loadedTeams);
      } else {
        setTeams([]);
      }

      setLoading(false);
    }

    load();
  }, [academicYear]);

  if (academicYear && selectedYear) {
    return (
      <PageSection>
        <Link
          to="/archives"
          className="mb-8 inline-flex items-center gap-2 font-semibold text-slate-600 hover:text-cyan-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Retour aux archives
        </Link>

        <SectionTitle
          eyebrow="Mémoire du club"
          title={`Archives ${selectedYear.name || selectedYear.year}`}
          description="Consultez l'équipe et les informations conservées pour cette année académique."
        />

        {teams.length === 0 ? (
          <EmptyState
            icon={History}
            title="Aucune Core Team enregistrée"
            description="Aucune équipe n'est actuellement associée à cette année."
          />
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {teams.map((team) => (
              <CoreTeamCard key={team.id} team={team} />
            ))}
          </div>
        )}
      </PageSection>
    );
  }

  if (loading) {
    return (
      <PageSection>
        <LoadingState text="Chargement des archives..." />
      </PageSection>
    );
  }

  return (
    <PageSection>
      <SectionTitle
        eyebrow="Mémoire du club"
        title="Archives TCC-UAM"
        description="Consultez les différentes années académiques et l'historique des équipes du Tech Campus Club. L'historique est conservé sans suppression."
      />

      {years.length === 0 ? (
        <EmptyState
          icon={History}
          title="Aucune année académique"
          description="Les années académiques seront affichées ici."
        />
      ) : (
        <div className="space-y-5">
          {years.map((year) => (
            <div
              key={year.id}
              className="overflow-hidden rounded-3xl border border-slate-200 bg-white"
            >
              <div className="flex flex-col gap-4 bg-slate-50 p-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <div className="rounded-2xl bg-white p-3 shadow-sm">
                    <History className="h-6 w-6 text-cyan-600" />
                  </div>

                  <div>
                    <h2 className="text-xl font-black text-slate-950">
                      {year.name || year.year}
                    </h2>

                    {year.is_current && (
                      <span className="mt-1 inline-flex rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                        Année actuelle
                      </span>
                    )}
                  </div>
                </div>

                <Link
                  to={`/archives/${year.name || year.year}`}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-3 font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Voir l'année
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </PageSection>
  );
}

/* =========================================================
   CORE TEAM CARD
========================================================= */

function CoreTeamCard({ team }: { team: Row }) {
  const [members, setMembers] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const { data, error } = await supabase
        .from('core_team_members')
        .select('*')
        .eq('core_team_id', team.id);

      if (error) {
        console.error('Erreur membres Core Team:', error);
      }

      const rows = data || [];

      if (rows.length === 0) {
        setMembers([]);
        setLoading(false);
        return;
      }

      const profileIds = rows
        .map((row) => row.profile_id)
        .filter(Boolean);

      if (profileIds.length > 0) {
        const { data: profiles } = await supabase
          .from('profiles')
          .select('*')
          .in('id', profileIds);

        const merged = rows.map((row) => ({
          ...row,
          profile:
            profiles?.find((profile) => profile.id === row.profile_id) ||
            null,
        }));

        setMembers(merged);
      } else {
        setMembers(rows);
      }

      setLoading(false);
    }

    load();
  }, [team.id]);

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-7">
      <div className="flex items-center gap-3">
        <div className="rounded-2xl bg-cyan-50 p-3">
          <Users className="h-6 w-6 text-cyan-700" />
        </div>

        <div>
          <h2 className="text-xl font-black text-slate-950">
            {team.name || 'Core Team'}
          </h2>

          {team.description && (
            <p className="mt-1 text-sm text-slate-500">
              {team.description}
            </p>
          )}
        </div>
      </div>

      {loading ? (
        <div className="mt-6 text-sm text-slate-500">
          Chargement des membres...
        </div>
      ) : members.length === 0 ? (
        <div className="mt-6 rounded-2xl bg-slate-50 p-5 text-sm text-slate-500">
          Aucun membre enregistré pour cette équipe.
        </div>
      ) : (
        <div className="mt-7 space-y-3">
          {members.map((item) => {
            const profile = item.profile || item;
            const name = getName(profile);

            return (
              <div
                key={item.id}
                className="flex items-center gap-4 rounded-2xl border border-slate-100 p-4"
              >
                <Avatar
                  name={name}
                  src={profile.avatar_url || profile.photo_url}
                  size="sm"
                />

                <div className="min-w-0">
                  <p className="font-semibold text-slate-900">{name}</p>

                  <p className="text-sm text-cyan-700">
                    {item.position ||
                      item.role ||
                      item.title ||
                      'Membre de la Core Team'}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* =========================================================
   ABOUT
========================================================= */

export function AboutPage() {
  return (
    <PageSection>
      <div className="mx-auto max-w-5xl">
        <SectionTitle
          eyebrow="Tech Campus Club — UAM"
          title="À propos de TCC-UAM"
          description="Le Tech Campus Club de l'Université Abdou Moumouni est une communauté étudiante technologique orientée vers la formation, la collaboration, l'innovation et le développement des compétences numériques."
        />

        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-3xl border border-slate-200 bg-white p-7">
            <Users className="h-8 w-8 text-cyan-600" />

            <h2 className="mt-5 text-xl font-bold text-slate-950">
              Communauté
            </h2>

            <p className="mt-3 leading-7 text-slate-600">
              Construire une communauté active et collaborative autour des
              technologies.
            </p>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-7">
            <GraduationCap className="h-8 w-8 text-blue-600" />

            <h2 className="mt-5 text-xl font-bold text-slate-950">
              Formation
            </h2>

            <p className="mt-3 leading-7 text-slate-600">
              Favoriser l'apprentissage pratique et le développement des
              compétences numériques.
            </p>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-7">
            <Code2 className="h-8 w-8 text-orange-500" />

            <h2 className="mt-5 text-xl font-bold text-slate-950">
              Innovation
            </h2>

            <p className="mt-3 leading-7 text-slate-600">
              Encourager les projets, les contributions et les initiatives
              technologiques.
            </p>
          </div>
        </div>

        <div className="mt-8 rounded-3xl bg-slate-950 p-8 text-white sm:p-10">
          <h2 className="text-2xl font-black">Notre vision</h2>

          <p className="mt-4 max-w-4xl leading-8 text-slate-300">
            Faire du campus universitaire un environnement où chaque étudiant
            peut apprendre, expérimenter, collaborer et contribuer à des
            projets technologiques utiles à la communauté.
          </p>
        </div>

        <div className="mt-8 rounded-3xl border border-slate-200 bg-white p-8">
          <h2 className="text-2xl font-black text-slate-950">
            Notre mission
          </h2>

          <p className="mt-4 leading-8 text-slate-600">
            Faciliter l'accès aux compétences numériques, créer des
            opportunités de collaboration et accompagner les étudiants dans
            leurs initiatives technologiques.
          </p>
        </div>
      </div>
    </PageSection>
  );
}
