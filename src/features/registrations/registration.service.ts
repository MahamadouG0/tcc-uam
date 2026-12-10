import { supabase } from "../../lib/supabase";

export type RegistrationType = "Événement" | "Formation";

export type MemberRegistration = {
  id: string;
  user_id: string;
  source: "event" | "training";
  source_id: string;
  slug: string | null;
  title: string;
  type: RegistrationType;
  start_at: string | null;
  end_at: string | null;
  location: string | null;
  status: string;
  registration_code: string | null;
  qr_token: string | null;
  registered_at: string | null;
  cancelled_at?: string | null;
  progress?: number | null;
  completed_at?: string | null;
  attended?: boolean;
  checked_in_at?: string | null;
  attendance_status?: string | null;
  attendance_method?: string | null;
};

export function fullName(profile: any) {
  return (
    profile?.display_name ||
    `${profile?.first_name || ""} ${profile?.last_name || ""}`.trim() ||
    profile?.email_public ||
    "Membre TCC-UAM"
  );
}

export function statusLabel(status: string, attended = false) {
  if (attended || status === "attended" || status === "present") return "Présent";
  if (status === "registered") return "Inscrit";
  if (status === "confirmed") return "Confirmé";
  if (status === "cancelled") return "Annulé";
  if (status === "absent") return "Absent";
  if (status === "completed") return "Terminé";
  return status || "—";
}

export function statusClass(status: string, attended = false) {
  const value = statusLabel(status, attended);
  if (value === "Présent" || value === "Terminé") return "bg-green-50 text-green-700 dark:bg-green-950/40 dark:text-green-300";
  if (value === "Annulé" || value === "Absent") return "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300";
  if (value === "Confirmé") return "bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300";
  return "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300";
}

export async function getCurrentUser() {
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

export async function loadMemberRegistrations(userId: string): Promise<MemberRegistration[]> {
  const [{ data: eventRegs, error: eventError }, { data: trainingRegs, error: trainingError }] = await Promise.all([
    supabase.from("event_registrations").select("*").eq("user_id", userId).order("registered_at", { ascending: false }),
    supabase.from("training_registrations").select("*").eq("user_id", userId).order("registered_at", { ascending: false }),
  ]);

  if (eventError) console.error("Erreur inscriptions événements:", eventError);
  if (trainingError) console.error("Erreur inscriptions formations:", trainingError);

  const events = (eventRegs || []).map((r: any) => r.event_id);
  const trainings = (trainingRegs || []).map((r: any) => r.training_id);

  const [eventRows, trainingRows] = await Promise.all([
    events.length
      ? supabase.from("events").select("id,title,slug,start_at,end_at,location,status").in("id", events)
      : Promise.resolve({ data: [] as any[] }),
    trainings.length
      ? supabase.from("trainings").select("id,title,slug,start_at,end_at,status").in("id", trainings)
      : Promise.resolve({ data: [] as any[] }),
  ]);

  const eventMap = new Map((eventRows.data || []).map((x: any) => [x.id, x]));
  const trainingMap = new Map((trainingRows.data || []).map((x: any) => [x.id, x]));

  const eventRegistrationIds = (eventRegs || []).map((r: any) => r.id);
  const trainingRegistrationIds = (trainingRegs || []).map((r: any) => r.id);

  const [{ data: eventAttendances }, { data: trainingAttendances }] = await Promise.all([
    eventRegistrationIds.length
      ? supabase.from("event_attendances").select("registration_id,checked_in_at,status,method").in("registration_id", eventRegistrationIds)
      : Promise.resolve({ data: [] as any[] }),
    trainingRegistrationIds.length
      ? supabase.from("training_attendances").select("registration_id,checked_in_at,status,method").in("registration_id", trainingRegistrationIds)
      : Promise.resolve({ data: [] as any[] }),
  ]);

  const eventAttendanceMap = new Map((eventAttendances || []).map((a: any) => [a.registration_id, a]));
  const trainingAttendanceMap = new Map((trainingAttendances || []).map((a: any) => [a.registration_id, a]));

  return [
    ...(eventRegs || []).map((r: any) => {
      const event = eventMap.get(r.event_id) as any;
      const attendance = eventAttendanceMap.get(r.id) as any;
      return {
        id: r.id,
        user_id: r.user_id,
        source: "event" as const,
        source_id: r.event_id,
        slug: event?.slug || null,
        title: event?.title || "Événement",
        type: "Événement" as const,
        start_at: event?.start_at || null,
        end_at: event?.end_at || null,
        location: event?.location || null,
        status: r.status,
        registration_code: r.registration_code || null,
        qr_token: r.qr_token || null,
        registered_at: r.registered_at || null,
        cancelled_at: r.cancelled_at || null,
        attended: !!attendance,
        checked_in_at: attendance?.checked_in_at || null,
        attendance_status: attendance?.status || null,
        attendance_method: attendance?.method || null,
      };
    }),
    ...(trainingRegs || []).map((r: any) => {
      const training = trainingMap.get(r.training_id) as any;
      const attendance = trainingAttendanceMap.get(r.id) as any;
      return {
        id: r.id,
        user_id: r.user_id,
        source: "training" as const,
        source_id: r.training_id,
        slug: training?.slug || null,
        title: training?.title || "Formation",
        type: "Formation" as const,
        start_at: training?.start_at || null,
        end_at: training?.end_at || null,
        location: null,
        status: r.status,
        registration_code: r.registration_code || null,
        qr_token: r.qr_token || null,
        registered_at: r.registered_at || null,
        cancelled_at: r.cancelled_at || null,
        progress: r.progress ?? 0,
        completed_at: r.completed_at || null,
        attended: !!attendance,
        checked_in_at: attendance?.checked_in_at || null,
        attendance_status: attendance?.status || null,
        attendance_method: attendance?.method || null,
      };
    }),
  ].sort((a, b) => new Date(b.registered_at || 0).getTime() - new Date(a.registered_at || 0).getTime());
}

export async function loadMemberProfile(userId: string) {
  const { data } = await supabase.from("profiles").select("*").eq("id", userId).maybeSingle();
  return data;
}

export async function loadBadges(userId: string) {
  const { data, error } = await supabase
    .from("user_badges")
    .select("id,earned_at,metadata,badge:badges(id,name,slug,description,icon_url)")
    .eq("user_id", userId)
    .order("earned_at", { ascending: false });
  if (error) console.error("Erreur badges:", error);
  return data || [];
}

export async function loadCertificates(userId: string) {
  const { data, error } = await supabase
    .from("certificates")
    .select("*")
    .eq("user_id", userId)
    .order("issued_at", { ascending: false });
  if (error) console.error("Erreur certificats:", error);
  return data || [];
}

export function formatDate(value: string | null | undefined) {
  if (!value) return "—";
  return new Date(value).toLocaleString("fr-FR", { dateStyle: "medium", timeStyle: "short" });
}
