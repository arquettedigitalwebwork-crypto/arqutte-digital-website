// Moves Maya. Each movement is a sheet of pictures, 8 to a row, drawn one at a time on a small canvas.
const W = 264, H = 440;
// `stop` holds two endings: one for each foot she can arrive on.
const CLIPS = { start: { n: 10, fps: 20 }, walk: { n: 24, fps: 24 }, stop: { n: 12, fps: 20 }, greet: { n: 28, fps: 14 }, idle: { n: 24, fps: 9 }, talk: { n: 56, fps: 12 } };
const STILL = 11; // the picture in `stop` where she stands facing the visitor
const PAUSES = [0, 23, 24, 55]; // pictures in `talk` where her hands are down
type Clip = keyof typeof CLIPS;
const FIRST: Clip[] = ["stop", "walk", "greet"], LATER: Clip[] = ["idle", "start", "talk"];
// How far one full walk cycle and one stop carry her, as a share of her height. Keeps her feet from sliding.
const CYCLE = 0.812, HALT = 0.27, SET_OFF = 0.17;

export class Actor {
  x = 0;
  size = 240;
  calm: boolean;
  private box: HTMLElement;
  private pen: CanvasRenderingContext2D;
  private sheets: Partial<Record<Clip, HTMLImageElement>> = {};
  private shown = "";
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
    if (!s || this.shown === `${clip}${i}${this.flipped}`) return;
    this.shown = `${clip}${i}${this.flipped}`;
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
    this.draw("stop", STILL);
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
    const { start, stop, walk } = CLIPS, H1 = this.size;
    const t1 = fromStanding ? start.n / start.fps / pace : 0, halt = stop.n / stop.fps / pace, half = walk.n / walk.fps / pace / 2;
    const share = Math.min(1, d / ((HALT + (fromStanding ? SET_OFF : 0)) * H1 * 1.6));
    const lead = fromStanding ? SET_OFF * H1 * share : 0, ease = HALT * H1 * share, mid = d - ease - lead;
    // She stops on whichever foot fits the distance best, so her feet do not slide
    const steps = Math.max(fromStanding ? 1 : 2, Math.round(mid / ((CYCLE / 2) * H1))), t2 = t1 + steps * half, foot = steps % 2 ? stop.n : 0;
    this.busy = true;
    this.flipped = dir > 0;
    const ok = await this.run((t) => {
      if (t < t1) {
        this.draw(this.sheets.start ? "start" : "stop", this.sheets.start ? Math.floor((t / t1) * start.n) : STILL);
        this.place(from + dir * lead * (t / t1) ** 2.2);
      } else if (t < t2) {
        this.draw("walk", Math.floor((t - t1) * walk.fps * pace) % walk.n);
        this.place(from + dir * (lead + (mid * (t - t1)) / (t2 - t1)));
      } else {
        const k = Math.min(1, (t - t2) / halt);
        this.draw("stop", foot + Math.min(stop.n - 1, Math.floor(k * stop.n)));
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
    const mirrored = () => { this.flipped = true; this.draw("stop", STILL); };
    const faded = await this.run((t) => {
      const k = Math.min(1, t / 0.14);
      mirrored();
      this.box.style.setProperty("--fade", String(1 - k * 0.35));
      return k >= 1;
    });
    this.flipped = false;
    this.box.style.setProperty("--fade", "1");
    if (faded) {
      this.draw("stop", STILL);
      this.rest();
    }
    return faded;
  }
  /** Joins her hands: namaste. */
  async greet() {
    if (this.calm || !this.sheets.greet) return true;
    const c = CLIPS.greet;
    this.busy = true;
    const done = await this.run((t) => {
      const i = Math.floor(t * c.fps);
      if (i < c.n) this.draw("greet", i);
      return i >= c.n;
    });
    if (done) this.rest();
    return done;
  }
  /** Stands, breathes and blinks. */
  private idle() {
    if (this.calm || !this.sheets.idle) return;
    const c = CLIPS.idle;
    this.run((t) => { this.draw("idle", Math.floor(t * c.fps) % c.n); return false; });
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
      at += (t - last) * c.fps * (this.talking ? 1 : 1.9);
      last = t;
      const i = Math.floor(at) % c.n;
      this.draw("talk", i);
      return !this.talking && PAUSES.includes(i);
    }).then((done) => done && this.idle());
  }
}
