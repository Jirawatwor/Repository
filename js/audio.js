/**
 * ระบบเสียงดนตรีกล่องดนตรี (Music Box) เบา ๆ และเสียงเอฟเฟกต์
 * ใช้ Web Audio API ทำงานได้ทันทีบน iPhone/Android โดยไม่ต้องพึ่งไฟล์ MP3 ภายนอก
 */
class RomanticAudio {
  constructor() {
    this.ctx = null;
    this.isPlaying = false;
    this.intervalId = null;
    this.noteIndex = 0;
    // ทำนองเพลงหวาน ๆ สไตล์กล่องดนตรี (C Major / F Major)
    this.melody = [
      523.25, 659.25, 783.99, 659.25, // C5 E5 G5 E5
      587.33, 698.46, 880.00, 698.46, // D5 F5 A5 F5
      523.25, 659.25, 783.99, 1046.50, // C5 E5 G5 C6
      987.77, 783.99, 659.25, 587.33  // B5 G5 E5 D5
    ];
  }

  init() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioContext();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  playTone(freq, duration = 0.6, volume = 0.04) {
    if (!this.ctx || !this.isPlaying) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

    gain.gain.setValueAtTime(0.001, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(volume, this.ctx.currentTime + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  playPop() {
    this.init();
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(600, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(950, this.ctx.currentTime + 0.12);
    gain.gain.setValueAtTime(0.08, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.12);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.12);
  }

  toggle() {
    this.init();
    this.isPlaying = !this.isPlaying;
    if (this.isPlaying) {
      this.startLoop();
    } else {
      this.stopLoop();
    }
    return this.isPlaying;
  }

  startLoop() {
    if (this.intervalId) clearInterval(this.intervalId);
    this.playTone(this.melody[this.noteIndex], 0.7);
    this.noteIndex = (this.noteIndex + 1) % this.melody.length;
    this.intervalId = setInterval(() => {
      this.playTone(this.melody[this.noteIndex], 0.7);
      this.noteIndex = (this.noteIndex + 1) % this.melody.length;
    }, 650);
  }

  stopLoop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }
}

const soundFX = new RomanticAudio();