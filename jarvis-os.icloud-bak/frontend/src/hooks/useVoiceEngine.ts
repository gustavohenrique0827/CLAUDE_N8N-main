import { useCallback, useEffect, useRef } from "react";
import { useJarvisStore } from "../state/store";

function getRecognitionCtor(): (new () => SpeechRecognition) | null {
  return window.SpeechRecognition ?? window.webkitSpeechRecognition ?? null;
}

// SpeechSynthesisVoice has no reliable cross-browser "gender" field, so this is a
// best-effort name heuristic. Known female PT voices first (Aurora is a female
// persona), then anything NOT matching a known male name — falls back to whatever
// the browser/OS defaults to.
//
// `localService` is filtered for FIRST and separately from the gender heuristic:
// remote (network-backed) voices and unusual "novelty" voice entries some
// browser/OS combinations expose can silently fail to produce any audio at all —
// a local, on-device voice is far more likely to actually speak.
//
// QUALITY_HINTS is a second, separate filter layered on top: OS voice catalogs
// usually ship a basic/compact voice alongside a higher-fidelity one (macOS:
// "Luciana" vs "Luciana (Enhanced)"/neural variants) — the basic tier is what
// actually sounds "robotic". Prefer the higher-fidelity one wherever one exists.
const KNOWN_FEMALE_PT_VOICE_NAMES = ["luciana", "joana", "camila", "fernanda", "vitória", "vitoria", "female", "maria"];
const KNOWN_MALE_PT_VOICE_NAMES = ["felipe", "daniel", "diego", "ricardo", "rodrigo", "thiago", "male"];
const QUALITY_HINTS = ["enhanced", "premium", "neural", "natural", "plus", "siri"];

function pickPortugueseFemaleVoice(): SpeechSynthesisVoice | null {
  const voices = window.speechSynthesis.getVoices();
  const ptVoices = voices.filter((v) => v.lang.toLowerCase().startsWith("pt"));
  if (ptVoices.length === 0) return null;

  const brVoices = ptVoices.filter((v) => v.lang.toLowerCase() === "pt-br");
  const pool = brVoices.length > 0 ? brVoices : ptVoices;

  const localPool = pool.filter((v) => v.localService);
  const searchPool = localPool.length > 0 ? localPool : pool;

  const isFemale = (v: SpeechSynthesisVoice) => KNOWN_FEMALE_PT_VOICE_NAMES.some((n) => v.name.toLowerCase().includes(n));
  const isMale = (v: SpeechSynthesisVoice) => KNOWN_MALE_PT_VOICE_NAMES.some((n) => v.name.toLowerCase().includes(n));
  const isHighQuality = (v: SpeechSynthesisVoice) => QUALITY_HINTS.some((h) => v.name.toLowerCase().includes(h));

  return (
    searchPool.find((v) => isFemale(v) && isHighQuality(v)) ??
    searchPool.find((v) => !isMale(v) && isHighQuality(v)) ??
    searchPool.find((v) => isFemale(v)) ??
    searchPool.find((v) => !isMale(v)) ??
    searchPool[0] ??
    null
  );
}

/**
 * Push-to-talk style dictation + TTS playback + mic-volume metering for the sphere.
 * Separate from useWakeWord, which owns its own always-on recognition instance.
 */
export function useVoiceEngine(onFinalTranscript: (text: string) => void) {
  const setIsListening = useJarvisStore((s) => s.setIsListening);
  const setIsSpeaking = useJarvisStore((s) => s.setIsSpeaking);
  const setInterimTranscript = useJarvisStore((s) => s.setInterimTranscript);
  const setMicVolume = useJarvisStore((s) => s.setMicVolume);
  const setSphereMode = useJarvisStore((s) => s.setSphereMode);
  const setVoiceSupport = useJarvisStore((s) => s.setVoiceSupport);

  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const speechHeartbeatRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const sttSupported = getRecognitionCtor() !== null;
    const ttsSupported = "speechSynthesis" in window;
    setVoiceSupport(sttSupported, ttsSupported);
  }, [setVoiceSupport]);

  const stopVolumeMetering = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    void audioCtxRef.current?.close().catch(() => undefined);
    audioCtxRef.current = null;
    analyserRef.current = null;
    setMicVolume(0);
  }, [setMicVolume]);

  const startVolumeMetering = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const audioCtx = new AudioContext();
      audioCtxRef.current = audioCtx;
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      analyserRef.current = analyser;

      const data = new Uint8Array(analyser.frequencyBinCount);
      const tick = () => {
        analyser.getByteFrequencyData(data);
        const avg = data.reduce((sum, v) => sum + v, 0) / data.length;
        setMicVolume(avg / 255);
        rafRef.current = requestAnimationFrame(tick);
      };
      tick();
    } catch {
      // Mic permission denied or unavailable — voice UI stays disabled, chat-by-text still works.
    }
  }, [setMicVolume]);

  const stopPushToTalk = useCallback(() => {
    recognitionRef.current?.stop();
  }, []);

  const startPushToTalk = useCallback(() => {
    const Ctor = getRecognitionCtor();
    if (!Ctor) return;

    // Direct user gesture (mic click) — good spot to unlock audible speechSynthesis
    // for the rest of the session (see primeSpeech below).
    if ("speechSynthesis" in window) window.speechSynthesis.speak(new SpeechSynthesisUtterance(" "));

    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }

    const recognition = new Ctor();
    recognition.lang = "pt-BR";
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onstart = () => {
      setIsListening(true);
      setSphereMode("listening");
      void startVolumeMetering();
    };

    recognition.onresult = (event) => {
      let finalText = "";
      let interim = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) finalText += result[0].transcript;
        else interim += result[0].transcript;
      }
      setInterimTranscript(interim);
      if (finalText.trim()) {
        onFinalTranscript(finalText.trim());
      }
    };

    recognition.onerror = () => {
      setIsListening(false);
      setSphereMode("idle");
      stopVolumeMetering();
    };

    recognition.onend = () => {
      setIsListening(false);
      setInterimTranscript("");
      // Don't clobber a mode transition already triggered by the final transcript
      // (e.g. sendMessage already flipped this to "thinking").
      if (useJarvisStore.getState().sphereMode === "listening") {
        setSphereMode("idle");
      }
      stopVolumeMetering();
    };

    recognitionRef.current = recognition;
    recognition.start();
  }, [onFinalTranscript, setIsListening, setInterimTranscript, setSphereMode, startVolumeMetering, stopVolumeMetering]);

  const interrupt = useCallback(() => {
    window.speechSynthesis?.cancel();
    if (speechHeartbeatRef.current) {
      clearInterval(speechHeartbeatRef.current);
      speechHeartbeatRef.current = null;
    }
    setIsSpeaking(false);
  }, [setIsSpeaking]);

  /**
   * Chrome only allows speechSynthesis to actually produce audible sound when
   * playback is tied to user activation. Aurora's real speak() call happens later,
   * async, once the AI response arrives — well outside that window, so Chrome
   * silently no-ops it (the API still reports "speaking" as if it worked).
   * Call this synchronously from the same click/keydown handler that sends the
   * message — an empty utterance "unlocks" audio for the rest of the session
   * without producing any audible artifact of its own.
   */
  const primeSpeech = useCallback(() => {
    if (!("speechSynthesis" in window)) return;
    // A single space, not an empty string — some engines skip processing an
    // empty-text utterance entirely (never engage the audio pipeline at all),
    // which would make this a no-op instead of an actual unlock.
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(" "));
  }, []);

  const stopSpeechHeartbeat = useCallback(() => {
    if (speechHeartbeatRef.current) {
      clearInterval(speechHeartbeatRef.current);
      speechHeartbeatRef.current = null;
    }
  }, []);

  const speakWithVoice = useCallback(
    (text: string, voice: SpeechSynthesisVoice | null) => {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "pt-BR";
      if (voice) utterance.voice = voice;

      utterance.onstart = () => {
        setIsSpeaking(true);
        setSphereMode("speaking");
        // Chrome bug (longstanding, still unfixed): speechSynthesis silently stalls
        // mid-utterance on longer text unless periodically nudged with pause+resume.
        // Harmless no-op on browsers that don't need it.
        speechHeartbeatRef.current = setInterval(() => {
          window.speechSynthesis.pause();
          window.speechSynthesis.resume();
        }, 5000);
      };
      utterance.onend = () => {
        setIsSpeaking(false);
        setSphereMode("idle");
        stopSpeechHeartbeat();
      };
      utterance.onerror = () => {
        setIsSpeaking(false);
        setSphereMode("idle");
        stopSpeechHeartbeat();
      };

      // Chrome bug: speechSynthesis can get stuck "pending" and never fire onstart
      // if the engine was idle. A pause+resume kick right before speak() wakes it up.
      window.speechSynthesis.pause();
      window.speechSynthesis.resume();
      window.speechSynthesis.speak(utterance);
    },
    [setIsSpeaking, setSphereMode, stopSpeechHeartbeat]
  );

  const speak = useCallback(
    (text: string) => {
      if (!("speechSynthesis" in window) || !text) return;
      window.speechSynthesis.cancel();
      stopSpeechHeartbeat();

      // NOTE: a previous version of this retried with a fallback voice if onstart
      // hadn't fired within 2.5s, assuming the picked voice was dead. In practice
      // that voice was often just slow to start, not dead — the retry queued a
      // SECOND utterance behind the first instead of replacing it, so both played
      // back to back (audible as JARVIS/Aurora repeating itself). Single call, no
      // speculative retry.
      const trySpeak = () => speakWithVoice(text, pickPortugueseFemaleVoice());

      if (window.speechSynthesis.getVoices().length === 0) {
        // Voices often load asynchronously on first use — wait for them once.
        window.speechSynthesis.addEventListener("voiceschanged", trySpeak, { once: true });
      } else {
        trySpeak();
      }
    },
    [stopSpeechHeartbeat, speakWithVoice]
  );

  useEffect(() => stopVolumeMetering, [stopVolumeMetering]);
  useEffect(() => stopSpeechHeartbeat, [stopSpeechHeartbeat]);

  return { startPushToTalk, stopPushToTalk, speak, interrupt, primeSpeech };
}
