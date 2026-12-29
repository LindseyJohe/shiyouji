// Install by stable URL. The browser checks the worker for a new release on
// navigation. Its revision is derived from the actual final HTML bytes.
const {createHash}=require('node:crypto')
const fs=require('node:fs')
const path=require('node:path')
module.exports=function worker(target,html){
 const digest=createHash('sha256').update(html).digest('hex')
 const list=fs.readdirSync(target,{recursive:true})
  .filter(file=>/\.[a-f0-9]{12}\.(json|png|svg|woff2|webp)$/.test(file)&&html.includes(file)).sort()
 const code=fs.readFileSync(path.join(__dirname,'worker.js'),'utf8')
 return 'const BUILD='+JSON.stringify(digest)+'\nconst FILES='+JSON.stringify(list)+'\n'+code
}
