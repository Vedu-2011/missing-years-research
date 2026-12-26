const {chromium}=require(process.env.PLAYWRIGHT_MOD || 'playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const D=process.argv[2];
for(const [f,o] of [['chapter','CHAPTER'],['paper','PAPER-4PAGE']]){await p.goto('file:///tmp/ia9tools/'+f+'.html');await p.pdf({path:D+'/'+o+'.pdf',format:'Letter',preferCSSPageSize:true});}
await b.close();})();
