// Derive each preview from the exact closed sheet used in the explorer.
import {createRequire} from 'node:module'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {thumbnail} from './assembled-thumbs.mjs'
import {layouts,phoneDrawing} from '../assets/sage/desk/phone-geometry.js'
const {chromium}=createRequire(import.meta.url)('playwright')
const root=new URL('../assets/sage/phones/',import.meta.url)
const check=process.argv.includes('--check')
if(!check)mkdirSync(root,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']})
try{
 const page=await browser.newPage()
 for(const id of Object.keys(layouts)){
  const image=await thumbnail(page,phoneDrawing(id))
  const file=new URL(id+'.webp',root)
  if(!check)writeFileSync(file,image)
  else if(!image.equals(readFileSync(file)))throw Error(id+' preview out of date')
  console.log(id,image.length)
 }
}finally{await browser.close()}
