// What the site offers now. Checks read the list here, so that a product that
// joins or leaves the site needs no change of a number in a check.
const {join}=require('node:path')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
const load=file=>import(pathToFileURL(join(__dirname,'../assets/sage',file)))

exports.offered=async()=>{
 const {drawings}=await load('desk/families.js')
 const {products}=(await load('supply/index.js')).default
 assert(drawings.size>0,'the site offers no drawing')
 const groups=slug=>new Set(products[slug][2].map(([key])=>key.split('-')[0]).filter(key=>key!=='root')).size
 return {
  drawings:[...drawings],
  archived:Object.keys(products).filter(slug=>!drawings.has(slug)),
  has:slug=>drawings.has(slug),
  // A named example says which kind of drawing it stands for. Choose another
  // one of that kind when it leaves the site.
  examples:list=>{
   for(const slug of list)assert(drawings.has(slug),'example '+slug+' is no longer offered')
   return list
  },
  single:[...drawings].find(slug=>groups(slug)===1)
 }
}
