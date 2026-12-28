// Read the same manuscript order as index.html. These scripts only define data.
global.window=global
const fs=require('node:fs')
const html=fs.readFileSync(__dirname+'/../index.html','utf8')
window.VENDORS={}
for(const [_,name] of html.matchAll(/<script src="(assets\/[^"]+\.js)"/g)){
 if(/^assets\/(water|relief|classics|poems|guides|book-map|nation-data|basin-data|places|city-data|route-qr)\.js$/.test(name))continue
 require('../'+name)
}
module.exports={readings:[...window.WEST,...window.EAST,...window.AFAR],shops:require('../shops.js')()}
