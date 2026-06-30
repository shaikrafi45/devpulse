// DevPulse Programmatic Web Audio Synthesizer

class AudioController {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.noiseSource = null;
    this.noiseGainNode = null;
    this.noiseType = 'off'; // 'off' | 'brown' | 'rain'
  }

  // Lazy initialization of AudioContext to satisfy browser security policies
  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.muted && this.noiseSource) {
      this.stopNoise();
    }
    return this.muted;
  }

  // Play a beautiful, resonant chime (dual-tone synthesizer)
  playChime(type = 'focus') {
    this.init();
    if (!this.ctx || this.muted) return;

    const now = this.ctx.currentTime;
    
    // Create nodes
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain1 = this.ctx.createGain();
    const gain2 = this.ctx.createGain();
    
    // Connect nodes
    osc1.connect(gain1);
    osc2.connect(gain2);
    gain1.connect(this.ctx.destination);
    gain2.connect(this.ctx.destination);

    if (type === 'focus') {
      // Warm rising major arpeggio/chime
      // First note: C5 (523.25 Hz)
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(523.25, now);
      gain1.gain.setValueAtTime(0, now);
      gain1.gain.linearRampToValueAtTime(0.3, now + 0.05);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
      
      osc1.start(now);
      osc1.stop(now + 1.25);

      // Second note: E5 (659.25 Hz) after 150ms
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(659.25, now + 0.15);
      gain2.gain.setValueAtTime(0, now);
      gain2.gain.setValueAtTime(0, now + 0.15);
      gain2.gain.linearRampToValueAtTime(0.3, now + 0.2);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 1.5);
      
      osc2.start(now + 0.15);
      osc2.stop(now + 1.55);
    } else {
      // Descending mellow break chime: G5 (783.99 Hz) to E5 (659.25 Hz)
      osc1.type = 'triangle'; // softer tone
      osc1.frequency.setValueAtTime(783.99, now);
      gain1.gain.setValueAtTime(0, now);
      gain1.gain.linearRampToValueAtTime(0.2, now + 0.08);
      gain1.gain.exponentialRampToValueAtTime(0.001, now + 1.0);
      
      osc1.start(now);
      osc1.stop(now + 1.05);

      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(659.25, now + 0.2);
      gain2.gain.setValueAtTime(0, now);
      gain2.gain.setValueAtTime(0, now + 0.2);
      gain2.gain.linearRampToValueAtTime(0.2, now + 0.28);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 1.4);
      
      osc2.start(now + 0.2);
      osc2.stop(now + 1.45);
    }
  }

  // Quick mechanical tick for button clicks
  playTick() {
    this.init();
    if (!this.ctx || this.muted) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1000, now);
    osc.frequency.exponentialRampToValueAtTime(150, now + 0.05);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.06);
  }

  // Generate background noise buffers
  _createBrownNoiseBuffer() {
    const sampleRate = this.ctx.sampleRate;
    const bufferSize = 2 * sampleRate;
    const buffer = this.ctx.createBuffer(1, bufferSize, sampleRate);
    const data = buffer.getChannelData(0);
    
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      // Brown noise formula: accumulate and decay
      data[i] = (lastOut + (0.02 * white)) / 1.02;
      lastOut = data[i];
      data[i] *= 3.5; // Gain compensation
    }
    return buffer;
  }

  setNoiseType(type) {
    this.init();
    if (!this.ctx) return;
    
    if (type === this.noiseType) return;
    
    this.stopNoise();
    this.noiseType = type;

    if (type === 'off' || this.muted) return;

    // Create noise source node
    this.noiseSource = this.ctx.createBufferSource();
    this.noiseSource.buffer = this._createBrownNoiseBuffer();
    this.noiseSource.loop = true;

    // Create a lowpass filter node to control noise profile
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    
    if (type === 'brown') {
      // Deep focus rumble
      filter.frequency.setValueAtTime(350, this.ctx.currentTime);
    } else if (type === 'rain') {
      // Brighter, dynamic rain sound
      filter.frequency.setValueAtTime(900, this.ctx.currentTime);
    }

    this.noiseGainNode = this.ctx.createGain();
    // Keep it extremely quiet and non-distracting
    this.noiseGainNode.gain.setValueAtTime(0.03, this.ctx.currentTime);

    // Chain: Source -> Filter -> Gain -> Output
    this.noiseSource.connect(filter);
    filter.connect(this.noiseGainNode);
    this.noiseGainNode.connect(this.ctx.destination);

    // Start playing with a smooth fade-in
    this.noiseGainNode.gain.setValueAtTime(0, this.ctx.currentTime);
    this.noiseGainNode.gain.linearRampToValueAtTime(0.04, this.ctx.currentTime + 1.0);
    this.noiseSource.start(0);
  }

  stopNoise() {
    if (this.noiseSource) {
      try {
        this.noiseSource.stop();
      } catch (e) {}
      this.noiseSource.disconnect();
      this.noiseSource = null;
    }
    if (this.noiseGainNode) {
      this.noiseGainNode.disconnect();
      this.noiseGainNode = null;
    }
    this.noiseType = 'off';
  }
}

const audio = new AudioController();
export default audio;
