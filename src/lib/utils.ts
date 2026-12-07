export const cn=(...v:Array<string|false|null|undefined>)=>v.filter(Boolean).join(' ');
export const formatDate=(v:string)=>new Intl.DateTimeFormat('fr-FR',{dateStyle:'medium',timeStyle:'short'}).format(new Date(v));
export const publicIdPattern=/^TCC-UAM-\d{6}$/;
