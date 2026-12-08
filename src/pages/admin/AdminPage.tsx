import { useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { Link, Routes, Route, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  Activity, Award, BarChart3, CalendarDays, Check, ChevronRight, ClipboardList,
  FileBadge, LayoutDashboard, Pencil, Plus, Save, Search, Shield, Trash2, UserCog,
  Users, X
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { Button, Card, Empty, Section } from '../../components/ui/UI';

type Role = { id: string; name: string };
type Profile = { id: string; public_id: string; display_name: string | null; email_public: string | null; city: string | null; is_public: boolean };
type EventRow = { id: string; title: string; slug: string; description: string | null; start_at: string; end_at: string | null; location: string | null; capacity: number | null; registration_required: boolean; status: string; academic_year_id: string | null };
type ActivityRow = { id: string; title: string; slug: string; description: string | null; category: string | null; status: string };
type TrainingRow = { id: string; title: string; slug: string; description: string | null; duration: string | null; status: string; start_at: string | null; end_at: string | null };

const nav = [
  ['/admin', 'Vue générale', LayoutDashboard],
  ['/admin/membres', 'Membres & rôles', Users],
  ['/admin/evenements', 'Événements', CalendarDays],
  ['/admin/activites', 'Activités', Activity],
  ['/admin/formations', 'Formations', Award],
  ['/admin/participations', 'Participations', ClipboardList],
  ['/admin/certificats', 'Certificats', FileBadge],
] as const;

function slugify(value: string) {
  return value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}
function toInputDateTime(value?: string | null) {
  if (!value) return '';
  const d = new Date(value);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
function Stat({ icon: Icon, label, value, to }: { icon: any; label: string; value: number; to?: string }) {
  const content = <Card className="h-full"><Icon className="text-tcc-pink" size={22}/><div className="mt-3 text-3xl font-black">{value}</div><div className="text-sm text-gray-500">{label}</div></Card>;
  return to ? <Link to={to} className="block">{content}</Link> : content;
}
function AdminLayout({ children }: { children: ReactNode }) {
  const location = useLocation();
  return <div className="mx-auto max-w-7xl px-4 py-6 md:flex md:gap-6">
    <aside className="mb-6 md:mb-0 md:w-64 md:shrink-0">
      <Card className="md:sticky md:top-24 p-3">
        <div className="mb-3 px-3 py-2 text-xs font-bold uppercase tracking-wider text-gray-500">Administration</div>
        <nav className="space-y-1">
          {nav.map(([to, label, Icon]) => {
            const active = to === '/admin' ? location.pathname === '/admin' : location.pathname.startsWith(to);
            return <Link key={to} to={to} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold ${active ? 'bg-tcc-pink text-white' : 'hover:bg-gray-100 dark:hover:bg-gray-800'}`}>
              <Icon size={18}/><span>{label}</span>
            </Link>;
          })}
          <Link to="/scanner" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold hover:bg-gray-100 dark:hover:bg-gray-800">
            <ClipboardList size={18}/><span>Contrôle de présence</span>
          </Link>
        </nav>
      </Card>
    </aside>
    <div className="min-w-0 flex-1">{children}</div>
  </div>;
}

export function AdminPage() {
  return <AdminLayout><Routes>
    <Route index element={<AdminHome/>}/>
    <Route path="membres" element={<MembersAdmin/>}/>
    <Route path="evenements" element={<EventsAdmin/>}/>
    <Route path="evenements/:eventId/participants" element={<EventParticipantsAdmin/>}/>
    <Route path="activites" element={<ActivitiesAdmin/>}/>
    <Route path="formations" element={<TrainingsAdmin/>}/>
    <Route path="participations" element={<AttendanceAdmin/>}/>
    <Route path="certificats" element={<CertificatesAdmin/>}/>
    <Route path="*" element={<AdminHome/>}/>
  </Routes></AdminLayout>;
}

function AdminHome() {
  const [stats, setStats] = useState({ members: 0, events: 0, activities: 0, trainings: 0, registrations: 0, certificates: 0 });
  useEffect(() => {
    (async () => {
      const [members, events, activities, trainings, registrations, certificates] = await Promise.all([
        supabase.from('profiles').select('id', { count: 'exact', head: true }),
        supabase.from('events').select('id', { count: 'exact', head: true }).is('deleted_at', null),
        supabase.from('activities').select('id', { count: 'exact', head: true }).is('deleted_at', null),
        supabase.from('trainings').select('id', { count: 'exact', head: true }),
        supabase.from('event_registrations').select('id', { count: 'exact', head: true }),
        supabase.from('certificates').select('id', { count: 'exact', head: true }),
      ]);
      setStats({
        members: members.count || 0, events: events.count || 0, activities: activities.count || 0,
        trainings: trainings.count || 0, registrations: registrations.count || 0, certificates: certificates.count || 0
      });
    })();
  }, []);
  return <Section title="Administration TCC-UAM" action={<Link to="/" className="text-sm font-semibold text-tcc-pink">Voir le site <ChevronRight className="inline" size={16}/></Link>}>
    <div className="mb-6 rounded-2xl bg-gradient-to-r from-tcc-pink via-tcc-blue to-tcc-green p-6 text-white">
      <div className="flex items-center gap-3"><Shield/><div><h1 className="text-2xl font-black">Centre d'administration</h1><p className="text-sm opacity-90">Gérez les membres, contenus, événements, formations et participations.</p></div></div>
    </div>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <Stat icon={Users} label="Membres" value={stats.members} to="/admin/membres"/>
      <Stat icon={CalendarDays} label="Événements" value={stats.events} to="/admin/evenements"/>
      <Stat icon={Activity} label="Activités" value={stats.activities} to="/admin/activites"/>
      <Stat icon={Award} label="Formations" value={stats.trainings} to="/admin/formations"/>
      <Stat icon={ClipboardList} label="Inscriptions" value={stats.registrations} to="/admin/participations"/>
      <Stat icon={FileBadge} label="Certificats" value={stats.certificates} to="/admin/certificats"/>
    </div>
  </Section>;
}

function MembersAdmin() {
  const [rows, setRows] = useState<Profile[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [userRoles, setUserRoles] = useState<Record<string, string[]>>({});
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Profile | null>(null);
  const [saving, setSaving] = useState(false);

  async function load() {
    const [{ data: profiles }, { data: roleRows }, { data: ur }] = await Promise.all([
      supabase.from('profiles').select('id,public_id,display_name,email_public,city,is_public').order('created_at', { ascending: false }).limit(500),
      supabase.from('roles').select('id,name').order('name'),
      supabase.from('user_roles').select('user_id,role_id'),
    ]);
    setRows((profiles || []) as Profile[]);
    setRoles((roleRows || []) as Role[]);
    const map: Record<string, string[]> = {};
    for (const x of ur || []) {
      const role = (roleRows || []).find((r: any) => r.id === x.role_id);
      if (role) (map[x.user_id] ||= []).push(role.name);
    }
    setUserRoles(map);
  }
  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => rows.filter(p => {
    const s = `${p.public_id} ${p.display_name || ''} ${p.email_public || ''} ${p.city || ''}`.toLowerCase();
    return s.includes(query.toLowerCase());
  }), [rows, query]);

  async function saveRoles(userId: string, selectedRoles: string[]) {
    setSaving(true);
    const { data: roleRows } = await supabase.from('roles').select('id,name').in('name', selectedRoles);
    await supabase.from('user_roles').delete().eq('user_id', userId).neq('role_id', '00000000-0000-0000-0000-000000000000');
    const payload = (roleRows || []).map((r: any) => ({ user_id: userId, role_id: r.id }));
    const memberRole = roles.find(r => r.name === 'member');
    if (memberRole && !selectedRoles.includes('member')) payload.push({ user_id: userId, role_id: memberRole.id });
    if (payload.length) await supabase.from('user_roles').insert(payload);
    await load();
    setSelected(null);
    setSaving(false);
  }

  return <Section title="Membres & rôles" action={<div className="relative"><Search className="absolute left-3 top-3 text-gray-400" size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Rechercher..." className="rounded-xl border bg-white py-2 pl-10 pr-3 dark:border-gray-700 dark:bg-gray-900"/></div>}>
    <Card className="overflow-hidden p-0">
      <div className="overflow-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead className="bg-gray-50 dark:bg-gray-800"><tr><th className="p-3">Membre</th><th className="p-3">ID public</th><th className="p-3">Ville</th><th className="p-3">Rôles</th><th className="p-3 text-right">Action</th></tr></thead>
      <tbody>{filtered.map(p=><tr key={p.id} className="border-t dark:border-gray-800"><td className="p-3"><div className="font-bold">{p.display_name || 'Sans nom'}</div><div className="text-xs text-gray-500">{p.email_public || 'Email privé'}</div></td><td className="p-3">{p.public_id}</td><td className="p-3">{p.city || '—'}</td><td className="p-3"><div className="flex flex-wrap gap-1">{(userRoles[p.id] || []).map(r=><span key={r} className="rounded-full bg-gray-100 px-2 py-1 text-xs dark:bg-gray-800">{r}</span>)}</div></td><td className="p-3 text-right"><Button onClick={()=>setSelected(p)} className="inline-flex items-center gap-2"><UserCog size={16}/>Gérer</Button></td></tr>)}</tbody></table></div>
      {!filtered.length && <Empty text="Aucun membre trouvé."/>}
    </Card>
    {selected && <RoleModal profile={selected} roles={roles} current={userRoles[selected.id] || []} saving={saving} onClose={()=>setSelected(null)} onSave={v=>saveRoles(selected.id,v)}/>}
  </Section>;
}

function RoleModal({ profile, roles, current, saving, onClose, onSave }: { profile: Profile; roles: Role[]; current: string[]; saving: boolean; onClose:()=>void; onSave:(v:string[])=>void }) {
  const [selected, setSelected] = useState(current);
  const toggle = (name: string) => setSelected(v => v.includes(name) ? v.filter(x=>x!==name) : [...v,name]);
  return <Modal title={`Rôles — ${profile.display_name || profile.public_id}`} onClose={onClose}>
    <div className="grid gap-2 sm:grid-cols-2">{roles.map(r=><label key={r.id} className="flex cursor-pointer items-center gap-3 rounded-xl border p-3 dark:border-gray-700"><input type="checkbox" checked={selected.includes(r.name)} onChange={()=>toggle(r.name)}/><span>{r.name}</span></label>)}</div>
    <p className="mt-4 text-xs text-gray-500">Le rôle <b>member</b> est conservé automatiquement.</p>
    <div className="mt-5 flex justify-end gap-2"><Button onClick={onClose} className="bg-gray-500">Annuler</Button><Button disabled={saving} onClick={()=>onSave(selected)}><Save className="mr-2 inline" size={16}/>{saving?'Enregistrement...':'Enregistrer'}</Button></div>
  </Modal>;
}

function EventsAdmin() {
  const empty: EventRow = { id:'', title:'', slug:'', description:'', start_at:'', end_at:null, location:'Université Abdou Moumouni', capacity:null, registration_required:true, status:'draft', academic_year_id:null };
  const [rows,setRows]=useState<EventRow[]>([]); const [form,setForm]=useState<EventRow>(empty); const [editing,setEditing]=useState(false); const [years,setYears]=useState<any[]>([]);
  async function load(){const [{data},{data:ys}]=await Promise.all([supabase.from('events').select('id,title,slug,description,start_at,end_at,location,capacity,registration_required,status,academic_year_id').is('deleted_at',null).order('start_at',{ascending:false}),supabase.from('academic_years').select('id,name').order('name',{ascending:false})]);setRows((data||[]) as EventRow[]);setYears(ys||[]);}
  useEffect(()=>{load()},[]);
  const set=(k:keyof EventRow,v:any)=>setForm(f=>({...f,[k]:v}));
  function startNew(){setForm({...empty, academic_year_id: years.find(y=>y.is_current)?.id || years[0]?.id || null});setEditing(true)}
  function edit(r:EventRow){setForm({...r,start_at:toInputDateTime(r.start_at),end_at:toInputDateTime(r.end_at)});setEditing(true)}
  async function save(){const payload={title:form.title,slug:form.slug||slugify(form.title),description:form.description,start_at:new Date(form.start_at).toISOString(),end_at:form.end_at?new Date(form.end_at).toISOString():null,location:form.location,capacity:form.capacity?Number(form.capacity):null,registration_required:form.registration_required,status:form.status,academic_year_id:form.academic_year_id}; if(form.id) await supabase.from('events').update(payload).eq('id',form.id); else {const {data:u}=await supabase.auth.getUser();await supabase.from('events').insert({...payload,organizer_id:u.user?.id||null});} setEditing(false);await load();}
  async function remove(id:string){if(!confirm('Archiver cet événement ?'))return;await supabase.from('events').update({deleted_at:new Date().toISOString(),status:'cancelled'}).eq('id',id);await load();}
  return <Section title="Gestion des événements" action={<Button onClick={startNew}><Plus className="mr-2 inline" size={17}/>Nouvel événement</Button>}><Card className="overflow-hidden p-0"><div className="overflow-auto"><table className="w-full min-w-[850px] text-left text-sm"><thead className="bg-gray-50 dark:bg-gray-800"><tr><th className="p-3">Événement</th><th className="p-3">Date</th><th className="p-3">Statut</th><th className="p-3">Capacité</th><th className="p-3 text-right">Actions</th></tr></thead><tbody>{rows.map(r=><tr key={r.id} className="border-t dark:border-gray-800"><td className="p-3"><b>{r.title}</b><div className="text-xs text-gray-500">{r.slug}</div></td><td className="p-3">{new Date(r.start_at).toLocaleString('fr-FR')}</td><td className="p-3">{r.status}</td><td className="p-3">{r.capacity ?? 'Illimitée'}</td><td className="p-3 text-right">
  <Link to={`/admin/evenements/${r.id}/participants`} className="mr-2 inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-800">
    <Users size={15}/> Participants
  </Link>
  <button onClick={()=>edit(r)} className="mr-2 rounded-lg p-2 hover:bg-gray-100 dark:hover:bg-gray-800"><Pencil size={17}/></button>
  <button onClick={()=>remove(r.id)} className="rounded-lg p-2 text-red-500 hover:bg-red-50"><Trash2 size={17}/></button>
</td></tr>)}</tbody></table></div>{!rows.length&&<Empty text="Aucun événement."/>}</Card>{editing&&<EventModal form={form} years={years} set={set} onClose={()=>setEditing(false)} onSave={save}/>}</Section>;
}

function EventModal({form,years,set,onClose,onSave}:{form:EventRow;years:any[];set:(k:keyof EventRow,v:any)=>void;onClose:()=>void;onSave:()=>void}){
  return <Modal title={form.id?'Modifier l’événement':'Nouvel événement'} onClose={onClose}><div className="grid gap-4 md:grid-cols-2">
    <Field label="Titre" value={form.title} onChange={v=>{set('title',v);if(!form.id)set('slug',slugify(v))}}/>
    <Field label="Slug" value={form.slug} onChange={v=>set('slug',v)}/>
    <Field label="Début" type="datetime-local" value={form.start_at} onChange={v=>set('start_at',v)}/>
    <Field label="Fin" type="datetime-local" value={form.end_at||''} onChange={v=>set('end_at',v||null)}/>
    <Field label="Lieu" value={form.location||''} onChange={v=>set('location',v)}/>
    <Field label="Capacité" type="number" value={String(form.capacity??'')} onChange={v=>set('capacity',v?Number(v):null)}/>
    <label className="text-sm font-semibold">Statut<select value={form.status} onChange={e=>set('status',e.target.value)} className="mt-1 w-full rounded-xl border p-2.5 dark:border-gray-700 dark:bg-gray-900"><option>draft</option><option>published</option><option>ongoing</option><option>completed</option><option>cancelled</option><option>postponed</option></select></label>
    <label className="text-sm font-semibold">Année académique<select value={form.academic_year_id||''} onChange={e=>set('academic_year_id',e.target.value||null)} className="mt-1 w-full rounded-xl border p-2.5 dark:border-gray-700 dark:bg-gray-900"><option value="">—</option>{years.map(y=><option key={y.id} value={y.id}>{y.name}</option>)}</select></label>
    <label className="flex items-center gap-2 text-sm font-semibold md:col-span-2"><input type="checkbox" checked={form.registration_required} onChange={e=>set('registration_required',e.target.checked)}/> Inscription requise</label>
    <label className="text-sm font-semibold md:col-span-2">Description<textarea value={form.description||''} onChange={e=>set('description',e.target.value)} rows={5} className="mt-1 w-full rounded-xl border p-3 dark:border-gray-700 dark:bg-gray-900"/></label>
  </div><div className="mt-5 flex justify-end gap-2"><Button onClick={onClose} className="bg-gray-500">Annuler</Button><Button onClick={onSave}><Save className="mr-2 inline" size={16}/>Enregistrer</Button></div></Modal>;
}

function ActivitiesAdmin(){
  const [rows,setRows]=useState<ActivityRow[]>([]);const [form,setForm]=useState<ActivityRow>({id:'',title:'',slug:'',description:'',category:'',status:'draft'});const [editing,setEditing]=useState(false);
  async function load(){const {data}=await supabase.from('activities').select('id,title,slug,description,category,status').is('deleted_at',null).order('created_at',{ascending:false});setRows((data||[]) as ActivityRow[])}useEffect(()=>{load()},[]);
  async function save(){const payload={title:form.title,slug:form.slug||slugify(form.title),description:form.description,category:form.category,status:form.status,published_at:form.status==='published'?new Date().toISOString():null};if(form.id)await supabase.from('activities').update(payload).eq('id',form.id);else{const {data:u}=await supabase.auth.getUser();await supabase.from('activities').insert({...payload,author_id:u.user?.id||null})}setEditing(false);load()}
  async function remove(id:string){if(!confirm('Archiver cette activité ?'))return;await supabase.from('activities').update({deleted_at:new Date().toISOString(),status:'archived'}).eq('id',id);load()}
  return <Section title="Gestion des activités" action={<Button onClick={()=>{setForm({id:'',title:'',slug:'',description:'',category:'',status:'draft'});setEditing(true)}}><Plus className="mr-2 inline" size={17}/>Nouvelle activité</Button>}><Card className="overflow-hidden p-0"><table className="w-full text-left text-sm"><thead className="bg-gray-50 dark:bg-gray-800"><tr><th className="p-3">Titre</th><th className="p-3">Catégorie</th><th className="p-3">Statut</th><th className="p-3 text-right">Actions</th></tr></thead><tbody>{rows.map(r=><tr key={r.id} className="border-t dark:border-gray-800"><td className="p-3"><b>{r.title}</b><div className="text-xs text-gray-500">{r.slug}</div></td><td className="p-3">{r.category||'—'}</td><td className="p-3">{r.status}</td><td className="p-3 text-right"><button onClick={()=>{setForm(r);setEditing(true)}} className="mr-2 p-2"><Pencil size={17}/></button><button onClick={()=>remove(r.id)} className="p-2 text-red-500"><Trash2 size={17}/></button></td></tr>)}</tbody></table>{!rows.length&&<Empty text="Aucune activité."/>}</Card>{editing&&<Modal title={form.id?'Modifier l’activité':'Nouvelle activité'} onClose={()=>setEditing(false)}><div className="grid gap-4 md:grid-cols-2"><Field label="Titre" value={form.title} onChange={v=>{setForm(f=>({...f,title:v,slug:f.id?f.slug:slugify(v)}))}}/><Field label="Slug" value={form.slug} onChange={v=>setForm(f=>({...f,slug:v}))}/><Field label="Catégorie" value={form.category||''} onChange={v=>setForm(f=>({...f,category:v}))}/><label className="text-sm font-semibold">Statut<select value={form.status} onChange={e=>setForm(f=>({...f,status:e.target.value}))} className="mt-1 w-full rounded-xl border p-2.5 dark:border-gray-700 dark:bg-gray-900"><option>draft</option><option>published</option><option>archived</option></select></label><label className="text-sm font-semibold md:col-span-2">Description<textarea value={form.description||''} onChange={e=>setForm(f=>({...f,description:e.target.value}))} rows={6} className="mt-1 w-full rounded-xl border p-3 dark:border-gray-700 dark:bg-gray-900"/></label></div><div className="mt-5 flex justify-end gap-2"><Button onClick={()=>setEditing(false)} className="bg-gray-500">Annuler</Button><Button onClick={save}><Save className="mr-2 inline" size={16}/>Enregistrer</Button></div></Modal>}</Section>
}

function TrainingsAdmin(){
  const [rows,setRows]=useState<TrainingRow[]>([]);const [form,setForm]=useState<TrainingRow>({id:'',title:'',slug:'',description:'',duration:'',status:'draft',start_at:null,end_at:null});const [editing,setEditing]=useState(false);
  async function load(){const {data}=await supabase.from('trainings').select('id,title,slug,description,duration,status,start_at,end_at').order('created_at',{ascending:false});setRows((data||[]) as TrainingRow[])}useEffect(()=>{load()},[]);
  async function save(){const payload={title:form.title,slug:form.slug||slugify(form.title),description:form.description,duration:form.duration,status:form.status,start_at:form.start_at?new Date(form.start_at).toISOString():null,end_at:form.end_at?new Date(form.end_at).toISOString():null};if(form.id)await supabase.from('trainings').update(payload).eq('id',form.id);else await supabase.from('trainings').insert(payload);setEditing(false);load()}
  return <Section title="Gestion des formations" action={<Button onClick={()=>{setForm({id:'',title:'',slug:'',description:'',duration:'',status:'draft',start_at:null,end_at:null});setEditing(true)}}><Plus className="mr-2 inline" size={17}/>Nouvelle formation</Button>}><Card className="overflow-hidden p-0"><div className="overflow-auto"><table className="w-full min-w-[750px] text-left text-sm"><thead className="bg-gray-50 dark:bg-gray-800"><tr><th className="p-3">Formation</th><th className="p-3">Durée</th><th className="p-3">Statut</th><th className="p-3 text-right">Action</th></tr></thead><tbody>{rows.map(r=><tr key={r.id} className="border-t dark:border-gray-800"><td className="p-3"><b>{r.title}</b><div className="text-xs text-gray-500">{r.slug}</div></td><td className="p-3">{r.duration||'—'}</td><td className="p-3">{r.status}</td><td className="p-3 text-right"><button onClick={() => {
  setForm({
    ...r,
    start_at: toInputDateTime(r.start_at),
    end_at: toInputDateTime(r.end_at),
  });
  setEditing(true);
}} className="p-2"><Pencil size={17}/></button></td></tr>)}</tbody></table></div>{!rows.length&&<Empty text="Aucune formation."/>}</Card>{editing&&<Modal title={form.id?'Modifier la formation':'Nouvelle formation'} onClose={()=>setEditing(false)}><div className="grid gap-4 md:grid-cols-2"><Field label="Titre" value={form.title} onChange={v=>setForm(f=>({...f,title:v,slug:f.id?f.slug:slugify(v)}))}/><Field label="Slug" value={form.slug} onChange={v=>setForm(f=>({...f,slug:v}))}/><Field label="Durée" value={form.duration||''} onChange={v=>setForm(f=>({...f,duration:v}))}/><label className="text-sm font-semibold">Statut<select value={form.status} onChange={e=>setForm(f=>({...f,status:e.target.value}))} className="mt-1 w-full rounded-xl border p-2.5 dark:border-gray-700 dark:bg-gray-900"><option>draft</option><option>published</option><option>ongoing</option><option>completed</option><option>archived</option></select></label><Field label="Début" type="datetime-local" value={form.start_at||''} onChange={v=>setForm(f=>({...f,start_at:v||null}))}/><Field label="Fin" type="datetime-local" value={form.end_at||''} onChange={v=>setForm(f=>({...f,end_at:v||null}))}/><label className="text-sm font-semibold md:col-span-2">Description<textarea value={form.description||''} onChange={e=>setForm(f=>({...f,description:e.target.value}))} rows={6} className="mt-1 w-full rounded-xl border p-3 dark:border-gray-700 dark:bg-gray-900"/></label></div><div className="mt-5 flex justify-end gap-2"><Button onClick={()=>setEditing(false)} className="bg-gray-500">Annuler</Button><Button onClick={save}><Save className="mr-2 inline" size={16}/>Enregistrer</Button></div></Modal>}</Section>
}


function EventParticipantsAdmin() {
  const { eventId } = useParams();
  const [event, setEvent] = useState<EventRow | null>(null);
  const [rows, setRows] = useState<any[]>([]);
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<'all'|'registered'|'attended'|'absent'>('all');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const navigate = useNavigate();

  async function load() {
    if (!eventId) return;
    setLoading(true);

    const [{ data: eventData, error: eventError }, { data: registrations, error: regError }, { data: attendances, error: attError }] =
      await Promise.all([
        supabase.from('events')
          .select('id,title,slug,description,start_at,end_at,location,capacity,registration_required,status,academic_year_id')
          .eq('id', eventId)
          .maybeSingle(),
        supabase.from('event_registrations')
          .select('id,event_id,user_id,registration_code,status,registered_at')
          .eq('event_id', eventId)
          .order('registered_at', { ascending: false }),
        supabase.from('event_attendances')
          .select('id,registration_id,user_id,checked_in_at,checked_in_by,method,status')
          .eq('event_id', eventId)
          .order('checked_in_at', { ascending: false }),
      ]);

    if (eventError || regError || attError) {
      console.error(eventError || regError || attError);
      setLoading(false);
      return;
    }

    const regs = registrations || [];
    const userIds = [...new Set(regs.map((r: any) => r.user_id))];

    let profiles: any[] = [];
    if (userIds.length) {
      const { data } = await supabase
        .from('profiles')
        .select('id,public_id,display_name,email_public,phone,city')
        .in('id', userIds);
      profiles = data || [];
    }

    const profileMap = Object.fromEntries(profiles.map((p: any) => [p.id, p]));
    const attendanceMap = Object.fromEntries((attendances || []).map((a: any) => [a.registration_id, a]));

    setEvent((eventData || null) as EventRow | null);
    setRows(regs.map((r: any) => ({
      ...r,
      profile: profileMap[r.user_id] || null,
      attendance: attendanceMap[r.id] || null,
      effective_status: attendanceMap[r.id] ? 'attended' : r.status,
    })));
    setLoading(false);
  }

  useEffect(() => { load(); }, [eventId]);

  const filtered = useMemo(() => rows.filter(r => {
    const haystack = `${r.profile?.public_id || ''} ${r.profile?.display_name || ''} ${r.profile?.email_public || ''} ${r.registration_code || ''}`.toLowerCase();
    const matchesQuery = haystack.includes(q.toLowerCase());
    const matchesFilter = filter === 'all' || r.effective_status === filter;
    return matchesQuery && matchesFilter;
  }), [rows, q, filter]);

  const stats = useMemo(() => ({
    total: rows.length,
    attended: rows.filter(r => r.effective_status === 'attended').length,
    registered: rows.filter(r => r.effective_status === 'registered').length,
    absent: rows.filter(r => r.effective_status === 'absent').length,
  }), [rows]);

  async function markPresent(row: any) {
    if (!row?.profile?.public_id || !eventId) return;
    setBusy(row.id);
    const { error } = await supabase.rpc('check_in_participant', {
      p_qr_token: null,
      p_event_id: eventId,
      p_public_id: row.profile.public_id,
      p_phone: null,
    });
    setBusy(null);

    if (error) {
      alert(`Impossible de valider la présence : ${error.message}`);
      return;
    }
    await load();
  }

  async function exportCsv() {
    const header = ['Nom','ID TCC-UAM','Email','Téléphone','Code inscription','Statut','Inscrit le','Présent le','Méthode'];
    const lines = filtered.map(r => [
      r.profile?.display_name || '',
      r.profile?.public_id || '',
      r.profile?.email_public || '',
      r.profile?.phone || '',
      r.registration_code || '',
      r.effective_status || '',
      r.registered_at ? new Date(r.registered_at).toLocaleString('fr-FR') : '',
      r.attendance?.checked_in_at ? new Date(r.attendance.checked_in_at).toLocaleString('fr-FR') : '',
      r.attendance?.method || '',
    ]);
    const csv = [header, ...lines]
      .map(row => row.map((v: string) => `"${String(v).replace(/"/g, '""')}"`).join(';'))
      .join('\n');
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `participants-${event?.slug || eventId}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (!eventId) return <Empty text="Événement introuvable."/>;

  return <Section
    title={event ? `Participants — ${event.title}` : 'Participants de l’événement'}
    action={
      <div className="flex flex-wrap gap-2">
        <Button className="bg-gray-500" onClick={() => navigate('/admin/evenements')}>
          Retour
        </Button>
        <Button onClick={exportCsv} disabled={!filtered.length}>
          Exporter CSV
        </Button>
      </div>
    }
  >
    {event && (
      <div className="mb-6 rounded-2xl border p-4 dark:border-gray-700">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-black">{event.title}</h2>
            <p className="text-sm text-gray-500">
              {new Date(event.start_at).toLocaleString('fr-FR')}
              {event.location ? ` · ${event.location}` : ''}
            </p>
          </div>
          <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold dark:bg-gray-800">
            {event.status}
          </span>
        </div>
      </div>
    )}

    <div className="mb-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Stat icon={Users} label="Inscrits" value={stats.total}/>
      <Stat icon={Check} label="Présents" value={stats.attended}/>
      <Stat icon={ClipboardList} label="À contrôler" value={stats.registered}/>
      <Stat icon={X} label="Absents" value={stats.absent}/>
    </div>

    <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
      <div className="relative w-full md:max-w-md">
        <Search className="absolute left-3 top-3 text-gray-400" size={18}/>
        <input
          value={q}
          onChange={e=>setQ(e.target.value)}
          placeholder="Nom, ID, email ou code..."
          className="w-full rounded-xl border py-2 pl-10 pr-3 dark:border-gray-700 dark:bg-gray-900"
        />
      </div>
      <div className="flex flex-wrap gap-2">
        {(['all','registered','attended','absent'] as const).map(v => (
          <button
            key={v}
            onClick={() => setFilter(v)}
            className={`rounded-xl px-3 py-2 text-xs font-bold ${filter===v ? 'bg-tcc-pink text-white' : 'border hover:bg-gray-100 dark:border-gray-700 dark:hover:bg-gray-800'}`}
          >
            {v === 'all' ? 'Tous' : v === 'registered' ? 'À contrôler' : v === 'attended' ? 'Présents' : 'Absents'}
          </button>
        ))}
      </div>
    </div>

    <Card className="overflow-hidden p-0">
      <div className="overflow-auto">
        <table className="w-full min-w-[1050px] text-left text-sm">
          <thead className="bg-gray-50 dark:bg-gray-800">
            <tr>
              <th className="p-3">Participant</th>
              <th className="p-3">Contact</th>
              <th className="p-3">Code</th>
              <th className="p-3">Inscription</th>
              <th className="p-3">Présence</th>
              <th className="p-3">Méthode</th>
              <th className="p-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(r => (
              <tr key={r.id} className="border-t dark:border-gray-800">
                <td className="p-3">
                  <div className="font-bold">{r.profile?.display_name || 'Sans nom'}</div>
                  <div className="text-xs text-gray-500">{r.profile?.public_id || '—'}</div>
                </td>
                <td className="p-3">
                  <div>{r.profile?.email_public || '—'}</div>
                  <div className="text-xs text-gray-500">{r.profile?.phone || ''}</div>
                </td>
                <td className="p-3 font-mono">{r.registration_code}</td>
                <td className="p-3">
                  {r.registered_at ? new Date(r.registered_at).toLocaleString('fr-FR') : '—'}
                </td>
                <td className="p-3">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                    r.effective_status === 'attended'
                      ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300'
                      : r.effective_status === 'absent'
                        ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300'
                        : 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300'
                  }`}>
                    {r.effective_status === 'attended' ? 'Présent' : r.effective_status === 'absent' ? 'Absent' : 'Inscrit'}
                  </span>
                  {r.attendance?.checked_in_at && (
                    <div className="mt-1 text-xs text-gray-500">
                      {new Date(r.attendance.checked_in_at).toLocaleString('fr-FR')}
                    </div>
                  )}
                </td>
                <td className="p-3">{r.attendance?.method || '—'}</td>
                <td className="p-3 text-right">
                  {r.effective_status === 'registered' ? (
                    <Button
                      disabled={busy === r.id}
                      onClick={() => markPresent(r)}
                      className="inline-flex items-center gap-1"
                    >
                      <Check size={15}/>
                      {busy === r.id ? 'Validation...' : 'Présent'}
                    </Button>
                  ) : (
                    <span className="text-xs text-gray-500">Contrôlé</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!loading && !filtered.length && <Empty text="Aucun participant correspondant."/>}
      {loading && <div className="p-8 text-center text-sm text-gray-500">Chargement des participants...</div>}
    </Card>
  </Section>;
}

function AttendanceAdmin(){
  const [rows,setRows]=useState<any[]>([]);const [q,setQ]=useState('');
  useEffect(()=>{supabase.from('event_attendances').select('id,checked_in_at,method,status,event_id,user_id,registration_id,profiles:profiles(public_id,display_name),events:events(title)').order('checked_in_at',{ascending:false}).limit(500).then(({data})=>setRows(data||[]))},[]);
  const filtered=rows.filter(r=>`${r.profiles?.public_id||''} ${r.profiles?.display_name||''} ${r.events?.title||''}`.toLowerCase().includes(q.toLowerCase()));
  return <Section title="Participations & contrôle" action={<div className="relative"><Search className="absolute left-3 top-3 text-gray-400" size={18}/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Rechercher..." className="rounded-xl border py-2 pl-10 pr-3 dark:border-gray-700 dark:bg-gray-900"/></div>}><Card className="overflow-hidden p-0"><div className="overflow-auto"><table className="w-full min-w-[800px] text-left text-sm"><thead className="bg-gray-50 dark:bg-gray-800"><tr><th className="p-3">Participant</th><th className="p-3">Événement</th><th className="p-3">Date</th><th className="p-3">Méthode</th><th className="p-3">Statut</th></tr></thead><tbody>{filtered.map(r=><tr key={r.id} className="border-t dark:border-gray-800"><td className="p-3"><b>{r.profiles?.display_name||'—'}</b><div className="text-xs text-gray-500">{r.profiles?.public_id}</div></td><td className="p-3">{r.events?.title||'—'}</td><td className="p-3">{new Date(r.checked_in_at).toLocaleString('fr-FR')}</td><td className="p-3">{r.method}</td><td className="p-3">{r.status}</td></tr>)}</tbody></table></div>{!filtered.length&&<Empty text="Aucune participation enregistrée."/>}</Card></Section>
}

function CertificatesAdmin(){
  const [rows,setRows]=useState<any[]>([]);
  async function load(){const {data}=await supabase.from('certificates').select('id,certificate_number,title,issued_at,status,user_id,profiles:profiles(public_id,display_name)').order('issued_at',{ascending:false}).limit(500);setRows(data||[])}useEffect(()=>{load()},[]);
  async function toggle(id:string,status:string){await supabase.from('certificates').update({status:status==='valid'?'revoked':'valid'}).eq('id',id);load()}
  return <Section title="Certificats"><Card className="overflow-hidden p-0"><div className="overflow-auto"><table className="w-full min-w-[750px] text-left text-sm"><thead className="bg-gray-50 dark:bg-gray-800"><tr><th className="p-3">Numéro</th><th className="p-3">Membre</th><th className="p-3">Titre</th><th className="p-3">Émis le</th><th className="p-3">Statut</th><th className="p-3 text-right">Action</th></tr></thead><tbody>{rows.map(r=><tr key={r.id} className="border-t dark:border-gray-800"><td className="p-3 font-mono">{r.certificate_number}</td><td className="p-3">{r.profiles?.display_name||r.profiles?.public_id||'—'}</td><td className="p-3">{r.title}</td><td className="p-3">{new Date(r.issued_at).toLocaleDateString('fr-FR')}</td><td className="p-3">{r.status}</td><td className="p-3 text-right"><button onClick={()=>toggle(r.id,r.status)} className="rounded-lg border px-3 py-1.5 text-sm">{r.status==='valid'?'Révoquer':'Réactiver'}</button></td></tr>)}</tbody></table></div>{!rows.length&&<Empty text="Aucun certificat."/>}</Card></Section>
}

function Field({label,value,onChange,type='text'}:{label:string;value:string;onChange:(v:string)=>void;type?:string}){return <label className="text-sm font-semibold">{label}<input type={type} value={value} onChange={e=>onChange(e.target.value)} className="mt-1 w-full rounded-xl border p-2.5 dark:border-gray-700 dark:bg-gray-900"/></label>}
function Modal({title,onClose,children}:{title:string;onClose:()=>void;children:ReactNode}){return <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4"><div className="max-h-[90vh] w-full max-w-3xl overflow-auto rounded-2xl bg-white p-5 shadow-2xl dark:bg-gray-900"><div className="mb-5 flex items-center justify-between"><h3 className="text-xl font-black">{title}</h3><button onClick={onClose} className="rounded-lg p-2 hover:bg-gray-100 dark:hover:bg-gray-800"><X size={20}/></button></div>{children}</div></div>}
