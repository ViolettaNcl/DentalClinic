import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';

export function renderVisionChart(report){
    const series=[
        {key:'mlp',label:'Frozen MLP',color:'#f5d99b',dash:'none',marker:'circle'},
        {key:'globalThreshold',label:'Global threshold',color:'#83e1d0',dash:'10 6',marker:'square'},
        {key:'otsu',label:'Otsu',color:'#f0a8a2',dash:'3 5',marker:'diamond'}
    ];
    const levels=[0,20,40,60];
    if(!Array.isArray(report.byNoise)||report.byNoise.length!==4||report.byNoise.some((g,i)=>g.noise!==levels[i]))throw new RangeError('Unexpected noise levels');
    const points=series.map(s=>({...s,values:report.byNoise.map(g=>{
        const v=g.methods?.[s.key]?.micro?.iou;
        if(!Number.isFinite(v)||v<0||v>1)throw new RangeError('Invalid IoU value');
        return v;
    })}));
    const x=i=>110+i*235,y=v=>370-v*240;
    const fmt=v=>v.toFixed(2);
    const out=[
        '<svg xmlns="http://www.w3.org/2000/svg" width="920" height="470" viewBox="0 0 920 470" role="img" aria-labelledby="chart-title chart-desc">',
        '<title id="chart-title">Synthetic segmentation robustness by noise amplitude</title>',
        '<desc id="chart-desc">Micro intersection over union, zero to one. '+points.map(s=>s.label+': '+s.values.map(v=>v.toFixed(4)).join(', ')).join('; ')+'. Synthetic paired conditions only; not clinical evidence.</desc>',
        '<rect width="920" height="470" rx="18" fill="#082820"/>',
        '<rect x="1" y="1" width="918" height="468" rx="17" fill="none" stroke="#b89961"/>',
        '<g font-family="system-ui,Segoe UI,sans-serif">',
        '<text x="34" y="43" fill="#f9f3e5" font-size="24" font-weight="650">Segmentation under synthetic noise</text>',
        '<text x="34" y="69" fill="#bad5c9" font-size="14">12 disjoint holdout seeds × 4 paired noise amplitudes · micro IoU</text>'
    ];
    points.forEach((s,i)=>{
        const lx=36+i*285;
        out.push('<path d="M'+lx+' 100 h34" stroke="'+s.color+'" stroke-width="3" stroke-dasharray="'+s.dash+'"/>');
        out.push('<text x="'+(lx+43)+'" y="105" fill="#f9f3e5" font-size="14">'+s.label+'</text>');
    });
    for(let i=0;i<=5;i++){
        const v=i/5,yy=y(v);
        out.push('<path d="M110 '+yy+' H815" stroke="#34564b" stroke-width="1"/>');
        out.push('<text x="96" y="'+(yy+5)+'" text-anchor="end" fill="#bad5c9" font-size="13">'+v.toFixed(1)+'</text>');
    }
    out.push('<text x="24" y="253" transform="rotate(-90 24 253)" text-anchor="middle" fill="#bad5c9" font-size="14">Micro IoU</text>');
    for(let i=0;i<levels.length;i++){
        out.push('<path d="M'+x(i)+' 130 V370" stroke="#24483d" stroke-width="1" stroke-dasharray="3 5"/>');
        out.push('<text x="'+x(i)+'" y="395" text-anchor="middle" fill="#bad5c9" font-size="14">'+levels[i]+'</text>');
    }
    for(const s of points){
        const d=s.values.map((v,i)=>(i?'L':'M')+x(i)+' '+fmt(y(v))).join(' ');
        out.push('<path d="'+d+'" stroke="'+s.color+'" stroke-width="3.5" stroke-dasharray="'+s.dash+'" fill="none" stroke-linejoin="round"/>');
        s.values.forEach((v,i)=>{
            const cx=x(i),cy=fmt(y(v));
            if(s.marker==='circle')out.push('<circle cx="'+cx+'" cy="'+cy+'" r="5" fill="'+s.color+'" stroke="#082820" stroke-width="1.5"/>');
            else if(s.marker==='square')out.push('<rect x="'+(cx-5)+'" y="'+fmt(y(v)-5)+'" width="10" height="10" fill="'+s.color+'" stroke="#082820" stroke-width="1.5"/>');
            else out.push('<path d="M'+cx+' '+fmt(y(v)-6)+' l6 6 -6 6 -6 -6 Z" fill="'+s.color+'" stroke="#082820" stroke-width="1.5"/>');
        });
        out.push('<text x="835" y="'+fmt(y(s.values.at(-1))+5)+'" fill="'+s.color+'" font-size="13" font-weight="650">'+(s.values.at(-1)*100).toFixed(1)+'%</text>');
    }
    out.push('<text x="462" y="424" text-anchor="middle" fill="#bad5c9" font-size="14">Generator noise amplitude</text>');
    out.push('<text x="34" y="450" fill="#bad5c9" font-size="12">Synthetic research only · no clinical validation · y-axis 0–1</text></g></svg>');
    return out.join('\n')+'\n';
}

if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
    const [mode,input,output]=process.argv.slice(2);
    if(!['--write','--check'].includes(mode)||!input||!output){console.error('Usage: node scripts/render-vision-research-chart.mjs --write|--check report.json chart.svg');process.exitCode=1;}
    else{try{const chart=renderVisionChart(JSON.parse(readFileSync(input,'utf8')));if(mode==='--write')writeFileSync(output,chart);else{assert.equal(readFileSync(output,'utf8'),chart);console.log('Research chart reproduced.');}}catch(error){console.error(error.message);process.exitCode=1;}}
}
