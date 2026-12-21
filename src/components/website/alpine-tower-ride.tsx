"use client";

import React, { useEffect, useRef } from "react";
import "./alpine-tower-ride.css";

const T_END = 10;
const IMG_AR = 2688 / 1520;
const CDN = "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/";

const STILL_FILES = [
  "hf_20261213_152412_901ef06a-c597-4535-8085-8ac8a08beb68.png",
  "hf_20261213_152503_26bcfbd7-42a8-4f87-86dd-382db13582c7.png",
  "hf_20261213_152602_97a67783-cae7-4c36-b3ae-458e4c6949a0.png",
  "hf_20261213_152505_d2b56638-548d-4a55-8c4b-aac2d9bdf57e.png",
  "hf_20261213_155001_c4056915-14ea-4636-9e7e-05c4fbf296a9.png",
  "hf_20261213_152652_cbe78d90-364b-4c1e-869a-817819435823.png",
  "hf_20261213_152510_24a549a4-c8ef-4000-88b8-059e24f5d0ed.png",
] as const;

const CLIP_FILES = [
  "hf_20261213_161927_b2a810dd-1463-4edd-bed7-b5499cc5327b.mp4",
  "hf_20261213_161930_d5746f74-e791-4735-910d-44fa2992512e.mp4",
  "hf_20261213_161933_f4aacb64-d042-490f-bf60-94f1864eed2a.mp4",
  "hf_20261213_161937_40a0f2b6-9401-430f-86c1-5dffd58d9c66.mp4",
  "hf_20261213_161940_0dd76633-2a94-49d9-abfc-fe0b5823d9f6.mp4",
] as const;

const SPANS: ReadonlyArray<readonly [number, number]> = [
  [1.2, 2.3],
  [2.45, 3.7],
  [4.3, 5.75],
  [6.45, 7.5],
  [8.0, 8.7],
];

type KeyFrame = readonly [number, number, number, number, number];

const KEYS: ReadonlyArray<ReadonlyArray<KeyFrame>> = [
  [
    [0, 1, 1, 0, 0],
    [1.2, 1, 1.0, 0, 0],
    [1.8, 1, 1.38, 0, -0.19],
    [2.05, 0, 1.5, 0, -0.25],
  ],
  [
    [1.7, 0, 1.22, 0, 0.1],
    [2.05, 1, 1.1, 0, -0.02],
    [2.6, 1, 1.3, 0, -0.066],
    [3.2, 1, 1.8, 0, -0.4],
    [3.45, 0, 2.1, 0, -0.46],
  ],
  [
    [3.15, 0, 1.0, 0, 0],
    [3.45, 1, 1.03, 0, 0],
    [4.3, 1, 1.12, 0, 0],
    [4.68, 0, 1.45, 0, 0.22],
  ],
  [
    [4.45, 0, 1.4, 0, -0.2],
    [4.78, 1, 1.3, 0, -0.15],
    [5.9, 1, 1.04, 0, 0],
    [6.6, 1, 1.08, 0, 0],
    [7.0, 0, 1.12, 0, 0],
  ],
  [
    [6.45, 0, 1.06, 0, 0],
    [7.0, 1, 1.08, 0, 0],
    [8.0, 1, 1.14, 0, 0],
    [8.5, 0, 1.45, 0, 0.22],
  ],
  [
    [8.2, 0, 1.45, 0, -0.22],
    [8.55, 1, 1.25, 0, -0.12],
    [9.0, 1, 1.05, 0, 0],
    [9.3, 0, 1.06, 0, 0],
  ],
  [
    [9.0, 0, 1.1, 0, 0],
    [9.3, 1, 1.05, 0, 0],
    [10, 1, 1.0, 0, 0],
  ],
];

interface TagSpec {
  text: string;
  k: number;
  u: number;
  v: number;
  inT: number;
  outT: number;
}

const TAGS: ReadonlyArray<TagSpec> = [
  { text: "PRIVATE ARRIVAL", k: 1, u: 0.305, v: 0.7, inT: 2.15, outT: 2.62 },
  { text: "24/7 SKI VALET", k: 1, u: 0.74, v: 0.66, inT: 2.25, outT: 2.62 },
  { text: "FIRESIDE BAR", k: 2, u: 0.14, v: 0.62, inT: 3.72, outT: 4.32 },
  { text: "CONCIERGE", k: 2, u: 0.5, v: 0.62, inT: 3.86, outT: 4.32 },
  { text: "RESIDENTS' LOUNGE", k: 2, u: 0.85, v: 0.7, inT: 4.0, outT: 4.32 },
  { text: "32 · RESIDENCE", k: 3, u: 0.55, v: 0.42, inT: 5.8, outT: 6.45 },
  { text: "PANORAMIC RESIDENCE", k: 4, u: 0.55, v: 0.4, inT: 7.52, outT: 8.0 },
  { text: "INFINITY POOL", k: 5, u: 0.38, v: 0.8, inT: 8.72, outT: 9.02 },
  { text: "PRIVATE DINING", k: 5, u: 0.84, v: 0.62, inT: 8.8, outT: 9.02 },
];

const LEVEL_STEPS: ReadonlyArray<readonly [number, number]> = [
  [4.35, 1],
  [4.6, 2],
  [4.85, 3],
  [5.0, 8],
  [5.12, 14],
  [5.24, 21],
  [5.36, 27],
  [5.46, 33],
  [5.56, 34],
  [5.66, 36],
  [5.76, 32],
];

const NAV_ITEMS = [
  { label: "Chalets", t: 0, on: true },
  { label: "Amenities", t: 3.9, on: false },
  { label: "Architecture", t: 5.8, on: false },
  { label: "Location", t: 7.6, on: false },
  { label: "Gallery", t: 8.8, on: false },
] as const;

const TL_TICKS = [
  { pos: "0%", label: "16:00" },
  { pos: "33.3%", label: "17:30" },
  { pos: "66.7%", label: "19:00" },
  { pos: "100%", label: "20:30" },
] as const;

function imgUrl(file: string): string {
  return `https://images.higgs.ai/?default=1&output=webp&url=${encodeURIComponent(CDN + file)}&w=2400&q=85`;
}

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function ease(x: number): number {
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
}

function evalLayerKeys(keys: ReadonlyArray<KeyFrame>, t: number) {
  const first = keys[0];
  const last = keys[keys.length - 1];
  if (t < first[0]) {
    return { op: first[0] === 0 ? first[1] : 0, sc: first[2], panX: first[3], panY: first[4] };
  }
  if (t > last[0]) {
    return { op: last[0] === T_END ? last[1] : 0, sc: last[2], panX: last[3], panY: last[4] };
  }
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (t >= a[0] && t <= b[0]) {
      const span = b[0] - a[0];
      const p = span > 0 ? (t - a[0]) / span : 0;
      const e = ease(p);
      return {
        op: a[1] + (b[1] - a[1]) * e,
        sc: a[2] + (b[2] - a[2]) * e,
        panX: a[3] + (b[3] - a[3]) * e,
        panY: a[4] + (b[4] - a[4]) * e,
      };
    }
  }
  return { op: last[1], sc: last[2], panX: last[3], panY: last[4] };
}

function getFloorState(t: number): { word: string; num: number | null } {
  if (t < 4.35) {
    return { word: "GROUND FLOOR", num: null };
  }
  if (t >= 6.45) {
    const lvl = Math.min(48, 32 + Math.floor(((t - 6.45) / 1.05) * 16));
    return { word: "LEVEL", num: lvl };
  }
  let lvl = 1;
  for (let i = 0; i < LEVEL_STEPS.length; i++) {
    if (t >= LEVEL_STEPS[i][0]) {
      lvl = LEVEL_STEPS[i][1];
    }
  }
  return { word: "LEVEL", num: lvl };
}

function createEncoderWorkerCode(): string {
  return `
    let canvas = null;
    let ctx = null;
    async function encodeFrame(msg, replyTarget) {
      const { idx, bitmap, tw, th } = msg;
      try {
        if (!canvas || canvas.width !== tw || canvas.height !== th) {
          canvas = new OffscreenCanvas(tw, th);
          ctx = canvas.getContext('2d');
        }
        ctx.drawImage(bitmap, 0, 0, tw, th);
        bitmap.close();
        const blob = await canvas.convertToBlob({ type: 'image/jpeg', quality: 0.88 });
        replyTarget.postMessage({ idx, blob });
      } catch (err) {
        try { bitmap.close(); } catch (_) {}
        replyTarget.postMessage({ idx, error: String(err) });
      }
    }
    self.onmessage = (e) => {
      if (e.data && e.data.type === 'port') {
        const port = e.data.port;
        port.onmessage = (ev) => encodeFrame(ev.data, port);
      }
    };
  `;
}

function createDecodeWorkerCode(): string {
  return `
    importScripts('https://unpkg.com/mp4box@0.5.2/dist/mp4box.all.min.js');

    self.onmessage = async (e) => {
      const { url, tw, th, ports } = e.data;
      let decoder = null;
      let inFlight = 0;
      let decodedCount = 0;
      let nextToSend = 0;
      let totalSamples = 0;
      let fedSamples = 0;
      let fetchDone = false;
      let aborted = false;
      let wakeFeed = null;
      let wakeDone = null;
      const sampleQueue = [];
      const readyMap = new Map();
      const pendingBitmaps = [];

      const kickFeed = () => {
        if (wakeFeed) {
          const fn = wakeFeed;
          wakeFeed = null;
          fn();
        }
      };

      const checkAllDone = () => {
        if (wakeDone && fetchDone && sampleQueue.length === 0 && inFlight === 0 && pendingBitmaps.length === 0) {
          const fn = wakeDone;
          wakeDone = null;
          fn();
        }
      };

      for (let i = 0; i < ports.length; i++) {
        ports[i].onmessage = (ev) => {
          inFlight = Math.max(0, inFlight - 1);
          const { idx, blob } = ev.data;
          readyMap.set(idx, blob || null);
          while (readyMap.has(nextToSend)) {
            const outBlob = readyMap.get(nextToSend);
            readyMap.delete(nextToSend);
            if (outBlob) {
              self.postMessage({ type: 'frame', idx: nextToSend, blob: outBlob });
            }
            nextToSend++;
          }
          kickFeed();
          checkAllDone();
        };
      }

      try {
        const mp4 = MP4Box.createFile();
        let track = null;
        let configured = false;

        mp4.onError = (err) => {
          aborted = true;
          self.postMessage({ type: 'error', error: String(err) });
        };

        mp4.onReady = (info) => {
          track = info.videoTracks[0];
          if (!track) {
            aborted = true;
            self.postMessage({ type: 'error', error: 'No video track' });
            return;
          }
          totalSamples = track.nb_samples || 106;
          self.postMessage({ type: 'meta', nbSamples: totalSamples });

          let description;
          const trak = mp4.getTrackById(track.id);
          if (trak && trak.mdia && trak.mdia.minf && trak.mdia.minf.stbl && trak.mdia.minf.stbl.stsd) {
            for (const entry of trak.mdia.minf.stbl.stsd.entries) {
              const box = entry.avcC || entry.hvcC || entry.vpcC || entry.av1C;
              if (box) {
                const stream = new DataStream(undefined, 0, DataStream.BIG_ENDIAN);
                box.write(stream);
                description = new Uint8Array(stream.buffer.slice(8, stream.position));
                break;
              }
            }
          }

          decoder = new VideoDecoder({
            output: (frame) => {
              const idx = decodedCount++;
              const p = createImageBitmap(frame).then((bitmap) => {
                const port = ports[idx % ports.length];
                port.postMessage({ idx, bitmap, tw, th }, [bitmap]);
              }).catch(() => {
                inFlight = Math.max(0, inFlight - 1);
                readyMap.set(idx, null);
                while (readyMap.has(nextToSend)) {
                  const outBlob = readyMap.get(nextToSend);
                  readyMap.delete(nextToSend);
                  if (outBlob) {
                    self.postMessage({ type: 'frame', idx: nextToSend, blob: outBlob });
                  }
                  nextToSend++;
                }
                kickFeed();
                checkAllDone();
              });
              pendingBitmaps.push(p);
              p.finally(() => {
                const pos = pendingBitmaps.indexOf(p);
                if (pos >= 0) pendingBitmaps.splice(pos, 1);
                checkAllDone();
              });
              frame.close();
            },
            error: (err) => {
              aborted = true;
              self.postMessage({ type: 'error', error: String(err) });
              kickFeed();
            },
          });

          decoder.ondequeue = () => {
            kickFeed();
          };

          const cfg = {
            codec: track.codec,
            codedWidth: track.video ? track.video.width : 1920,
            codedHeight: track.video ? track.video.height : 1080,
          };
          if (description && description.byteLength > 0) {
            cfg.description = description;
          }
          decoder.configure(cfg);
          configured = true;

          mp4.setExtractionOptions(track.id, null, { nbSamples: 100000 });
          mp4.start();
        };

        mp4.onSamples = (id, user, samples) => {
          for (let i = 0; i < samples.length; i++) {
            sampleQueue.push(samples[i]);
          }
          if (samples.length > 0) {
            mp4.releaseUsedSamples(id, samples[samples.length - 1].number);
          }
          kickFeed();
        };

        const pump = async () => {
          while (!aborted) {
            if (sampleQueue.length === 0) {
              if (fetchDone) break;
              await new Promise((r) => { wakeFeed = r; });
              continue;
            }
            if (!configured || !decoder) {
              await new Promise((r) => { wakeFeed = r; });
              continue;
            }
            if (inFlight >= 16 || decoder.decodeQueueSize >= 6) {
              await new Promise((r) => { wakeFeed = r; });
              continue;
            }
            const s = sampleQueue.shift();
            inFlight++;
            fedSamples++;
            decoder.decode(new EncodedVideoChunk({
              type: s.is_sync ? 'key' : 'delta',
              timestamp: (s.cts * 1e6) / s.timescale,
              duration: (s.duration * 1e6) / s.timescale,
              data: s.data,
            }));
          }
        };

        const pumpPromise = pump();

        const res = await fetch(url, { mode: 'cors' });
        if (!res.ok) throw new Error('HTTP ' + res.status);

        let offset = 0;
        if (res.body && res.body.getReader) {
          const reader = res.body.getReader();
          while (!aborted) {
            const { value, done } = await reader.read();
            if (done) break;
            const buf = value.buffer.slice(value.byteOffset, value.byteOffset + value.byteLength);
            buf.fileStart = offset;
            offset += buf.byteLength;
            mp4.appendBuffer(buf);
          }
        } else {
          const ab = await res.arrayBuffer();
          ab.fileStart = 0;
          mp4.appendBuffer(ab);
        }

        mp4.flush();
        fetchDone = true;
        kickFeed();
        await pumpPromise;

        if (!aborted && decoder) {
          await decoder.flush();
        }
        await Promise.all(pendingBitmaps);
        if (!aborted && (inFlight > 0 || pendingBitmaps.length > 0)) {
          await new Promise((r) => { wakeDone = r; });
        }
        try { if (decoder && decoder.state !== 'closed') decoder.close(); } catch (_) {}
        self.postMessage({ type: 'done', count: decodedCount });
      } catch (err) {
        self.postMessage({ type: 'error', error: String(err) });
      }
    };
  `;
}

export interface AlpineTowerRideProps {
  onOpenSiteVisit?: (propertyName?: string) => void;
  exploreHref?: string;
}

export function AlpineTowerRide({
  onOpenSiteVisit,
  exploreHref = "#exclusive-launches",
}: AlpineTowerRideProps) {
  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const traceRef = useRef<HTMLDivElement>(null);
  const layerRefs = useRef<Array<HTMLDivElement | null>>([]);
  const heroImgRef = useRef<HTMLImageElement | null>(null);

  const heroWrapRef = useRef<HTMLDivElement>(null);
  const heroInRef = useRef<HTMLDivElement>(null);
  const dotsRef = useRef<HTMLDivElement>(null);
  const exploreRef = useRef<HTMLAnchorElement>(null);
  const utilRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const roundRef = useRef<HTMLAnchorElement>(null);

  const railLabRef = useRef<HTMLDivElement>(null);
  const statRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLDivElement>(null);
  const cSmRef = useRef<HTMLDivElement>(null);
  const cWordRef = useRef<HTMLSpanElement>(null);
  const cNumRef = useRef<HTMLDivElement>(null);

  const infoRef = useRef<HTMLDivElement>(null);
  const infoTextRef = useRef<HTMLSpanElement>(null);
  const dashesRef = useRef<HTMLDivElement>(null);
  const resiRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<HTMLDivElement>(null);
  const scrubRef = useRef<HTMLDivElement>(null);
  const nowRef = useRef<HTMLDivElement>(null);
  const finaleRef = useRef<HTMLDivElement>(null);
  const tagRefs = useRef<Array<HTMLDivElement | null>>([]);

  const scrollToTime = (tTarget: number) => {
    const wrapper = rootRef.current;
    if (!wrapper) return;
    const rect = wrapper.getBoundingClientRect();
    const wrapperTopDoc = window.scrollY + rect.top;
    const maxScroll = Math.max(1, (wrapper.offsetHeight - window.innerHeight) * 0.96);
    const dest = wrapperTopDoc + (clamp(tTarget, 0, T_END) / T_END) * maxScroll;
    window.scrollTo({ top: dest, behavior: "smooth" });
  };

  useEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!root || !stage || !canvas) return;

    const ctx = canvas.getContext("2d");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let W = window.innerWidth;
    let H = window.innerHeight;
    let iw = W;
    let ih = H;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const updateSize = () => {
      W = stage.clientWidth || window.innerWidth;
      H = stage.clientHeight || window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (W / H > IMG_AR) {
        iw = Math.ceil(W);
        ih = Math.ceil(W / IMG_AR);
      } else {
        ih = Math.ceil(H);
        iw = Math.ceil(H * IMG_AR);
      }
      stage.style.setProperty("--iw", `${iw}px`);
      stage.style.setProperty("--ih", `${ih}px`);
      const cw = Math.max(1, Math.round(W * dpr));
      const ch = Math.max(1, Math.round(H * dpr));
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
      }
    };

    updateSize();

    // Roller slot state
    interface SlotState {
      val: string | null;
      span: HTMLSpanElement | null;
    }
    const slots = {
      rail: { val: null, span: null } as SlotState,
      cSm: { val: null, span: null } as SlotState,
      cNum: { val: null, span: null } as SlotState,
    };

    const setSlot = (
      el: HTMLElement | null,
      slot: SlotState,
      nextVal: string,
      dir: number,
      extraClass?: string
    ) => {
      if (!el || slot.val === nextVal) return;
      const isInitial = slot.val === null;
      slot.val = nextVal;

      const nextSpan = document.createElement("span");
      if (extraClass) nextSpan.className = extraClass;
      nextSpan.textContent = nextVal;

      if (isInitial || reducedMotion) {
        el.innerHTML = "";
        nextSpan.style.transform = "none";
        nextSpan.style.opacity = "1";
        el.appendChild(nextSpan);
        slot.span = nextSpan;
        return;
      }

      const prevSpan = slot.span;
      nextSpan.style.transform = `translateY(${dir >= 0 ? "100%" : "-100%"})`;
      nextSpan.style.opacity = "0";
      el.appendChild(nextSpan);

      if (prevSpan) {
        prevSpan.style.transform = `translateY(${dir >= 0 ? "-100%" : "100%"})`;
        prevSpan.style.opacity = "0";
        window.setTimeout(() => {
          if (prevSpan.parentNode === el) {
            el.removeChild(prevSpan);
          }
        }, 320);
      }

      slot.span = nextSpan;
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (nextSpan.parentNode === el) {
            nextSpan.style.transform = "none";
            nextSpan.style.opacity = "1";
          }
        });
      });
    };

    // Load entrance (runs once when section is visible + hero decoded/failsafe)
    let heroDecoded = false;
    let hasEnteredView = false;
    let introStarted = false;
    let introAt = 0;

    const tryRunIntro = () => {
      if (introStarted || !heroDecoded || !hasEnteredView) return;
      introStarted = true;
      root.classList.add("hp-ready");
      introAt = performance.now();

      if (reducedMotion) return;

      const animateEl = (el: Element | null, delay: number, y: number, blur = false) => {
        if (!el || typeof (el as HTMLElement).animate !== "function") return;
        const from: Keyframe = {
          opacity: 0,
          transform: y !== 0 ? `translateY(${y}px)` : "none",
        };
        const to: Keyframe = {
          opacity: 1,
          transform: "none",
        };
        if (blur) {
          from.filter = "blur(10px)";
          to.filter = "blur(0px)";
        }
        (el as HTMLElement).animate([from, to], {
          duration: 1000,
          delay,
          easing: "cubic-bezier(.2,.8,.2,1)",
          fill: "backwards",
        });
      };

      animateEl(utilRef.current, 0, -14);
      animateEl(navRef.current, 50, -14);
      animateEl(heroInRef.current, 180, 28, true);
      animateEl(railRef.current, 350, 0);
      animateEl(counterRef.current, 550, 16);
      animateEl(roundRef.current, 600, 16);
    };

    const markHeroReady = () => {
      if (heroDecoded) return;
      heroDecoded = true;
      tryRunIntro();
    };

    const heroImg = heroImgRef.current;
    if (heroImg) {
      if (heroImg.complete && heroImg.naturalWidth > 0) {
        if (typeof heroImg.decode === "function") {
          heroImg.decode().then(markHeroReady).catch(markHeroReady);
        } else {
          markHeroReady();
        }
      } else {
        const onLoad = () => {
          if (typeof heroImg.decode === "function") {
            heroImg.decode().then(markHeroReady).catch(markHeroReady);
          } else {
            markHeroReady();
          }
        };
        heroImg.addEventListener("load", onLoad, { once: true });
        heroImg.addEventListener("error", markHeroReady, { once: true });
      }
    }

    const failsafe1 = window.setTimeout(markHeroReady, 2500);
    const failsafe2 = window.setTimeout(markHeroReady, 4000);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            hasEnteredView = true;
            tryRunIntro();
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.02 }
    );
    observer.observe(root);

    // Check immediately if already in viewport
    const initRect = root.getBoundingClientRect();
    if (initRect.top < window.innerHeight * 0.95 && initRect.bottom > 0) {
      hasEnteredView = true;
      tryRunIntro();
    }

    // Flight clip WebCodecs + mp4box 0.5.2 worker pipeline
    let destroyed = false;
    const clipBlobs: Array<Array<Blob>> = CLIP_FILES.map(() => []);
    const clipMeta: Array<{ nbSamples: number; done: boolean; error: boolean }> = CLIP_FILES.map(() => ({
      nbSamples: 106,
      done: false,
      error: false,
    }));

    const lru = new Map<string, ImageBitmap>();
    const decodingKeys = new Set<string>();
    const decodeQueue: Array<{ c: number; idx: number }> = [];
    let activeDecodes = 0;

    const getMaxLru = () => (Math.min(W, H) < 820 ? 40 : 70);

    const touchLru = (key: string): ImageBitmap | undefined => {
      const bm = lru.get(key);
      if (bm) {
        lru.delete(key);
        lru.set(key, bm);
      }
      return bm;
    };

    const pumpBitmapDecodes = () => {
      while (!destroyed && activeDecodes < 6 && decodeQueue.length > 0) {
        const job = decodeQueue.shift()!;
        const key = `${job.c}:${job.idx}`;
        if (lru.has(key) || decodingKeys.has(key)) continue;
        const blob = clipBlobs[job.c]?.[job.idx];
        if (!blob) continue;

        decodingKeys.add(key);
        activeDecodes++;
        createImageBitmap(blob)
          .then((bitmap) => {
            decodingKeys.delete(key);
            activeDecodes--;
            if (destroyed) {
              bitmap.close();
              return;
            }
            lru.set(key, bitmap);
            const cap = getMaxLru();
            while (lru.size > cap) {
              const oldestKey = lru.keys().next().value;
              if (oldestKey === undefined) break;
              const oldBm = lru.get(oldestKey);
              lru.delete(oldestKey);
              if (oldBm) oldBm.close();
            }
            pumpBitmapDecodes();
          })
          .catch(() => {
            decodingKeys.delete(key);
            activeDecodes--;
            pumpBitmapDecodes();
          });
      }
    };

    const requestBitmap = (c: number, idx: number, highPriority = false) => {
      const list = clipBlobs[c];
      if (!list || idx < 0 || idx >= list.length) return;
      const key = `${c}:${idx}`;
      if (lru.has(key) || decodingKeys.has(key)) return;
      for (let i = 0; i < decodeQueue.length; i++) {
        if (decodeQueue[i].c === c && decodeQueue[i].idx === idx) return;
      }
      if (highPriority) {
        decodeQueue.unshift({ c, idx });
      } else {
        decodeQueue.push({ c, idx });
      }
      pumpBitmapDecodes();
    };

    const encoderWorkers: Worker[] = [];
    const activeDecodeWorkers = new Set<Worker>();
    const blobUrls: string[] = [];

    const canDecodeWebCodecs =
      typeof window !== "undefined" &&
      typeof Worker !== "undefined" &&
      typeof VideoDecoder !== "undefined" &&
      typeof OffscreenCanvas !== "undefined" &&
      typeof EncodedVideoChunk !== "undefined";

    if (canDecodeWebCodecs) {
      const encUrl = URL.createObjectURL(
        new Blob([createEncoderWorkerCode()], { type: "application/javascript" })
      );
      const decUrl = URL.createObjectURL(
        new Blob([createDecodeWorkerCode()], { type: "application/javascript" })
      );
      blobUrls.push(encUrl, decUrl);

      for (let i = 0; i < 3; i++) {
        encoderWorkers.push(new Worker(encUrl));
      }

      const loadClip = (c: number): Promise<void> => {
        return new Promise((resolve) => {
          if (destroyed) {
            resolve();
            return;
          }
          const small = Math.min(window.innerWidth, window.innerHeight) < 820;
          const tw = small ? 1280 : 1600;
          const th = small ? 720 : 900;

          const dw = new Worker(decUrl);
          activeDecodeWorkers.add(dw);

          const portsToSend: MessagePort[] = [];
          for (let i = 0; i < 3; i++) {
            const ch = new MessageChannel();
            encoderWorkers[i].postMessage({ type: "port", port: ch.port1 }, [ch.port1]);
            portsToSend.push(ch.port2);
          }

          const cleanupWorker = () => {
            activeDecodeWorkers.delete(dw);
            dw.terminate();
          };

          dw.onmessage = (ev) => {
            const msg = ev.data;
            if (!msg) return;
            if (msg.type === "meta") {
              clipMeta[c].nbSamples = msg.nbSamples || 106;
            } else if (msg.type === "frame") {
              clipBlobs[c][msg.idx] = msg.blob;
            } else if (msg.type === "done") {
              clipMeta[c].done = true;
              cleanupWorker();
              resolve();
            } else if (msg.type === "error") {
              clipMeta[c].error = true;
              cleanupWorker();
              resolve();
            }
          };

          dw.onerror = () => {
            clipMeta[c].error = true;
            cleanupWorker();
            resolve();
          };

          dw.postMessage(
            { url: CDN + CLIP_FILES[c], tw, th, ports: portsToSend },
            portsToSend
          );
        });
      };

      // Load two at a time in ride order: (0, 1), then (2, 3), then 4
      (async () => {
        await Promise.all([loadClip(0), loadClip(1)]);
        if (destroyed) return;
        await Promise.all([loadClip(2), loadClip(3)]);
        if (destroyed) return;
        await loadClip(4);
      })();
    }

    // Timeline state
    let cur = 0;
    let target = 0;
    let prevCur = 0;
    let lastShownClip = -1;
    let lastShownFrame = 0;
    let lastDrawnBitmap: ImageBitmap | null = null;
    let lastDrawnClip = -1;
    let lastDrawnW = 0;
    let lastDrawnH = 0;
    let prevLevelNum: number | null = null;
    let lastTargetClip = -1;

    const getScrollTarget = (): number => {
      const rect = root.getBoundingClientRect();
      const maxScroll = (root.offsetHeight - window.innerHeight) * 0.96;
      if (maxScroll <= 0) return 0;
      const scrolled = -rect.top;
      return clamp((scrolled / maxScroll) * T_END, 0, T_END);
    };

    const getClipForTime = (t: number): { c: number; inHold: boolean; p: number } | null => {
      if (t < 1.2 || t >= 9.3) return null;
      for (let c = 0; c < SPANS.length; c++) {
        const [s0, s1] = SPANS[c];
        if (t >= s0 && t <= s1) {
          return { c, inHold: false, p: (t - s0) / (s1 - s0) };
        }
        const nextStart = c < SPANS.length - 1 ? SPANS[c + 1][0] : 9.3;
        if (t > s1 && t < nextStart) {
          return { c, inHold: true, p: 1 };
        }
      }
      return null;
    };

    const drawCoverBitmap = (bm: ImageBitmap) => {
      if (!ctx) return;
      const cw = canvas.width;
      const ch = canvas.height;
      if (bm === lastDrawnBitmap && cw === lastDrawnW && ch === lastDrawnH) {
        return;
      }
      const bw = bm.width;
      const bh = bm.height;
      const s = Math.max(cw / bw, ch / bh);
      const dw = bw * s;
      const dh = bh * s;
      const dx = (cw - dw) * 0.5;
      const dy = (ch - dh) * 0.5;
      ctx.clearRect(0, 0, cw, ch);
      ctx.drawImage(bm, dx, dy, dw, dh);
      lastDrawnBitmap = bm;
      lastDrawnW = cw;
      lastDrawnH = ch;
    };

    const render = (t: number, now: number) => {
      const scrollDir = t >= prevCur ? 1 : -1;

      // 1. Evaluate all 7 still layers
      const layerStates = KEYS.map((keys, k) => {
        const st = evalLayerKeys(keys, t);
        const { op, sc } = st;
        let { panX, panY } = st;

        if (k === 6 && iw * sc > 1.3 * W) {
          const f = W / H < 0.6 ? 0.7 : 0.645;
          panX += ((0.5 - f) * iw * sc) / W;
        }

        const maxPanX = Math.max(0, (iw * sc - W) / 2 / W);
        const maxPanY = Math.max(0, (ih * sc - H) / 2 / H);
        panX = clamp(panX, -maxPanX, maxPanX);
        panY = clamp(panY, -maxPanY, maxPanY);

        const el = layerRefs.current[k];
        if (el) {
          el.style.opacity = String(op);
          el.style.visibility = op <= 0.001 ? "hidden" : "visible";
          el.style.transform = `translate3d(${(panX * W).toFixed(2)}px, ${(panY * H).toFixed(2)}px, 0) scale(${sc.toFixed(5)})`;
        }

        return { op, sc, panX, panY };
      });

      // 2. Flight canvas
      const activeClipInfo = getClipForTime(t);
      const targetClipInfo = getClipForTime(target);

      let canvasOp = 0;
      let flightOn = false;

      if (activeClipInfo && canDecodeWebCodecs) {
        const { c, p } = activeClipInfo;
        const n = clipMeta[c].nbSamples || 106;
        const targetIdx = clamp(Math.round(p * (n - 1)), 0, n - 1);

        // Determine scroll target frame in this clip (or boundary)
        let scrollTargetIdx = targetIdx;
        if (targetClipInfo && targetClipInfo.c === c) {
          scrollTargetIdx = clamp(Math.round(targetClipInfo.p * (n - 1)), 0, n - 1);
        } else if (target > t) {
          scrollTargetIdx = n - 1;
        } else if (target < t) {
          scrollTargetIdx = 0;
        }

        const fromIdx = lastShownClip === c ? lastShownFrame : targetIdx;
        const lo = Math.min(fromIdx, scrollTargetIdx);
        const hi = Math.max(fromIdx, scrollTargetIdx);

        requestBitmap(c, targetIdx, true);
        for (let i = lo; i <= hi; i++) {
          requestBitmap(c, i, false);
        }
        // Plus 12 more in scroll direction
        if (scrollDir >= 0) {
          for (let i = scrollTargetIdx + 1; i <= scrollTargetIdx + 12; i++) {
            requestBitmap(c, i, false);
          }
        } else {
          for (let i = scrollTargetIdx - 1; i >= scrollTargetIdx - 12; i--) {
            requestBitmap(c, i, false);
          }
        }

        // Prefetch first or last 8 frames of next clip when target is in another clip
        if (targetClipInfo && targetClipInfo.c !== c) {
          const nc = targetClipInfo.c;
          const nn = clipMeta[nc].nbSamples || 106;
          if (nc !== lastTargetClip) {
            lastTargetClip = nc;
          }
          if (nc > c) {
            for (let i = 0; i < 8; i++) requestBitmap(nc, i, false);
          } else {
            for (let i = Math.max(0, nn - 8); i < nn; i++) requestBitmap(nc, i, false);
          }
        }

        // Lookup exact or nearest within 5 frames
        let chosen: ImageBitmap | undefined = touchLru(`${c}:${targetIdx}`);
        if (!chosen) {
          for (let d = 1; d <= 5; d++) {
            const first = scrollDir >= 0 ? targetIdx - d : targetIdx + d;
            const second = scrollDir >= 0 ? targetIdx + d : targetIdx - d;
            chosen = touchLru(`${c}:${first}`) || touchLru(`${c}:${second}`);
            if (chosen) break;
          }
        }
        if (!chosen && lastDrawnClip === c && lastDrawnBitmap) {
          chosen = lastDrawnBitmap;
        }

        if (chosen) {
          drawCoverBitmap(chosen);
          lastDrawnClip = c;
          lastShownClip = c;
          lastShownFrame = targetIdx;
          canvasOp = t <= 9.0 ? 1 : clamp(1 - (t - 9.0) / 0.3, 0, 1);
          flightOn = canvasOp > 0.99;
        } else {
          lastShownClip = c;
          lastShownFrame = targetIdx;
        }
      }

      canvas.style.opacity = String(canvasOp);

      // 3. Hero copy + dots + Explore button
      const hk = clamp((t - 1.2) / 0.45, 0, 1);
      let ie = 1;
      if (!reducedMotion) {
        const ik = introAt > 0 ? clamp((now - introAt - 450) / 900, 0, 1) : 0;
        ie = 1 - Math.pow(1 - ik, 3);
      }

      if (heroWrapRef.current) {
        heroWrapRef.current.style.opacity = String(1 - hk);
        heroWrapRef.current.style.filter = `blur(${(8 * hk).toFixed(2)}px)`;
        heroWrapRef.current.style.transform = `translateY(${(-30 * hk).toFixed(2)}px)`;
        heroWrapRef.current.style.pointerEvents = hk > 0.5 ? "none" : "auto";
      }

      const dotExploreOp = (1 - hk) * ie;
      const dotExploreY = -30 * hk + (1 - ie) * 16;

      if (dotsRef.current) {
        dotsRef.current.style.opacity = String(dotExploreOp);
        dotsRef.current.style.transform = `translateY(${dotExploreY.toFixed(2)}px)`;
      }
      if (exploreRef.current) {
        exploreRef.current.style.opacity = String(dotExploreOp);
        exploreRef.current.style.transform = `translateY(${dotExploreY.toFixed(2)}px)`;
        exploreRef.current.style.pointerEvents = hk > 0.5 ? "none" : "auto";
      }

      // 4. Counter
      const smText = t < 8.1 ? "VALLEY LEVEL" : "SUMMIT LEVEL";
      setSlot(cSmRef.current, slots.cSm, smText, scrollDir);

      if (counterRef.current) {
        counterRef.current.classList.toggle("big-on", t >= 1.7);
      }

      const floor = getFloorState(t);
      if (cWordRef.current && cWordRef.current.textContent !== floor.word) {
        cWordRef.current.textContent = floor.word;
      }
      if (cNumRef.current) {
        if (floor.num === null) {
          cNumRef.current.classList.add("hidden");
        } else {
          cNumRef.current.classList.remove("hidden");
          const numDir =
            prevLevelNum === null ? 1 : floor.num >= prevLevelNum ? 1 : -1;
          const formatted = String(floor.num).padStart(2, "0");
          setSlot(cNumRef.current, slots.cNum, formatted, numDir);
          prevLevelNum = floor.num;
        }
      }

      // 5. Info caption
      if (infoRef.current && infoTextRef.current) {
        const showInfo = t >= 1.7 && t < 9.25;
        infoRef.current.classList.toggle("show", showInfo);
        const nextInfo = t < 5.5 ? "24/7 SKI VALET" : "245 m² · 3 BEDROOMS";
        if (infoTextRef.current.textContent !== nextInfo) {
          infoTextRef.current.textContent = nextInfo;
        }
      }

      // 6. Dashes
      if (dashesRef.current) {
        dashesRef.current.classList.toggle("show", t >= 1.7 && t < 5.55);
        const activeDash =
          t < 3.3 ? 0 : t < 4.35 ? 1 : t < 6.6 ? 2 : t < 8.1 ? 3 : 4;
        const bars = dashesRef.current.children;
        for (let i = 0; i < bars.length; i++) {
          bars[i].classList.toggle("on", i === activeDash);
        }
      }

      // 7. Rail label & stat
      let railText = "01";
      let railSmall = false;
      if (t >= 1.7 && t < 9.25) {
        railSmall = true;
        if (t < 3.4) railText = "ARRIVAL";
        else if (t < 4.35) railText = "LOUNGE";
        else if (t < 5.6) railText = "FACADE";
        else if (t < 6.9) railText = "RESIDENCE";
        else if (t < 8.3) railText = "PANORAMIC";
        else railText = "ROOFTOP";
      }
      setSlot(
        railLabRef.current,
        slots.rail,
        railText,
        scrollDir,
        railSmall ? "small" : undefined
      );

      if (statRef.current) {
        statRef.current.classList.toggle("show", t >= 4.75 && t < 5.6);
      }

      // 8. Residence caption & timeline
      if (resiRef.current) {
        resiRef.current.classList.toggle("show", t >= 5.6 && t < 8.1);
      }
      if (tlRef.current && scrubRef.current && nowRef.current) {
        tlRef.current.classList.toggle("show", t >= 5.6 && t < 9.25);
        const f = clamp((t - 5.6) / 3.65, 0, 1);
        const pct = `${(f * 100).toFixed(2)}%`;
        scrubRef.current.style.left = pct;
        nowRef.current.style.left = pct;
        const totalMin = 16 * 60 + Math.round(f * 270);
        const hh = String(Math.floor(totalMin / 60)).padStart(2, "0");
        const mm = String(totalMin % 60).padStart(2, "0");
        const phase = t < 7.0 ? "GOLDEN HOUR" : t < 8.2 ? "SUNSET" : "DINING";
        const label = `${hh}:${mm} · ${phase}`;
        if (nowRef.current.textContent !== label) {
          nowRef.current.textContent = label;
        }
      }

      // 9. Scene tags
      for (let i = 0; i < TAGS.length; i++) {
        const tag = TAGS[i];
        const el = tagRefs.current[i];
        if (!el) continue;

        const ls = layerStates[tag.k];
        const useUnzoomed = flightOn && tag.k >= 1 && tag.k <= 5;
        const sc = useUnzoomed ? 1 : ls.sc;
        const panX = useUnzoomed ? 0 : ls.panX;
        const panY = useUnzoomed ? 0 : ls.panY;

        const x0 = (W - iw) / 2 + tag.u * iw;
        const y0 = (H - ih) / 2 + tag.v * ih;
        let x = W / 2 + (x0 - W / 2) * sc + panX * W;
        const y = H / 2 + (y0 - H / 2) * sc + panY * H;

        const tagW = el.offsetWidth || 140;
        x = clamp(x, tagW / 2 + 8, W - tagW / 2 - 8);

        el.style.left = `${x.toFixed(1)}px`;
        el.style.top = `${y.toFixed(1)}px`;

        const visible = t >= tag.inT && t <= tag.outT && ls.op > 0.4;
        el.classList.toggle("show", visible);
      }

      // 10. Finale & light trace
      if (finaleRef.current) {
        finaleRef.current.classList.toggle("fin-on", t >= 9.25);
      }

      const traceEl = traceRef.current;
      if (traceEl) {
        const l6 = layerStates[6];
        if (l6.op > 0.001) {
          const x0 = (W - iw) / 2 + 0.7715 * iw;
          const yTop0 = (H - ih) / 2 + 0.17 * ih;
          const yBot0 = (H - ih) / 2 + 0.875 * ih;
          const x = W / 2 + (x0 - W / 2) * l6.sc + l6.panX * W;
          const yTop = H / 2 + (yTop0 - H / 2) * l6.sc + l6.panY * H;
          const yBot = H / 2 + (yBot0 - H / 2) * l6.sc + l6.panY * H;

          const tk = clamp((t - 9.5) / 0.5, 0, 1);
          traceEl.style.left = `${x.toFixed(1)}px`;
          traceEl.style.top = `${yTop.toFixed(1)}px`;
          traceEl.style.height = `${Math.max(0, yBot - yTop).toFixed(1)}px`;
          traceEl.style.opacity = String(Math.min(1, 3 * tk));
          traceEl.style.transform = `scaleY(${ease(tk).toFixed(5)})`;
        } else {
          traceEl.style.opacity = "0";
        }
      }

      prevCur = t;
    };

    const onScroll = () => {
      target = getScrollTarget();
    };

    const onResize = () => {
      updateSize();
      target = getScrollTarget();
      render(cur, performance.now());
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    target = getScrollTarget();
    cur = target;
    prevCur = target;
    render(cur, performance.now());

    let rafId = 0;
    const tick = (now: number) => {
      target = getScrollTarget();
      if (reducedMotion) {
        cur = target;
      } else {
        cur += (target - cur) * 0.085;
        if (Math.abs(target - cur) < 0.0005) {
          cur = target;
        }
      }
      render(cur, now);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      destroyed = true;
      cancelAnimationFrame(rafId);
      window.clearTimeout(failsafe1);
      window.clearTimeout(failsafe2);
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      activeDecodeWorkers.forEach((w) => w.terminate());
      encoderWorkers.forEach((w) => w.terminate());
      blobUrls.forEach((u) => URL.revokeObjectURL(u));
      lru.forEach((bm) => bm.close());
      lru.clear();
    };
  }, []);

  const handleBookClick = (e: React.MouseEvent) => {
    e.preventDefault();
    onOpenSiteVisit?.("Halden Peaks Residences");
  };

  const handleExploreClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (exploreHref.startsWith("#")) {
      const targetEl = document.querySelector(exploreHref);
      if (targetEl) {
        e.preventDefault();
        targetEl.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  return (
    <section
      id="alpine-tower-ride"
      ref={rootRef}
      className="hp-root"
      aria-label="Halden Peaks Alpine Tower Ride"
    >
      <div className="hp-viewport">
        {/* Stage */}
        <div id="stage" ref={stageRef} className="hp-stage">
          {STILL_FILES.map((file, k) => (
            <div
              key={file}
              data-k={k}
              ref={(el) => {
                layerRefs.current[k] = el;
              }}
              className="hp-layer"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                ref={k === 0 ? heroImgRef : undefined}
                src={imgUrl(file)}
                alt=""
                loading={k <= 1 ? "eager" : "lazy"}
                decoding="async"
              />
            </div>
          ))}
          <canvas id="flight" ref={canvasRef} className="hp-flight" />
          <div id="trace" ref={traceRef} className="hp-trace" />
          <div id="shade" className="hp-shade" />
        </div>

        {/* UI */}
        <div id="ui" className="hp-ui">
          {/* Util row */}
          <div ref={utilRef} className="hp-util hp-ld">
            <span>Luxury Alpine Living</span>
            <div className="hp-ic">
              <button
                type="button"
                aria-label="Search residences"
                onClick={handleBookClick}
              >
                <svg viewBox="0 0 20 20" stroke="#fff" strokeWidth="1.6" fill="none">
                  <circle cx="8.5" cy="8.5" r="6" />
                  <path d="M13 13l5 5" />
                </svg>
              </button>
              <button
                type="button"
                aria-label="Account"
                onClick={handleBookClick}
              >
                <svg viewBox="0 0 20 20" stroke="#fff" strokeWidth="1.6" fill="none">
                  <circle cx="10" cy="6.5" r="3.5" />
                  <path d="M3 18c1-4 4-6 7-6s6 2 7 6" />
                </svg>
              </button>
              <div className="hp-lang">
                <svg viewBox="0 0 20 20" stroke="#fff" strokeWidth="1.6" fill="none">
                  <circle cx="10" cy="10" r="8" />
                  <path d="M2 10h16M10 2c3 3 3 13 0 16M10 2c-3 3-3 13 0 16" />
                </svg>
                <span>EN</span>
                <svg
                  className="hp-chev"
                  viewBox="0 0 20 20"
                  stroke="#fff"
                  strokeWidth="1.6"
                  fill="none"
                >
                  <path d="M4 7l6 6 6-6" />
                </svg>
              </div>
            </div>
          </div>

          {/* Main navigation */}
          <nav ref={navRef} className="hp-nav main hp-ld">
            <a
              href="#alpine-tower-ride"
              className="hp-brand brand"
              onClick={(e) => {
                e.preventDefault();
                scrollToTime(0);
              }}
            >
              <b>HALDEN PEAKS</b>
            </a>
            <div className="hp-links links">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.label}
                  href={`#${item.label.toLowerCase()}`}
                  className={item.on ? "on" : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToTime(item.t);
                  }}
                >
                  {item.label}
                </a>
              ))}
            </div>
            <a href="#book-viewing" className="hp-book book" onClick={handleBookClick}>
              BOOK A VIEWING
            </a>
            <button
              type="button"
              className="hp-burger burger"
              aria-label="Menu"
              onClick={handleBookClick}
            >
              <i />
              <i />
              <i />
            </button>
          </nav>

          {/* Hero copy */}
          <div ref={heroWrapRef} className="hp-hero hero">
            <div id="heroIn" ref={heroInRef} className="hp-ld">
              <div className="hp-eyebrow eyebrow">Upper Valley</div>
              <h1 className="hp-h1 h1">LIVE ABOVE THE PINES.</h1>
            </div>
          </div>

          <div ref={dotsRef} className="hp-dots dots">
            <i />
            <i className="on" />
            <i />
          </div>

          <a
            ref={exploreRef}
            href={exploreHref}
            className="hp-explore explore"
            onClick={handleExploreClick}
          >
            EXPLORE THE CHALETS
          </a>

          {/* Altitude rail */}
          <div id="rail" ref={railRef} className="hp-rail rail hp-ld">
            <div className="hp-top top">02</div>
            <div className="hp-line line" />
            <div className="hp-word word">ALTITUDE</div>
            <div className="hp-dot dot" />
            <div id="railLab" ref={railLabRef} className="hp-lab lab" />
            <div id="stat" ref={statRef} className="hp-stat stat">
              245 m²
              <small>INTERIOR</small>
            </div>
          </div>

          {/* Floor counter */}
          <div id="counter" ref={counterRef} className="hp-counter counter hp-ld">
            <div id="cSm" ref={cSmRef} className="hp-sm sm" />
            <div className="hp-big big">
              <span id="cWord" ref={cWordRef} className="hp-bigword bigword">
                GROUND FLOOR
              </span>
              <div id="cNum" ref={cNumRef} className="hp-num num hidden" />
            </div>
          </div>

          {/* Bottom captions */}
          <div id="info" ref={infoRef} className="hp-info info">
            <svg viewBox="0 0 10 14" fill="none">
              <path d="M8 1L2 7l6 6" stroke="#fff" strokeWidth="2" />
            </svg>
            <span id="infoT" ref={infoTextRef}>
              24/7 SKI VALET
            </span>
          </div>

          <div id="dashes" ref={dashesRef} className="hp-dashes dashes">
            <i className="on" />
            <i />
            <i />
            <i />
            <i />
          </div>

          <div id="resi" ref={resiRef} className="hp-resi resi">
            THREE-BEDROOM RESIDENCE
          </div>

          <div id="tl" ref={tlRef} className="hp-tl tl">
            <div className="hp-ln ln" />
            {TL_TICKS.map((tk) => (
              <React.Fragment key={tk.label}>
                <div className="hp-tk tk" style={{ left: tk.pos }} />
                <div className="hp-tt tt" style={{ left: tk.pos }}>
                  {tk.label}
                </div>
              </React.Fragment>
            ))}
            <div id="scrub" ref={scrubRef} className="hp-scrub" />
            <div id="now" ref={nowRef} className="hp-now">
              16:00 · GOLDEN HOUR
            </div>
          </div>

          {/* Scene tags */}
          {TAGS.map((tag, i) => (
            <div
              key={tag.text}
              ref={(el) => {
                tagRefs.current[i] = el;
              }}
              data-k={tag.k}
              data-u={tag.u}
              data-v={tag.v}
              data-in={tag.inT}
              data-out={tag.outT}
              className="hp-tag tag"
            >
              <span>{tag.text}</span>
              <i />
              <b />
            </div>
          ))}

          {/* Finale */}
          <div id="finale" ref={finaleRef} className="hp-finale">
            <div className="hp-fin fin">
              <div className="hp-eyebrow eyebrow hp-fx fx">Summit Level</div>
              <h2 className="hp-h1 h1 hp-fx fx">
                WAKE ABOVE
                <br />
                THE CLOUDS.
              </h2>
              <p className="hp-fx fx">
                Forty-eight floors of timber, glass and alpine light.
              </p>
              <a
                href="#private-viewing"
                className="hp-pv pv hp-fx fx"
                onClick={handleBookClick}
              >
                BOOK A PRIVATE VIEWING
              </a>
            </div>
            <div className="hp-fcta fcta hp-fx fx">
              <a
                href={exploreHref}
                className="hp-solid solid"
                onClick={handleExploreClick}
              >
                EXPLORE THE CHALETS
              </a>
              <a
                href="#virtual-tour"
                className="hp-ghost ghost"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToTime(0);
                }}
              >
                VIRTUAL TOUR
              </a>
            </div>
          </div>

          {/* Round button */}
          <a
            ref={roundRef}
            href="#floor-plans"
            className="hp-round round hp-ld"
            aria-label="Floor plans"
            onClick={(e) => {
              e.preventDefault();
              scrollToTime(5.85);
            }}
          >
            <i />
            <i />
            <i />
          </a>
        </div>
      </div>
    </section>
  );
}
