import {useEffect,useState,ReactNode} from 'react';
import {Navigate} from 'react-router-dom';
import {supabase} from '../lib/supabase';

function PermissionGuard({children, allowedRoles}:{children:ReactNode;allowedRoles:string[]}) {
  const [state,setState]=useState<'loading'|'ok'|'no'>('loading');
  useEffect(()=>{
    let active=true;
    (async()=>{
      for (const role of allowedRoles) {
        const {data,error}=await supabase.rpc('has_role',{p_role:role});
        if (!error && data) { if(active)setState('ok'); return; }
      }
      if(active)setState('no');
    })();
    return()=>{active=false};
  },[allowedRoles.join('|')]);
  if(state==='loading')return <div className="p-12 text-center">Vérification des permissions...</div>;
  return state==='ok'?<>{children}</>:<Navigate to="/connexion" replace/>;
}

export function RequireAuth({children}:{children:ReactNode}) {
  const [state,setState]=useState<'loading'|'ok'|'no'>('loading');
  useEffect(()=>{supabase.auth.getUser().then(({data})=>setState(data.user?'ok':'no'))},[]);
  if(state==='loading')return <div className="p-12 text-center">Chargement...</div>;
  return state==='ok'?<>{children}</>:<Navigate to="/connexion" replace/>;
}

export function AdminGuard({children}:{children:ReactNode}) {
  return <PermissionGuard allowedRoles={['super_admin','admin','lead']} children={children}/>;
}

export function ScannerGuard({children}:{children:ReactNode}) {
  return <PermissionGuard allowedRoles={['super_admin','admin','lead','scanner','event_manager']} children={children}/>;
}
