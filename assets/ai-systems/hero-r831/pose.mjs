// Absolute sampling of the source clip; a terminal render, resize or new
// viewing angle must never rewind the mechanism (AnimationMixer.setTime
// restarts a previously clamped action at t=0 on the next evaluation).
export function sampleNative(action,mixer,seconds,duration){action.paused=true;action.time=Math.max(0,Math.min(duration,seconds));mixer.update(0);}
