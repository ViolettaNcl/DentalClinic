// Render only curated handbook diagrams; avoid runtime CDN loading.
const sources=[...document.querySelectorAll('.md-content .dc-mermaid-source')];
if(sources.length){
    try{
        const {default:mermaid}=await import('../vendor/mermaid/mermaid.esm.min.mjs');
        mermaid.initialize({startOnLoad:false,securityLevel:'strict',theme:'neutral',
            fontFamily:'system-ui, sans-serif',flowchart:{htmlLabels:false}});
        await document.fonts.ready;
        for(const [index,source] of sources.entries()){
            try{
                const {svg}=await mermaid.render('dc-diagram-'+index,source.textContent.trim());
                const figure=document.createElement('figure');
                figure.className='dc-mermaid';
                figure.dataset.rendered='true';
                figure.innerHTML=svg;
                source.replaceWith(figure);
            }catch(error){
                source.dataset.diagramError='true';
                console.error('Handbook diagram '+(index+1)+' failed:',error);
            }
        }
    }catch(error){
        for(const source of sources)source.dataset.diagramError='true';
        console.error('Local Mermaid runtime unavailable:',error);
    }
}
