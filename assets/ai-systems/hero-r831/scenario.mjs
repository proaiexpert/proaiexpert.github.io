// A fictional, pre-authored input to a local playback, NEVER a generated permission.
export const recordedDecision=Object.freeze({kind:'external-approval',actor:'responsible-person',scope:'A3-DEMO-07',simulated:true});
export function receiptMatches(value){return value?.kind==='external-approval'&&value.actor==='responsible-person'&&value.scope==='A3-DEMO-07'&&value.simulated===true}
export class Scenario {
 constructor(clock,mode='recorded'){this.clock=clock;this.reset(mode);}
 reset(mode=this.mode){if(!['recorded','manual'].includes(mode))throw Error('Invalid demo mode');this.mode=mode;this.record=mode==='recorded'?recordedDecision:null;this.source='none';this.clock.reset();return this}
 // The time boundary only *reads* the supplied scenario record; absence still holds indefinitely.
 step(dt){this.clock.tick(dt);this.consume();return this}
 consume(){if(this.clock.phase!=='held'||!receiptMatches(this.record))return false;const ok=this.clock.authorize();if(ok)this.source=this.mode==='recorded'?'recorded':'manual';return ok}
 manual(){if(this.mode!=='manual'||this.clock.phase!=='held')return false;this.record={...recordedDecision};return this.consume()}
 nextStill(){const c=this.clock;if(!c.step())return false;
 // In reduced motion, still reader must see the held pose before the confirmed final.
 return true}
 confirmStill(){return this.mode==='manual'?this.manual():this.consume()}
}
