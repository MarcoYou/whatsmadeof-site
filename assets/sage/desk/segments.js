// Keep the track mounted when updating the content below it. Sage owns the
// thumb, easing, duration, focus ring and reduced-motion policy in .kit-seg.
// All names, labels and icons here are static UI strings, never product data.
export function segment({className,label,name,options,selected,iconOnly=false,repeat=false}){
 const initial=repeat?';--i:'+options.findIndex(item=>item.value===selected):''
 const track=`class="kit-seg ${className}" style="--n:${options.length}${initial}"`
 const items=options.map(({value,label,icon,title=label})=>{
  const mark=icon?`<i class="kit-icon" data-icon="${icon}" aria-hidden="true"></i>`:''
  const body=mark+(iconOnly?'':label)
  const attrs=`value="${value}" aria-label="${label}"`
  // A repeated press can cycle grid density. Native radios do not emit
  // another change when the user activates an already checked option.
  if(repeat)return `<button type="button" data-${name}="${value}" ${attrs} title="${title}" aria-pressed="${value===selected}">${body}</button>`
  return `<label title="${title}"><input type="radio" name="${name}" ${attrs}${value===selected?' checked':''}>${body}</label>`
 }).join('')
 if(repeat)return `<div ${track} role="group" aria-label="${label}">${items}</div>`
 return `<fieldset ${track}><legend class="kit-hide">${label}</legend>${items}</fieldset>`
}

// Synchronize a restored route without dispatching another user action.
export function selectSegment(track,value){
 const items=track.querySelectorAll('input,button')
 const index=Array.from(items).findIndex(el=>el.value===value)
 if(index<0)return
 if(items[index].type==='radio')items[index].checked=true
 else{
  items.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)))
  track.style.setProperty('--i',index)
 }
}

// Let expensive first-time setup run after the real thumb finishes. A
// reversal replaces the active transition. Reduced motion creates none.
export async function segmentSettled(track){
 while(track.isConnected){
  const slide=track.getAnimations({subtree:true}).find(a=>a.transitionProperty==='transform'&&a.playState==='running')
  if(!slide)return
  await slide.finished.catch(()=>{})
 }
}
