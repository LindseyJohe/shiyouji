// Default to the installed Chrome. Run the same offline checks with
// ATLAS_BROWSER=webkit when the Playwright WebKit build is available.
const {chromium,webkit}=require('playwright')
module.exports=()=>{
 const name=process.env.ATLAS_BROWSER||'chrome'
 if(name==='chrome')return chromium.launch({channel:'chrome'})
 if(name==='webkit')return webkit.launch()
 throw new Error('Unknown ATLAS_BROWSER '+name)
}
