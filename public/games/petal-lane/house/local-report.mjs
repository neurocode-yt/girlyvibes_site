// Only loaded on opt-in test links. Export exactly the visible snapshot.
export function saveReport(text,name){
  const url=URL.createObjectURL(new Blob([text],{type:'application/json'}));
  const link=document.createElement('a');
  link.href=url;link.download=name;
  document.body.append(link);
  try{link.click()}finally{
    link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
  }
}
