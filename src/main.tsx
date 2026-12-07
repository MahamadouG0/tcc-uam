import React,{useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {QueryClient,QueryClientProvider} from '@tanstack/react-query';
import {BrowserRouter} from 'react-router-dom';
import {supabase} from './lib/supabase'; import './index.css';
import {App} from './app/App'; import {getVisitorId} from './lib/anonymous';
function Bootstrap(){const [ready,setReady]=useState(false);useEffect(()=>{getVisitorId();supabase.auth.getSession().finally(()=>setReady(true))},[]);if(!ready)return <div className="min-h-screen grid place-items-center"><div className="animate-pulse font-bold text-tcc-pink">TCC-UAM</div></div>;return <App/>}
createRoot(document.getElementById('root')!).render(<React.StrictMode><QueryClientProvider client={new QueryClient()}><BrowserRouter><Bootstrap/></BrowserRouter></QueryClientProvider></React.StrictMode>);
