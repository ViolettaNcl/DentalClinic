import {writeFileSync} from 'node:fs';

// Keep only authored scenario names and outcome metadata. Playwright's general
// JSON reporter may include call logs, input values, error strings and attachments.
export default class EvidenceReporter {
    constructor(){this.tests=[];}
    onTestEnd(test,result){
        const steps=[];
        const collect=nodes=>{
            for(const step of nodes||[]){
                if(step.category==='test.step')
                    steps.push({title:step.title,durationMs:step.duration>=0?step.duration:null,passed:step.duration>=0&&!step.error});
                collect(step.steps);
            }
        };
        collect(result.steps);
        this.tests.push({title:test.title,status:result.status,durationMs:result.duration,steps});
    }
    onEnd(result){
        const report={
            schemaVersion:1,
            scope:'Actual local Chromium and disposable SQL Server; synthetic accounts only',
            status:result.status,
            total:this.tests.length,
            passed:this.tests.filter(t=>t.status==='passed').length,
            tests:this.tests
        };
        writeFileSync('sql-lab-browser.json',JSON.stringify(report,null,2)+'\n');
        console.log('SQL_BROWSER_EVIDENCE '+JSON.stringify(report));
    }
}
