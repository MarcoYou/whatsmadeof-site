// Each entry owns both projections and the catalogue data for the same stable keys.
// Avoid reading an earlier revision of the art during the bulk rebuild.
import starlink from './starlink.mjs'
import studio from './mac-studio.mjs'
import ioniq5 from './ioniq5.mjs'
export const nativeProducts=new Map([starlink,studio,ioniq5].map(product=>[product.slug,product]))
