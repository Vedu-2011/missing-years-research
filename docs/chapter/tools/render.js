const fs=require('fs');const path=require('path');
const md=require('/tmp/ia9md/node_modules/markdown-it')({html:false,typographer:false}).use(require('/tmp/ia9md/node_modules/markdown-it-footnote'));
const [src,out,small]=process.argv.slice(2);
const body=md.render(fs.readFileSync(src,'utf8'));
const fs_=small?'9.6pt':'11pt';
const css=`@page{size:Letter;margin:${small?'0.6in':'0.9in'}}
body{font-family:Georgia,'Times New Roman',serif;font-size:${fs_};line-height:1.45;color:#1d1d1f;max-width:none}
h1{font-size:${small?'16pt':'20pt'};line-height:1.2;margin:0 0 .4em}h2{font-size:${small?'12pt':'14pt'};margin:1.1em 0 .35em}h3{font-size:12pt;margin:1em 0 .3em}
p{margin:.45em 0}table{border-collapse:collapse;width:100%;margin:.6em 0;font-size:${small?'8.4pt':'9.5pt'};page-break-inside:avoid}
th{background:#ece8e1;text-align:left}th,td{padding:4px 6px;vertical-align:top}tr:nth-child(even) td{background:#f7f5f1}
hr{border:0;height:0;margin:1em 0}.footnotes{font-size:9pt}.footnotes-sep{display:none}a{color:#2b4a7a;word-break:break-all}
em{color:#333}li{margin:.2em 0}`;
fs.writeFileSync(out,`<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${body}</body></html>`);
