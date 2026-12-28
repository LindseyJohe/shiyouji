const {shops}=require('./atlas-assets.cjs')
process.stdout.write(JSON.stringify(shops.map(({id,main,region,city,name,address,shortName,gcj,sources,route,brand,mode})=>
 ({id,main,region,city,name,address,shortName,gcj,sources,route,brand:brand?.brand,mode}))))
