import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { CalendarDays, CheckCircle2, IdCard, MapPin, UserRound } from 'lucide-react';
import { Card, Button, Section } from '../../components/ui/UI';
import { supabase } from '../../lib/supabase';
import { formatDate, fullName } from '../../features/registrations/registration.service';

export function ScannerPage() {
  const [msg, setMsg] = useState('');
  const [manual, setManual] = useState('');
  const [scanned, setScanned] = useState<any | null>(null);
  const [processing, setProcessing] = useState(false);
  const started = useRef(false);

  useEffect(() => {
    const scanner = new Html5Qrcode('tcc-qr-reader');

    scanner
      .start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 260, height: 260 } },
        async (text) => {
          if (started.current || processing) return;
          started.current = true;
          try {
            await scanner.stop();
          } catch {
            // Le scanner peut déjà être arrêté.
          }
          await check(text);
        },
        () => {
          // Les erreurs image par image sont normales.
        },
      )
      .catch(() => {
        setMsg('Caméra indisponible. Vérifiez les permissions ou utilisez la saisie manuelle.');
      });

    return () => {
      if (scanner.isScanning) scanner.stop().catch(() => {});
    };
  }, []);

  async function check(token: string) {
    const cleanToken = token.trim();
    if (!cleanToken) {
      setMsg('Veuillez fournir un token QR.');
      return;
    }

    setProcessing(true);
    setScanned(null);
    setMsg('Lecture du ticket en cours...');

    const { data: resolved, error: resolveError } = await supabase.rpc('resolve_registration_qr', {
      p_qr_token: cleanToken,
    });

    if (resolveError || !resolved?.length) {
      setMsg(resolveError?.message || 'QR invalide ou inscription introuvable.');
      setProcessing(false);
      started.current = false;
      return;
    }

    const ticket = resolved[0];
    const { data: member } = await supabase
      .from('profiles')
      .select('display_name,first_name,last_name,public_id,avatar_url')
      .eq('id', ticket.user_id)
      .maybeSingle();

    setScanned({ ...ticket, member });
    setMsg('Ticket reconnu. Validation de la présence...');

    const { data: checkedIn, error } = await supabase.rpc('check_in_registration', {
      p_qr_token: cleanToken,
      p_content_type: null,
      p_content_id: null,
      p_public_id: null,
      p_phone: null,
    });

    if (error) {
      setMsg(error.message === 'ALREADY_CHECKED_IN'
        ? 'Cette inscription a déjà été enregistrée comme présente.'
        : `Échec du contrôle : ${error.message}`);
      setProcessing(false);
      started.current = false;
      return;
    }

    setScanned((current: any) => ({ ...current, checkIn: checkedIn }));
    setMsg('Présence enregistrée avec succès.');
    setProcessing(false);
  }

  return (
    <Section title="Scanner de présence">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(320px,420px)]">
        <Card>
          <div id="tcc-qr-reader" className="min-h-[280px] overflow-hidden rounded-xl" />
          <p className="mt-4 text-sm text-gray-500">
            Scannez le QR du ticket d'inscription. Les événements et les formations utilisent désormais le même contrôle.
          </p>
        </Card>

        <Card>
          <label className="text-sm font-semibold">Contrôle manuel</label>
          <input
            value={manual}
            onChange={(e) => setManual(e.target.value)}
            className="mt-2 w-full rounded-xl border p-3 dark:border-gray-700 dark:bg-gray-900"
            placeholder="Collez le token QR"
          />
          <Button
            className="mt-3 w-full"
            onClick={() => check(manual)}
            disabled={!manual.trim() || processing}
          >
            {processing ? 'Validation...' : 'Valider le ticket'}
          </Button>

          {msg && (
            <p className="mt-4 rounded-xl bg-gray-50 p-3 text-sm dark:bg-gray-800">
              {msg}
            </p>
          )}

          {scanned && (
            <div className="mt-5 rounded-2xl border border-gray-200 p-4 dark:border-gray-700">
              <div className="flex items-start gap-3">
                {scanned.member?.avatar_url ? (
                  <img src={scanned.member.avatar_url} alt={fullName(scanned.member)} className="h-14 w-14 rounded-xl object-cover" />
                ) : (
                  <div className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-cyan-50 text-cyan-700 dark:bg-cyan-950/30 dark:text-cyan-300">
                    <UserRound size={25} />
                  </div>
                )}
                <div className="min-w-0">
                  <p className="break-words font-black">{fullName(scanned.member)}</p>
                  <p className="mt-1 break-all font-mono text-xs text-gray-500">{scanned.member?.public_id || '—'}</p>
                </div>
              </div>

              <div className="mt-4 space-y-3 text-sm">
                <p className="font-semibold">{scanned.title}</p>
                <p className="text-xs font-semibold uppercase tracking-wide text-tcc-pink">
                  {scanned.content_type === 'training' ? 'Formation' : 'Événement'}
                </p>
                <div><IdCard className="mr-2 inline" size={15} />{scanned.registration_code || '—'}</div>
                <div><CalendarDays className="mr-2 inline" size={15} />{formatDate(scanned.registered_at)}</div>
                {scanned.member?.city && <div><MapPin className="mr-2 inline" size={15} />{scanned.member.city}</div>}
              </div>

              {scanned.checkIn && (
                <div className="mt-4 rounded-xl bg-green-50 p-3 text-sm text-green-800 dark:bg-green-950/30 dark:text-green-300">
                  <CheckCircle2 className="mr-2 inline" size={16} />Présence enregistrée
                </div>
              )}
            </div>
          )}
        </Card>
      </div>
    </Section>
  );
}
