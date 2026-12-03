// counts what the page does with audio, so the test can read it back
window.starts = []; window.ctxMade = 0;
const st = AudioBufferSourceNode.prototype.start;
AudioBufferSourceNode.prototype.start = function (w, off) { window.starts.push(Number((off ?? 0).toFixed(3))); return st.call(this, w, off); };
const Real = window.AudioContext;
window.AudioContext = class extends Real { constructor(...a) { super(...a); window.ctxMade++; } };
