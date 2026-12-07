// import {useEffect,useRef,useState} from 'react';import {Html5Qrcode} from 'html5-qrcode';import {supabase} from '../../lib/supabase';import {Section,Card,Button} from '../../components/ui/UI';
// export function ScannerPage(){const [msg,setMsg]=useState('');const [manual,setManual]=useState('');const started=useRef(false);useEffect(()=>{const scanner=new Html5Qrcode('tcc-qr-reader');scanner.start({facingMode:'environment'},{fps:10,qrbox:{width:260,height:260}},async text=>{if(started.current)return;started.current=true;await scanner.stop();await check(text)}).catch(()=>setMsg('Caméra indisponible. Utilisez la saisie manuelle.'));return()=>{if(scanner.isScanning)scanner.stop().catch(()=>{})}},[]);async function check(token:string){setMsg('Validation en cours...');const {data,error}=await supabase.rpc('check_in_participant',{p_qr_token:token,p_event_id:null,p_public_id:null,p_phone:null});setMsg(error?`Échec : ${error.message}`:'Présence enregistrée avec succès.')}return <Section title="Scanner de présence"><div className="grid gap-6 md:grid-cols-2"><Card><div id="tcc-qr-reader" className="overflow-hidden rounded-xl"/><p className="mt-4 text-sm text-gray-500">Présentez le QR d'inscription devant la caméra.</p></Card><Card><label className="text-sm font-semibold">Token QR manuel</label><input value={manual} onChange={e=>setManual(e.target.value)} className="mt-2 w-full rounded-xl border p-3 dark:border-gray-700 dark:bg-gray-900" placeholder="Collez le token"/><Button className="mt-3 w-full" onClick={()=>check(manual)} disabled={!manual}>Valider</Button>{msg&&<p className="mt-4 rounded-xl bg-gray-50 p-3 text-sm dark:bg-gray-800">{msg}</p>}</Card></div></Section>}

import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { supabase } from '../../lib/supabase';
import { Button, Card, Section } from '../../components/ui/UI';

export function ScannerPage() {
  const [msg, setMsg] = useState('');
  const [manual, setManual] = useState('');
  const started = useRef(false);
  const scannerRef = useRef<Html5Qrcode | null>(null);

  useEffect(() => {
    const scanner = new Html5Qrcode('tcc-qr-reader');
    scannerRef.current = scanner;

    scanner
      .start(
        { facingMode: 'environment' },
        {
          fps: 10,
          qrbox: {
            width: 260,
            height: 260,
          },
        },
        async (text) => {
          if (started.current) return;

          started.current = true;

          try {
            await scanner.stop();
          } catch {
            // Le scanner peut déjà être arrêté.
          }

          await check(text);
        },
        () => {
          // Les erreurs de lecture QR individuelles sont normales.
          // On ne les affiche donc pas à l'utilisateur.
        }
      )
      .catch(() => {
        setMsg(
          'Caméra indisponible. Utilisez la saisie manuelle du token QR.'
        );
      });

    return () => {
      if (scanner.isScanning) {
        scanner.stop().catch(() => {});
      }
    };
  }, []);

  async function check(token: string) {
    const cleanToken = token.trim();

    if (!cleanToken) {
      setMsg('Veuillez saisir ou scanner un token QR.');
      return;
    }

    setMsg('Validation en cours...');

    const { error } = await supabase.rpc('check_in_participant', {
      p_qr_token: cleanToken,
      p_event_id: null,
      p_public_id: null,
      p_phone: null,
    });

    if (error) {
      setMsg(`Échec : ${error.message}`);
      return;
    }

    setMsg('Présence enregistrée avec succès.');
    setManual('');
    started.current = false;
  }

  return (
    <Section title="Scanner de présence">
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <div
            id="tcc-qr-reader"
            className="overflow-hidden rounded-xl"
          />

          <p className="mt-4 text-sm text-gray-500">
            Présentez le QR d'inscription devant la caméra.
          </p>
        </Card>

        <Card>
          <label className="text-sm font-semibold">
            Token QR manuel
          </label>

          <input
            value={manual}
            onChange={(e) => setManual(e.target.value)}
            className="mt-2 w-full rounded-xl border p-3 dark:border-gray-700 dark:bg-gray-900"
            placeholder="Collez le token QR"
          />

          <Button
            className="mt-3 w-full"
            onClick={() => check(manual)}
            disabled={!manual.trim()}
          >
            Valider
          </Button>

          {msg && (
            <p className="mt-4 rounded-xl bg-gray-50 p-3 text-sm dark:bg-gray-800">
              {msg}
            </p>
          )}
        </Card>
      </div>
    </Section>
  );
}