// Apply only a reversible UI projection. Never announce success before the server.
export async function optimisticUpdate({apply,request,rollback}){
 const previous=apply();
 try{return await request();}
 catch(error){rollback(previous);throw error;}
}
