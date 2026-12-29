// Default to the installed Chrome. Run the same offline checks with
// ATLAS_BROWSER=webkit when the Playwright WebKit build is available.
const {chromium,webkit}=require('playwright')
module.exports=()=>{
 const name=process.env.ATLAS_BROWSER||'chrome'
 if(name==='chrome')return chromium.launch({channel:'chrome'})
 if(name==='webkit')return webkit.launch()
 throw new Error('Unknown ATLAS_BROWSER '+name)
}

// WebKit blocks even file: navigation in Playwright's offline mode. Keep file:
// available and reject every HTTP(S) request before it can reach the network.
module.exports.offlinePage=async(browser,options)=>{
 const webkit=browser.browserType().name()==='webkit'
 const p=await browser.newPage({...options,offline:!webkit})
 if(webkit)await p.context().route(/^https?:/i,r=>r.abort('internetdisconnected'))
 return p
}
