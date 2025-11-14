'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';

interface SliceMoment {
  title: string;
  description: string;
}

const sliceMoments: SliceMoment[] = [
  {
    title: 'Crystal Rind',
    description: 'A lullaby whisper as the knife glides along the glistening surface, tracing constellations across the glassy rind.'
  },
  {
    title: 'Silken Echo',
    description: 'The blade meets the watermelon with a chiming sigh, each shard singing a softened bell tone.'
  },
  {
    title: 'Moonlit Seeds',
    description: 'Seeds scatter like pearls in slow motion, clinking gently while a hush wraps around the room.'
  },
  {
    title: 'Sleepwave',
    description: 'A final whisper—“drift with me”—and the crystalline fruit dissolves into a calming hush.'
  }
];

interface AudioNodes {
  source: AudioBufferSourceNode;
  gain: GainNode;
  filter: BiquadFilterNode;
  shimmer: OscillatorNode;
  shimmerGain: GainNode;
}

export function AsmrScene() {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const nodesRef = useRef<AudioNodes | null>(null);

  const createNoiseBuffer = useCallback((context: AudioContext) => {
    const bufferSize = context.sampleRate * 2;
    const buffer = context.createBuffer(1, bufferSize, context.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i += 1) {
      const pink = (Math.random() * 2 - 1 + Math.random() * 2 - 1 + Math.random() * 2 - 1) / 6;
      data[i] = pink * 0.8;
    }

    return buffer;
  }, []);

  const setupAudio = useCallback(async () => {
    if (audioContextRef.current && nodesRef.current) {
      return;
    }

    const context = new AudioContext();
    const buffer = createNoiseBuffer(context);
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const gain = context.createGain();
    gain.gain.value = 0.0001;

    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 3200;
    filter.Q.value = 0.7;

    const shimmer = context.createOscillator();
    shimmer.type = 'sine';
    shimmer.frequency.value = 432;

    const shimmerGain = context.createGain();
    shimmerGain.gain.value = 0.00001;

    const lfo = context.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.12;

    const lfoGain = context.createGain();
    lfoGain.gain.value = 0.6;

    source.connect(filter);
    filter.connect(gain);
    gain.connect(context.destination);

    shimmer.connect(shimmerGain);
    shimmerGain.connect(context.destination);

    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    source.start();
    shimmer.start();
    lfo.start();

    audioContextRef.current = context;
    nodesRef.current = { source, gain, filter, shimmer, shimmerGain };
  }, [createNoiseBuffer]);

  const fadeTo = useCallback(
    async (value: number) => {
      const context = audioContextRef.current;
      const nodes = nodesRef.current;
      if (!context || !nodes) {
        return;
      }

      const now = context.currentTime;
      nodes.gain.gain.cancelScheduledValues(now);
      nodes.gain.gain.linearRampToValueAtTime(value, now + 1.6);

      nodes.shimmerGain.gain.cancelScheduledValues(now);
      nodes.shimmerGain.gain.linearRampToValueAtTime(value * 0.35, now + 1.6);
    },
    []
  );

  const startPlayback = useCallback(async () => {
    await setupAudio();
    const context = audioContextRef.current;
    if (context?.state === 'suspended') {
      await context.resume();
    }
    await fadeTo(0.09);
    setIsPlaying(true);
  }, [fadeTo, setupAudio]);

  const stopPlayback = useCallback(async () => {
    await fadeTo(0);
    const context = audioContextRef.current;
    const nodes = nodesRef.current;
    if (!context || !nodes) {
      setIsPlaying(false);
      return;
    }

    const stopAt = context.currentTime + 2.2;
    nodes.source.stop(stopAt);
    nodes.shimmer.stop(stopAt);
    context.close();
    audioContextRef.current = null;
    nodesRef.current = null;
    setIsPlaying(false);
  }, [fadeTo]);

  useEffect(() => {
    return () => {
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  const handleToggle = useCallback(() => {
    if (isPlaying) {
      void stopPlayback();
    } else {
      void startPlayback();
    }
  }, [isPlaying, startPlayback, stopPlayback]);

  const blades = useMemo(
    () =>
      Array.from({ length: 7 }, (_, index) => ({
        rotate: index * (360 / 7),
        delay: index * 0.3
      })),
    []
  );

  return (
    <section className="relative flex flex-col items-center gap-16 px-6 pb-24 pt-16 sm:px-10 md:px-20">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-1/3 h-[32rem] w-[32rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_top,_rgba(247,188,211,0.25),_transparent_65%)] blur-3xl" />
        <motion.div
          className="absolute left-10 top-20 h-48 w-48 rounded-full bg-[radial-gradient(circle,_rgba(188,214,247,0.2),_transparent_70%)]"
          animate={{ y: [0, -18, 0], scale: [1, 1.08, 1] }}
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute bottom-10 right-10 h-60 w-60 rounded-full bg-[radial-gradient(circle,_rgba(138,180,248,0.18),_transparent_70%)]"
          animate={{ y: [0, 14, 0], scale: [1, 0.94, 1] }}
          transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>

      <div className="relative max-w-4xl text-center">
        <motion.span
          className="text-sm uppercase tracking-[0.6em] text-mist/70"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2 }}
        >
          Somnolent ASMR Journey
        </motion.span>
        <motion.h1
          className="mt-6 font-display text-4xl leading-snug text-white sm:text-5xl md:text-6xl"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.4, delay: 0.2 }}
        >
          A woman slices a glass watermelon, each whisper a lullaby.
        </motion.h1>
        <motion.p
          className="mx-auto mt-8 max-w-2xl text-lg text-mist/80"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, delay: 0.3 }}
        >
          Close your eyes as crystalline shards chime, breaths soften, and a velvet voice guides your dreams into a sleepy hush.
        </motion.p>
      </div>

      <div className="relative flex w-full max-w-5xl flex-col items-center gap-12 rounded-3xl border border-white/10 bg-white/5 p-10 backdrop-blur-2xl">
        <motion.div
          className="relative flex h-64 w-full max-w-3xl items-center justify-center"
          initial="initial"
          animate="animate"
        >
          <div className="absolute inset-0 rounded-[2.5rem] border border-white/15 bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-xl" />
          <div className="relative z-10 grid place-items-center">
            <motion.div
              className="relative h-40 w-40 rounded-full border border-white/25 bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.35),_rgba(12,24,48,0.8)_65%)] shadow-[0_20px_80px_rgba(114,174,255,0.28)]"
              animate={{ rotate: [0, 360] }}
              transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
            >
              {blades.map((blade) => (
                <motion.span
                  key={blade.rotate}
                  className="absolute left-1/2 top-1/2 h-16 w-[3px] origin-bottom rounded-full bg-white/50"
                  style={{ transform: `translate(-50%, -100%) rotate(${blade.rotate}deg)` }}
                  animate={{ opacity: [0.2, 0.9, 0.2], scaleY: [0.8, 1.1, 0.8] }}
                  transition={{ duration: 6, repeat: Infinity, delay: blade.delay, ease: 'easeInOut' }}
                />
              ))}
              <motion.div
                className="absolute inset-2 rounded-full border border-white/20"
                animate={{ opacity: [0.3, 0.8, 0.3] }}
                transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
              />
            </motion.div>
            <motion.div
              className="absolute -bottom-8 left-1/2 h-24 w-32 -translate-x-1/2 rounded-b-[3rem] border border-white/10 bg-white/7"
              animate={{ y: [-3, 3, -3], opacity: [0.6, 0.95, 0.6] }}
              transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
            />
            <motion.div
              className="absolute -bottom-20 left-1/2 h-12 w-48 -translate-x-1/2 rounded-full bg-black/40 blur-2xl"
              animate={{ opacity: [0.25, 0.4, 0.25], scale: [0.9, 1.05, 0.9] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            />
          </div>
        </motion.div>

        <motion.button
          type="button"
          onClick={handleToggle}
          className="relative overflow-hidden rounded-full border border-white/20 bg-white/10 px-10 py-4 text-lg font-medium text-white shadow-[0_8px_24px_rgba(122,138,255,0.25)] transition hover:bg-white/20 focus:outline-none focus-visible:ring-4 focus-visible:ring-blush/40"
          whileTap={{ scale: 0.97 }}
        >
          <span className="relative z-10 tracking-wide">
            {isPlaying ? 'Drift into silence' : 'Press play for sleepy whispers'}
          </span>
          <motion.span
            className="absolute inset-0 -skew-x-12 bg-white/20"
            animate={{ x: ['-120%', '120%'] }}
            transition={{ duration: 2.8, repeat: Infinity }}
          />
        </motion.button>

        <div className="grid gap-6 md:grid-cols-2">
          {sliceMoments.map((moment, index) => (
            <motion.article
              key={moment.title}
              className="group relative overflow-hidden rounded-3xl border border-white/10 bg-white/7 p-6 text-left"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ delay: index * 0.1, duration: 0.8, ease: 'easeOut' }}
            >
              <span className="text-xs uppercase tracking-[0.4em] text-mist/60">Phase {index + 1}</span>
              <h3 className="mt-3 font-display text-2xl text-white">{moment.title}</h3>
              <p className="mt-4 text-mist/80">{moment.description}</p>
              <motion.div
                className="absolute inset-0 rounded-3xl bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.22),_transparent_65%)] opacity-0 transition group-hover:opacity-100"
              />
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
