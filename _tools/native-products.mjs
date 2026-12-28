// Each entry owns both projections and the catalogue data for the same stable keys.
// Avoid reading an earlier revision of the art during the bulk rebuild.
import starlink from './starlink.mjs'
import studio from './mac-studio.mjs'
export const nativeProducts=new Map([starlink,studio].map(product=>[product.slug,product]))
