// makes quiet songs louder than 100%, the volume slider cant do that
let context;
let gain;

// on iphone this would stop the music when the screen locks, so its off there
function isIphone() {
    return /iPhone|iPad|iPod/.test(navigator.userAgent)
        || (navigator.userAgent.includes('Mac') && navigator.maxTouchPoints > 1);
}

function setup(audio) {
    context = new AudioContext();
    gain = context.createGain();

    // stops loud parts from distorting
    const limiter = context.createDynamicsCompressor();
    limiter.threshold.value = -1;
    limiter.knee.value = 0;
    limiter.ratio.value = 20;
    limiter.attack.value = 0.002;
    limiter.release.value = 0.1;

    context.createMediaElementSource(audio).connect(gain).connect(limiter).connect(context.destination);
}

// decibels: 0 is normal, 6 is twice as strong. seconds: how slowly it changes
export function setBoost(audio, decibels, seconds = 0) {
    if (!context) {
        if (decibels === 0 || isIphone()) return;
        setup(audio);
    }
    if (context.state === 'suspended') context.resume();

    const value = 10 ** (decibels / 20);
    const now = context.currentTime;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(gain.gain.value, now);
    gain.gain.linearRampToValueAtTime(value, now + seconds);
}
