// Keep these Image objects alive until the reader and the map can share them.
// Every source here is an embedded WebP. No external image blocks the page.
const firstDrawings=Object.values(openingPlates).map(plate=>{
 const img=new Image()
 img.decoding='sync'
 img.src=plate.url
 return img
})
