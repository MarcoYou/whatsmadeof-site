// Parts that were regrouped. A saved link or a favourite of the old place
// opens the entry that holds the part now. An old key is never used again.
const studio={'L7-0':'L1-7',L3:'L7-2',L4:'L7-2',L5:'L7-2'}
for(const key of ['L2-0','L2-1','L2-4','L3-4','L3-5','L4-1','L4-2','L5-0'])studio[key]='L7-2'
for(const key of ['L0','L0-0','L0-1','L0-2','L1-1','L1-2','L1-3','L1-4','L1-5','L2','L2-2','L2-3','L2-5','L3-0','L3-1','L3-2','L3-3','L3-6',
 'L4-0','L4-3','L4-4','L4-5','L4-6','L4-7','L5-1','L5-2','L5-3','L5-4','L6-0'])studio[key]='L7-3'
export const moved={'ai-mac-studio':studio}
export const movedKey=(slug,key)=>Object.hasOwn(moved,slug)&&Object.hasOwn(moved[slug],key)?moved[slug][key]:key
export const movedRoute=(slug,route)=>Object.hasOwn(moved,slug)?route.replace(/(^|\/)(L\d+(?:-\d+)?)(?=\/|$)/,(all,start,key)=>start+movedKey(slug,key)):route
export const movedPart=value=>{const [slug,key]=value.split('/');return key?slug+'/'+movedKey(slug,key):value}
