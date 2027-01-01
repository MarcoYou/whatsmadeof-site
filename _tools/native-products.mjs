// Each entry owns both projections and the catalogue data for the same stable keys.
// Avoid reading an earlier revision of the art during the bulk rebuild.
import starlink from './starlink.mjs'
import studio from './mac-studio.mjs'
import ioniq5 from './ioniq5.mjs'
import lng174k from './lng-174k.mjs'
export const nativeProducts=new Map([starlink,studio,ioniq5,lng174k].map(product=>[product.slug,product]))
