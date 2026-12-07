const KEY='tcc_uam_visitor_id';
export function getVisitorId(){let id=localStorage.getItem(KEY);if(!id){id=`VIS-${crypto.randomUUID().replaceAll('-','').slice(0,8).toUpperCase()}`;localStorage.setItem(KEY,id)}return id}
