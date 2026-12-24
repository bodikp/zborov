// Run in src. Never ship a failed run.
import {execFileSync} from 'node:child_process'
for(const check of ['lighting','level','fit','physics','camera','walk','trips','navigation']){
 console.log('Testing '+check)
 execFileSync(process.execPath,['--max-old-space-size=4096','checks/'+check+'.mjs'],{stdio:'inherit'})
}
