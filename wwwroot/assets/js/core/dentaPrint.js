// Explicit user-invoked browser print/PDF. No network, downloads, storage or HTML injection.
export function printDentaReport({title,note,lines},doc=document,win=window){
 const prior=doc.querySelector('.denta-print-sheet');prior?.remove();
 const sheet=doc.createElement('article');sheet.className='denta-print-sheet';
 const h=doc.createElement('h1');h.textContent=title;
 const p=doc.createElement('p');p.textContent=note;
 const list=doc.createElement('ol');
 for(const line of lines.slice(0,250)){const item=doc.createElement('li');item.textContent=String(line);list.append(item);}
 sheet.append(h,p,list);doc.body.append(sheet);doc.body.classList.add('denta-printing');
 const cleanup=()=>{sheet.remove();if(!doc.querySelector('.denta-print-sheet'))doc.body.classList.remove('denta-printing');};
 win.addEventListener('afterprint',cleanup,{once:true});
 try{win.print();}catch(e){cleanup();throw e;}
}
