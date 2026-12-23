// Copyright ProAI Expert. Local demonstration only; this state has no network effects.
export class SceneClock {
  constructor(spec,{reduced=false}={}) {
    const {first,hold,finish,fps}=spec;
    if(!(first>=0&&hold>first&&finish>hold&&fps>0)) throw Error('Invalid scene clock');
    Object.assign(this,{spec,reduced});this.reset();
  }
  reset(){this.frame=this.spec.first;this.phase='intro';this.approved=false;this.paused=false;return this;}
  tick(seconds){
    if(!Number.isFinite(seconds)||seconds<=0||this.paused||this.reduced||!['intro','release'].includes(this.phase))return this;
    const lim=this.approved?this.spec.finish:this.spec.hold;
    this.frame=Math.min(lim,this.frame+seconds*this.spec.fps);
    if(this.frame===lim){this.phase=this.approved?'final':'held';this.paused=false}
    return this;
  }
  freeze(){if(this.phase==='intro'||this.phase==='release')this.paused=true;return this;}
  resume(){if(!this.reduced)this.paused=false;return this;}
  authorize(){if(this.phase!=='held'||this.approved)return false;
    this.approved=true;this.phase='release';this.paused=false;if(this.reduced){this.frame=this.spec.finish;this.phase='final'}return true}
  step(){if(!this.reduced||this.phase!=='intro')return false;
    const next=[...(this.spec.stills||[]),this.spec.hold].filter(v=>v>this.frame&&v<=this.spec.hold).sort((a,b)=>a-b)[0];
    if(next===undefined)return false;this.frame=next;if(next===this.spec.hold)this.phase='held';return true;}
  setReduced(value){this.reduced=!!value;if(value){this.paused=false;if(this.phase==='release'&&this.approved){this.frame=this.spec.finish;this.phase='final'}}return this}
}
export function direction(dx,dy){const x=Math.abs(dx),y=Math.abs(dy);if(Math.max(x,y)<7)return '';if(x>y*1.24)return 'x';if(y>x*.95)return 'y';return ''}
