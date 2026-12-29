const fs=require('fs')
const read=p=>fs.readFileSync(p,'utf8'), uri=(path,type)=>'data:'+type+';base64,'+fs.readFileSync(path).toString('base64')
const template=read('index.html')
const link=/<link rel="stylesheet" href="([\w-]+\.css)">/g
const style=[...template.matchAll(link)].map(([,file])=>read(file)).join('\n').replace(/assets\/[\w-]+\.woff2/g,path=>uri(path,'font/woff2'))
function bundle(css){
 return template.replace(link,'').replace('</head>',()=>'<style>'+css+'</style></head>')
 .replace(/<script src="([^"]+)"><\/script>/g,(_,f)=>'<script>'+read(f).replace(/assets\/(?:[\w-]+-line|xibei)\.svg/g,path=>uri(path,'image/svg+xml')).replace(/<\/script/gi,'<\\/script')+'</script>')+
 '\n<!--\n'+['assets/song-license.txt','assets/brush-license.txt','assets/geo-sources.md','assets/xibei.md','assets/book-map.md','assets/places.md','assets/streets.md','assets/today.md','assets/nation-data.md','assets/basin-data.md','assets/bashu.md','assets/lingnan.md','assets/bian.md','assets/horizons.md','assets/chapter-plates.md','assets/afar.md','assets/prose.md','assets/hearth.md','assets/tastes.md','assets/films.md','assets/vendor-streets.md','assets/city-data.md','assets/vendors.md'].map(read).join('\n').replace(/[ \t]+$/gm,'').replaceAll('--','—')+'\n-->'
}
fs.writeFileSync('江南食事.html',bundle(style))
fs.mkdirSync('output',{recursive:true})
fs.copyFileSync('江南食事.html','output/食游记·书影版.html')
const embed=style.replace(/@font-face[^}]*}/g,"").replace(/(\d+)s?vh/g,(_,v)=>Math.round(5.65*v)+'px')+
 '\n#folio{border-radius:var(--radius,6px);--head:52px} body{background:transparent} @media(max-width:690px){#folio{height:748px;--head:86px}}'
fs.writeFileSync('output/preview.html',bundle(embed))
