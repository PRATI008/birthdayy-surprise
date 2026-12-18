import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowDown, Gift, Heart, Sparkles, Volume2, VolumeX, PartyPopper, Cake } from "lucide-react";
import React from "react";
const photos = [
  { src: "/images/arjun1.jpg", title: "The stylish one", caption: "A little style, a lot of personality." },
  { src: "/images/arjun2.jpg", title: "Peaceful moments", caption: "May life always keep you surrounded by positivity." },
  { src: "/images/arjun3.jpg", title: "Beautiful memories", caption: "Collecting moments that become memories." },
];

const wishes = [
  "Aapki zindagi khushiyon, achhi sehat aur kamyabi se bhari rahe.",
  "Har naya din aapke liye naye mauke aur muskurane ki wajah lekar aaye.",
  "Aap hamesha aise hi khush rahiye, muskurate rahiye aur sabka dil jeette rahiye."
];

const romanNumerals = [
  ["XII", 50, 23],
  ["I", 79, 30],
  ["II", 96, 48],
  ["III", 104, 53],
  ["IV", 96, 78],
  ["V", 79, 96],
  ["VI", 50, 104],
  ["VII", 22, 96],
  ["VIII", 4, 78],
  ["IX", -3, 53],
  ["X", 4, 30],
  ["XI", 22, 12],
];

function getNextBirthdayMidnight(now) {
  const year = now.getFullYear();
  let target = new Date(year, 11, 18, 0, 0, 0, 0);
  if (now >= target) target = new Date(year + 1, 11, 18, 0, 0, 0, 0);
  return target;
}

function getNextLocalMidnight(now) {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
}

function LuxuryMidnightSplash({ onEnter }) {
  const [now, setNow] = useState(() => new Date());
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  const [stageReady, setStageReady] = useState(false);
  const audioRef = React.useRef(null);
  const celebrationRef = React.useRef(false);
  const lastTickSecondRef = React.useRef(null);

  const playTick = React.useCallback((isTock) => {
    if (!soundEnabled || !audioRef.current) return;
    const ctx = audioRef.current;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const start = ctx.currentTime;
    osc.type = "sine";
    osc.frequency.setValueAtTime(isTock ? 820 : 1040, start);
    gain.gain.setValueAtTime(.0001, start);
    gain.gain.exponentialRampToValueAtTime(.018, start + .006);
    gain.gain.exponentialRampToValueAtTime(.0001, start + .055);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + .06);
  }, [soundEnabled]);

  const playCelebrationSound = React.useCallback(() => {
    if (!soundEnabled || !audioRef.current) return;
    const ctx = audioRef.current;
    [392, 523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = ctx.currentTime + i * .13;
      osc.type = i % 2 ? "triangle" : "sine";
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(.0001, start);
      gain.gain.exponentialRampToValueAtTime(.09, start + .03);
      gain.gain.exponentialRampToValueAtTime(.0001, start + .75);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + .78);
    });
  }, [soundEnabled]);

  const announceBirthday = React.useCallback(() => {
    if (!soundEnabled || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance("Happy birthday, Bhaiya!");
    utterance.rate = 0.82;
    utterance.pitch = 1.08;
    utterance.volume = 0.9;
    const voices = window.speechSynthesis.getVoices();
    const preferred = voices.find(voice => /en-IN|en-GB|en-US/i.test(voice.lang));
    if (preferred) utterance.voice = preferred;
    window.speechSynthesis.speak(utterance);
  }, [soundEnabled]);

  const triggerCelebration = React.useCallback((isTest = false) => {
    if (celebrationRef.current) return;
    celebrationRef.current = true;
    setCelebrating(true);
    setStageReady(false);
    window.setTimeout(() => setStageReady(true), 120);
    playCelebrationSound();
    window.setTimeout(announceBirthday, 180);
  }, [announceBirthday, playCelebrationSound]);

  useEffect(() => {
    const tick = () => setNow(new Date());
    const interval = window.setInterval(tick, 100);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", tick);
      if (audioRef.current) audioRef.current.close().catch(() => {});
    };
  }, []);

  useEffect(() => {
    const second = now.getSeconds();
    if (second !== lastTickSecondRef.current) {
      lastTickSecondRef.current = second;
      playTick(second % 2 === 0);
    }
  }, [now, playTick]);

  const enableSound = async () => {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!audioRef.current) audioRef.current = new AudioContext();
      await audioRef.current.resume();
      setSoundEnabled(true);
    } catch (e) {
      setSoundEnabled(false);
    }
  };

  const disableSound = () => {
    setSoundEnabled(false);
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  };

  const countdownTarget = getNextLocalMidnight(now);
  const remaining = Math.max(0, countdownTarget.getTime() - now.getTime());
  const isBirthday = now.getMonth() === 11 && now.getDate() === 18;
  const hours = Math.floor(remaining / 3600000);
  const minutes = Math.floor((remaining % 3600000) / 60000);
  const seconds = Math.floor((remaining % 60000) / 1000);

  useEffect(() => {
    const birthdayTarget = getNextBirthdayMidnight(now);
    const birthdayRemaining = birthdayTarget.getTime() - now.getTime();
    if (birthdayRemaining <= 100) triggerCelebration();
  }, [now, triggerCelebration]);

  const millis = now.getMilliseconds();
  const secondsAngle = (now.getSeconds() + millis / 1000) * 6;
  const minutesAngle = (now.getMinutes() + now.getSeconds() / 60) * 6;
  const hoursAngle = ((now.getHours() % 12) + now.getMinutes() / 60) * 30;

  if (celebrating) {
    return (
      <motion.section className="midnight-celebration" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <div className="midnight-flash" />
        <div className="birthday-fireworks" aria-hidden="true">
          {Array.from({ length: 9 }, (_, i) => <i key={i} style={{ "--firework": i }} />)}
        </div>
        <div className="celebration-confetti" aria-hidden="true">
          {Array.from({ length: 64 }, (_, i) => <i key={i} style={{ "--confetti": i }} />)}
        </div>
        <div className="midnight-balloons" aria-hidden="true">
          {["#dfb45b", "#b58aef", "#dc718d", "#7fc3b8", "#a77ce2"].map((color, i) => (
            <motion.span key={color} style={{ "--balloon-color": color, "--balloon-index": i }} initial={{ y: 180, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: .35 + i * .12, duration: 1.4 }}>
              <img src="/images/balloons.jpg" alt="" aria-hidden="true" />
            </motion.span>
          ))}
        </div>
        <motion.div className="birthday-reveal" initial={{ scale: .72, opacity: 0, y: 30 }} animate={{ scale: 1, opacity: 1, y: 0 }} transition={{ delay: .65, type: "spring", stiffness: 90 }}>
          <p className="birthday-kicker"><Sparkles size={16} /> A MAGICAL MIDNIGHT MOMENT <Sparkles size={16} /></p>
          <h1>HAPPY BIRTHDAY</h1>
          <h2>ARJUN BHAIYA!</h2>
          <p>Today is your special day. May your life always be filled with happiness, success, good health and endless smiles.</p>
          {stageReady && (
            <motion.button className="enter-surprise-button" onClick={onEnter} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
              <Gift size={19} /> ENTER YOUR BIRTHDAY SURPRISE <span>→</span>
            </motion.button>
          )}
        </motion.div>
      </motion.section>
    );
  }

  return (
    <motion.section className="luxury-splash" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 1.03 }}>
      <div className="splash-stars" aria-hidden="true">
        {Array.from({ length: 35 }, (_, i) => <i key={i} style={{ "--star": i }} />)}
      </div>
      <div className="luxury-vignette" />
      <motion.div className="clock-header" initial={{ y: -12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: .25 }}>
        <span>THE COUNTDOWN BEGINS</span>
        <strong>For Arjun Bhaiya</strong>
      </motion.div>

      <motion.div className="luxury-clock-shell" initial={{ scale: .82, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 1, type: "spring" }}>
        <div className="clock-crown"><i /><i /><i /></div>
        <svg className="luxury-clock" viewBox="0 0 200 200" role="img" aria-label={`Luxury clock showing ${now.toLocaleTimeString()}`}>
          <defs>
            <radialGradient id="clockFace" cx="42%" cy="32%">
              <stop offset="0%" stopColor="#fff8dc" />
              <stop offset="48%" stopColor="#c9a85a" />
              <stop offset="78%" stopColor="#80602e" />
              <stop offset="100%" stopColor="#392715" />
            </radialGradient>
            <linearGradient id="goldFrame" x1="0" x2="1" y1="0" y2="1">
              <stop offset="0%" stopColor="#fff2a8" />
              <stop offset="18%" stopColor="#b17a29" />
              <stop offset="44%" stopColor="#f7d77a" />
              <stop offset="72%" stopColor="#8a5b1e" />
              <stop offset="100%" stopColor="#fff1a6" />
            </linearGradient>
            <filter id="clockShadow" x="-30%" y="-30%" width="160%" height="160%">
              <feDropShadow dx="0" dy="12" stdDeviation="10" floodColor="#000" floodOpacity=".75" />
            </filter>
          </defs>
          <circle cx="100" cy="100" r="96" fill="#241a12" stroke="url(#goldFrame)" strokeWidth="8" filter="url(#clockShadow)" />
          <circle cx="100" cy="100" r="86" fill="url(#clockFace)" stroke="#ffedaa" strokeWidth="1.5" />
          <circle cx="100" cy="100" r="82" fill="none" stroke="#5e431f" strokeWidth=".7" />
          {Array.from({ length: 60 }, (_, i) => {
            const angle = i * 6 * Math.PI / 180;
            const outer = i % 5 === 0 ? 74 : 78;
            const inner = i % 5 === 0 ? 68 : 75;
            return <line key={i} x1={100 + Math.sin(angle) * inner} y1={100 - Math.cos(angle) * inner} x2={100 + Math.sin(angle) * outer} y2={100 - Math.cos(angle) * outer} stroke={i % 5 === 0 ? "#382918" : "#6f5732"} strokeWidth={i % 5 === 0 ? 1.7 : .65} />;
          })}
          {romanNumerals.map(([label, x, y]) => (
            <text key={label} x={x + 24} y={y + 50} textAnchor="middle" fill="#3a2814" fontFamily="Georgia, serif" fontSize={label.length > 1 ? 8.5 : 9.5} fontWeight="700">{label}</text>
          ))}
          <g className="clock-hands">
            <g transform={`rotate(${hoursAngle} 100 100)`}>
              <line x1="100" y1="112" x2="100" y2="62" stroke="#322313" strokeWidth="7" strokeLinecap="round" />
              <line x1="100" y1="112" x2="100" y2="64" stroke="#b58b3d" strokeWidth="2" strokeLinecap="round" />
            </g>
            <g transform={`rotate(${minutesAngle} 100 100)`}>
              <line x1="100" y1="115" x2="100" y2="43" stroke="#322313" strokeWidth="4.5" strokeLinecap="round" />
              <line x1="100" y1="115" x2="100" y2="45" stroke="#d7b96f" strokeWidth="1.4" strokeLinecap="round" />
            </g>
            <g transform={`rotate(${secondsAngle} 100 100)`}>
              <line x1="100" y1="119" x2="100" y2="30" stroke="#9a2029" strokeWidth="1.7" strokeLinecap="round" />
              <circle cx="100" cy="119" r="4" fill="#9a2029" />
            </g>
          </g>
          <circle cx="100" cy="100" r="5.5" fill="#fff1a2" stroke="#5c401d" strokeWidth="2" />
          <ellipse cx="77" cy="46" rx="31" ry="13" fill="#fff" opacity=".11" transform="rotate(-28 77 46)" />
        </svg>
        <div className="clock-pendulum"><i /></div>
      </motion.div>

      <motion.div className="midnight-countdown" initial={{ y: 18, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: .7 }}>
        <span className="countdown-label">{isBirthday ? "MIDNIGHT CELEBRATION" : "UNTIL ARJUN BHAIYA'S BIRTHDAY"}</span>
        <div className="countdown-values" aria-live="polite">
          <div><strong>{String(hours).padStart(2, "0")}</strong><span>HOURS</span></div>
          <b>:</b>
          <div><strong>{String(minutes).padStart(2, "0")}</strong><span>MINUTES</span></div>
          <b>:</b>
          <div><strong>{String(seconds).padStart(2, "0")}</strong><span>SECONDS</span></div>
        </div>
      </motion.div>

      <div className="splash-controls">
        <button type="button" onClick={soundEnabled ? disableSound : enableSound} className="clock-sound-button" aria-label={soundEnabled ? "Disable clock sound" : "Enable clock sound"}>
          {soundEnabled ? <Volume2 size={17} /> : <VolumeX size={17} />}
          <span>{soundEnabled ? "Sound enabled" : "Enable sound & voice"}</span>
        </button>
        {import.meta.env.DEV && (
          <button type="button" className="test-midnight-button" onClick={() => triggerCelebration(true)}>
            TEST MIDNIGHT
          </button>
        )}
      </div>
    </motion.section>
  );
}

function App() {
  const [splashComplete, setSplashComplete] = useState(false);
  const [opened, setOpened] = useState(false);
  const [giftOpen, setGiftOpen] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [confetti, setConfetti] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState(null);

  useEffect(() => {
    if (opened) {
      setConfetti(true);
      const timer = setTimeout(() => setConfetti(false), 5200);
      return () => clearTimeout(timer);
    }
  }, [opened]);

  useEffect(() => {
    if (!selectedPhoto) return undefined;
    const closeOnEscape = event => {
      if (event.key === "Escape") setSelectedPhoto(null);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [selectedPhoto]);

  const playChime = () => {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioContext();
      const notes = [
        392, 392, 440, 392, 523.25, 493.88,
        392, 392, 440, 392, 587.33, 523.25,
        392, 392, 784, 659.25, 523.25, 493.88, 440,
        698.46, 698.46, 659.25, 523.25, 587.33, 523.25
      ];
      const durations = [
        .18, .18, .38, .38, .38, .72,
        .18, .18, .38, .38, .38, .72,
        .18, .18, .38, .38, .38, .38, .72,
        .18, .18, .38, .38, .38, .72
      ];
      let offset = 0;
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = i % 4 === 0 ? "triangle" : "sine";
        osc.frequency.setValueAtTime(freq, ctx.currentTime + offset);
        gain.gain.setValueAtTime(0.0001, ctx.currentTime + offset);
        gain.gain.exponentialRampToValueAtTime(.11, ctx.currentTime + offset + .025);
        gain.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime + offset + durations[i]);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + offset);
        osc.stop(ctx.currentTime + offset + durations[i] + .05);
        offset += durations[i] + .04;
      });
      setTimeout(() => ctx.close(), (offset + .5) * 1000);
    } catch (e) { console.log("Audio is not available in this browser."); }
  };

  const toggleSound = () => {
    setSoundOn(v => {
      const next = !v;
      if (next) window.setTimeout(playChime, 20);
      return next;
    });
  };

  const openSurprise = () => {
    setOpened(true);
    if (soundOn) playChime();
  };

  return (
    <AnimatePresence mode="wait">
      {!splashComplete ? (
        <LuxuryMidnightSplash key="midnight-splash" onEnter={() => setSplashComplete(true)} />
      ) : (
    <main>
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <div className="particle-field" aria-hidden="true">
        {Array.from({ length: 22 }, (_, i) => <i key={i} style={{ "--particle": i }} />)}
      </div>
      {confetti && <div className="confetti-layer" aria-hidden="true">{Array.from({ length: 70 }, (_, i) => <i key={i} style={{ "--i": i, "--x": `${(i * 37) % 100}%`, "--delay": `${(i % 12) * .08}s`, "--speed": `${2.5 + (i % 10) * .22}s` }} />)}</div>}
      <div className="balloon-field" aria-hidden="true">
        {[
          ["balloon-one", "#a978d8"],
          ["balloon-two", "#d77c9f"],
          ["balloon-three", "#7e64b8"],
          ["balloon-four", "#e5a85f"],
          ["balloon-five", "#69aeb1"]
        ].map(([className, color]) => (
          <span key={className} className={`balloon ${className}`} style={{ "--balloon": color }} />
        ))}
      </div>

      <button className="sound-button" onClick={toggleSound} aria-label="Toggle celebration sound">
        {soundOn ? <Volume2 size={18} /> : <VolumeX size={18} />}
        <span>{soundOn ? "Sound on" : "Sound off"}</span>
      </button>

      <AnimatePresence mode="wait">
        {!opened ? (
          <motion.section className="intro-screen" key="intro" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: -20 }}>
            <motion.div className="tiny-label" initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: .2 }}>
              <Sparkles size={15} /> A LITTLE SOMETHING MADE WITH LOVE
            </motion.div>
            <motion.div className="intro-photo-wrap" initial={{ scale: .82, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: .8, delay: .25 }}>
              <img src={photos[0].src} alt="Arjun Bhaiya" className="intro-photo" />
              <span className="photo-glow" />
            </motion.div>
            <motion.p className="eyebrow" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .55 }}>TODAY IS ALL ABOUT YOU</motion.p>
            <motion.h1 initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: .65 }}>
              Hey, Arjun <em>Bhaiya!</em>
            </motion.h1>
            <motion.p className="intro-copy" initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: .8 }}>
              A small digital surprise for someone truly special.
            </motion.p>
            <motion.button className="primary-button" onClick={openSurprise} whileHover={{ scale: 1.04 }} whileTap={{ scale: .97 }} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1 }}>
              <Gift size={19} /> Unlock your surprise <span>↗</span>
            </motion.button>
            <div className="intro-foot"><Heart size={13} fill="currentColor" /> MADE JUST FOR YOU <Heart size={13} fill="currentColor" /></div>
          </motion.section>
        ) : (
          <motion.div key="celebration" className="celebration" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <section className="hero section-shell">
              <div className="hero-copy">
                <div className="tiny-label"><Sparkles size={15} /> A DAY TO REMEMBER</div>
                <p className="eyebrow">18 DECEMBER · YOUR SPECIAL DAY</p>
                <h1>Happy Birthday,<br /><em>Arjun Bhaiya!</em></h1>
                <p className="hero-description">Aaj ka din aapke naam. May your year be filled with laughter, good health, new achievements and countless beautiful moments.</p>
                <a className="scroll-link" href="#wishes">Explore your surprise <ArrowDown size={16} /></a>
              </div>
              <div className="hero-visual">
                <div className="orbit orbit-a" /><div className="orbit orbit-b" />
                <div className="hero-image-frame"><img src={photos[0].src} alt="Arjun Bhaiya smiling" /></div>
                <span className="floating-star star-a">✦</span><span className="floating-star star-b">✧</span>
                <div className="image-tag"><span>✦</span> THE MAIN CHARACTER</div>
              </div>
              <div className="hero-bottom">CELEBRATING YOU <span>✦</span> WITH LOTS OF GOOD WISHES</div>
            </section>

            <section className="wish-section section-shell" id="wishes">
              <div className="section-heading">
                <p className="eyebrow">A FEW WORDS FROM THE HEART</p>
                <h2>Wishing you a year<br /><em>as wonderful as you.</em></h2>
              </div>
              <div className="wish-grid">
                {wishes.map((wish, i) => <motion.article className="wish-card" key={wish} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * .12 }}>
                  <span className="wish-number">0{i + 1}</span><Heart size={19} /><p>{wish}</p>
                </motion.article>)}
              </div>
            </section>

            <section className="memories-section section-shell">
              <div className="section-heading centered">
                <p className="eyebrow">LITTLE MOMENTS, BIG MEMORIES</p>
                <h2>Some moments worth<br /><em>celebrating.</em></h2>
              </div>
              <div className="gallery">
                {photos.map((photo, i) => <motion.figure className={`gallery-card gallery-${i + 1}`} key={photo.src} initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * .13 }}>
                  <button className="gallery-image" type="button" onClick={() => setSelectedPhoto(photo)} aria-label={`View ${photo.title} in full size`}>
                    <img src={photo.src} alt={photo.title} loading="lazy" />
                    <span className="gallery-view">VIEW PHOTO ↗</span>
                  </button>
                  <figcaption><span>{photo.title}</span><small>{photo.caption}</small></figcaption>
                </motion.figure>)}
              </div>
            </section>

            <AnimatePresence>
              {selectedPhoto && (
                <motion.div className="lightbox" role="dialog" aria-modal="true" aria-label={selectedPhoto.title} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedPhoto(null)}>
                  <motion.div className="lightbox-frame" initial={{ scale: .88, y: 25 }} animate={{ scale: 1, y: 0 }} exit={{ scale: .92, y: 20 }} onClick={e => e.stopPropagation()}>
                    <button className="lightbox-close" type="button" onClick={() => setSelectedPhoto(null)} aria-label="Close photo">×</button>
                    <img src={selectedPhoto.src} alt={selectedPhoto.title} />
                    <div className="lightbox-caption"><strong>{selectedPhoto.title}</strong><span>{selectedPhoto.caption}</span></div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            <section className="gift-section section-shell">
              <div className="gift-card">
                <div className="gift-sparkle"><Sparkles /></div>
                <p className="eyebrow">ONE LAST LITTLE SURPRISE</p>
                <h2>There's a gift<br /><em>waiting for you.</em></h2>
                <p className="gift-copy">Aapke liye dil se ek chhoti si wish — hamesha khush rahiye, healthy rahiye aur life mein khoob aage badhiye.</p>
                {!giftOpen && (
                  <motion.div className="closed-gift-showcase" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                    <motion.img className="premium-gift-photo" src="/images/premium-gift-box.jpg" alt="Large premium wrapped birthday gift box" animate={{ y: [0, -10, 0], rotate: [-1, 1, -1] }} transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }} />
                    <img className="closed-rose" src="/images/red-roses.jpg" alt="Birthday roses" />
                    <img className="closed-presents" src="/images/wrapped-presents.jpg" alt="Wrapped presents" />
                  </motion.div>
                )}
                <motion.button className="gift-button" onClick={() => setGiftOpen(v => !v)} whileHover={{ scale: 1.05 }} whileTap={{ scale: .96 }}>
                  <Gift size={19} /> {giftOpen ? "Wrap it again" : "Open your big gift"}
                </motion.button>
                <AnimatePresence>{giftOpen && <motion.div className="gift-message" initial={{ opacity: 0, scale: .85, y: 25 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: .9, y: 15 }}>
                  <div className="cake-icon"><Cake size={34} /></div>
                  <h3>Keep shining, Arjun Bhaiya! ✨</h3>
                  <p className="gift-line">Aapke liye real-world surprises ka celebration box!</p>
                  <div className="party-burst" aria-hidden="true">
                    {Array.from({ length: 28 }, (_, i) => <i key={i} style={{ "--party": i }} />)}
                  </div>
                  <div className="mega-gift-stage" aria-label="Birthday surprise gifts">
                    <motion.img className="stage-balloon balloon-a" src="/images/balloons.jpg" alt="Party balloons" initial={{ opacity: 0, scale: .5 }} animate={{ opacity: 1, scale: 1 }} />
                    <motion.img className="stage-balloon balloon-b" src="/images/balloons.jpg" alt="Party balloons" initial={{ opacity: 0, scale: .5 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: .15 }} />
                    <motion.img className="stage-balloon balloon-c" src="/images/balloons.jpg" alt="Party balloons" initial={{ opacity: 0, scale: .5 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: .25 }} />
                    <motion.div className="opened-box" initial={{ scale: .7, y: 55 }} animate={{ scale: 1, y: 0 }} transition={{ type: "spring", stiffness: 110, damping: 12 }}>
                      <div className="box-lid"><span className="lid-ribbon" /></div>
                      <div className="box-rays" />
                      <motion.div className="inside-gift car-gift" initial={{ y: 80, opacity: 0, rotate: -12 }} animate={{ y: -82, opacity: 1, rotate: -4 }} transition={{ delay: .45, type: "spring" }}><img src="/images/dream-car.jpg" alt="Dream car" /><small>Dream Car</small></motion.div>
                      <motion.div className="inside-gift phone-gift" initial={{ y: 75, opacity: 0, rotate: 12 }} animate={{ y: -42, opacity: 1, rotate: 5 }} transition={{ delay: .58, type: "spring" }}><img src="/images/smartphone.jpg" alt="Smartphone" /><small>Phone</small></motion.div>
                      <motion.div className="inside-gift gun-gift" initial={{ y: 70, opacity: 0, rotate: -8 }} animate={{ y: -28, opacity: 1, rotate: -12 }} transition={{ delay: .68, type: "spring" }}><img src="/images/water-gun.jpg" alt="Toy water gun" /><small>Water Gun</small></motion.div>
                      <motion.div className="inside-gift chocolate-gift" initial={{ y: 70, opacity: 0 }} animate={{ y: -10, opacity: 1 }} transition={{ delay: .78, type: "spring" }}><img src="/images/chocolates.jpg" alt="Chocolates" /><small>Chocolates</small></motion.div>
                      <motion.div className="inside-gift cover-gift" initial={{ y: 70, opacity: 0, rotate: 8 }} animate={{ y: 2, opacity: 1, rotate: 8 }} transition={{ delay: .88, type: "spring" }}><img src="/images/phone-cover.jpg" alt="Phone cover" /><small>Phone Cover</small></motion.div>
                      <motion.div className="inside-gift glass-gift" initial={{ y: 70, opacity: 0, rotate: -8 }} animate={{ y: 10, opacity: 1, rotate: -6 }} transition={{ delay: .98, type: "spring" }}><img src="/images/gift-glass.jpg" alt="Gift glass" /><small>Gift Glass</small></motion.div>
                      <motion.div className="inside-gift watch-gift" initial={{ y: 70, opacity: 0 }} animate={{ y: 58, opacity: 1 }} transition={{ delay: 1.08, type: "spring" }}><img src="/images/smart-watch.jpg" alt="Smart watch" /><small>Watch</small></motion.div>
                      <motion.div className="inside-gift headphone-gift" initial={{ y: 70, opacity: 0 }} animate={{ y: 38, opacity: 1 }} transition={{ delay: 1.18, type: "spring" }}><img src="/images/headphones.jpg" alt="Headphones" /><small>Headphones</small></motion.div>
                      <motion.div className="inside-gift sunglass-gift" initial={{ y: 70, opacity: 0 }} animate={{ y: 72, opacity: 1 }} transition={{ delay: 1.28, type: "spring" }}><img src="/images/sunglasses.jpg" alt="Sunglasses" /><small>Sunglasses</small></motion.div>
                      <motion.div className="inside-gift cake-gift" initial={{ y: 70, opacity: 0 }} animate={{ y: -125, opacity: 1 }} transition={{ delay: 1.38, type: "spring" }}><img src="/images/birthday-cake.jpg" alt="Birthday cake" /><small>Happy Birthday Cake</small></motion.div>
                      <div className="box-base">
                        <div className="base-ribbon-v" />
                        <div className="base-ribbon-h" />
                        <span className="box-bow" aria-hidden="true" />
                      </div>
                    </motion.div>
                  </div>
                  <div className="hearts">♥　✦　♥</div>
                </motion.div>}</AnimatePresence>
              </div>
            </section>

            <footer className="footer">
              <PartyPopper size={19} /><p>Made with respect, warmth & lots of good wishes.</p>
              <strong>HAPPY BIRTHDAY, ARJUN BHAIYA ❤️</strong>
              <span>ONE DAY. MANY SMILES. A LIFETIME OF MEMORIES.</span>
            </footer>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
      )}
    </AnimatePresence>
  );
}

export default App;