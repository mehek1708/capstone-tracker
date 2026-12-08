const clamp=value=>Math.max(0,Math.min(1,value));
const smooth=value=>value*value*(3-2*value);
// Pure viewport progress makes the effect reversible and tied to the user's scroll.
export function scrollSceneFrame({top,bottom,height},viewport){
 if(viewport<=0||height<=0)return {opacity:1,blur:0,y:0};
 const enter=smooth(clamp((top-viewport*.60)/(viewport*.36)));
 // Long sections remain readable until their final visible portion exits.
 const exitRange=Math.min(height,viewport*.32);
 const exit=smooth(clamp(1-bottom/exitRange));
 const amount=Math.max(enter,exit);
 return {opacity:1-amount,blur:amount*5,y:enter*64-exit*22};
}
