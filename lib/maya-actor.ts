// Moves Maya. Each movement is a sheet of pictures, 8 to a row, drawn one at a time on a small canvas.
const W = 264, H = 440;
const CLIPS = { walk: { n: 20, fps: 25 }, stop: { n: 8, fps: 20 }, wave: { n: 24, fps: 15 }, idle: { n: 24, fps: 11 }, talk: { n: 32, fps: 14 } };
type Clip = keyof typeof CLIPS;
const FIRST: Clip[] = ["stop", "walk", "wave"], LATER: Clip[] = ["idle", "talk"];
// How far one full walk cycle and one stop carry her, as a share of her height. Keeps her feet from sliding.
const CYCLE = 0.41, HALT = 0.11;

export class Actor {
  x = 0;
  size = 240;
  calm: boolean;
  private box: HTMLElement;
  private pen: CanvasRenderingContext2D;
  private sheets: Partial<Record<Clip, HTMLImageElement>> = {};
  private job = 0;
  private frame = 0;
  private flipped = false;
  private talking = false;
  private wantsToTalk = false;
  private busy = false; // walking or waving: talking waits

  constructor(box: HTMLElement, canvas: HTMLCanvasElement, calm: boolean) {
    this.box = box;
    this.calm = calm;
    canvas.width = W;
    canvas.height = H;
    this.pen = canvas.getContext("2d")!;
  }
  get width() {
    return Math.round(this.size * 0.6);
  }
  /** False when the pictures could not be fetched. The chat then works without her figure. */
  get loaded() {
    return !!this.sheets.stop;
  }
  private async load(clips: Clip[]) {
    await Promise.all(
      clips.map(async (c) => {
        const img = new Image();
        img.src = `/img/maya/${c}.webp`;
        await img.decode();
        this.sheets[c] = img;
      }),
    );
  }
  /** Gets the first movements ready, then fetches the rest quietly. */
  async ready() {
    await this.load(this.calm ? ["stop"] : FIRST);
    if (!this.calm) this.load(LATER).catch(() => {});
  }
  private draw(clip: Clip, i: number) {
    const s = this.sheets[clip];
    if (!s) return;
    this.pen.setTransform(this.flipped ? -1 : 1, 0, 0, 1, this.flipped ? W : 0, 0);
    this.pen.clearRect(0, 0, W, H);
    this.pen.drawImage(s, (i % 8) * W, Math.floor(i / 8) * H, W, H, 0, 0, W, H);
    this.box.dataset.pose = `${clip}-${i}`;
  }
  place(x: number) {
    this.x = x;
    this.box.style.transform = `translate3d(${x}px,0,0)`;
  }
  /** Stands still, facing the visitor. */
  stand() {
    this.halt();
    this.flipped = false;
    this.draw("stop", 7);
  }
  halt() {
    this.job++;
    this.talking = this.wantsToTalk = this.busy = false;
    cancelAnimationFrame(this.frame);
  }
  // Runs `each(seconds)` on every frame until it returns true. Resolves to false if something else took over.
  private run(each: (t: number) => boolean) {
    cancelAnimationFrame(this.frame);
    const job = ++this.job, begin = performance.now();
    return new Promise<boolean>((done) => {
      const tick = (now: number) => {
        if (job !== this.job) return done(false);
        if (each(Math.max(0, now - begin) / 1000)) return done(true);
        this.frame = requestAnimationFrame(tick);
      };
      this.frame = requestAnimationFrame(tick);
    });
  }
  // Nothing else to do: talk if she was asked to meanwhile, otherwise stand and breathe.
  private rest() {
    this.busy = false;
    if (this.wantsToTalk) this.gesture();
    else this.idle();
  }
  /** Walks to x, turns to the visitor and stops. `pace` above 1 is brisker. */
  async walkTo(x: number, fromStanding = true, pace = 1) {
    this.talking = this.wantsToTalk = false;
    const from = this.x, d = Math.abs(x - from), dir = Math.sign(x - from);
    if (this.calm || d < 8 || !this.sheets.walk) {
      this.halt();
      this.place(x);
      this.stand();
      return true;
    }
    const s = CLIPS.stop, fps = CLIPS.walk.fps * pace, halt = s.n / s.fps / pace, cyc = CLIPS.walk.n / fps;
    this.busy = true;
    const ease = Math.min(HALT * this.size, d / 3), lead = fromStanding ? ease : 0, mid = d - ease - lead;
    const rounds = Math.max(1, Math.round(mid / (CYCLE * this.size))), t1 = fromStanding ? halt : 0, t2 = t1 + rounds * cyc;
    this.flipped = dir > 0;
    const ok = await this.run((t) => {
      if (t < t1) {
        this.draw("stop", s.n - 1 - Math.min(s.n - 1, Math.floor((t / halt) * s.n)));
        this.place(from + dir * lead * (t / t1) ** 1.6);
      } else if (t < t2) {
        this.draw("walk", Math.floor((t - t1) * fps) % CLIPS.walk.n);
        this.place(from + dir * (lead + (mid * (t - t1)) / (t2 - t1)));
      } else {
        const k = Math.min(1, (t - t2) / halt);
        this.draw("stop", Math.min(s.n - 1, Math.floor(k * s.n)));
        this.place(from + dir * (lead + mid + ease * (1 - (1 - k) ** 1.8)));
        return k >= 1;
      }
      return false;
    });
    if (!ok) return false;
    this.place(x);
    if (!this.flipped) {
      this.rest();
      return true;
    }
    // She walked to the right, so her picture was mirrored: fade to the normal one.
    const mirrored = () => { this.flipped = true; this.draw("stop", 7); };
    const faded = await this.run((t) => {
      const k = Math.min(1, t / 0.14);
      mirrored();
      this.box.style.setProperty("--fade", String(1 - k * 0.35));
      return k >= 1;
    });
    this.flipped = false;
    this.box.style.setProperty("--fade", "1");
    if (faded) {
      this.draw("stop", 7);
      this.rest();
    }
    return faded;
  }
  async wave() {
    if (this.calm || !this.sheets.wave) return true;
    const c = CLIPS.wave;
    this.busy = true;
    const done = await this.run((t) => {
      const i = Math.floor(t * c.fps);
      if (i < c.n) this.draw("wave", i);
      return i >= c.n;
    });
    if (done) this.rest();
    return done;
  }
  /** Breathes twice, then rests and only blinks now and then. */
  private idle() {
    if (this.calm || !this.sheets.idle) return;
    const c = CLIPS.idle;
    this.run((t) => {
      const i = Math.floor(t * c.fps);
      if (i < c.n * 2) this.draw("idle", i % c.n);
      else {
        const b = Math.floor((t % 4.2) * 20);
        this.draw("idle", b < 5 ? 13 + b : 0);
      }
      return false;
    });
  }
  /** Talks with her hands until told to stop, then finishes the gesture. */
  talk(on: boolean) {
    this.wantsToTalk = on;
    if (!on) this.talking = false;
    else if (!this.busy && !this.talking) this.gesture();
  }
  private gesture() {
    if (this.calm || !this.sheets.talk) return;
    const c = CLIPS.talk;
    let at = 0, last = 0;
    this.talking = true;
    this.run((t) => {
      at += (t - last) * c.fps * (this.talking ? 1 : 1.7);
      last = t;
      const i = Math.floor(at) % c.n;
      this.draw("talk", i);
      return !this.talking && (i === 0 || i === 15 || i === 16 || i === 31);
    }).then((done) => done && this.idle());
  }
}
