// Deni adaptation of BitChord's deadline / end-of-song sleep timer design.
export const SLEEP_PRESETS=[5,15,30,45,60];
export function remaining(deadline,now=Date.now()){return Math.max(0,deadline-now)}
export function countdown(ms){const t=Math.max(0,Math.ceil(ms/1000));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')}
export function sleepDue(state,now=Date.now(),ended=false,trackId=''){return Boolean((state.deadline!==null&&now>=state.deadline)||(ended&&state.afterTrack&&state.afterTrack===trackId))}
