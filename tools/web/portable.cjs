// A small local fallback for a reader who cannot reach the host at all.
// Embed the navigation codes and the small illustrations. Only fine map sheets,
// full-sized illustrations and opt-in type are fetched from the original site.
const path=require('node:path')
const fs=require('node:fs')
const assert=require('node:assert/strict')
const docs=path.resolve(process.argv[2]||'docs')
const output=path.resolve(process.argv[3]||'output/食游记·整屏修订版.html')
assert(output!==path.join(docs,'index.html'))
const home='https://shiyouji.lindseyhe.top/'
const codes=new Set()
let page=fs.readFileSync(path.join(docs,'index.html'),'utf8')
page=page.replace(/\b(?:addresses|assets|codes|detail|regions|streets|terrain)\/[\w-]+\.[a-f0-9]{12}\.(?:svg|json|png|woff2)\b/g,file=>{
 const source=path.join(docs,file)
 assert(fs.statSync(source).isFile(),file)
 if(!file.startsWith('codes/'))return home+file
 codes.add(file)
 return 'data:image/png;base64,'+fs.readFileSync(source).toString('base64')
})
assert.equal(codes.size,63)
const extra=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../../assets/pocket-plates.json'),'utf8'))
const anchor=/^const openingPlates=(.*)$/m
const prints=JSON.parse(page.match(anchor)[1])
assert.equal(Object.keys(prints).length,13)
for(const [id,drawing] of Object.entries(extra)){
 assert(prints[id]&&drawing.url.startsWith('data:image/webp;base64,'))
 prints[id]=drawing
}
page=page.replace(anchor,()=>'const openingPlates='+JSON.stringify(prints))
page=page.replace('href="sources.txt"','href="'+home+'sources.txt"')
fs.mkdirSync(path.dirname(output),{recursive:true})
fs.writeFileSync(output,page)
console.log('Portable HTML',Buffer.byteLength(page),'bytes,',codes.size,'QR codes')
