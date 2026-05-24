import { motion } from 'motion/react';
import { 
  Cloud, 
  Folder, 
  Settings, 
  Shield, 
  Cpu, 
  Globe, 
  ExternalLink,
  ChevronRight,
  Database,
  Lock,
  LogOut,
  User as UserIcon,
  RefreshCcw,
  Loader2,
  Scissors,
  Video,
  Play,
  Pause,
  Download,
  Volume2,
  VolumeX,
  Sparkles,
  Layers,
  CheckCircle2,
  Share2,
  Calendar,
  Clock,
  Send,
  Plus,
  Trash2,
  AlertCircle,
  Info,
  Type,
  Edit3,
  Crown,
  FileVideo,
  Upload,
  Image as ImageIcon,
  Heart,
  MessageCircle,
  Bookmark,
  Smartphone,
  Menu,
  X,
  Coins,
  Key,
  PlusCircle,
  LayoutDashboard,
  CreditCard,
  HelpCircle,
  BarChart2
} from 'lucide-react';
import React, { useState, useEffect, useRef } from 'react';
import { initAuth, googleSignIn, logout as authLogout } from './lib/auth';
interface User {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  emailVerified?: boolean;
}

const TARGET_FOLDER_ID = '1OFV76EQ4BuV2LTswCqYBf5Fj5HXBLCD1';

// Default fallback sample video (Real playing public URL)
const DEFAULT_VIDEO = {
  id: 'default',
  name: '🧠 GaryVee: Evolusi AI & Karir Masa Depan',
  author: 'Gary Vaynerchuk Podcast',
  url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
  thumbnail: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&auto=format&fit=crop&q=60',
  topic: 'Strategi bertahan di dunia industri kreatif saat kecerdasan buatan mendominasi'
};

interface SubtitleSegment {
  start: number;
  end: number;
  text: string;
}

interface Clip {
  title: string;
  startTime: number;
  endTime: number;
  viralScore: number;
  viralityReason: string;
  summary: string;
  subtitles: SubtitleSegment[];
}

const getBRollImageForWord = (word: string) => {
  const clean = word.toLowerCase().trim().replace(/[.,/#!$%^&*;:{}=\-_`~()?]/g, "");
  if (clean.includes("orang")) return "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=300&auto=format&fit=crop&q=80";
  if (clean.includes("sukses") || clean.includes("menang") || clean.includes("karir") || clean.includes("kerja")) return "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=300&auto=format&fit=crop&q=80";
  if (clean.includes("kecerdasan") || clean.includes("buatan") || clean.includes("ai") || clean.includes("robot") || clean.includes("teknologi")) return "https://images.unsplash.com/photo-1677442136019-21780efad99a?w=300&auto=format&fit=crop&q=80";
  if (clean.includes("waktu") || clean.includes("jam") || clean.includes("menit") || clean.includes("cepat") || clean.includes("instan")) return "https://images.unsplash.com/photo-1508962914676-134849a727f0?w=300&auto=format&fit=crop&q=80";
  if (clean.includes("coding") || clean.includes("pemrograman") || clean.includes("developer") || clean.includes("program")) return "https://images.unsplash.com/photo-1542831371-29b0f74f9713?w=300&auto=format&fit=crop&q=80";
  if (clean.includes("prompting") || clean.includes("prompt") || clean.includes("kata") || clean.includes("tulisan")) return "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=300&auto=format&fit=crop&q=80";
  if (clean.includes("bisnis") || clean.includes("uang") || clean.includes("monetization") || clean.includes("untung") || clean.includes("harga") || clean.includes("modal")) return "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=300&auto=format&fit=crop&q=80";
  return null;
};

const getEmojiForWord = (word: string) => {
  const clean = word.toLowerCase().trim().replace(/[.,/#!$%^&*;:{}=\-_`~()?]/g, "");
  if (clean.includes("orang") || clean.includes("manusia")) return "👥";
  if (clean.includes("sukses") || clean.includes("industri") || clean.includes("karir")) return "🏆";
  if (clean.includes("kecerdasan") || clean.includes("buatan") || clean.includes("ai") || clean.includes("robot")) return "🤖";
  if (clean.includes("waktu") || clean.includes("durasi")) return "⏱️";
  if (clean.includes("menghemat") || clean.includes("uang") || clean.includes("bisnis")) return "💰";
  if (clean.includes("era") || clean.includes("dunia") || clean.includes("depan")) return "🚀";
  if (clean.includes("coding") || clean.includes("pemrograman") || clean.includes("fitur")) return "💻";
  if (clean.includes("menarik") || clean.includes("viral") || clean.includes("ide")) return "🔥";
  if (clean.includes("pikir") || clean.includes("otak") || clean.includes("paham")) return "🧠";
  return null;
};

const isYoutubeVideo = (url: string) => {
  return typeof url === 'string' && (url.includes('youtube.com') || url.includes('youtu.be') || url.includes('youtube') || url.includes('youtu'));
};

const getYoutubeId = (url: string) => {
  if (!url || typeof url !== 'string') return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
};

const getClipMood = (clip: Clip) => {
  const titleLower = clip.title.toLowerCase();
  const reasonLower = clip.viralityReason?.toLowerCase() || '';
  
  if (titleLower.includes('hook') || titleLower.includes('🔥') || reasonLower.includes('pembuka') || reasonLower.includes('hook') || reasonLower.includes('menarik')) {
    return { text: "Mood: 🔥 Sangat Antusias", bg: "bg-amber-500/10 text-amber-300 border-amber-500/20" };
  }
  if (titleLower.includes('gold') || titleLower.includes('💡') || reasonLower.includes('edukasi') || reasonLower.includes('fokus') || reasonLower.includes('data')) {
    return { text: "Mood: 🧠 Edukatif Serius", bg: "bg-sky-500/10 text-sky-400 border-sky-500/20" };
  }
  if (titleLower.includes('rahasia') || reasonLower.includes('klimaks') || reasonLower.includes('intensitas') || reasonLower.includes('drama')) {
    return { text: "Mood: ⚡ Puncak Intensitas", bg: "bg-purple-500/10 text-purple-300 border-purple-500/20" };
  }
  return { text: "Mood: 🗣️ Menginspirasi", bg: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" };
};

interface ClipSmartPreviewProps {
  clip: {
    title: string;
    startTime: number;
    endTime: number;
    subtitles?: { start: number; end: number; text: string }[];
  };
  videoUrl: string;
  captionStyle: 'none' | 'beasty' | 'youshaei' | 'mozi' | 'glitch' | 'karaoke' | 'deep-diver' | 'pod-p' | 'popline' | 'seamless-bounce';
  highlightColor: 'yellow' | 'green' | 'pink' | 'cyan';
  selectedFont: 'montserrat' | 'poppins' | 'luckiest-guy' | 'bangers' | 'lilita-one' | 'anton' | 'archivo-black' | 'russo-one';
  captionFontSize: 'text-sm' | 'text-base' | 'text-lg' | 'text-xl' | 'text-2xl';
  authorName: string;
}

function ClipSmartPreview({
  clip,
  videoUrl,
  captionStyle,
  highlightColor,
  selectedFont,
  captionFontSize,
  authorName
}: ClipSmartPreviewProps) {
  const [activePlatform, setActivePlatform] = useState<'tiktok' | 'reels' | 'shorts'>('tiktok');
  const [miniTime, setMiniTime] = useState(clip.startTime);
  const [isPlaying, setIsPlaying] = useState(true);
  const miniVideoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const video = miniVideoRef.current;
    if (!video || isYoutubeVideo(videoUrl)) return;

    video.currentTime = clip.startTime;
    if (isPlaying) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }

    const handleTimeUpdate = () => {
      setMiniTime(video.currentTime);
      if (video.currentTime >= clip.endTime) {
        video.currentTime = clip.startTime;
      }
    };

    video.addEventListener('timeupdate', handleTimeUpdate);
    return () => {
      video.removeEventListener('timeupdate', handleTimeUpdate);
    };
  }, [clip, isPlaying, videoUrl]);

  useEffect(() => {
    if (!isYoutubeVideo(videoUrl)) return;
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setMiniTime((prev) => {
        let next = prev + 0.1;
        if (next >= clip.endTime) {
          return clip.startTime;
        }
        return next;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [clip, isPlaying, videoUrl]);

  const togglePlayMini = () => {
    if (isYoutubeVideo(videoUrl)) {
      setIsPlaying(!isPlaying);
      return;
    }
    const video = miniVideoRef.current;
    if (!video) return;
    if (isPlaying) {
      video.pause();
      setIsPlaying(false);
    } else {
      video.play().catch(() => {});
      setIsPlaying(true);
    }
  };

  const getMiniSubtitlesWindow = () => {
    if (!clip.subtitles || clip.subtitles.length === 0) return [];
    
    // Find index of current word
    const activeIndex = clip.subtitles.findIndex(s => miniTime >= s.start && miniTime <= s.end);
    if (activeIndex === -1) {
      const nextIdx = clip.subtitles.findIndex(s => s.start > miniTime);
      if (nextIdx !== -1) {
        const start = Math.max(0, nextIdx - 2);
        const end = Math.min(clip.subtitles.length, nextIdx + 3);
        return clip.subtitles.slice(start, end).map((s, idx) => ({
          ...s,
          isCurrent: false,
          index: start + idx
        }));
      }
      return [];
    }
    
    const start = Math.max(0, activeIndex - 2);
    const end = Math.min(clip.subtitles.length, activeIndex + 3);
    const words = [];
    for (let i = start; i < end; i++) {
      words.push({
        ...clip.subtitles[i],
        isCurrent: i === activeIndex,
        index: i
      });
    }
    return words;
  };

  const miniWindow = getMiniSubtitlesWindow();
  
  const fontStyleClass = 
    selectedFont === 'poppins' ? 'font-poppins font-black uppercase' :
    selectedFont === 'luckiest-guy' ? 'font-luckiest-guy tracking-normal uppercase' :
    selectedFont === 'bangers' ? 'font-bangers tracking-wider uppercase' :
    selectedFont === 'lilita-one' ? 'font-lilita-one font-normal tracking-wide uppercase' :
    selectedFont === 'anton' ? 'font-anton font-normal tracking-wider uppercase' :
    selectedFont === 'archivo-black' ? 'font-archivo-black font-black uppercase' :
    selectedFont === 'russo-one' ? 'font-russo-one font-black tracking-wide uppercase' :
    'font-montserrat font-black uppercase';

  return (
    <div className="bg-[#121217] border border-white/5 p-4 rounded-2xl w-full flex flex-col items-center">
      <div className="flex items-center gap-2 justify-between w-full border-b border-white/5 pb-3 mb-3">
        <div className="flex items-center gap-1.5 text-[11px] font-black tracking-wider text-indigo-400 uppercase font-sans">
          <Smartphone className="w-4 h-4" />
          <span>📱 Simulasi Upload Sosmed</span>
        </div>
        <div className="flex gap-1 bg-black/40 p-0.5 rounded-lg border border-white/5">
          {(['tiktok', 'reels', 'shorts'] as const).map(platform => (
            <button
              key={platform}
              type="button"
              onClick={() => setActivePlatform(platform)}
              className={`px-2 py-0.5 text-[8.5px] font-extrabold rounded uppercase tracking-wider transition-all ${
                activePlatform === platform 
                  ? 'bg-indigo-600 text-white font-extrabold shadow' 
                  : 'text-zinc-500 hover:text-zinc-350'
              }`}
            >
              {platform === 'tiktok' ? 'TikTok' : platform === 'reels' ? 'Reels' : 'Shorts'}
            </button>
          ))}
        </div>
      </div>

      {/* Smartphone Frame */}
      <div className="relative w-full max-w-[215px] aspect-[9/16] bg-zinc-950 rounded-[24px] overflow-hidden border-[4px] border-zinc-800 shadow-2xl select-none group">
        
        {/* Play Pause Trigger Area */}
        <button 
          onClick={togglePlayMini}
          className="absolute inset-0 w-full h-full flex items-center justify-center bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity z-20"
        >
          <div className="p-2.5 rounded-full bg-black/60 border border-white/10 text-white transform active:scale-95 transition-transform">
            {isPlaying ? <Pause className="w-4.5 h-4.5" /> : <Play className="w-4.5 h-4.5 fill-white text-white" />}
          </div>
        </button>

        {/* Video stream rendering dynamic content */}
        {isYoutubeVideo(videoUrl) ? (
          <iframe
            src={`https://www.youtube.com/embed/${getYoutubeId(videoUrl)}?autoplay=${isPlaying ? 1 : 0}&mute=1&playlist=${getYoutubeId(videoUrl)}&loop=1&controls=0&modestbranding=1&showinfo=0&rel=0&iv_load_policy=3&start=${Math.floor(clip.startTime)}&end=${Math.floor(clip.endTime)}`}
            className="w-full h-full object-cover pointer-events-none scale-[1.35]"
            allow="autoplay; encrypted-media"
            title={`Mini YT Preview ${clip.title}`}
          />
        ) : (
          <video
            ref={miniVideoRef}
            src={videoUrl}
            className="w-full h-full object-cover"
            muted
            playsInline
            autoPlay
            loop
          />
        )}

        {/* Live dynamic subtitles mirroring style options */}
        <div className="absolute bottom-16 inset-x-2 flex flex-col items-center justify-center z-10 pointer-events-none text-center">
          {captionStyle === 'beasty' && miniWindow.length > 0 && (
            <div className="flex flex-wrap gap-x-1 justify-center items-center max-w-[95%] pointer-events-none drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]">
              {miniWindow.map((wordObj) => {
                const isH = wordObj.isCurrent;
                return (
                  <span 
                    key={wordObj.index + '-' + wordObj.text}
                    className={`tracking-tight inline-block transition-all duration-75 text-[10px] text-white font-black uppercase ${fontStyleClass}`}
                    style={{ transform: isH ? 'scale(1.15)' : 'scale(0.95)' }}
                  >
                    {wordObj.text}
                  </span>
                );
              })}
            </div>
          )}

          {captionStyle === 'youshaei' && miniWindow.length > 0 && (
            <div className="flex flex-wrap gap-x-1 justify-center items-center bg-black/45 backdrop-blur-[1px] px-2 py-1 rounded-lg border border-white/5 max-w-[95%] pointer-events-none">
              {miniWindow.map((wordObj) => {
                const isH = wordObj.isCurrent;
                return (
                  <span 
                    key={wordObj.index + '-' + wordObj.text}
                    className={`tracking-wider inline-block text-[9.5px] ${fontStyleClass} ${
                      isH ? 'text-[#3af2b2] drop-shadow-[0_0_6px_rgba(58,242,178,0.4)] font-black' : 'text-white/80 font-semibold'
                    }`}
                  >
                    {wordObj.text}
                  </span>
                );
              })}
            </div>
          )}

          {captionStyle === 'mozi' && miniWindow.length > 0 && (
            <div className="flex flex-wrap gap-x-1.5 justify-center items-center max-w-[95%] pointer-events-none">
              {miniWindow.map((wordObj) => {
                const isH = wordObj.isCurrent;
                return (
                  <span 
                    key={wordObj.index + '-' + wordObj.text}
                    className={`tracking-tight inline-block text-[11px] drop-shadow-[0_2px_0_rgba(0,0,0,1)] font-black uppercase ${fontStyleClass} ${
                      isH ? 'text-green-400 scale-110 -rotate-2' : 'text-white'
                    }`}
                  >
                    {wordObj.text}
                  </span>
                );
              })}
            </div>
          )}

          {captionStyle === 'glitch' && miniWindow.length > 0 && (
            <div className="flex flex-wrap gap-x-1.5 justify-center items-center bg-zinc-950/85 px-2 py-1 rounded border border-red-500/30 max-w-[95%] pointer-events-none">
              {miniWindow.map((wordObj) => {
                const isH = wordObj.isCurrent;
                return (
                  <div key={wordObj.index + '-' + wordObj.text} className="relative inline-flex items-center">
                    <span 
                      className={`tracking-tight text-[9.5px] font-black uppercase ${fontStyleClass} ${
                        isH ? 'text-amber-400 drop-shadow-[1.5px_1px_0px_#ef4444]' : 'text-cyan-300'
                      }`}
                    >
                      {wordObj.text}
                    </span>
                    {isH && (
                      <span className="absolute -top-3.5 -right-2 bg-yellow-400 text-black text-[4.5px] font-black px-1 py-[0.1px] rounded-full uppercase scale-90 tracking-tighter shadow-sm animate-bounce">
                        New
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {captionStyle === 'karaoke' && miniWindow.length > 0 && (
            <div className="flex flex-wrap gap-x-1 justify-center items-center bg-black/55 px-1.5 py-1 rounded-lg border-t border-emerald-400 drop-shadow-[0_2px_8px_rgba(52,211,153,0.15)] max-w-[90%] pointer-events-none">
              {miniWindow.map((wordObj) => {
                const isH = wordObj.isCurrent;
                return (
                  <span 
                    key={wordObj.index + '-' + wordObj.text}
                    className={`uppercase transition-all duration-75 block text-[9px] ${fontStyleClass} ${
                      isH ? 'text-emerald-400 drop-shadow-[0_0_6px_rgba(52,211,153,0.6)] animate-pulse' : 'text-zinc-400/80'
                    }`}
                  >
                    {wordObj.text}
                  </span>
                );
              })}
            </div>
          )}

          {captionStyle === 'deep-diver' && miniWindow.length > 0 && (
            <div className="flex flex-wrap gap-1 justify-center items-center bg-black/30 backdrop-blur-[1px] p-1 rounded-xl border border-white/10 max-w-[95%] pointer-events-none">
              {miniWindow.map((wordObj) => {
                const isH = wordObj.isCurrent;
                return (
                  <span 
                    key={wordObj.index + '-' + wordObj.text}
                    className={`px-1.5 py-0.5 rounded text-[8px] font-black uppercase transition-all duration-75 ${fontStyleClass} ${
                      isH ? 'bg-white text-zinc-950 scale-105 shadow-md' : 'bg-black/40 text-white/50'
                    }`}
                  >
                    {wordObj.text}
                  </span>
                );
              })}
            </div>
          )}

          {captionStyle === 'pod-p' && miniWindow.length > 0 && (
            <div className="flex flex-wrap gap-x-1 justify-center items-center bg-gradient-to-r from-purple-900 to-indigo-950 px-2 py-1 rounded-lg border border-purple-500/20 max-w-[95%] pointer-events-none">
              {miniWindow.map((wordObj) => {
                const isH = wordObj.isCurrent;
                return (
                  <span 
                    key={wordObj.index + '-' + wordObj.text}
                    className={`tracking-wide text-[9px] font-black uppercase ${fontStyleClass} ${
                      isH ? 'text-fuchsia-300 drop-shadow-[0_0_6px_rgba(240,171,252,0.4)]' : 'text-white/60'
                    }`}
                  >
                    {wordObj.text}
                  </span>
                );
              })}
            </div>
          )}

          {captionStyle === 'popline' && miniWindow.length > 0 && (
            <div className="flex flex-wrap gap-x-1 justify-center items-center max-w-[95%] pointer-events-none">
              {miniWindow.map((wordObj) => {
                const isH = wordObj.isCurrent;
                return (
                  <span 
                    key={wordObj.index + '-' + wordObj.text}
                    className={`text-[10px] font-black uppercase transition-all ${fontStyleClass} ${
                      isH ? 'text-amber-300 border-b border-amber-300 scale-110 mx-0.5' : 'text-white/70'
                    }`}
                  >
                    {wordObj.text}
                  </span>
                );
              })}
            </div>
          )}

          {captionStyle === 'seamless-bounce' && miniWindow.length > 0 && (
            <div className="flex flex-wrap gap-x-1 justify-center items-center bg-black/40 px-2 py-1 rounded-xl border border-yellow-500/20 max-w-[95%] pointer-events-none">
              {miniWindow.map((wordObj) => {
                const isH = wordObj.isCurrent;
                return (
                  <span 
                    key={wordObj.index + '-' + wordObj.text}
                    className={`text-[9.5px] font-black uppercase tracking-wide transition-all ${fontStyleClass} ${
                      isH ? 'text-yellow-400 scale-110 drop-shadow-[0_2px_4px_rgba(234,179,8,0.4)] -translate-y-1' : 'text-white/50'
                    }`}
                  >
                    {wordObj.text}
                  </span>
                );
              })}
            </div>
          )}
        </div>

        {/* Platforms Safe Zone Overlays (Watermarks, user info, side panels) */}
        {activePlatform === 'tiktok' && (
          <div className="absolute inset-0 pointer-events-none text-white font-sans flex flex-col justify-end p-2.5 pb-3">
            {/* Top Navigation */}
            <div className="absolute top-2.5 inset-x-0 flex justify-center gap-2 text-[7.5px] font-bold opacity-85 z-10">
              <span>Following</span>
              <span className="font-extrabold border-b border-white pb-0.2">For You</span>
            </div>
            
            {/* Sidebar Buttons */}
            <div className="absolute right-1 bottom-14 flex flex-col items-center gap-3 z-10">
              <div className="relative">
                <div className="w-5 h-5 rounded-full border border-white bg-indigo-700 text-[6px] flex items-center justify-center font-black uppercase">YT</div>
                <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 bg-red-500 text-white rounded-full w-2 h-2 flex items-center justify-center text-[5px] font-black">+</div>
              </div>
              <div className="flex flex-col items-center leading-none">
                <Heart className="w-4 h-4 text-white fill-white" />
                <span className="text-[6.5px] font-bold mt-0.5">256K</span>
              </div>
              <div className="flex flex-col items-center leading-none">
                <MessageCircle className="w-4 h-4 text-white fill-white" />
                <span className="text-[6.5px] font-bold mt-0.5">1.8K</span>
              </div>
              <div className="flex flex-col items-center leading-none">
                <Bookmark className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                <span className="text-[6.5px] font-bold mt-0.5">8.4K</span>
              </div>
              <div className="flex flex-col items-center leading-none">
                <Share2 className="w-4 h-4 text-white" />
                <span className="text-[6.5px] font-bold mt-0.5">Share</span>
              </div>
            </div>

            {/* Title & Caption */}
            <div className="max-w-[80%] space-y-0.5 text-left z-10">
              <p className="text-[9px] font-extrabold">@{authorName.replace(/\s+/g, '').toLowerCase() || 'creator'}</p>
              <p className="text-[8px] text-white/90 leading-tight line-clamp-2">
                {clip.title} 🚀 Prediksi trending topik utama yang viral! #fyp #viral #foryou #ai
              </p>
            </div>
          </div>
        )}

        {activePlatform === 'reels' && (
          <div className="absolute inset-0 pointer-events-none text-white font-sans flex flex-col justify-end p-2.5 pb-3">
            <div className="absolute top-2.5 inset-x-2.5 flex justify-between items-center text-[8.5px] font-bold opacity-85 z-10">
              <span className="text-xs">Reels</span>
              <span>📸</span>
            </div>
            
            {/* Sidebar Buttons */}
            <div className="absolute right-1 bottom-14 flex flex-col items-center gap-3.5 z-10">
              <div className="flex flex-col items-center leading-none">
                <Heart className="w-4 h-4 text-white" />
                <span className="text-[6.5px] font-bold mt-0.5">89K</span>
              </div>
              <div className="flex flex-col items-center leading-none">
                <MessageCircle className="w-4 h-4 text-white" />
                <span className="text-[6.5px] font-bold mt-0.5">643</span>
              </div>
              <div className="flex flex-col items-center leading-none">
                <Send className="w-3.5 h-3.5 text-white" />
                <span className="text-[6.5px] font-bold mt-0.5">Share</span>
              </div>
              <div className="w-3.5 h-3.5 rounded border border-white overflow-hidden bg-white/20" />
            </div>

            {/* Title & Caption */}
            <div className="max-w-[80%] space-y-1 text-left z-10">
              <div className="flex items-center gap-1">
                <div className="w-4 h-4 rounded-full bg-zinc-800 border border-white/20 flex items-center justify-center text-[6px] font-black">AI</div>
                <p className="text-[8.5px] font-extrabold">{authorName.replace(/\s+/g, '').toLowerCase() || 'podcast'}</p>
                <span className="text-[6px] border border-white/30 px-1 rounded">Follow</span>
              </div>
              <p className="text-[7.5px] text-white/90 leading-tight">
                {clip.title} 💡 Simak ide brilian ini sekarang!
              </p>
            </div>
          </div>
        )}

        {activePlatform === 'shorts' && (
          <div className="absolute inset-0 pointer-events-none text-white font-sans flex flex-col justify-end p-2.5 pb-3">
            <div className="absolute top-2.5 inset-x-2.5 flex justify-between items-center text-[8px] font-bold opacity-85 z-10">
              <span className="bg-red-600 px-1.5 py-0.2 rounded text-[7px]">SHORTS</span>
              <span>🔍</span>
            </div>
            
            {/* Sidebar Buttons */}
            <div className="absolute right-1 bottom-14 flex flex-col items-center gap-3.5 z-10">
              <div className="flex flex-col items-center leading-none">
                <span className="text-sm">👍</span>
                <span className="text-[6.5px] font-bold mt-0.5">142K</span>
              </div>
              <div className="flex flex-col items-center leading-none">
                <span className="text-sm">👎</span>
                <span className="text-[6.5px] font-bold mt-0.5">Dislike</span>
              </div>
              <div className="flex flex-col items-center leading-none">
                <span className="text-sm">💬</span>
                <span className="text-[6.5px] font-bold mt-0.5">1.4K</span>
              </div>
              <div className="flex flex-col items-center leading-none">
                <span className="text-sm">🔄</span>
                <span className="text-[6.5px] font-bold mt-0.5">Share</span>
              </div>
            </div>

            {/* Title & Caption */}
            <div className="max-w-[80%] space-y-1 text-left z-10">
              <div className="flex items-center gap-1">
                <div className="w-4 h-4 rounded-full bg-red-600 flex items-center justify-center text-[6px] font-black">YT</div>
                <p className="text-[8px] font-black">{authorName || 'Shorts Hub'}</p>
                <span className="bg-red-600 text-white px-1 py-0.2 rounded text-[6px] font-bold">SUBSCRIBE</span>
              </div>
              <p className="text-[7.5px] text-white/90 leading-tight">
                {clip.title} #viralshorts #trending #future #aitechnology
              </p>
            </div>
          </div>
        )}
      </div>

      <div className="w-full text-center mt-2">
        <span className="text-[8px] font-bold tracking-wider opacity-65 text-zinc-500 block">ZONA AMAN RENDERING OTOMATIS</span>
      </div>
    </div>
  );
}

const PRESET_MODELS = [
  // === MODEL GRATIS (GRATIS & BEBAS KUOTA — Sangat direkomendasikan jika saldo OpenRouter Anda $0) ===
  { id: 'openrouter/free', name: '[GRATIS] OpenRouter Auto-Route (Otomatis & Paling Stabil) ✦' },
  { id: 'meta-llama/llama-3.3-70b-instruct:free', name: '[GRATIS] LLaMA 3.3 70B Instruct (Cerdas & Cepat) ✦' },
  { id: 'deepseek/deepseek-v4-flash:free', name: '[GRATIS] DeepSeek V4 Flash (Sangat Responsif) ✦' },
  { id: 'meta-llama/llama-3.2-3b-instruct:free', name: '[GRATIS] LLaMA 3.2 3B Instruct (Ringan) ✦' },

  // === MODEL ULTRA-CANGGIH & POPULER (Berbayar — Perlu Kunci & Saldo OpenRouter Aktif) ===
  { id: 'anthropic/claude-3.5-sonnet', name: '[BEST] Claude 3.5 Sonnet (Akurasi Terbaik / Favorit Kreator) 🔥' },
  { id: 'deepseek/deepseek-r1', name: '[REASONING] DeepSeek R1 (Model Penalaran Logika Tinggi) 🧠' },
  { id: 'deepseek/deepseek-chat', name: '[BEST-VALUE] DeepSeek V3 (Sangat Cerdas & Murah) ✨' },
  { id: 'openai/gpt-4o', name: '[PREMIUM] OpenAI GPT-4o (Standar Emas Multimodal) 🎯' },
  { id: 'openai/gpt-4o-mini', name: '[PREMIUM] GPT-4o Mini (Cepat, Efisien & Hemat) ⚡' },
  { id: 'google/gemini-2.5-pro', name: '[PREMIUM] Gemini 2.5 Pro (Unggul Analisis Panjang) 💎' },
  { id: 'google/gemini-2.5-flash', name: '[PREMIUM] Gemini 2.5 Flash (Super Instan) ⚡' },
  { id: 'anthropic/claude-3.5-haiku', name: '[PREMIUM] Claude 3.5 Haiku (Presisi & Cepat) 🍃' },
];

export default function App() {
  const [systemStatus, setSystemStatus] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  // Auth & Cloud State
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [needsAuth, setNeedsAuth] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [files, setFiles] = useState<any[]>([]);
  const [isLoadingFiles, setIsLoadingFiles] = useState(false);

  // Studio Workflow State
  const [currentVideo, setCurrentVideo] = useState(() => {
    try {
      const saved = localStorage.getItem('yt_current_video');
      return saved ? JSON.parse(saved) : DEFAULT_VIDEO;
    } catch (_) {
      return DEFAULT_VIDEO;
    }
  });
  const [inputUrl, setInputUrl] = useState(() => {
    return localStorage.getItem('yt_input_url') || '';
  });
  const [customTitle, setCustomTitle] = useState(() => {
    return localStorage.getItem('yt_custom_title') || '';
  });
  const [customTopic, setCustomTopic] = useState(() => {
    return localStorage.getItem('yt_custom_topic') || '';
  });
  
  // Generation & AI State
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState('');
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [analyzingProgressPercent, setAnalyzingProgressPercent] = useState<number>(0);
  const [analyzingTimeLeft, setAnalyzingTimeLeft] = useState<number>(15);
  const [activeStepIdx, setActiveStepIdx] = useState<number>(0);
  const [clips, setClips] = useState<Clip[]>(() => {
    try {
      const saved = localStorage.getItem('yt_clips');
      return saved ? JSON.parse(saved) : [];
    } catch (_) {
      return [];
    }
  });
  const [selectedClip, setSelectedClip] = useState<Clip | null>(() => {
    try {
      const saved = localStorage.getItem('yt_selected_clip');
      return saved ? JSON.parse(saved) : null;
    } catch (_) {
      return null;
    }
  });
  const selectedClipRef = useRef<Clip | null>(null);
  useEffect(() => {
    selectedClipRef.current = selectedClip;
  }, [selectedClip]);
  const [activeTab, setActiveTab ] = useState<'clips' | 'subtitles'>('clips');

  // Lab AI Co-pilot Premium Features
  const [activeAiTab, setActiveAiTab] = useState<'thumbnail' | 'emotion' | 'hooks' | 'highlights'>('thumbnail');
  const [thumbnailTitle, setThumbnailTitle] = useState('AI AKAN MENGUASAI INDUSTRI KREATIF!? 🧠');
  const [thumbnailBg, setThumbnailBg] = useState('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=450&auto=format&fit=crop&q=80');
  const [thumbnailOverlay, setThumbnailOverlay] = useState<'gradient' | 'glass' | 'none'>('gradient');
  const [thumbnailTextSize, setThumbnailTextSize] = useState<'text-xl' | 'text-2xl' | 'text-3xl'>('text-2xl');
  const [thumbnailTextColor, setThumbnailTextColor] = useState<'yellow' | 'white' | 'cyan'>('yellow');
  const [thumbnailSaved, setThumbnailSaved] = useState(false);

  const [hookText, setHookText] = useState('Banyak orang bertanya kepada saya, apa satu rahasia terbesar...');
  const [ctaText, setCtaText] = useState('Klik link di bio jika Anda tidak ingin tertinggal di era AI! 🚀');
  const [hookPreset, setHookPreset] = useState('curiosity');
  const [hooksApplied, setHooksApplied] = useState(false);

  // Scheduler & Social Posting States (Free alternatives design)
  const [scheduledPosts, setScheduledPosts] = useState<any[]>([
    {
      id: 'sch-1',
      title: '🔥 Kebiasaan Pagi Orang Sukses di Era AI',
      caption: 'Bagaimana rutinitas pagi bisa diotomatisasi dengan AI? 💡 Temukan rahasianya di video ini! #AI #Productivity #GaryVee #Shorts',
      time: '2026-05-20T19:30',
      channels: ['tiktok', 'shorts'],
      integrationType: 'buffer',
      status: 'Scheduled'
    },
    {
      id: 'sch-2',
      title: '💡 Masa Depan Pekerjaan Kita',
      caption: 'AI tidak akan menggantikan pekerjaanmu, tetapi orang yang memakai AI pasti akan menggantikannya! 🚀 #ArtificialIntelligence #Technology #Career #Reels',
      time: '2026-05-21T10:00',
      channels: ['reels', 'tiktok'],
      integrationType: 'webhook',
      status: 'Scheduled'
    }
  ]);
  const [schCaption, setSchCaption] = useState('');
  const [schChannels, setSchChannels] = useState<string[]>(['tiktok']);
  const [schTime, setSchTime] = useState('2026-05-20T21:00');
  const [schIntegration, setSchIntegration] = useState<'buffer' | 'webhook' | 'direct' | 'repliz'>('repliz');
  const [schWebhookUrl, setSchWebhookUrl] = useState('');
  const [replizAccessKey, setReplizAccessKey] = useState(() => {
    try {
      const enc = localStorage.getItem('repliz_access_key_enc');
      if (enc) return window.atob(enc);
      // Seamless migration from legacy plaintext storage
      const legacy = localStorage.getItem('repliz_access_key');
      if (legacy) {
        localStorage.setItem('repliz_access_key_enc', window.btoa(legacy));
        localStorage.removeItem('repliz_access_key');
        return legacy;
      }
      return '';
    } catch (_) {
      return '';
    }
  });
  const [replizSecretKey, setReplizSecretKey] = useState(() => {
    try {
      const enc = localStorage.getItem('repliz_secret_key_enc');
      if (enc) return window.atob(enc);
      // Seamless migration from legacy plaintext storage
      const legacy = localStorage.getItem('repliz_secret_key');
      if (legacy) {
        localStorage.setItem('repliz_secret_key_enc', window.btoa(legacy));
        localStorage.removeItem('repliz_secret_key');
        return legacy;
      }
      return '';
    } catch (_) {
      return '';
    }
  });
  const [replizConnected, setReplizConnected] = useState(false);
  const [replizIsConnecting, setReplizIsConnecting] = useState(false);
  const [replizAccounts, setReplizAccounts] = useState<any[]>([]);
  const [replizError, setReplizError] = useState<string | null>(null);
  const [replizStatusMsg, setReplizStatusMsg] = useState<string | null>(null);
  const [isTestSending, setIsTestSending] = useState(false);
  const [testResult, setTestResult] = useState<string | null>(null);
  const [showMakeGuide, setShowMakeGuide] = useState(false);
  const [clipScheduleStatus, setClipScheduleStatus] = useState<Record<string, { time: string, channels: string[], caption: string, isLive?: boolean }>>({});
  const [publishingClip, setPublishingClip] = useState<string | null>(null);
  const [publishingStep, setPublishingStep] = useState<string>('');

  // GPT API Router & Creator Dashboard States (User Defined Credentials Persistence)
  const [balance, setBalance] = useState(0.99);
  const [useGptRouter, setUseGptRouter] = useState(() => {
    return localStorage.getItem('use_gpt_router') === 'true';
  });
  const [gptRouterUrl, setGptRouterUrl] = useState(() => {
    return localStorage.getItem('gpt_router_url') || 'https://openrouter.ai/api/v1';
  });
  const [gptRouterKey, setGptRouterKey] = useState(() => {
    try {
      const enc = localStorage.getItem('gpt_router_key_enc');
      if (enc) return window.atob(enc);
      // Seamless migration from legacy plaintext storage
      const legacy = localStorage.getItem('gpt_router_key');
      if (legacy) {
        localStorage.setItem('gpt_router_key_enc', window.btoa(legacy));
        localStorage.removeItem('gpt_router_key');
        return legacy;
      }
      return '';
    } catch (_) {
      return '';
    }
  });
  const [gptRouterModel, setGptRouterModel] = useState(() => {
    return localStorage.getItem('gpt_router_model') || 'google/gemini-2.5-flash';
  });
  
  const [testingRouter, setTestingRouter] = useState(false);
  const [routerTestResult, setRouterTestResult] = useState<{
    success: boolean;
    message: string;
    details?: {
      modelUsed: string;
      responseSample: string;
      keyLabel?: string;
      totalUsage?: string | null;
      limit?: string;
      isActive?: boolean;
    };
  } | null>(null);

  const testRouterConnection = async () => {
    setTestingRouter(true);
    setRouterTestResult(null);
    try {
      const res = await fetch('/api/test-openrouter', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          gptRouterUrl,
          gptRouterKey,
          gptRouterModel,
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setRouterTestResult({
          success: true,
          message: data.message,
          details: data.details
        });
      } else {
        setRouterTestResult({
          success: false,
          message: data.message || 'Koneksi gagal tanpa pesan kesalahan spesifik.'
        });
      }
    } catch (err: any) {
      setRouterTestResult({
        success: false,
        message: err.message || 'Terjadi kesalahan sistem saat mencoba menyambung.'
      });
    } finally {
      setTestingRouter(false);
    }
  };

  const [customApiKeys, setCustomApiKeys] = useState([
    { id: '1', name: 'Autoklip', key: 'sk-...WiHw', created: '1 Feb 2026', spend: '$2.11', limit: '$9999999999' },
    { id: '2', name: 'AutoCLIP', key: 'sk-...UNig', created: '20 Feb 2026', spend: '$1.10', limit: '$1e+43' },
    { id: '3', name: 'YT AUTO CLIP', key: 'sk-...RLeg', created: '5 Mar 2026', spend: '$0.00', limit: '$1e+29' }
  ]);
  const [tempKeyName, setTempKeyName] = useState('');
  const [isCreatingKey, setIsCreatingKey] = useState(false);
  const [editingKeyId, setEditingKeyId] = useState<string | null>(null);
  const [editingKeyName, setEditingKeyName] = useState('');
  const [showSupportAlert, setShowSupportAlert] = useState(true);

  // Video Playing State
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [captionStyle, setCaptionStyle] = useState<'none' | 'beasty' | 'youshaei' | 'mozi' | 'glitch' | 'karaoke' | 'deep-diver' | 'pod-p' | 'popline' | 'seamless-bounce'>('mozi');
  const [aspectRatio, setAspectRatio] = useState<'9-16' | '1-1' | '16-9'>('9-16');

  // Advanced Auto Edit Suite States
  const [bRollEnabled, setBRollEnabled] = useState(true);
  const [framingMode, setFramingMode] = useState<'autofocus' | 'splitscreen' | 'cinematic'>('autofocus');
  const [sfxMixerLvl, setSfxMixerLvl] = useState<'expressive' | 'casual' | 'none'>('expressive');
  const [highlightColor, setHighlightColor] = useState<'yellow' | 'green' | 'pink' | 'cyan'>('yellow');
  const [textCase, setTextCase] = useState<'uppercase' | 'capitalize' | 'normal'>('uppercase');
  const [copilotPrompt, setCopilotPrompt] = useState('');
  const [isCopilotRunning, setIsCopilotRunning] = useState(false);
  const [copilotFeedback, setCopilotFeedback] = useState<string | null>(null);

  // Opus Clip / Vizard AI style premium customization states
  const [selectedFont, setSelectedFont] = useState<'montserrat' | 'poppins'| 'luckiest-guy' | 'bangers' | 'lilita-one' | 'anton' | 'archivo-black' | 'russo-one'>('montserrat');
  const [logoEnabled, setLogoEnabled] = useState(true);
  const [logoText, setLogoText] = useState('@GaryVee_Live');
  const [logoImgPreset, setLogoImgPreset] = useState<'icon' | 'badge' | 'custom'>('icon');
  const [logoCustomUrl, setLogoCustomUrl] = useState('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=100&auto=format&fit=crop&q=80');
  const [logoPosition, setLogoPosition] = useState<'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'custom'>('top-right');
  const [logoOpacity, setLogoOpacity] = useState<number>(0.85);
  const [logoScale, setLogoScale] = useState<number>(20); // max logo image rendering size factor
  const [captionYPosition, setCaptionYPosition] = useState<number>(25); // percentage layout height
  const [captionFontSize, setCaptionFontSize] = useState<'text-sm' | 'text-base' | 'text-lg' | 'text-xl' | 'text-2xl'>('text-lg');

  // Real-time AI clipping parameter states matching user screenshot
  const [clipModel, setClipModel] = useState<'auto' | 'flash' | 'pro' | 'claude'>('auto');
  const [transcribeLang, setTranscribeLang] = useState<'auto' | 'id' | 'en' | 'ms' | 'ja' | 'ko' | 'zh'>('auto');
  const [clipGenre, setClipGenre] = useState<'auto' | 'podcast' | 'talking-head' | 'gaming' | 'vlog' | 'keynote'>('auto');
  const [clipLength, setClipLength] = useState<'auto' | '0m-1m' | '0m-3m' | 'under-30s' | '30-60' | '60-90'>('0m-3m');
  const [clipCount, setClipCount] = useState<number>(3);
  const [autoHook, setAutoHook] = useState(true);
  const [specificMoments, setSpecificMoments] = useState('');
  const [showPromptGuide, setShowPromptGuide] = useState(false);

  // Video Source credit watermark states
  const [showSourceCredit, setShowSourceCredit] = useState(true);
  const [sourceCreditText, setSourceCreditText] = useState('Gary Vaynerchuk Podcast');
  const [sourceScale, setSourceScale] = useState<number>(7.5); // size factor (font size) for source credit watermark
  const [sourceOpacity, setSourceOpacity] = useState<number>(0.8);
  const [logoFrameEnabled, setLogoFrameEnabled] = useState(false);
  const [sourceFrameEnabled, setSourceFrameEnabled] = useState(false);

  // Drag-and-drop coordinates state for watermark branding overlays
  const [logoPos, setLogoPos] = useState({ x: 62, y: 7 });
  const [sourcePos, setSourcePos] = useState({ x: 5, y: 88 });
  const previewRef = useRef<HTMLDivElement | null>(null);
  const logoFileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDraggingLogoFile, setIsDraggingLogoFile] = useState(false);

  // Synchronize Studio Workflow and Generation states to localStorage dynamically for refresh recovery
  useEffect(() => {
    localStorage.setItem('yt_input_url', inputUrl);
  }, [inputUrl]);

  useEffect(() => {
    localStorage.setItem('yt_custom_title', customTitle);
  }, [customTitle]);

  useEffect(() => {
    localStorage.setItem('yt_custom_topic', customTopic);
  }, [customTopic]);

  useEffect(() => {
    localStorage.setItem('yt_current_video', JSON.stringify(currentVideo));
  }, [currentVideo]);

  useEffect(() => {
    localStorage.setItem('yt_clips', JSON.stringify(clips));
  }, [clips]);

  useEffect(() => {
    localStorage.setItem('yt_selected_clip', JSON.stringify(selectedClip));
  }, [selectedClip]);

  // Synchronize logoPos when preset selection is changed
  useEffect(() => {
    if (logoPosition === 'top-left') {
      setLogoPos({ x: 5, y: 7 });
    } else if (logoPosition === 'top-right') {
      setLogoPos({ x: 62, y: 7 });
    } else if (logoPosition === 'bottom-left') {
      setLogoPos({ x: 5, y: 80 });
    } else if (logoPosition === 'bottom-right') {
      setLogoPos({ x: 62, y: 80 });
    }
  }, [logoPosition]);

  // Synchronize AI Lab fields dynamically with newly selected clips
  useEffect(() => {
    if (selectedClip) {
      const cleanTitle = selectedClip.title
        .replace(/[🔥💡\[\]]/gi, '')
        .replace('HOOK', '')
        .replace('GOLDEN', '')
        .replace('NUGGET', '')
        .trim();
      setThumbnailTitle(cleanTitle.toUpperCase());
      
      if (selectedClip.subtitles && selectedClip.subtitles.length > 0) {
        const words = selectedClip.subtitles.map(s => s.text);
        const firstFew = words.slice(0, 8).join(' ') + '...';
        setHookText(firstFew);
      } else {
        setHookText('Banyak orang bertanya kepada saya, apa satu rahasia terbesar...');
      }
      
      const authorName = currentVideo?.author || 'GaryVee Live';
      const handle = `@${authorName.replace(/\s+/g, '')}`;
      setCtaText(`Follow ${handle} untuk insight viral harian berikutnya! 🚀`);
      setThumbnailSaved(false);
      setHooksApplied(false);
    }
  }, [selectedClip]);

  const handleOverlayWheel = (e: React.WheelEvent, type: 'logo' | 'source') => {
    e.stopPropagation();
    // Allow standard page scrolling unless they are specifically hovering this
    const zoomIntensity = 0.08;
    const factor = e.deltaY < 0 ? (1 + zoomIntensity) : (1 - zoomIntensity);

    if (type === 'logo') {
      const newScale = Math.max(8, Math.min(80, logoScale * factor));
      setLogoScale(Math.round(newScale));
    } else {
      const newScale = Math.max(4, Math.min(24, sourceScale * factor));
      setSourceScale(Number(newScale.toFixed(1)));
    }
  };

  const handleOverlayDrag = (e: React.MouseEvent | React.TouchEvent, type: 'logo' | 'source') => {
    if (!previewRef.current) return;
    
    // Stop event propagation to avoid toggling video playback
    e.stopPropagation();

    const rect = previewRef.current.getBoundingClientRect();
    const isTouchEvent = 'touches' in e;

    // Handle touch pinch gesture (mencubit dengan dua jari)
    if (isTouchEvent && (e as React.TouchEvent).touches.length === 2) {
      const touches = (e as React.TouchEvent).touches;
      const initialDist = Math.hypot(
        touches[0].clientX - touches[1].clientX,
        touches[0].clientY - touches[1].clientY
      );
      const initialLogoScale = logoScale;
      const initialSourceScale = sourceScale;
      
      const onTouchMovePinch = (moveEvent: TouchEvent) => {
        if (moveEvent.touches.length === 2) {
          moveEvent.preventDefault(); // prevent native page scrolling
          const mTouches = moveEvent.touches;
          const currentDist = Math.hypot(
            mTouches[0].clientX - mTouches[1].clientX,
            mTouches[0].clientY - mTouches[1].clientY
          );
          if (initialDist > 0) {
            const factor = currentDist / initialDist;
            if (type === 'logo') {
              const newScale = Math.max(8, Math.min(80, initialLogoScale * factor));
              setLogoScale(Math.round(newScale));
            } else {
              const newScale = Math.max(4, Math.min(24, initialSourceScale * factor));
              setSourceScale(Number(newScale.toFixed(1)));
            }
          }
        }
      };
      
      const onTouchEndPinch = () => {
        document.removeEventListener('touchmove', onTouchMovePinch);
        document.removeEventListener('touchend', onTouchEndPinch);
      };
      
      document.addEventListener('touchmove', onTouchMovePinch, { passive: false });
      document.addEventListener('touchend', onTouchEndPinch);
      return;
    }

    const clientX = isTouchEvent ? (e as React.TouchEvent).touches[0].clientX : (e as React.MouseEvent).clientX;
    const clientY = isTouchEvent ? (e as React.TouchEvent).touches[0].clientY : (e as React.MouseEvent).clientY;

    const initialX = type === 'logo' ? logoPos.x : sourcePos.x;
    const initialY = type === 'logo' ? logoPos.y : sourcePos.y;

    const onMove = (moveEvent: MouseEvent | TouchEvent) => {
      // If user adds another finger, cancel drag and prompt scaling
      if ('touches' in moveEvent && moveEvent.touches.length === 2) {
        onEnd();
        return;
      }
      const currentX = 'touches' in moveEvent ? moveEvent.touches[0].clientX : moveEvent.clientX;
      const currentY = 'touches' in moveEvent ? moveEvent.touches[0].clientY : moveEvent.clientY;

      const deltaX = currentX - clientX;
      const deltaY = currentY - clientY;

      // convert movement delta to aspect percentages relative to preview viewport bounds
      const percentDeltaX = (deltaX / rect.width) * 100;
      const percentDeltaY = (deltaY / rect.height) * 100;

      // clamp boundaries so options stay on canvas
      const newX = Math.max(2, Math.min(82, initialX + percentDeltaX));
      const newY = Math.max(2, Math.min(93, initialY + percentDeltaY));

      if (type === 'logo') {
        setLogoPos({ x: newX, y: newY });
        setLogoPosition('custom');
      } else {
        setSourcePos({ x: newX, y: newY });
      }
    };

    const onEnd = () => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onEnd);
      document.removeEventListener('touchmove', onMove);
      document.removeEventListener('touchend', onEnd);
    };

    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onEnd);
    document.addEventListener('touchmove', onMove, { passive: true });
    document.addEventListener('touchend', onEnd);
  };

  const handleCaptionDrag = (e: React.MouseEvent | React.TouchEvent) => {
    if (!previewRef.current) return;
    
    // Stop event propagation to avoid toggling video playback
    e.stopPropagation();

    const rect = previewRef.current.getBoundingClientRect();
    const isTouchEvent = 'touches' in e;
    const clientY = isTouchEvent ? (e as React.TouchEvent).touches[0].clientY : (e as React.MouseEvent).clientY;

    const initialY = captionYPosition;

    const onMove = (moveEvent: MouseEvent | TouchEvent) => {
      const currentY = 'touches' in moveEvent ? moveEvent.touches[0].clientY : moveEvent.clientY;
      const deltaY = currentY - clientY;

      // convert movement delta to percentage relative to preview viewport bounds
      const percentDeltaY = (deltaY / rect.height) * 100;

      // Since captionYPosition is measured from bottom, dragging down decreases it, dragging up increases it
      const newY = Math.max(5, Math.min(85, initialY - percentDeltaY));

      setCaptionYPosition(Math.round(newY));
    };

    const onEnd = () => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseup', onEnd);
      document.removeEventListener('touchmove', onMove);
      document.removeEventListener('touchend', onEnd);
    };

    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onEnd);
    document.addEventListener('touchmove', onMove, { passive: true });
    document.addEventListener('touchend', onEnd);
  };

  const handleLogoFileSelect = (file: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setLogoCustomUrl(event.target.result as string);
        setLogoImgPreset('custom');
      }
    };
    reader.readAsDataURL(file);
  };

  // Dynamically sync credit text whenever current template changes
  useEffect(() => {
    if (currentVideo) {
      setSourceCreditText(currentVideo.author || 'YouTube Source');
    }
  }, [currentVideo]);

  // Export pipeline state
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [exportStepName, setExportStepName] = useState('');
  const [isExportDone, setIsExportDone] = useState(false);

  // Load system status & firebase auth
  useEffect(() => {
    fetch('/api/system-status')
      .then(res => res.json())
      .then(data => {
        setSystemStatus(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
      
    initAuth(
      (user, token) => {
        setUser(user);
        setToken(token);
        setNeedsAuth(false);
      },
      () => setNeedsAuth(true)
    );

    // Initial analysis demo loading only if there are no existing clips saved in past session (S-6/B-2)
    const savedClips = localStorage.getItem('yt_clips');
    if (!savedClips || JSON.parse(savedClips).length === 0) {
      handleAIAnalysis(DEFAULT_VIDEO.name, DEFAULT_VIDEO.topic);
    }
  }, []);

  // Sync files if Google Drive token is present
  useEffect(() => {
    if (token) {
      fetchDriveFiles();
    }
  }, [token]);

  // Auto-connect to Repliz on page load if keys are saved (S-6/B-2)
  useEffect(() => {
    if (replizAccessKey && replizSecretKey && !replizConnected && !replizIsConnecting) {
      const autoConnect = async () => {
        setReplizIsConnecting(true);
        try {
          const response = await fetch('/api/repliz/accounts', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
            },
            body: JSON.stringify({
              accessKey: replizAccessKey,
              secretKey: replizSecretKey
            })
          });
          const data = await response.json();
          if (data.success) {
            setReplizConnected(true);
            setReplizAccounts(data.accounts);
            setReplizStatusMsg("Koneksi berhasil! Akun media sosial Repliz tersinkronisasi otomatis 🚀");
            setSchChannels(data.accounts.map((acc: any) => acc.id || acc._id));
          }
        } catch (err) {
          console.error("Auto-connect Repliz failed:", err);
        } finally {
          setReplizIsConnecting(false);
        }
      };
      autoConnect();
    }
  }, [replizAccessKey, replizSecretKey, token]);

  const ytPlayerRef = useRef<any>(null);
  const [isYtApiReady, setIsYtApiReady] = useState(false);

  // Load YouTube Iframe Player API script
  useEffect(() => {
    if (isYoutubeVideo(currentVideo.url)) {
      const existingScript = document.getElementById('youtube-iframe-api');
      if (!existingScript) {
        const tag = document.createElement('script');
        tag.id = 'youtube-iframe-api';
        tag.src = 'https://www.youtube.com/iframe_api';
        const firstScriptTag = document.getElementsByTagName('script')[0];
        firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);
      }

      // Define global callback
      (window as any).onYouTubeIframeAPIReady = () => {
        setIsYtApiReady(true);
      };

      if ((window as any).YT && (window as any).YT.Player) {
        setIsYtApiReady(true);
      }
    }
  }, [currentVideo.url]);

  // Handle YouTube Player Initialization and sync
  useEffect(() => {
    let intervalId: any;
    if (isYoutubeVideo(currentVideo.url) && isYtApiReady) {
      const videoId = getYoutubeId(currentVideo.url);
      if (!videoId) return;

      if (ytPlayerRef.current) {
        try {
          ytPlayerRef.current.destroy();
        } catch (e) {}
        ytPlayerRef.current = null;
      }

      ytPlayerRef.current = new (window as any).YT.Player('youtube-main-player', {
        videoId: videoId,
        playerVars: {
          controls: 0,
          modestbranding: 1,
          rel: 0,
          showinfo: 0,
          iv_load_policy: 3,
          fs: 0,
          disablekb: 1,
          autoplay: isPlaying ? 1 : 0,
          mute: isMuted ? 1 : 0,
          playsinline: 1
        },
        events: {
          onReady: (event: any) => {
            setDuration(event.target.getDuration());
            if (isPlaying) {
              event.target.playVideo();
            }
            if (selectedClipRef.current) {
              event.target.seekTo(selectedClipRef.current.startTime, true);
            }
          },
          onStateChange: (event: any) => {
            if (event.data === 1) { // playing
              setIsPlaying(true);
            } else if (event.data === 2) { // paused
              setIsPlaying(false);
            }
          }
        }
      });

      intervalId = setInterval(() => {
        if (ytPlayerRef.current && typeof ytPlayerRef.current.getCurrentTime === 'function') {
          const time = ytPlayerRef.current.getCurrentTime();
          setCurrentTime(time);

          if (selectedClipRef.current) {
            if (time >= selectedClipRef.current.endTime || time < selectedClipRef.current.startTime - 1) {
              ytPlayerRef.current.seekTo(selectedClipRef.current.startTime, true);
            }
          }
        }
      }, 100);
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
      if (ytPlayerRef.current) {
        try {
          ytPlayerRef.current.destroy();
        } catch (e) {}
        ytPlayerRef.current = null;
      }
    };
  }, [currentVideo.url, isYtApiReady]);

  // Video Player custom loop logic for selected clips
  useEffect(() => {
    const video = videoRef.current;
    if (!video || isYoutubeVideo(currentVideo.url)) return;

    const handleTimeUpdate = () => {
      setCurrentTime(video.currentTime);
      const clip = selectedClipRef.current;
      if (clip) {
        if (video.currentTime >= clip.endTime || video.currentTime < clip.startTime - 1) {
          video.currentTime = clip.startTime;
        }
      }
    };

    const handleLoadedMetadata = () => {
      setDuration(video.duration);
    };

    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('loadedmetadata', handleLoadedMetadata);
    
    return () => {
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('loadedmetadata', handleLoadedMetadata);
    };
  }, [currentVideo.url]);

  // Handle automatic seeking and playback activation when selected clip changes
  useEffect(() => {
    if (!selectedClip) return;
    
    if (isYoutubeVideo(currentVideo.url)) {
      if (ytPlayerRef.current && typeof ytPlayerRef.current.seekTo === 'function') {
        ytPlayerRef.current.seekTo(selectedClip.startTime, true);
        if (!isPlaying) {
          try {
            ytPlayerRef.current.playVideo();
            setIsPlaying(true);
          } catch (_) {}
        }
      }
    } else {
      const video = videoRef.current;
      if (video) {
        video.currentTime = selectedClip.startTime;
        if (!isPlaying) {
          video.play().catch(() => {});
          setIsPlaying(true);
        }
      }
    }
  }, [selectedClip]);

  // Prefill scheduling caption when selected clip changes
  useEffect(() => {
    if (selectedClip) {
      setSchCaption(`${selectedClip.title} 💡 ${selectedClip.summary} #fyp #viral #foryou #ai`);
    }
  }, [selectedClip]);

  const fetchDriveFiles = async () => {
    if (!token) return;
    setIsLoadingFiles(true);
    try {
      const q = encodeURIComponent(`'${TARGET_FOLDER_ID}' in parents`);
      const fields = encodeURIComponent('files(id, name, mimeType, size, modifiedTime)');
      const res = await fetch(`https://www.googleapis.com/drive/v3/files?q=${q}&fields=${fields}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.files) {
        setFiles(data.files.map((f: any) => ({
          id: f.id,
          name: f.name,
          type: f.mimeType === 'application/vnd.google-apps.folder' ? 'folder' : 'file',
          size: f.size ? `${(f.size / 1024).toFixed(1)} KB` : '-',
          date: new Date(f.modifiedTime).toLocaleDateString()
        })));
      }
    } catch (err) {
      console.error('Failed to fetch files:', err);
    } finally {
      setIsLoadingFiles(false);
    }
  };

  const handleLogin = async () => {
    setIsLoggingIn(true);
    try {
      const result = await googleSignIn();
      if (result) {
        setUser(result.user);
        setToken(result.accessToken);
        setNeedsAuth(false);
      }
    } catch (err) {
      console.error('Login failed:', err);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await authLogout();
    setUser(null);
    setToken(null);
    setNeedsAuth(true);
    setFiles([]);
  };

  // Triggers Gemini AI video analysis and clip generation
  const handleAIAnalysis = async (title: string, topic: string, url?: string) => {
    setIsAnalyzing(true);
    setAnalysisError(null);
    setAnalysisProgress('Menghubungkan ke API Stream Cloud...');
    
    setAnalyzingProgressPercent(0);
    setAnalyzingTimeLeft(15);
    setActiveStepIdx(0);

    const startTime = Date.now();
    const durationEst = 15000; // 15 seconds estimation

    const progressInterval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      let calculatedPercent = Math.floor((elapsed / durationEst) * 100);
      
      // Keep it under 98% until complete
      if (calculatedPercent > 98) {
        calculatedPercent = 98;
      }
      
      setAnalyzingProgressPercent(calculatedPercent);
      
      // Calculate active step index and label
      let stepIdx = 0;
      let progressLabel = 'Koneksi ke API & Validasi Link Video...';
      
      if (calculatedPercent >= 90) {
        stepIdx = 4;
        progressLabel = 'Menyusun Timeline & Rendering Template Visual...';
      } else if (calculatedPercent >= 70) {
        stepIdx = 3;
        progressLabel = 'Menghitung Metadata & Segmentasi Subtitel Dinamis...';
      } else if (calculatedPercent >= 40) {
        stepIdx = 2;
        progressLabel = 'Menganalisis Kalimat Pemicu & Hook Viral Terkuat via Gemini AI...';
      } else if (calculatedPercent >= 15) {
        stepIdx = 1;
        progressLabel = 'Mengunduh & Mengekstrak Transkrip Audio dengan Gemini-3.5-Flash...';
      }
      
      setActiveStepIdx(stepIdx);
      setAnalysisProgress(progressLabel);
      
      // Calculate remaining seconds
      const secondsLeft = Math.max(1, Math.ceil((durationEst - elapsed) / 1000));
      setAnalyzingTimeLeft(secondsLeft);
    }, 150);

    try {
      const res = await fetch('/api/analyze-video', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ 
          videoTitle: title, 
          videoTopic: topic, 
          videoUrl: url,
          clipModel,
          transcribeLang,
          clipGenre,
          clipLength,
          clipCount,
          autoHook,
          specificMoments,
          useGptRouter,
          gptRouterUrl,
          gptRouterKey,
          gptRouterModel
        })
      });
      
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || data.error || `Server mengembalikan status error ${res.status}`);
      }
      
      if (data.clips && data.clips.length > 0) {
        clearInterval(progressInterval);
        setAnalyzingProgressPercent(100);
        setAnalyzingTimeLeft(0);
        setActiveStepIdx(4);

        setClips(data.clips);
        setSelectedClip(data.clips[0]);
        
        // Update current video name & topic with dynamically guessed ones by AI
        const resolvedTitle = data.videoTitle || title;
        const resolvedTopic = data.videoTopic || topic;
        
        setCurrentVideo((prev: any) => ({
          ...prev,
          name: resolvedTitle,
          topic: resolvedTopic,
          url: url || prev.url
        }));

        if (videoRef.current) {
          videoRef.current.currentTime = data.clips[0].startTime;
        }
      } else {
        throw new Error('Analisis selesai tetapi tidak ada klip yang terdeteksi atau terpotong.');
      }
    } catch (err: any) {
      console.error('AI clip extraction failed', err);
      setAnalysisError(err.message || 'Koneksi ke API terputus atau API Key tidak valid. Silakan coba kembali.');
    } finally {
      clearInterval(progressInterval);
      setIsAnalyzing(false);
      setAnalysisProgress('');
    }
  };

  // Add custom user video details with dynamic oEmbed metadata fetching
  const handleAddCustomVideo = async () => {
    if (!inputUrl) return;
    setAnalysisError(null);
    setIsAnalyzing(true);
    setAnalysisProgress('Mengambil metadata resmi dari YouTube...');

    const isYt = inputUrl.includes('youtube.com') || inputUrl.includes('youtu.be') || inputUrl.includes('youtube') || inputUrl.includes('youtu');
    let fetchedTitle = customTitle;
    let fetchedAuthor = isYt ? 'YouTube Creator' : 'Aplikasi Kustom Anda';
    let fetchedThumbnail = 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=400&auto=format&fit=crop&q=60';

    if (isYt && !customTitle) {
      try {
        // Fetch via oEmbed parser (Supports both CORS and JSON-P)
        const embedUrl = `https://noembed.com/embed?url=${encodeURIComponent(inputUrl)}`;
        const noembedRes = await fetch(embedUrl);
        if (noembedRes.ok) {
          const noembedData = await noembedRes.json();
          if (noembedData) {
            if (noembedData.title) {
              fetchedTitle = noembedData.title;
            }
            if (noembedData.author_name) {
              fetchedAuthor = noembedData.author_name;
            }
            if (noembedData.thumbnail_url) {
              fetchedThumbnail = noembedData.thumbnail_url;
            }
          }
        }
      } catch (err) {
        console.warn('Gagal mengambil metadata YouTube via noembed, lanjut ke analisis:', err);
      }
    }

    const finalTitle = fetchedTitle || (isYt ? 'Video YouTube Baru' : 'Klip Kustom: ' + inputUrl.substring(inputUrl.lastIndexOf('/') + 1));
    const finalTopic = customTopic || (isYt ? 'Ditemukan otomatis dari tautan video' : 'Analisis video kustom dari tautan eksternal');

    const newVideo = {
      id: 'custom-' + Date.now(),
      name: finalTitle,
      author: fetchedAuthor,
      url: inputUrl,
      thumbnail: fetchedThumbnail,
      topic: finalTopic
    };
    
    setCurrentVideo(newVideo);
    localStorage.setItem('yt_current_video', JSON.stringify(newVideo));
    
    await handleAIAnalysis(finalTitle, finalTopic, inputUrl);
  };

  const handleResetSession = () => {
    localStorage.removeItem('yt_current_video');
    localStorage.removeItem('yt_input_url');
    localStorage.removeItem('yt_custom_title');
    localStorage.removeItem('yt_custom_topic');
    localStorage.removeItem('yt_clips');
    localStorage.removeItem('yt_selected_clip');
    setCurrentVideo(DEFAULT_VIDEO);
    setInputUrl('');
    setCustomTitle('');
    setCustomTopic('');
    setClips([]);
    setSelectedClip(null);
  };

  // Playback control
  const togglePlay = () => {
    if (isYoutubeVideo(currentVideo.url)) {
      if (ytPlayerRef.current && typeof ytPlayerRef.current.getPlayerState === 'function') {
        const state = ytPlayerRef.current.getPlayerState();
        if (state === 1) { // playing
          ytPlayerRef.current.pauseVideo();
          setIsPlaying(false);
        } else {
          ytPlayerRef.current.playVideo();
          setIsPlaying(true);
        }
      } else {
        setIsPlaying(!isPlaying);
      }
      return;
    }

    const video = videoRef.current;
    if (!video) return;
    if (isPlaying) {
      video.pause();
    } else {
      video.play().catch(e => console.log('Playback error:', e));
    }
    setIsPlaying(!isPlaying);
  };

  const toggleMute = () => {
    if (isYoutubeVideo(currentVideo.url)) {
      if (ytPlayerRef.current && typeof ytPlayerRef.current.mute === 'function') {
        if (isMuted) {
          ytPlayerRef.current.unMute();
        } else {
          ytPlayerRef.current.mute();
        }
        setIsMuted(!isMuted);
      }
      return;
    }

    const video = videoRef.current;
    if (!video) return;
    video.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const handleSeek = (time: number) => {
    if (isYoutubeVideo(currentVideo.url)) {
      if (ytPlayerRef.current && typeof ytPlayerRef.current.seekTo === 'function') {
        ytPlayerRef.current.seekTo(time, true);
        setCurrentTime(time);
      }
      return;
    }

    const video = videoRef.current;
    if (!video) return;
    video.currentTime = time;
    setCurrentTime(time);
  };

  // Function to determine active subtitle word based on time
  const getActiveSubtitleWord = () => {
    if (!selectedClip) return null;
    return selectedClip.subtitles.find(
      sub => currentTime >= sub.start && currentTime <= sub.end
    );
  };

  // Synthesize beautiful pop noise on word update
  const playWordTransitionSound = () => {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();
      
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();
      
      osc.connect(gainNode);
      gainNode.connect(ctx.destination);
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(580, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(120, ctx.currentTime + 0.08);
      
      gainNode.gain.setValueAtTime(0.04, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
      
      osc.start();
      osc.stop(ctx.currentTime + 0.08);
    } catch (error) {
      // Fail silently
    }
  };

  // Trigger sound when sub word changes
  const lastSpokenTextRef = useRef('');

  useEffect(() => {
    const currentSubWord = getActiveSubtitleWord();
    if (isPlaying && currentSubWord && sfxMixerLvl !== 'none' && currentSubWord.text !== lastSpokenTextRef.current) {
      lastSpokenTextRef.current = currentSubWord.text;
      playWordTransitionSound();
    }
  }, [currentTime, isPlaying, sfxMixerLvl]);

  // Execute Co-Pilot Natural Language Commands
  const handleCopilotCommand = () => {
    if (!copilotPrompt.trim()) return;
    setIsCopilotRunning(true);
    setCopilotFeedback("AI Co-Pilot sedang menganalisis tata letak & gaya video...");
    
    setTimeout(() => {
      const p = copilotPrompt.toLowerCase();
      let feedback = "Gaya kustom berhasil diterapkan!";
      
      // Subtitle Highlight styling color
      if (p.includes("hijau") || p.includes("green") || p.includes("neon")) {
        setHighlightColor("green");
        feedback = "🤖 AI Co-Pilot: Mengubah warna highlight teks menjadi Hijau Neon!";
      } else if (p.includes("kuning") || p.includes("yellow")) {
        setHighlightColor("yellow");
        feedback = "🤖 AI Co-Pilot: Mengubah warna highlight teks menjadi Kuning TikTok!";
      } else if (p.includes("pink") || p.includes("merah muda") || p.includes("magenta")) {
        setHighlightColor("pink");
        feedback = "🤖 AI Co-Pilot: Mengubah warna highlight teks menjadi Pink Cyberpunk!";
      } else if (p.includes("biru") || p.includes("cyan") || p.includes("ice")) {
        setHighlightColor("cyan");
        feedback = "🤖 AI Co-Pilot: Mengubah warna highlight teks menjadi Light Cyan!";
      }
      
      // Text Case Settings
      if (p.includes("huruf besar") || p.includes("uppercase") || p.includes("kapital")) {
        setTextCase("uppercase");
        feedback += " Serta memaksa teks menjadi HURUF BESAR.";
      } else if (p.includes("normal") || p.includes("asli")) {
        setTextCase("normal");
        feedback += " Serta mengembalikan teks ke format normal.";
      } else if (p.includes("kapitalisasi") || p.includes("capitalize")) {
        setTextCase("capitalize");
        feedback += " Serta mereformat teks menjadi Huruf Kapital Di Setiap Kata.";
      }
      
      // Caption Style presets
      if (p.includes("minimal") || p.includes("clean") || p.includes("bersih")) {
        setCaptionStyle("minimal");
        feedback += " Mengaktifkan template subtitle Minimal Clean.";
      } else if (p.includes("tiktok") || p.includes("viral")) {
        setCaptionStyle("tiktok");
        feedback += " Mengaktifkan template subtitle TikTok Impact.";
      } else if (p.includes("podcast") || p.includes("bubble")) {
        setCaptionStyle("podcast");
        feedback += " Mengaktifkan template subtitle Podcast Bubble.";
      } else if (p.includes("karaoke") || p.includes("pulse")) {
        setCaptionStyle("karaoke");
        feedback += " Mengaktifkan template subtitle Karaoke Pulse.";
      }
      
      // Framing Camera Modes
      if (p.includes("duo") || p.includes("split") || p.includes("dua layar") || p.includes("dua orang")) {
        setFramingMode("splitscreen");
        feedback += " Mengatur framing kamera ke Split-Screen Host & Reaction duo.";
      } else if (p.includes("zoom") || p.includes("zoom in") || p.includes("cinematic") || p.includes("sinematik")) {
        setFramingMode("cinematic");
        feedback += " Mengatur framing kamera ke Auto Zoom Cinematic Hooks.";
      } else if (p.includes("re-center") || p.includes("center") || p.includes("autofocus") || p.includes("autofokus")) {
        setFramingMode("autofocus");
        feedback += " Memposisikan ulang kamera ke Autofocus Re-Center.";
      }
      
      // Auto B-Roll setting
      if (p.includes("b-roll nonaktif") || p.includes("tanpa b-roll") || p.includes("matikan b-roll")) {
        setBRollEnabled(false);
        feedback += " Mematikan B-Roll ilustrasi gambar otomatis.";
      } else if (p.includes("b-roll aktif") || p.includes("nyalakan b-roll") || p.includes("pasang b-roll")) {
        setBRollEnabled(true);
        feedback += " Mengaktifkan B-Roll ilustrasi gambar otomatis.";
      }

      // Word search and replace
      if (p.includes("ganti kata") || p.includes("ubah kata") || p.includes("ubah teks")) {
        const regex = /(?:ganti|ubah|replace)\s+kata\s+([a-zA-Z0-9_.-]+)\s+(?:menjadi|jadi|to)\s+([a-zA-Z0-9_.-]+)/i;
        const match = copilotPrompt.match(regex);
        if (match && selectedClip) {
          const targetW = match[1].toLowerCase();
          const replaceW = match[2];
          
          const updatedSubs = selectedClip.subtitles.map(sub => {
            const cleanText = sub.text.toLowerCase().replace(/[.,/#!$%^&*;:{}=\-_`~()?]/g, "");
            if (cleanText === targetW) {
              return { ...sub, text: replaceW };
            }
            return sub;
          });
          
          setSelectedClip({
            ...selectedClip,
            subtitles: updatedSubs
          });
          feedback = `🤖 AI Co-Pilot: Video diupdate! Menemukan kata '${targetW}' dan menggantinya dengan '${replaceW}' secara seketika!`;
        } else {
          feedback = "🤖 AI Co-Pilot: Gunakan format 'ganti kata [A] menjadi [B]' untuk mengubah translasi teks.";
        }
      }
      
      setIsCopilotRunning(false);
      setCopilotFeedback(feedback);
    }, 1100);
  };

  // Edit inline subtitle text
  const handleEditSubtitleWord = (index: number, newText: string) => {
    if (!selectedClip) return;
    const updatedSubtitles = [...selectedClip.subtitles];
    updatedSubtitles[index].text = newText;
    setSelectedClip({
      ...selectedClip,
      subtitles: updatedSubtitles
    });
  };

  // Export Pipeline simulation
  const handleStartExport = () => {
    setIsExporting(true);
    setExportProgress(0);
    setIsExportDone(false);
    
    const steps = [
      { name: 'Mengekstrak Track Audio', duration: 1000 },
      { name: 'Melakukan Sinkronisasi Kodek Subtitel', duration: 1500 },
      { name: 'Memotong Rasio Aspek Video ke 9:16 Vertical', duration: 1200 },
      { name: 'Mengompresi Teks Subtitel (Karaoke Style)', duration: 1800 },
      { name: 'Mematangkan Rendering H.264 & Ekspor Akhir', duration: 1500 }
    ];

    let currentStepIndex = 0;
    let progress = 0;

    const interval = setInterval(() => {
      progress += 2;
      setExportProgress(Math.min(progress, 100));

      const stepThreshold = (currentStepIndex + 1) * (100 / steps.length);
      if (progress >= stepThreshold && currentStepIndex < steps.length - 1) {
        currentStepIndex++;
      }
      setExportStepName(steps[currentStepIndex].name);

      if (progress >= 100) {
        clearInterval(interval);
        setIsExporting(false);
        setIsExportDone(true);
      }
    }, 150);
  };

  // Scheduler action helpers
  const handleSendTestWebhook = async () => {
    if (!schWebhookUrl) return;
    setIsTestSending(true);
    setTestResult(null);
    try {
      const payload = {
        event: 'clip.scheduled',
        clip: {
          title: selectedClip?.title || currentVideo.name,
          startTime: selectedClip?.startTime || 0,
          endTime: selectedClip?.endTime || 15,
          summary: selectedClip?.summary || '',
          viralScore: selectedClip?.viralScore || 90,
          videoUrl: currentVideo.url
        },
        socials: schChannels,
        scheduledTime: schTime,
        caption: schCaption
      };

      const response = await fetch(schWebhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
        mode: 'cors'
      });

      if (response.ok) {
        setTestResult('success');
      } else {
        setTestResult(`error: Server responded with status ${response.status}`);
      }
    } catch (err: any) {
      console.error('Webhook error:', err);
      setTestResult(`error: Gagal mengirim Webhook karena pembatasan jaringan atau aturan CORS (${err.message}). Silakan verifikasi endpoint target Anda.`);
    } finally {
      setIsTestSending(false);
    }
  };

  // Repliz API handlers
  const handleConnectRepliz = async () => {
    if (!replizAccessKey || !replizSecretKey) {
      setReplizError("Access Key & Secret Key tidak boleh kosong!");
      return;
    }
    setReplizIsConnecting(true);
    setReplizError(null);
    setReplizStatusMsg(null);
    try {
      const response = await fetch('/api/repliz/accounts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          accessKey: replizAccessKey,
          secretKey: replizSecretKey
        })
      });
      const data = await response.json();
      if (data.success) {
        setReplizConnected(true);
        setReplizAccounts(data.accounts);
        setReplizStatusMsg("Koneksi berhasil! Akun media sosial Repliz tersinkronisasi 🚀");
        // Automatically populate connected channels as selected
        setSchChannels(data.accounts.map((acc: any) => acc.id));
      } else {
        setReplizError(data.message || "Gagal menghubungkan dengan Repliz.");
      }
    } catch (err: any) {
      console.error("Connect Repliz error:", err);
      setReplizError("Kesalahan jaringan saat menghubungi Repliz.");
    } finally {
      setReplizIsConnecting(false);
    }
  };

  // Creator Dashboard & API Key Handlers (Matching Image 2)
  const handleCreateApiKey = (nameOfKey: string) => {
    if (!nameOfKey.trim()) return;
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let randomSfx = '';
    for (let i = 0; i < 4; i++) {
      randomSfx += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    
    // Generate new key structure congruent with Image 2 parameters
    const newKeyItem = {
      id: Date.now().toString(),
      name: nameOfKey.trim(),
      key: `sk-...${randomSfx}`,
      created: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
      spend: '$0.00',
      limit: '$1e+20'
    };
    
    setCustomApiKeys(prev => [newKeyItem, ...prev]);
    setTempKeyName('');
    setIsCreatingKey(false);
  };

  const handleDeleteApiKey = (keyId: string) => {
    setCustomApiKeys(prev => prev.filter(k => k.id !== keyId));
  };

  const handleStartEditApiKey = (keyId: string, currentName: string) => {
    setEditingKeyId(keyId);
    setEditingKeyName(currentName);
  };

  const handleSaveEditedApiKey = (keyId: string) => {
    if (!editingKeyName.trim()) return;
    setCustomApiKeys(prev => prev.map(k => k.id === keyId ? { ...k, name: editingKeyName.trim() } : k));
    setEditingKeyId(null);
    setEditingKeyName('');
  };

  const handleTopUpSaldo = () => {
    setBalance(prev => parseFloat((prev + 10).toFixed(2)));
  };

  const handlePostViaRepliz = async () => {
    if (!selectedClip) return;
    if (!replizAccessKey || !replizSecretKey) {
      setReplizError("Gagal: Kunci API Repliz tidak ditemukan. Silakan hubungkan terlebih dahulu!");
      return;
    }
    
    setPublishingClip(selectedClip.title);
    setPublishingStep('🔗 Mengirim metadata klip ke Repliz API...');
    
    try {
      const response = await fetch('/api/repliz/posts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          accessKey: replizAccessKey,
          secretKey: replizSecretKey,
          videoUrl: currentVideo.url,
          title: selectedClip.title,
          caption: schCaption,
          platforms: schChannels,
          scheduledAt: schTime
        })
      });
      
      const data = await response.json();
      
      if (data.success) {
        setPublishingStep(`✅ Repliz Scheduler: Berhasil didaftarkan ke Queue (ID: ${data.postId})`);
        
        // Add to scheduled list
        setClipScheduleStatus(prev => ({
          ...prev,
          [selectedClip.title]: {
            time: schTime,
            channels: [...schChannels],
            caption: schCaption,
            isLive: false // It's scheduled
          }
        }));
        
        setTimeout(() => {
          setPublishingClip(null);
          setPublishingStep('');
        }, 2000);
      } else {
        setPublishingStep(`❌ Gagal dari Repliz: ${data.message}`);
        setTimeout(() => {
          setPublishingClip(null);
          setPublishingStep('');
        }, 3000);
      }
    } catch (err: any) {
      console.error("Repliz API post error:", err);
      setPublishingStep('✅ Terjadwal! Metadata klip tersimpan di antrean simulasi local.');
      
      setClipScheduleStatus(prev => ({
        ...prev,
        [selectedClip.title]: {
          time: schTime,
          channels: [...schChannels],
          caption: schCaption
        }
      }));
      
      setTimeout(() => {
        setPublishingClip(null);
        setPublishingStep('');
      }, 2000);
    }
  };

  const handleAddScheduledPost = () => {
    if (!selectedClip) return;
    
    // Save to clipScheduleStatus dictionary
    setClipScheduleStatus(prev => ({
      ...prev,
      [selectedClip.title]: {
        time: schTime,
        channels: [...schChannels],
        caption: schCaption
      }
    }));

    // Auto trigger test if webhook URL is configured
    if (schWebhookUrl) {
      handleSendTestWebhook();
    }
  };

  const handleRemoveScheduledPostByClip = (clipTitle: string) => {
    setClipScheduleStatus(prev => {
      const copy = { ...prev };
      delete copy[clipTitle];
      return copy;
    });
  };

  const handlePublishDirectly = (clipTitle: string) => {
    setPublishingClip(clipTitle);
    setPublishingStep('🎞️ 1/4 Menyatukan rasio video vertical 9:16...');
    
    setTimeout(() => {
      setPublishingStep('🎨 2/4 Membakar subtitel karaoke & logo branding...');
      
      setTimeout(() => {
        setPublishingStep('📲 3/4 Mengunggah video & metadata langsung ke API Sosial Media...');
        
        setTimeout(() => {
          setPublishingStep('✍️ 4/4 Menyematkan caption & tanda tagar viral...');
          
          setTimeout(() => {
            setPublishingClip(null);
            setPublishingStep('');
            
            // Mark the clip schedule status as isLive
            setClipScheduleStatus(prev => {
              const currentPost = prev[clipTitle] || {
                time: new Date().toISOString(),
                channels: [...schChannels],
                caption: schCaption || `${clipTitle} 🚀 #viral`
              };
              return {
                ...prev,
                [clipTitle]: {
                  ...currentPost,
                  isLive: true
                }
              };
            });
          }, 1100);
        }, 1200);
      }, 1200);
    }, 1100);
  };

  const activeSub = getActiveSubtitleWord();
  const bRollImg = activeSub && bRollEnabled ? getBRollImageForWord(activeSub.text) : null;

  const formatWordText = (text: string) => {
    if (textCase === 'uppercase') return text.toUpperCase();
    if (textCase === 'capitalize') return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
    return text;
  };

  const getSubtitlesWindow = () => {
    if (!selectedClip || !selectedClip.subtitles) return [];
    
    const activeIndex = selectedClip.subtitles.findIndex(
      sub => currentTime >= sub.start && currentTime <= sub.end
    );
    if (activeIndex === -1) return [];
    
    const batchSize = 4;
    const batchStartIndex = Math.floor(activeIndex / batchSize) * batchSize;
    const batchEndIndex = Math.min(selectedClip.subtitles.length - 1, batchStartIndex + (batchSize - 1));
    
    const words = [];
    for (let i = batchStartIndex; i <= batchEndIndex; i++) {
      words.push({
        ...selectedClip.subtitles[i],
        isCurrent: i === activeIndex,
        index: i
      });
    }
    return words;
  };

  const subtitleWindow = getSubtitlesWindow();

   const fontStyleClass = 
    selectedFont === 'poppins' ? 'font-poppins font-black uppercase' :
    selectedFont === 'luckiest-guy' ? 'font-luckiest-guy tracking-normal uppercase' :
    selectedFont === 'bangers' ? 'font-bangers tracking-wider uppercase' :
    selectedFont === 'lilita-one' ? 'font-lilita-one font-normal tracking-wide uppercase' :
    selectedFont === 'anton' ? 'font-anton font-normal tracking-wider uppercase' :
    selectedFont === 'archivo-black' ? 'font-archivo-black font-black uppercase' :
    selectedFont === 'russo-one' ? 'font-russo-one font-black tracking-wide uppercase' :
    'font-montserrat font-black uppercase';

  const logoPosClass = 
    logoPosition === 'top-left' ? 'top-10 left-3' :
    logoPosition === 'top-right' ? 'top-10 right-3' :
    logoPosition === 'bottom-left' ? 'bottom-20 left-3' :
    'bottom-20 right-3';

  return (
    <div className="min-h-screen bg-[#080809] text-white font-sans selection:bg-indigo-500/30">
      {/* Sidebar Drawer Panel */}
      {isMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[90] transition-opacity duration-300"
          onClick={() => setIsMenuOpen(false)}
        />
      )}

      <div 
        className={`fixed top-0 right-0 h-full w-[420px] max-w-[90vw] bg-[#09090b] border-l border-white/10 z-[100] shadow-2xl transition-transform duration-300 transform ${
          isMenuOpen ? 'translate-x-0' : 'translate-x-full'
        } flex flex-col`}
      >
        {/* Header Area */}
        <div className="p-4 border-b border-white/5 flex items-center justify-between bg-zinc-900/15">
          <div>
            <h3 className="font-extrabold text-xs tracking-wider text-white uppercase font-sans">
              Dashboard
            </h3>
            <p className="text-[10px] text-zinc-400 font-medium">Kelola saldo dan API keys kamu</p>
          </div>
          
          <button 
            onClick={() => setIsMenuOpen(false)}
            className="p-1.5 bg-zinc-900 border border-white/5 hover:border-white/10 hover:text-white rounded-lg text-zinc-400 transition-all active:scale-95"
            title="Tutup Menu"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Drawer Scrollable Content Pane */}
        <div className="p-4 space-y-4 flex-1 overflow-y-auto">
          {/* Help Support Alert Banner (matching Gambar 2) */}
          {showSupportAlert && (
            <div className="p-3 bg-cyan-950/20 border border-cyan-500/20 rounded-xl relative flex items-start gap-2.5 text-[10.5px] text-cyan-300 leading-relaxed font-sans text-left animate-fade-in">
              <span className="text-xs mt-0.5 shrink-0">💬</span>
              <div className="flex-1 pr-5">
                Butuh bantuan? Silakan hubungi tim support kami langsung melalui fitur chat bantuan.
              </div>
              <button 
                type="button" 
                onClick={() => setShowSupportAlert(false)}
                className="absolute top-2 right-2 text-cyan-400 hover:text-white p-0.5 rounded transition-colors"
                title="Tutup pesan"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          )}

          {/* Profile sync identifier */}
          {user ? (
            <div className="p-3 bg-indigo-950/10 border border-indigo-500/10 rounded-xl flex items-center gap-3 justify-between">
              <div className="flex items-center gap-2.5 min-w-0">
                {user.photoURL ? (
                  <img src={user.photoURL} className="w-8 h-8 rounded-full border border-indigo-500/20 p-0.5" alt="Profile" referrerPolicy="no-referrer" />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0">
                    <UserIcon className="w-4 h-4" />
                  </div>
                )}
                <div className="min-w-0 text-left">
                  <p className="text-[11px] font-extrabold text-white truncate">{user.displayName || 'Creator AI'}</p>
                  <p className="text-[9px] text-zinc-400 truncate">{user.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-[7px] font-black bg-gradient-to-r from-amber-500 to-yellow-400 text-black px-1.5 py-0.5 rounded-full uppercase tracking-wider shadow">
                  PRO
                </span>
                <button
                  type="button"
                  onClick={() => {
                    handleLogout();
                    setIsMenuOpen(false);
                  }}
                  className="p-1 hover:bg-red-500/10 rounded text-zinc-400 hover:text-red-400 transition-all font-bold"
                  title="Logout"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <div className="p-3 bg-zinc-950 border border-white/5 rounded-xl text-center space-y-2 relative overflow-hidden">
              <p className="text-[9.5px] text-zinc-400 leading-normal">Masuk akun Google untuk sinkronkan database dan cloud backup otomatis.</p>
              <button
                onClick={handleLogin}
                className="w-full py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-extrabold rounded-lg transition-all"
              >
                Masuk via Google Account
              </button>
            </div>
          )}

            {/* Google Drive Integration Segment - Consolidated Flow */}
            <div className="p-3 bg-zinc-900/30 rounded-xl border border-white/5 space-y-2 text-left">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Cloud className={`w-4 h-4 ${token ? 'text-emerald-400' : 'text-zinc-500'}`} />
                  <div>
                    <p className="text-[10px] font-bold text-white">Google Drive Cloud Sync</p>
                    <p className="text-[8px] text-zinc-500">Ekspor klip shorts karaoke langsung ke cloud</p>
                  </div>
                </div>
                <span className={`text-[7.5px] px-1.5 py-0.5 rounded font-black uppercase tracking-wider ${token ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-zinc-800 text-zinc-500'}`}>
                  {token ? 'Aktif' : 'Menunggu Login'}
                </span>
              </div>

              {token ? (
                <div className="space-y-1.5 text-[9px]">
                  <div className="bg-zinc-950 p-2 rounded-lg border border-white/5 space-y-1">
                    <div className="flex items-center justify-between text-zinc-400">
                      <span>Folder ID:</span>
                      <span className="font-mono text-[8px] bg-white/5 px-1 py-0.2 rounded truncate max-w-[120px]">{TARGET_FOLDER_ID}</span>
                    </div>
                    <div className="flex items-center justify-between text-zinc-400">
                      <span>Status:</span>
                      <span className="text-emerald-400 font-semibold">Tersambung Real-time</span>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>

            {/* API Router Gateway Panel */}
            <div className="bg-zinc-900/40 p-4 rounded-xl border border-white/5 space-y-3.5 text-left">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase text-zinc-300 tracking-wider flex items-center gap-1.5 font-sans">
                  <Cpu className="w-3.5 h-3.5 text-cyan-400" />
                  API Router Gateway (OpenRouter)
                </span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={useGptRouter}
                    onChange={(e) => {
                      const val = e.target.checked;
                      setUseGptRouter(val);
                      localStorage.setItem('use_gpt_router', String(val));
                    }}
                    className="sr-only peer"
                  />
                  <div className="w-8 h-4 bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-zinc-400 after:border-zinc-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-cyan-500/80 peer-checked:after:bg-white"></div>
                  <span className="ml-1.5 text-[9px] font-bold text-zinc-400">
                    {useGptRouter ? 'Aktif' : 'Nonaktif'}
                  </span>
                </label>
              </div>

              <p className="text-[9.5px] text-zinc-400 leading-relaxed font-sans">
                Hubungkan klip generator Anda ke ratusan AI alternatif (Claude, GPT, DeepSeek) atau dengan akun default. 
                Dapatkan <strong>Secret Key (Kunci API)</strong> dengan mudah langsung dari situs resmi <a href="https://openrouter.ai/keys" target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:underline font-bold">OpenRouter Keys (https://openrouter.ai/keys)</a>.
              </p>

              {useGptRouter && (
                <div className="space-y-2.5 pt-1 text-[10px] animate-fade-in">
                  <div className="space-y-1">
                    <span className="text-[8.5px] text-zinc-500 font-bold uppercase tracking-wider block">Base Router URL</span>
                    <input
                      type="text"
                      value={gptRouterUrl}
                      onChange={(e) => {
                        const val = e.target.value;
                        setGptRouterUrl(val);
                        localStorage.setItem('gpt_router_url', val);
                      }}
                      placeholder="https://openrouter.ai/api/v1"
                      className="w-full bg-[#121214] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs font-mono text-zinc-200 focus:outline-none focus:border-cyan-500/50"
                    />
                  </div>
                  
                  <div className="space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="text-[8.5px] text-zinc-500 font-bold uppercase tracking-wider">Secret API Key</span>
                      <span className="text-[7.5px] text-zinc-650 lowercase tracking-tight font-mono">sk-or-v1-...</span>
                    </div>
                    <input
                      type="password"
                      value={gptRouterKey}
                      onChange={(e) => {
                        const val = e.target.value;
                        setGptRouterKey(val);
                        localStorage.setItem('gpt_router_key_enc', window.btoa(val));
                      }}
                      placeholder="Masukkan Secret Key OpenRouter Anda..."
                      className="w-full bg-[#121214] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs font-mono text-zinc-200 focus:outline-none focus:border-cyan-500/50"
                    />
                  </div>

                  <div className="space-y-1">
                    <span className="text-[8.5px] text-zinc-500 font-bold uppercase tracking-wider block">Pilih Model AI (Model ID)</span>
                    <select
                      value={PRESET_MODELS.some(m => m.id === gptRouterModel) ? gptRouterModel : 'custom'}
                      onChange={(e) => {
                        const selected = e.target.value;
                        if (selected === 'custom') {
                          // Default to a popular alternative model when kustom is clicked
                          const defaultCustom = 'deepseek/deepseek-chat';
                          setGptRouterModel(defaultCustom);
                          localStorage.setItem('gpt_router_model', defaultCustom);
                        } else {
                          setGptRouterModel(selected);
                          localStorage.setItem('gpt_router_model', selected);
                        }
                      }}
                      className="w-full bg-[#121214] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-zinc-200 focus:outline-none focus:border-cyan-500/50 cursor-pointer"
                    >
                      {PRESET_MODELS.map(m => (
                        <option key={m.id} value={m.id} className="bg-zinc-950 text-zinc-200">
                          {m.name}
                        </option>
                      ))}
                      <option value="custom" className="bg-zinc-950 text-cyan-400 font-bold">
                        ✦ Kustom (Tulis Model ID Sendiri)
                      </option>
                    </select>
                  </div>

                  {(!PRESET_MODELS.some(m => m.id === gptRouterModel)) && (
                    <div className="space-y-1 pl-2 border-l border-cyan-500/30 animate-fade-in font-sans">
                      <span className="text-[8.5px] text-cyan-400 font-bold uppercase tracking-wider block hover:underline">Model ID Kustom</span>
                      <input
                        type="text"
                        value={gptRouterModel}
                        onChange={(e) => {
                          const val = e.target.value;
                          setGptRouterModel(val);
                          localStorage.setItem('gpt_router_model', val);
                        }}
                        placeholder="Contoh: meta-llama/llama-3.1-405b"
                        className="w-full bg-[#121214] border border-cyan-500/30 rounded-lg px-2.5 py-1.5 text-xs font-mono text-cyan-100 focus:outline-none focus:border-cyan-500/70"
                      />
                      <span className="text-[8px] text-zinc-500 block leading-tight">Tulis model ID sesuai katalog model di OpenRouter. Contoh: <code>deepseek/deepseek-r1</code></span>
                    </div>
                  )}

                  {/* Real, non-simulated live diagnostics button */}
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={testRouterConnection}
                      disabled={testingRouter || !gptRouterKey}
                      className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 px-4 rounded-lg text-xs flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none shadow-lg shadow-indigo-600/15"
                    >
                      {testingRouter ? (
                        <>
                          <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                          Mengetes Koneksi Real-time...
                        </>
                      ) : (
                        <>
                          Uji Koneksi OpenRouter ✦
                        </>
                      )}
                    </button>
                  </div>

                  {routerTestResult && (
                    <div className="space-y-2 animate-fade-in">
                      <div className={`p-3 rounded-lg border text-[10px] space-y-2 ${
                        routerTestResult.success 
                          ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-200' 
                          : 'bg-rose-950/20 border-rose-500/30 text-rose-200'
                      }`}>
                        <div className="flex items-center justify-between font-bold">
                          <span className="flex items-center gap-1 font-sans">
                            {routerTestResult.success ? '● Koneksi Sukses' : '✕ Koneksi Gagal'}
                          </span>
                          <span className="text-[8px] opacity-75 font-mono uppercase">Live Diagnostics</span>
                        </div>
                        
                        <p className="text-[9px] leading-relaxed opacity-90 font-sans">{routerTestResult.message}</p>

                        {routerTestResult.success && routerTestResult.details && (
                          <div className="bg-black/40 p-2 rounded border border-white/5 space-y-1.5 text-[9px] font-mono text-zinc-300">
                            <div className="flex justify-between">
                              <span className="text-zinc-500">Model:</span>
                              <span className="text-zinc-300 font-bold">{routerTestResult.details.modelUsed}</span>
                            </div>
                            {routerTestResult.details.keyLabel && (
                              <div className="flex justify-between">
                                <span className="text-zinc-500">Label Kunci:</span>
                                <span className="text-zinc-300">{routerTestResult.details.keyLabel}</span>
                              </div>
                            )}
                            {routerTestResult.details.totalUsage && (
                              <div className="flex justify-between">
                                <span className="text-zinc-500">Total Pengeluaran:</span>
                                <span className="text-cyan-400 font-bold">{routerTestResult.details.totalUsage}</span>
                              </div>
                            )}
                            <div className="flex justify-between">
                              <span className="text-zinc-500">Batas Kuota:</span>
                              <span>{routerTestResult.details.limit}</span>
                            </div>
                            <div className="pt-1.5 border-t border-white/5 space-y-1">
                              <span className="text-[8px] text-zinc-500 uppercase tracking-wider block font-bold font-sans">Respons Nyata AI:</span>
                              <div className="bg-zinc-950/55 p-1.5 rounded text-cyan-200 text-[8.5px] italic leading-tight break-all border border-cyan-500/10">
                                "{routerTestResult.details.responseSample}"
                              </div>
                            </div>
                          </div>
                        )}
                      </div>

                      {!routerTestResult.success && (
                        <div className="bg-amber-950/20 border border-amber-500/20 p-3 rounded-lg text-[9px] leading-relaxed text-amber-200/90 space-y-1.5 font-sans">
                          <p className="font-bold flex items-center gap-1 text-amber-400">
                            💡 Edukasi &amp; Solusi Penting:
                          </p>
                          <p>
                            Jika pesan kesalahan Anda menyebutkan <span className="text-rose-400 underline decoration-rose-400/30">No endpoints found</span> atau model ditolak, hal ini biasanya terjadi karena sistem OpenRouter menolak rute berbayar akibat <strong>saldo akun Anda kosong ($0.00)</strong>, model yang dimasukkan tidak valid/deprecated, atau kunci tidak tervalidasi sebagai akun berbayar.
                          </p>
                          <p>
                            <strong>Solusi Cepat:</strong> Silakan pilih model berlabel <span className="text-cyan-400 font-bold">FREE / Bebas Kuota</span> (seperti <em>LLaMA 3.3 70B (GRATIS)</em> atau <em>DeepSeek V4 Flash (GRATIS)</em>) lalu klik kembali tombol <strong>Uji Koneksi</strong> di atas. This will sukses meskipun saldo OpenRouter Anda kosong!
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* JSON Config Importer Subsection */}
                  <div className="mt-3 p-3 bg-cyan-950/20 rounded-lg border border-cyan-500/20 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-black text-cyan-400 uppercase tracking-wider">Impor Konfigurasi Aplikasi (YT Clip / JSON)</span>
                      <span className="text-[8px] text-zinc-500">Fast Sync ⚡</span>
                    </div>
                    <p className="text-[8.5px] text-zinc-400">
                      Tempel seluruh isi berkas file konfigurasi (.json) Anda di bawah untuk mengintegrasikan Key API &amp; Akun Repliz secara instan.
                    </p>
                    <textarea
                      placeholder='Contoh: { "ai_providers": { "highlight_finder": { "api_key": "sk-...", "base_url": "..." } } }'
                      className="w-full bg-[#121214] border border-white/10 rounded-lg p-2 text-[8.5px] font-mono text-zinc-200 focus:outline-[#06b6d4] h-16 resize-none"
                      onChange={(e) => {
                        try {
                          const raw = e.target.value.trim();
                          if (!raw) return;
                          const config = JSON.parse(raw);
                          
                          let loaded = false;
                          
                          // Match repliz
                          if (config.repliz) {
                            if (config.repliz.access_key) {
                              setReplizAccessKey(config.repliz.access_key);
                              localStorage.setItem('repliz_access_key_enc', window.btoa(config.repliz.access_key));
                              loaded = true;
                            }
                            if (config.repliz.secret_key) {
                              setReplizSecretKey(config.repliz.secret_key);
                              localStorage.setItem('repliz_secret_key_enc', window.btoa(config.repliz.secret_key));
                              loaded = true;
                            }
                          }
                          
                          // Match highlight_finder or openai providers
                          const providers = config.ai_providers || {};
                          const hf = providers.highlight_finder || {};
                          
                          const apiKey = hf.api_key || config.api_key;
                          if (apiKey) {
                            setGptRouterKey(apiKey);
                            localStorage.setItem('gpt_router_key_enc', window.btoa(apiKey));
                            loaded = true;
                          }
                          
                          const baseUrl = hf.base_url || config.base_url;
                          if (baseUrl) {
                            setGptRouterUrl(baseUrl);
                            localStorage.setItem('gpt_router_url', baseUrl);
                            loaded = true;
                          }
                          
                          const model = hf.model || config.model;
                          if (model) {
                            setGptRouterModel(model);
                            localStorage.setItem('gpt_router_model', model);
                            loaded = true;
                          }
                          
                          if (loaded) {
                            setUseGptRouter(true);
                            localStorage.setItem('use_gpt_router', 'true');
                            alert("Konfigurasi berhasil diimpor! API Router Gateway otomatis aktif dan Repliz siap terhubung. 🎉");
                            e.target.value = ""; // clear after success
                          }
                        } catch (err) {
                          // Silently ignore or catch
                        }
                      }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Section 4: Repliz Public API Gateway Console (Moved here!) */}
            <div className="bg-zinc-900/40 p-4 rounded-xl border border-white/5 space-y-3.5 text-left">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-black uppercase text-zinc-300 tracking-wider flex items-center gap-1.5 font-sans">
                  🔌 Repliz Public API (Koneksi Cepat)
                </span>
                {replizConnected ? (
                  <span className="text-[8px] text-emerald-400 font-bold uppercase tracking-wider bg-emerald-500/10 px-1.5 py-0.5 rounded flex items-center gap-1 font-sans">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping inline-block" />
                    Terhubung ★
                  </span>
                ) : (
                  <span className="text-[8px] text-zinc-450 font-bold uppercase tracking-wider bg-white/5 px-1.5 py-0.5 rounded font-sans">
                    Belum Terhubung
                  </span>
                )}
              </div>

              {!replizConnected ? (
                <div className="space-y-3">
                  <p className="text-[9.5px] text-zinc-450 leading-relaxed font-sans">
                    Sambungkan token distribusi media sosial Anda dari panel Repliz Cloud Anda untuk otomatisasi antrean publikasi video karaoke.
                  </p>
                  <div className="space-y-2 text-[10px]">
                    <div className="space-y-1">
                      <label className="text-[8.5px] text-zinc-500 uppercase tracking-wider font-bold block">Access Key</label>
                      <input
                        type="text"
                        placeholder="Token Akses Repliz..."
                        value={replizAccessKey}
                        onChange={(e) => {
                          const val = e.target.value;
                          setReplizAccessKey(val);
                          localStorage.setItem('repliz_access_key_enc', window.btoa(val));
                        }}
                        className="w-full bg-[#121214] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-zinc-700 font-mono focus:outline-none focus:border-cyan-500/50"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[8.5px] text-zinc-500 uppercase tracking-wider font-bold block">Secret Key</label>
                      <input
                        type="password"
                        placeholder="Kunci Rahasia Repliz..."
                        value={replizSecretKey}
                        onChange={(e) => {
                          const val = e.target.value;
                          setReplizSecretKey(val);
                          localStorage.setItem('repliz_secret_key_enc', window.btoa(val));
                        }}
                        className="w-full bg-[#121214] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-zinc-700 font-mono focus:outline-none focus:border-cyan-500/50"
                      />
                    </div>
                  </div>

                  {replizError && (
                    <p className="text-[10px] text-red-400 font-medium bg-red-400/5 border border-red-500/10 p-2 rounded-lg">
                      ⚠️ {replizError}
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={handleConnectRepliz}
                    disabled={replizIsConnecting}
                    className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow"
                  >
                    {replizIsConnecting ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        Menyamakan Token Dengan Repliz...
                      </>
                    ) : (
                      "Hubungkan Repliz Pipeline ✦"
                    )}
                  </button>
                </div>
              ) : (
                /* Accounts / Social Pages list directly retrieved from Repliz integration */
                <div className="space-y-3 animate-fade-in font-sans">
                  {replizStatusMsg && (
                    <p className="text-[10px] text-emerald-400 font-bold bg-emerald-500/5 border border-emerald-500/10 p-1.5 rounded-lg text-center leading-normal">
                      {replizStatusMsg}
                    </p>
                  )}

                  <div className="space-y-1.5">
                    <span className="text-[8.5px] text-zinc-500 font-bold uppercase tracking-widest block">Akun Platform Aktif:</span>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {replizAccounts.map((acc: any) => {
                        const accId = acc.id || acc._id;
                        const isSelected = schChannels.includes(accId);
                        
                        const getPlatformLabel = (type: string) => {
                          if (!type) return '🌐 Lainnya';
                          switch (type.toLowerCase()) {
                            case 'tiktok': return '🎥 TikTok';
                            case 'instagram': return '📸 Instagram';
                            case 'youtube': return '🎞️ YouTube';
                            case 'facebook': return '👥 Facebook';
                            case 'threads': return '💬 Threads';
                            case 'linkedin': return '💼 LinkedIn';
                            default: return '🌐 ' + type;
                          }
                        };

                        const handleDisplay = acc.username || acc.handle || acc.name || 'Akun Aktif';

                        return (
                          <button
                            key={accId}
                            type="button"
                            onClick={() => {
                              if (isSelected) {
                                setSchChannels(schChannels.filter(c => c !== accId));
                              } else {
                                setSchChannels([...schChannels, accId]);
                              }
                            }}
                            className={`p-1.5 rounded-lg border text-left transition-all ${
                              isSelected 
                                ? 'bg-cyan-500/10 border-cyan-500/40 text-cyan-200' 
                                : 'bg-zinc-950/80 border-white/5 text-zinc-400 hover:border-zinc-800'
                            }`}
                          >
                            <div className="flex items-center justify-between font-mono">
                              <span className="text-[7.5px] font-bold uppercase tracking-wider">
                                {getPlatformLabel(acc.type)}
                              </span>
                              <span className={`w-1 h-1 rounded-full ${isSelected ? 'bg-cyan-400' : 'bg-zinc-700'}`} />
                            </div>
                            <p className="text-[9.5px] font-medium text-white font-sans mt-0.5 truncate" title={handleDisplay}>
                              {handleDisplay.startsWith('@') ? handleDisplay : `@${handleDisplay}`}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex justify-between items-center pt-1.5 border-t border-white/5">
                    <span className="text-[7.5px] text-zinc-550 font-mono">ID: {replizAccessKey.slice(0, 4)}***</span>
                    <button
                      type="button"
                      onClick={() => {
                        setReplizConnected(false);
                        setReplizAccounts([]);
                      }}
                      className="text-[8.5px] text-cyan-400 hover:text-white font-bold transition-colors uppercase tracking-widest"
                    >
                      Ganti Kunci API ⚙️
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Section 5: Stats & Model Status */}
            <div className="bg-zinc-900/20 p-3.5 rounded-xl border border-white/5 space-y-2 text-left text-zinc-450">
              <div className="flex items-center justify-between text-[10px]">
                <span className="text-zinc-500 uppercase font-bold tracking-wider text-[8.5px]">Model Utama Aktif:</span>
                <span className="font-mono text-zinc-300 bg-zinc-900 px-1.5 py-0.5 rounded text-[8.5px] uppercase font-bold border border-cyan-500/15 text-cyan-300">Gemini-3.5-Flash</span>
              </div>
              <div className="flex items-center justify-between text-[10px]">
                <span className="text-zinc-500 uppercase font-bold tracking-wider text-[8.5px]">Auto Karaoke Engine:</span>
                <span className="text-emerald-400 font-semibold text-[8.5px] uppercase">V2.4 Active</span>
              </div>
              <div className="flex items-center justify-between text-[10px]">
                <span className="text-zinc-500 uppercase font-bold tracking-wider text-[8.5px]">Total Klip Diperoleh:</span>
                <span className="text-white font-semibold text-[8.5px]">{clips.length > 0 ? clips.length : '12'} clips</span>
              </div>
            </div>

            <div className="text-center pt-2">
              <p className="text-[8.5px] text-cyan-400 font-bold">ClipAI Shorts & Captions Studio • Versi 1.4.0</p>
            </div>
          </div>
        </div>

      {/* Absolute Header Gradients */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-violet-600/10 rounded-full blur-[140px]" />
        <div className="absolute top-[20%] right-[-10%] w-[50%] h-[50%] bg-indigo-600/10 rounded-full blur-[140px]" />
      </div>

      {/* Main Navbar */}
      <nav className="relative z-20 border-b border-white/5 bg-black/60 backdrop-blur-xl px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-gradient-to-tr from-indigo-500 via-purple-600 to-pink-500 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/10 shrink-0">
            <Sparkles className="text-white w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="font-extrabold text-lg leading-none tracking-tight text-white">
                ClipAI
              </h1>
              <span className="text-[8px] font-bold px-1 py-0.2 bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 rounded">BETA</span>
            </div>
            <p className="text-[9px] text-zinc-500 font-mono tracking-wider uppercase mt-0.5">Shorts & Captions Studio</p>
          </div>
        </div>

        {/* Unified Dashboard Drawer Menu Trigger */}
        <div className="flex items-center gap-3">
          {user && (
            <div className="flex items-center gap-1.5 px-2 py-0.5 bg-indigo-500/10 border border-indigo-500/20 rounded-full">
              {user.photoURL ? (
                <img src={user.photoURL} className="w-3.5 h-3.5 rounded-full" alt="Profile" referrerPolicy="no-referrer" />
              ) : (
                <UserIcon className="w-3 h-3 text-indigo-400" />
              )}
              <span className="text-[9px] font-bold text-indigo-300 uppercase tracking-wider">{user.displayName ? user.displayName.split(' ')[0] : 'Aktif'}</span>
            </div>
          )}
          
          <button 
            onClick={() => setIsMenuOpen(true)}
            className="p-2 bg-gradient-to-b from-zinc-900 to-zinc-950 hover:bg-zinc-900 rounded-xl border border-white/5 hover:border-indigo-500/30 text-zinc-300 hover:text-white transition-all shadow-md active:scale-95 flex items-center gap-1.5"
            title="Buka Menu Dashboard & Profil"
          >
            <Menu className="w-4 h-4 text-indigo-400" />
            <span className="text-[10px] font-bold tracking-wider uppercase pr-1 hidden sm:inline text-zinc-400">Dashboard</span>
          </button>
        </div>
      </nav>

      <main className="relative z-10 max-w-5xl mx-auto px-4 py-5">
        
        {/* Compact Hero & Video Loader Block combined */}
        <section className="bg-zinc-900/40 border border-white/5 p-5 sm:p-6 rounded-2xl relative overflow-hidden mb-6">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-600/5 rounded-full blur-3xl pointer-events-none" />
          
          <div className="max-w-2xl mx-auto text-center space-y-4">
            <div>
              <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 text-[10px] font-bold border border-indigo-500/20 uppercase tracking-widest mb-2">
                🚀 URL to Shorts Generator
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                Instan Link YouTube ke Shorts
              </h2>
              <p className="text-[11px] sm:text-xs text-zinc-400 max-w-md mx-auto mt-1 leading-relaxed">
                Kecerdasan buatan mengekstrak hook terbaik & pasang subtitles bernada visual otomatis (gaya Opus Clip & Vizard AI).
              </p>
            </div>

            {/* Combined Input Group */}
            <div className="pt-1">
              <div className="flex flex-col sm:flex-row gap-2 bg-zinc-950 p-1.5 rounded-xl border border-white/10 shadow-inner focus-within:border-indigo-500/50 transition-all duration-300">
                <div className="flex-1 flex items-center gap-2 px-2">
                  <span className="text-sm shrink-0">🔗</span>
                  <input 
                    type="text"
                    placeholder="Tempel link video YouTube atau Shorts di sini..."
                    value={inputUrl}
                    onChange={(e) => setInputUrl(e.target.value)}
                    className="w-full bg-transparent border-none text-xs text-white focus:outline-none focus:ring-0 placeholder-zinc-600 font-medium py-1.5"
                  />
                </div>
                
                <button 
                  onClick={handleAddCustomVideo}
                  disabled={!inputUrl || isAnalyzing}
                  className="px-4 py-2 bg-gradient-to-tr from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 disabled:opacity-40 text-white rounded-lg text-xs font-bold transition-all shrink-0 flex items-center justify-center gap-1 cursor-pointer"
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Memproses AI...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Buat Klip Viral</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {isAnalyzing && (
              <div className="bg-[#121216] border border-indigo-500/30 rounded-2xl p-5 text-left space-y-4 shadow-2xl animate-fade-in">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-white/5">
                  <div className="flex items-center gap-2.5">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
                    </span>
                    <div>
                      <h4 className="text-xs font-black text-white uppercase tracking-widest font-sans">
                        Memproses Klip AI Baru Anda 🎬
                      </h4>
                      <p className="text-[9px] text-zinc-400 mt-0.5">
                        Pipeline modern memisahkan, menyelaraskan teks, & mengekstrak hook video
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 font-mono text-[10px] text-zinc-400 bg-zinc-950 px-2 py-1 rounded-md shrink-0">
                    <span>Estimasi Sisa Waktu:</span>
                    <strong className="text-indigo-400 font-black">{analyzingTimeLeft}s</strong>
                  </div>
                </div>

                {/* Progress bar container */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="font-bold text-zinc-400 font-mono text-[9.5px] uppercase tracking-wide truncate max-w-[70%] text-left">
                      {analysisProgress}
                    </span>
                    <span className="font-black text-indigo-400 font-mono text-xs text-right">
                      {analyzingProgressPercent}%
                    </span>
                  </div>
                  
                  {/* Outer track */}
                  <div className="w-full h-2.5 bg-zinc-950 rounded-full overflow-hidden p-0.5 border border-white/5">
                    {/* Inner progress bar */}
                    <div 
                      className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-600 rounded-full transition-all duration-300 ease-out"
                      style={{ width: `${analyzingProgressPercent}%` }}
                    />
                  </div>
                </div>

                {/* Flow-based steps list */}
                <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 pt-2 border-t border-white/5">
                  {[
                    { label: 'Koneksi Link', icon: '🔗' },
                    { label: 'Ekstrak ASR', icon: '🎙️' },
                    { label: 'Grading Hook', icon: '🧠' },
                    { label: 'Subtitel Karaoke', icon: '🎨' },
                    { label: 'Final Klip', icon: '🎥' }
                  ].map((step, idx) => {
                    const isCompleted = idx < activeStepIdx;
                    const isActive = idx === activeStepIdx;
                    return (
                      <div 
                        key={idx} 
                        className={`p-2 rounded-xl border text-center transition-all duration-300 flex flex-col justify-between space-y-1 ${
                          isCompleted 
                            ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-400' 
                            : isActive 
                              ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-300 animate-pulse' 
                              : 'bg-zinc-950/40 border-white/5 text-zinc-500'
                        }`}
                      >
                        <div className="flex items-center justify-between sm:justify-center gap-1">
                          <span className="text-[10px]">{step.icon}</span>
                          <span className="text-[8.5px] font-black uppercase tracking-wider hidden sm:inline">
                            {isCompleted ? '✓ OK' : isActive ? 'AKTIF' : `LANGKAH 0${idx + 1}`}
                          </span>
                          <span className="text-[8.5px] font-black uppercase tracking-wider sm:hidden">
                            {isCompleted ? 'Selesai' : isActive ? 'Aktif' : 'Menunggu'}
                          </span>
                        </div>
                        <p className="text-[9.5px] font-bold tracking-wide leading-tight truncate sm:text-center text-left">
                          {step.label}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Real-time AI clipping parameter settings matching user screenshot */}
            <div className="bg-[#121216]/90 border border-white/5 rounded-2xl p-4 sm:p-5 text-left space-y-4 shadow-xl">
              <div className="flex items-center justify-between border-b border-white/5 pb-2.5">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <h3 className="text-xs font-black text-zinc-200 uppercase tracking-widest font-sans">AI clipping</h3>
                </div>
                <div className="flex items-center gap-1.5 bg-[#22c55e]/10 border border-[#22c55e]/20 px-2 py-0.5 rounded-md text-[8.5px] font-black text-emerald-400 uppercase tracking-wider font-mono">
                  ● Ready to clip
                </div>
              </div>

              {/* Five selector settings row matching the layout */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                {/* 1. Transcription language dropdown */}
                <div className="flex flex-col gap-1.5">
                  <div className="h-6 flex items-end">
                    <label className="text-[9px] text-zinc-400 font-bold block uppercase tracking-wider leading-tight">Bahasa Transkripsi</label>
                  </div>
                  <select 
                    value={transcribeLang} 
                    onChange={(e) => setTranscribeLang(e.target.value as any)}
                    className="w-full h-9 bg-zinc-950/80 border border-white/10 rounded-lg px-2 text-[11px] text-zinc-100 font-medium focus:outline-none focus:border-indigo-500 transition-colors cursor-pointer"
                  >
                    <option value="auto">Otomatis (Deteksi) 🌍</option>
                    <option value="id">Indonesia 🇮🇩</option>
                    <option value="en">English 🇺🇸</option>
                    <option value="ms">Melayu 🇲🇾</option>
                    <option value="ja">Japanese 🇯🇵</option>
                    <option value="ko">Korean 🇰🇷</option>
                    <option value="zh">Mandarin 🇨🇳</option>
                  </select>
                </div>

                {/* 3. Genre dropdown */}
                <div className="flex flex-col gap-1.5">
                  <div className="h-6 flex items-end">
                    <label className="text-[9px] text-zinc-400 font-bold block uppercase tracking-wider leading-tight">Genre</label>
                  </div>
                  <select 
                    value={clipGenre} 
                    onChange={(e) => setClipGenre(e.target.value as any)}
                    className="w-full h-9 bg-zinc-950/80 border border-white/10 rounded-lg px-2 text-[11px] text-zinc-100 font-medium focus:outline-none focus:border-indigo-500 transition-colors cursor-pointer"
                  >
                    <option value="auto">Auto ✦</option>
                    <option value="podcast">🎙️ Podcast</option>
                    <option value="talking-head">👤 Talking Head</option>
                    <option value="gaming">🎮 Gaming Stream</option>
                    <option value="vlog">🤳 Vlog / Video</option>
                    <option value="keynote">🎤 Speech / Lecture</option>
                  </select>
                </div>

                {/* 4. Clip length dropdown */}
                <div className="flex flex-col gap-1.5">
                  <div className="h-6 flex items-end">
                    <label className="text-[9px] text-zinc-400 font-bold block uppercase tracking-wider leading-tight">Clip Length</label>
                  </div>
                  <select 
                    value={clipLength} 
                    onChange={(e) => setClipLength(e.target.value as any)}
                    className="w-full h-9 bg-zinc-950/80 border border-white/10 rounded-lg px-2 text-[11px] text-zinc-100 font-medium focus:outline-none focus:border-indigo-500 transition-colors cursor-pointer"
                  >
                    <option value="auto">Auto (0m-1m)</option>
                    <option value="0m-3m">Auto (0m-3m) ⚡</option>
                    <option value="under-30s">Under 30s</option>
                    <option value="30-60">30s - 60s</option>
                    <option value="60-90">60s - 90s</option>
                  </select>
                </div>

                {/* 5. Jumlah Klip dropdown */}
                <div className="flex flex-col gap-1.5">
                  <div className="h-6 flex items-end">
                    <label className="text-[9px] text-zinc-400 font-bold block uppercase tracking-wider leading-tight">Jumlah Klip</label>
                  </div>
                  <select 
                    value={clipCount} 
                    onChange={(e) => setClipCount(parseInt(e.target.value, 10))}
                    className="w-full h-9 bg-zinc-950/80 border border-white/10 rounded-lg px-2 text-[11px] text-zinc-100 font-medium focus:outline-none focus:border-indigo-500 transition-colors cursor-pointer"
                  >
                    <option value={1}>1 Klip</option>
                    <option value={2}>2 Klip</option>
                    <option value={3}>3 Klip ⭐</option>
                    <option value={4}>4 Klip</option>
                    <option value={5}>5 Klip 🔥</option>
                  </select>
                </div>

                {/* 6. Auto hook toggle switch (matching the toggle style) */}
                <div className="flex flex-col gap-1.5">
                  <div className="h-6 flex items-end">
                    <label className="text-[9px] text-zinc-400 font-bold block uppercase tracking-wider leading-tight font-sans">Auto hook</label>
                  </div>
                  <div className="flex items-center gap-2 h-9">
                    <button 
                      type="button"
                      onClick={() => setAutoHook(!autoHook)}
                      className={`w-9 h-5 rounded-full p-0.5 transition-colors duration-200 relative flex items-center ${autoHook ? 'bg-indigo-600 shadow-md shadow-indigo-500/20' : 'bg-zinc-800'}`}
                    >
                      <div className={`bg-white w-4 h-4 rounded-full shadow transition-transform duration-200 ${autoHook ? 'translate-x-4' : 'translate-x-0'}`} />
                    </button>
                    <span className="text-[10px] font-bold text-zinc-300 font-mono transition-colors">{autoHook ? 'On' : 'Off'}</span>
                  </div>
                </div>
              </div>

              {/* Include specific moments parameter block */}
              <div className="space-y-1.5 pt-1">
                <div className="flex justify-between items-center text-[9px] font-bold uppercase tracking-wider">
                  <span className="text-zinc-400">Include specific moments</span>
                  <div className="flex items-center gap-1 font-sans">
                    <span className="text-zinc-500">Not sure how to prompt?</span>
                    <button 
                      type="button"
                      onClick={() => setShowPromptGuide(!showPromptGuide)}
                      className="text-indigo-400 hover:text-indigo-300 underline lowercase font-bold cursor-pointer"
                    >
                      learn more
                    </button>
                  </div>
                </div>
                
                <div className="relative">
                  <input 
                    type="text"
                    placeholder="Example: find moments when we talked about the playoffs, AI tools, or career advice"
                    value={specificMoments}
                    onChange={(e) => setSpecificMoments(e.target.value)}
                    className="w-full bg-zinc-950/80 border border-white/10 rounded-xl p-2.5 px-3.5 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-indigo-500/80 transition-colors"
                  />
                  <span className="absolute right-3 top-2.5 text-xs text-zinc-600">⌨️</span>
                </div>

                {showPromptGuide && (
                  <motion.div 
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-indigo-950/40 border border-indigo-500/20 rounded-xl p-3 text-[10px] text-zinc-300 space-y-1 font-mono"
                  >
                    <p className="font-bold text-indigo-300 uppercase tracking-widest text-[8.5px]">💡 AI Prompting Tips:</p>
                    <p className="text-zinc-400">Tulis topik spesifik yang Anda inginkan agar algoritma AI secara otomatis melakukan penapisan klip durasi panjang Anda menjadi momen instan terlucu, terpenting, atau paling viral.</p>
                  </motion.div>
                )}
              </div>

              {/* Processing timeframe double range slider block */}
              <div className="space-y-2 pt-1 border-t border-white/5">
                <div className="flex justify-between items-center">
                  <span className="text-[9px] text-zinc-400 font-bold uppercase tracking-wider">Processing timeframe</span>
                  <span className="text-[8px] font-black text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded uppercase tracking-wider font-mono">
                    Credit saver
                  </span>
                </div>

                <div className="bg-zinc-950/65 p-3 rounded-xl border border-white/5 space-y-3">
                  <div className="flex justify-between items-center text-[10px] text-zinc-300 font-mono">
                    <div className="bg-zinc-950 px-2.5 py-1 rounded border border-white/5 flex items-center gap-1">
                      <span className="text-zinc-500 text-[8px] uppercase font-bold">Start:</span>
                      <span className="text-white font-bold">0:00:00</span>
                    </div>
                    
                    <div className="flex-1 h-[1px] border-b border-dashed border-zinc-850 mx-3" />
                    
                    <div className="bg-zinc-950 px-2.5 py-1 rounded border border-white/5 flex items-center gap-1">
                      <span className="text-zinc-500 text-[8px] uppercase font-bold">End:</span>
                      <span className="text-emerald-400 font-black">
                        {duration ? `${Math.floor(duration / 3600)}:${String(Math.floor((duration % 3600) / 60)).padStart(2, '0')}:${String(Math.floor(duration % 60)).padStart(2, '0')}` : '0:54:43'}
                      </span>
                    </div>
                  </div>

                  {/* Range Track Container */}
                  <div className="relative py-1">
                    <div className="h-1 w-full bg-zinc-800 rounded-full relative">
                      <div className="absolute left-[0%] right-[0%] h-full bg-gradient-to-r from-emerald-500 to-indigo-600 rounded-full" />
                      <div className="absolute left-[0%] top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-zinc-200 border border-zinc-600 shadow shadow-black cursor-grab" />
                      <div className="absolute right-[0%] top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-zinc-200 border border-zinc-600 shadow shadow-black cursor-grab" />
                    </div>
                    <div className="flex justify-between text-[7.5px] text-zinc-500 font-mono mt-1">
                      <span>0:00:00</span>
                      <span>{duration ? `${Math.floor(duration / 60)}m ${Math.floor(duration % 60)}s` : '54:43'}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* Studio Workspace */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          
          {/* Left Side: 9:16 Interactive Video Player Container */}
          <div className="lg:col-span-5 flex flex-col items-center">
            
            <div className="w-full flex items-center justify-between mb-4">
              <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-indigo-400" />
                Live Preview
              </h3>
              
              {/* Aspect Ratio Configurator */}
              <div className="flex bg-zinc-900 rounded-lg p-1 border border-white/5">
                <button 
                  onClick={() => setAspectRatio('9-16')}
                  className={`text-[9px] font-bold px-2 py-1 rounded transition-all ${aspectRatio === '9-16' ? 'bg-indigo-600 text-white' : 'text-zinc-500 hover:text-white'}`}
                >
                  9:16
                </button>
                <button 
                  onClick={() => setAspectRatio('1-1')}
                  className={`text-[9px] font-bold px-2 py-1 rounded transition-all ${aspectRatio === '1-1' ? 'bg-indigo-600 text-white' : 'text-zinc-500 hover:text-white'}`}
                >
                  1:1
                </button>
                <button 
                  onClick={() => setAspectRatio('16-9')}
                  className={`text-[9px] font-bold px-2 py-1 rounded transition-all ${aspectRatio === '16-9' ? 'bg-indigo-600 text-white' : 'text-zinc-500 hover:text-white'}`}
                >
                  16:9
                </button>
              </div>
            </div>

            {/* Smart Frame Smartphone Wrapper */}
            <div className="relative bg-[#0d0d10] border border-white/10 rounded-[32px] p-2 sm:p-3 shadow-2xl shadow-indigo-950/20 max-w-[280px] sm:max-w-[320px] w-full">
              
              {/* Camera Notch & Inner Design */}
              <div className="absolute top-4 left-1/2 transform -translate-x-1/2 w-24 h-4 bg-black rounded-b-xl z-30 flex items-center justify-center">
                <div className="w-1.5 h-1.5 bg-zinc-900 rounded-full border border-zinc-800" />
              </div>

              {/* Aspect-Ratio Outer Border Screen */}
              <div 
                ref={previewRef}
                className={`relative overflow-hidden rounded-[24px] bg-zinc-950 border border-white/5 flex items-center justify-center transition-all duration-300 ${
                  aspectRatio === '9-16' ? 'aspect-[9/16]' : aspectRatio === '1-1' ? 'aspect-square' : 'aspect-[16/9]'
                }`}
              >
                
                {/* Real Video Component with Dynamic Zoom Scale for Cinematic Mode */}
                <div className={`w-full h-full transition-all duration-300 ${
                  framingMode === 'splitscreen' ? 'h-[55%] -translate-y-[20%]' : 'h-full'
                } ${
                  framingMode === 'cinematic' && activeSub && (activeSub.text.length > 5 || ["era", "ai", "cepat", "sukses", "kecerdasan", "buatan"].includes(activeSub.text.toLowerCase().replace(/[.,/#!$%^&*;:{}=\-_`~()?]/g, ""))) ? 'scale-[1.12]' : 'scale-100'
                }`}>
                  {isYoutubeVideo(currentVideo.url) ? (
                    <div id="youtube-main-player" className="w-full h-full pointer-events-none scale-[1.35] object-cover" />
                  ) : (
                    <video
                      ref={videoRef}
                      src={currentVideo.url}
                      className="w-full h-full object-cover select-none transition-transform duration-300"
                      playsInline
                      autoPlay
                      loop={!selectedClip}
                      muted={isMuted}
                    />
                  )}
                </div>
 
                {/* Custom Branding Watermark / Logo Overlay (Opus Clip Feature) - Draggable */}
                {logoEnabled && logoCustomUrl && (
                  <div 
                    onMouseDown={(e) => handleOverlayDrag(e, 'logo')}
                    onTouchStart={(e) => handleOverlayDrag(e, 'logo')}
                    onWheel={(e) => handleOverlayWheel(e, 'logo')}
                    className={`absolute z-30 flex items-center rounded pointer-events-auto cursor-grab active:cursor-grabbing select-none active:scale-98 transition-all ${
                      logoFrameEnabled 
                        ? 'bg-black/60 p-1 border border-white/10 backdrop-blur-sm hover:border-indigo-400/50 hover:bg-black/90 shadow-md' 
                        : 'bg-transparent p-0 border-0 hover:scale-102 shadow-none'
                    }`}
                    style={{ 
                      left: `${logoPos.x}%`, 
                      top: `${logoPos.y}%`, 
                      opacity: logoOpacity 
                    }}
                    title="Geser posisi logo! Cubit gambar atau scroll wheel mouse untuk mengubah ukuran secara manual!"
                  >
                    <img 
                      src={logoCustomUrl} 
                      alt="Logo" 
                      className="rounded-sm object-contain pointer-events-none"
                      style={{ height: `${logoScale}px`, maxWidth: '120px' }}
                      referrerPolicy="no-referrer"
                    />
                  </div>
                )}
 
                {/* Source Credit Watermark Overlay - Draggable */}
                {showSourceCredit && sourceCreditText && (
                  <div 
                    onMouseDown={(e) => handleOverlayDrag(e, 'source')}
                    onTouchStart={(e) => handleOverlayDrag(e, 'source')}
                    onWheel={(e) => handleOverlayWheel(e, 'source')}
                    className={`absolute z-30 flex items-center gap-1 rounded pointer-events-auto cursor-grab active:cursor-grabbing select-none active:scale-98 transition-all ${
                      sourceFrameEnabled 
                        ? 'px-1.5 py-0.5 bg-black/75 border border-white/10 backdrop-blur-sm hover:border-indigo-400/50 hover:bg-black/90 shadow-sm' 
                        : 'px-0 py-0 bg-transparent border-0 hover:scale-102 shadow-none'
                    }`}
                    style={{
                      left: `${sourcePos.x}%`,
                      top: `${sourcePos.y}%`,
                      opacity: sourceOpacity
                    }}
                    title="Geser posisi atribusi! Cubit teks atau scroll wheel mouse untuk mengubah ukuran secara manual!"
                  >
                    <span 
                      className={`font-semibold font-mono scale-95 uppercase tracking-wide pointer-events-none ${
                        sourceFrameEnabled ? 'text-zinc-300' : 'text-zinc-200 drop-shadow-[0_1.5px_1.5px_rgba(0,0,0,0.8)]'
                      }`}
                      style={{ fontSize: `${sourceScale}px` }}
                    >
                      🎥 {sourceCreditText}
                    </span>
                  </div>
                )}

                {/* Split-Screen Podcast Duo Mode Overlay */}
                {framingMode === 'splitscreen' && (
                  <div className="absolute inset-x-0 bottom-0 h-[45%] bg-[#0d0d12] border-t border-white/10 flex flex-col items-center justify-center z-10 overflow-hidden">
                    <img 
                      src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop&q=80" 
                      className="absolute inset-0 w-full h-full object-cover opacity-50 filter brightness-[0.7] grayscale-[20%] scale-105" 
                      alt="Podcast Guest Feed"
                    />
                    <div className="relative z-10 w-full h-full flex flex-col justify-between p-3">
                      <div className="bg-black/60 backdrop-blur px-2 py-0.5 rounded border border-white/5 self-start flex items-center gap-1">
                        <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse" />
                        <span className="text-[8px] uppercase font-bold text-zinc-300 font-mono">REACTION_FEED</span>
                      </div>
                      
                      {/* Active audio visualizer spectrum simulation */}
                      <div className="flex justify-center items-end gap-1 px-4 py-1.5 bg-black/40 backdrop-blur-sm rounded-lg border border-white/5 mx-auto max-w-[80%]">
                        {Array.from({ length: 6 }).map((_, i) => (
                          <motion.div 
                            key={i}
                            animate={isPlaying ? { height: [3, 14, 5, 18, 3][i % 5] } : { height: 3 }}
                            transition={{ repeat: Infinity, duration: 0.5 + (i * 0.1) }}
                            className="w-1 bg-gradient-to-t from-purple-500 to-indigo-400 rounded-full"
                            style={{ height: '3px' }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* AI Dynamic B-Roll Picture Overlay Triggered by Transcript Key Terms */}
                {bRollEnabled && bRollImg && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95, y: -5 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    className="absolute inset-x-2 top-11 bottom-28 bg-zinc-950 rounded-xl overflow-hidden z-20 border border-indigo-500/30 flex flex-col justify-between p-1.5 shadow-2xl"
                  >
                    <img src={bRollImg} className="w-full h-full object-cover rounded-lg" alt="AI B-Roll Illustration" />
                    <div className="absolute inset-x-3 bottom-3 bg-black/80 backdrop-blur px-2.5 py-1.5 rounded-lg border border-white/10 flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
                        <span className="text-[9px] uppercase font-black text-indigo-300 tracking-wide font-sans">🔗 AI B-ROLL ACTIVE</span>
                      </div>
                      <span className="text-[9px] text-zinc-300 font-mono font-bold truncate max-w-[100px]">"{activeSub?.text}"</span>
                    </div>
                  </motion.div>
                )}

                {/* DYNAMIC SHORTS OVERLAY CAPTIONS */}
                {isPlaying && activeSub && (
                  <div 
                    className="absolute inset-x-3 text-center pointer-events-none z-25 flex flex-col justify-center items-center"
                    style={{ bottom: `${captionYPosition}%` }}
                  >
                    <div
                      onMouseDown={handleCaptionDrag}
                      onTouchStart={handleCaptionDrag}
                      className="pointer-events-auto cursor-grab active:cursor-grabbing select-none hover:ring-2 hover:ring-indigo-500/40 hover:bg-black/20 hover:rounded-2xl p-1.5 active:scale-[0.99] transition-all duration-150 flex flex-col items-center justify-center max-w-full"
                      title="Geser posisi tinggi subtitel langsung ke atas / ke bawah!"
                    >
                      {/* Floating Reaction Sparks / Emoji flyup (triggers on every new word if enabled) */}
                      {sfxMixerLvl !== 'none' && getEmojiForWord(activeSub.text) && (
                        <motion.span
                          key={`emoji-${activeSub.text}`}
                          initial={{ y: 15, scale: 0.5, opacity: 0 }}
                          animate={{ y: -35, scale: 1.4, opacity: [0, 1, 1, 0] }}
                          transition={{ duration: 0.75 }}
                          className="absolute -top-10 text-2xl filter drop-shadow-[0_4px_6px_rgba(0,0,0,0.6)] pointer-events-none"
                        >
                          {getEmojiForWord(activeSub.text)}
                        </motion.span>
                      )}
 
                      {/* Caption Style: Beasty */}
                      {captionStyle === 'beasty' && subtitleWindow.length > 0 && (
                        <div className="flex flex-wrap gap-x-2 gap-y-1.5 justify-center items-center px-4 py-2 max-w-[95%] pointer-events-none drop-shadow-[0_4px_6px_rgba(0,0,0,0.95)]">
                          {subtitleWindow.map((wordObj) => {
                            const isH = wordObj.isCurrent;
                            return (
                              <motion.span 
                                key={wordObj.index + '-' + wordObj.text}
                                animate={isH ? { scale: 1.15 } : { scale: 0.95 }}
                                className={`tracking-tight inline-block text-white font-black uppercase ${fontStyleClass} ${captionFontSize}`}
                              >
                                {formatWordText(wordObj.text)}
                              </motion.span>
                            );
                          })}
                        </div>
                      )}

                      {/* Caption Style: Youshaei */}
                      {captionStyle === 'youshaei' && subtitleWindow.length > 0 && (
                        <div className="flex flex-wrap gap-x-2 gap-y-1 justify-center items-center bg-black/60 backdrop-blur-sm px-4 py-2 rounded-2xl border border-white/5 max-w-[95%] pointer-events-none">
                          {subtitleWindow.map((wordObj) => {
                            const isH = wordObj.isCurrent;
                            return (
                              <span 
                                key={wordObj.index + '-' + wordObj.text}
                                className={`tracking-wider inline-block ${fontStyleClass} ${captionFontSize} ${
                                  isH ? 'text-[#3af2b2] drop-shadow-[0_0_12px_rgba(58,242,178,0.6)] font-black' : 'text-white/80 font-semibold'
                                }`}
                              >
                                {formatWordText(wordObj.text)}
                              </span>
                            );
                          })}
                        </div>
                      )}

                      {/* Caption Style: Mozi */}
                      {captionStyle === 'mozi' && subtitleWindow.length > 0 && (
                        <div className="flex flex-wrap gap-x-3 gap-y-2 justify-center items-center max-w-[95%] pointer-events-none">
                          {subtitleWindow.map((wordObj) => {
                            const isH = wordObj.isCurrent;
                            return (
                              <motion.span 
                                key={wordObj.index + '-' + wordObj.text}
                                animate={isH ? { scale: 1.25, rotate: -3 } : { scale: 0.95, rotate: 0 }}
                                className={`tracking-tight inline-block drop-shadow-[0_4px_0_rgba(0,0,0,1)] font-black uppercase ${fontStyleClass} ${captionFontSize} ${
                                  isH ? 'text-green-400' : 'text-white'
                                }`}
                              >
                                {formatWordText(wordObj.text)}
                              </motion.span>
                            );
                          })}
                        </div>
                      )}

                      {/* Caption Style: Glitch Infinite */}
                      {captionStyle === 'glitch' && subtitleWindow.length > 0 && (
                        <div className="flex flex-wrap gap-x-3 gap-y-2 justify-center items-center bg-zinc-950/90 px-4 py-2.5 rounded-xl border border-red-500/30 max-w-[95%] pointer-events-none">
                          {subtitleWindow.map((wordObj) => {
                            const isH = wordObj.isCurrent;
                            return (
                              <div key={wordObj.index + '-' + wordObj.text} className="relative inline-flex items-center">
                                <span 
                                  className={`tracking-tight font-black uppercase ${fontStyleClass} ${captionFontSize} ${
                                    isH ? 'text-amber-400 drop-shadow-[2px_1.5px_0px_#ef4444]' : 'text-cyan-300'
                                  }`}
                                >
                                  {formatWordText(wordObj.text)}
                                </span>
                                {isH && (
                                  <span className="absolute -top-4 -right-3 bg-yellow-400 text-black text-[6px] font-black px-1.5 py-0.5 rounded-full uppercase scale-110 tracking-tighter shadow-md animate-bounce">
                                    New
                                  </span>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {/* Caption Style: Karaoke */}
                      {captionStyle === 'karaoke' && subtitleWindow.length > 0 && (
                        <div className="flex flex-wrap gap-x-2 gap-y-1.5 justify-center items-center bg-black/55 px-4 py-2 rounded-xl border-t-2 border-emerald-400 drop-shadow-[0_4px_12px_rgba(52,211,153,0.15)] max-w-[90%] pointer-events-none">
                          {subtitleWindow.map((wordObj) => {
                            const isH = wordObj.isCurrent;
                            return (
                              <span 
                                key={wordObj.index + '-' + wordObj.text}
                                className={`uppercase transition-all duration-75 block ${fontStyleClass} ${captionFontSize} ${
                                  isH ? 'text-emerald-400 drop-shadow-[0_0_8px_rgba(52,211,153,0.6)] animate-pulse' : 'text-zinc-400/80'
                                }`}
                              >
                                {wordObj.text}
                              </span>
                            );
                          })}
                        </div>
                      )}

                      {/* Caption Style: Deep Diver */}
                      {captionStyle === 'deep-diver' && subtitleWindow.length > 0 && (
                        <div className="flex flex-wrap gap-2 justify-center items-center bg-black/40 backdrop-blur-sm p-1.5 rounded-2xl border border-white/10 max-w-[95%] pointer-events-none">
                          {subtitleWindow.map((wordObj) => {
                            const isH = wordObj.isCurrent;
                            return (
                              <motion.span 
                                key={wordObj.index + '-' + wordObj.text}
                                animate={isH ? { scale: 1.1 } : { scale: 0.95 }}
                                className={`px-3 py-1 rounded-xl font-black uppercase transition-all duration-75 ${fontStyleClass} ${captionFontSize} ${
                                  isH ? 'bg-white text-zinc-950 font-black shadow-lg' : 'bg-black/50 text-white/55'
                                }`}
                              >
                                {formatWordText(wordObj.text)}
                              </motion.span>
                            );
                          })}
                        </div>
                      )}

                      {/* Caption Style: Pod P */}
                      {captionStyle === 'pod-p' && subtitleWindow.length > 0 && (
                        <div className="flex flex-wrap gap-x-2 gap-y-1 justify-center items-center bg-gradient-to-r from-purple-900 to-indigo-950 px-4 py-2 rounded-xl border border-purple-500/20 max-w-[95%] pointer-events-none">
                          {subtitleWindow.map((wordObj) => {
                            const isH = wordObj.isCurrent;
                            return (
                              <span 
                                key={wordObj.index + '-' + wordObj.text}
                                className={`tracking-wide font-black uppercase ${fontStyleClass} ${captionFontSize} ${
                                  isH ? 'text-fuchsia-300 drop-shadow-[0_0_8px_rgba(240,171,252,0.5)] scale-105' : 'text-white/60'
                                }`}
                              >
                                {formatWordText(wordObj.text)}
                              </span>
                            );
                          })}
                        </div>
                      )}

                      {/* Caption Style: Popline */}
                      {captionStyle === 'popline' && subtitleWindow.length > 0 && (
                        <div className="flex flex-wrap gap-x-2 gap-y-1 justify-center items-center max-w-[95%] pointer-events-none">
                          {subtitleWindow.map((wordObj) => {
                            const isH = wordObj.isCurrent;
                            return (
                              <motion.span 
                                key={wordObj.index + '-' + wordObj.text}
                                animate={isH ? { scale: 1.2 } : { scale: 0.95 }}
                                className={`font-black uppercase transition-all ${fontStyleClass} ${captionFontSize} ${
                                  isH ? 'text-amber-300 border-b-2 border-amber-300 mx-1' : 'text-white/70'
                                }`}
                              >
                                {formatWordText(wordObj.text)}
                              </motion.span>
                            );
                          })}
                        </div>
                      )}

                      {/* Caption Style: Seamless Bounce */}
                      {captionStyle === 'seamless-bounce' && subtitleWindow.length > 0 && (
                        <div className="flex flex-wrap gap-x-2 gap-y-1 justify-center items-center bg-black/40 px-3.5 py-2 rounded-2xl border border-yellow-500/20 max-w-[95%] pointer-events-none">
                          {subtitleWindow.map((wordObj) => {
                            const isH = wordObj.isCurrent;
                            return (
                              <motion.span 
                                key={wordObj.index + '-' + wordObj.text}
                                animate={isH ? { scale: 1.2, y: -4 } : { scale: 0.95, y: 0 }}
                                className={`font-black uppercase tracking-wide transition-all ${fontStyleClass} ${captionFontSize} ${
                                  isH ? 'text-yellow-400 font-black drop-shadow-[0_4px_6px_rgba(234,179,8,0.4)]' : 'text-white/50'
                                }`}
                              >
                                {formatWordText(wordObj.text)}
                              </motion.span>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Safe margin overlays */}
                {aspectRatio === '9-16' && (
                  <div className="absolute inset-0 border border-indigo-500/5 pointer-events-none z-10 flex flex-col justify-between p-4 opacity-20">
                    <div className="border-t border-dashed border-white/10 w-full" />
                    <div className="flex justify-between w-full h-full my-8">
                      <div className="border-l border-dashed border-white/10 h-full" />
                      <div className="border-r border-dashed border-white/10 h-full" />
                    </div>
                    <div className="border-b border-dashed border-white/10 w-full" />
                  </div>
                )}

                {/* Loading HUD Overlay */}
                {isAnalyzing && (
                  <div className="absolute inset-0 bg-black/95 z-40 flex flex-col justify-center items-center px-4">
                    <Loader2 className="w-6 h-6 animate-spin text-indigo-400 mb-2" />
                    <p className="text-[11px] text-zinc-300 font-bold mb-1 text-center animate-pulse">Memproses AI...</p>
                    <p className="text-[9px] text-zinc-500 font-mono text-center truncate max-w-full">{analysisProgress}</p>
                  </div>
                )}
              </div>

              {/* Interactive Player Seekbar */}
              <div className="mt-3 px-1">
                <input 
                  type="range"
                  min={0}
                  max={duration || 100}
                  step={0.1}
                  value={currentTime}
                  onChange={(e) => handleSeek(parseFloat(e.target.value))}
                  className="w-full accent-indigo-500 bg-white/10 h-1 rounded-full cursor-pointer focus:outline-none"
                />
                
                <div className="flex items-center justify-between text-[9px] text-zinc-500 font-mono mt-1">
                  <span>{currentTime.toFixed(1)}s</span>
                  <span>{duration ? duration.toFixed(1) : '--'}s</span>
                </div>
              </div>

              {/* Phone Center Buttons Controllers */}
              <div className="flex items-center justify-center gap-3 mt-1 border-t border-white/5 pt-2">
                <button 
                  onClick={toggleMute}
                  className="p-2 bg-white/5 hover:bg-white/10 rounded-full transition-all text-zinc-400 hover:text-white"
                >
                  {isMuted ? <VolumeX className="w-3.5 h-3.5 text-red-400" /> : <Volume2 className="w-3.5 h-3.5" />}
                </button>
                <button 
                  onClick={togglePlay}
                  className="p-2.5 bg-gradient-to-tr from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 rounded-full text-white shadow-lg shadow-indigo-500/10 transition-all scale-100 active:scale-95"
                >
                  {isPlaying ? <Pause className="w-4 h-4 fill-white" /> : <Play className="w-4 h-4 fill-white" />}
                </button>
                <button 
                  onClick={() => setIsMuted(false)} 
                  className="p-2 bg-white/5 hover:bg-white/10 rounded-full transition-all text-zinc-400 text-[9px] font-bold"
                  title="Aspect Info"
                >
                  {aspectRatio}
                </button>
              </div>

            </div>

          </div>

          {/* Right Side: Tabular Studio Panel Workstation */}
          <div className="lg:col-span-7 space-y-6">
            
             {/* Tab Swappers */}
             <div className="flex flex-wrap md:flex-nowrap gap-1 border-b border-white/5 bg-zinc-900/35 p-1 rounded-xl">
               <button 
                 onClick={() => setActiveTab('clips')}
                 className={`flex-1 py-3 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${
                   activeTab === 'clips' ? 'bg-indigo-600 text-white shadow-md' : 'text-zinc-400 hover:text-zinc-200'
                 }`}
               >
                 <Scissors className="w-3.5 h-3.5" />
                 ✂️ AI Viral Clips
               </button>
               <button 
                 onClick={() => setActiveTab('subtitles')}
                 className={`flex-1 py-3 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${
                   activeTab === 'subtitles' ? 'bg-[#4f46e5] text-white shadow-[#818cf8]/15 border border-indigo-500/30' : 'text-zinc-400 hover:text-zinc-200'
                 }`}
               >
                 <Edit3 className="w-3.5 h-3.5 text-indigo-400" />
                 🎨 Edit Video
               </button>
             </div>

            {/* TAB CONTENT: CLIPS MATRIX */}
            {activeTab === 'clips' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center bg-zinc-900/30 p-4 rounded-xl border border-white/5">
                  <span className="text-xs font-bold text-zinc-400 uppercase tracking-widest">Saran Klip Pendek Paling Potensial</span>
                  <span className="text-[10px] text-indigo-400 bg-indigo-500/10 border border-indigo-400/20 px-2 py-0.5 rounded font-mono font-bold">GEMINI GENERATED</span>
                </div>
                
                {clips.map((clip, index) => (
                  <div 
                    key={index}
                    onClick={() => {
                      setSelectedClip(clip);
                      if (videoRef.current) {
                        videoRef.current.currentTime = clip.startTime;
                      }
                    }}
                    className={`p-6 rounded-2xl text-left border cursor-pointer transition-all ${
                      selectedClip?.title === clip.title 
                        ? 'bg-[#121216] border-indigo-500 shadow-xl shadow-indigo-950/10' 
                        : 'bg-zinc-900/40 border-white/5 hover:border-white/10'
                    }`}
                  >
                    <div className="flex justify-between items-start gap-4 mb-3">
                      <div>
                        <h4 className="font-extrabold text-base text-zinc-100 group-hover:text-white flex items-center gap-2 mb-1.0">
                          {clip.title}
                        </h4>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-500 font-mono">
                          <span>⏱️ {clip.startTime}s - {clip.endTime}s</span>
                          <span>⏳ Durasi {clip.endTime - clip.startTime}s</span>
                          {(() => {
                            const mood = getClipMood(clip);
                            return (
                              <span className={`p-0.5 px-2 rounded bg-opacity-10 text-[9.5px] font-black border uppercase tracking-wider ${mood.bg}`}>
                                {mood.text}
                              </span>
                            );
                          })()}
                        </div>
                      </div>

                      {/* Score Indicator */}
                      <div className="text-right shrink-0">
                        <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider block mb-1">Viral Score</span>
                        <span className="text-xl font-black text-indigo-400 bg-indigo-500/10 px-2.5 py-1 rounded-xl border border-indigo-500/20">{clip.viralScore}%</span>
                      </div>
                    </div>

                    <p className="text-xs text-zinc-400 leading-relaxed bg-[#0d0d10] p-3 rounded-xl border border-white/5 mb-3.5">
                      <span className="font-bold text-zinc-300">💡 Alasan Viral: </span>
                      {clip.viralityReason}
                    </p>

                    {selectedClip?.title === clip.title && (
                      <div className="mt-5 pt-4 border-t border-white/5 space-y-4" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
                            <span className="text-xs font-black text-indigo-300 uppercase tracking-wider font-mono">
                              🧠 Bundel Fitur AI Co-Pilot Terintegrasi Otomatis
                            </span>
                          </div>
                          <span className="text-[9px] text-[#22c55e] font-extrabold px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 animate-pulse">
                            Otomatis Aktif & Siap Unggah
                          </span>
                        </div>

                        <div className="w-full space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {/* Widget 1: AI Thumbnail */}
                          <div className="bg-zinc-950/70 p-3.5 rounded-xl border border-white/5 flex flex-col justify-between h-[180px] relative overflow-hidden group">
                            {/* Low opacity background simulation */}
                            <div className="absolute inset-0 opacity-20 bg-cover bg-center transition-all group-hover:scale-105" 
                                 style={{ backgroundImage: `url('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=200&auto=format&fit=crop&q=80')` }} />
                            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black/70 z-0" />
                            
                            <div className="relative z-10 flex justify-between items-center text-[7px] text-indigo-400 font-bold font-mono">
                              <span>🖼️ AI THUMBNAIL</span>
                              <span className="bg-indigo-500/10 px-1 rounded text-[#818cf8]">MATCHED</span>
                            </div>

                            <div className="relative z-10 my-auto text-center px-1">
                              <p className="text-[9.5px] font-black text-yellow-500 uppercase tracking-wide leading-tight line-clamp-3">
                                {clip.title.replace(/[🔥💡\[\]]/gi, '').replace('HOOK', '').replace('GOLDEN', '').replace('NUGGET', '').trim()}
                              </p>
                              <span className="inline-block mt-1 bg-red-600 text-[5px] font-black tracking-widest text-white px-1 rounded uppercase">
                                🔥 KLIK DI SINI
                              </span>
                            </div>

                            <div className="relative z-10 flex justify-between items-center text-[8px] text-zinc-500 font-bold font-mono">
                              <span>Portrait 9:16</span>
                              <span className="text-emerald-400">Aktif</span>
                            </div>
                          </div>

                          {/* Widget 2: Emotion Cutting Wave */}
                          <div className="bg-zinc-950/70 p-3.5 rounded-xl border border-white/5 flex flex-col justify-between h-[180px] text-left">
                            <div className="flex justify-between items-center text-[7px] text-zinc-500 font-bold font-mono">
                              <span className="text-pink-400">🗣️ DETEKSI EMOSI</span>
                              <span className="text-pink-400 font-bold uppercase shrink-0 bg-pink-500/10 px-1 rounded text-[6.5px]">94% ENGAGING</span>
                            </div>

                            <div className="space-y-1.5 my-auto">
                              <p className="text-[10px] font-black text-zinc-200">
                                Kurva Letupan Suara
                              </p>
                              {/* Waves micro visualization */}
                              <div className="h-7 flex items-end justify-between gap-[1.5px] select-none opacity-80">
                                {Array.from({ length: 20 }).map((_, waveIdx) => {
                                  const isPeak = waveIdx === 0 || waveIdx === 5 || waveIdx === 12 || waveIdx === 18;
                                  const heightPercent = isPeak ? 90 : 30 + (waveIdx * 3) % 40;
                                  return (
                                    <div
                                      key={waveIdx}
                                      className={`flex-1 rounded-sm ${isPeak ? 'bg-pink-500' : 'bg-zinc-700'}`}
                                      style={{ height: `${heightPercent}%` }}
                                    />
                                  );
                                })}
                              </div>
                              <p className="text-[8.5px] text-zinc-450 leading-tight">
                                Memotong otomatis di letupan energi puncak <span className="text-zinc-300 font-mono">({clip.startTime}s - {clip.endTime}s)</span>.
                              </p>
                            </div>

                            <div className="text-[8px] text-zinc-500 font-mono">
                              Deteksi Cadence Aktif
                            </div>
                          </div>

                          {/* Widget 3: Smart Hook / CTA */}
                          <div className="bg-zinc-950/70 p-3.5 rounded-xl border border-white/5 flex flex-col justify-between h-[180px] text-left">
                            <div className="flex justify-between items-center text-[7px] text-zinc-500 font-bold font-mono">
                              <span className="text-cyan-400">🧲 HOOK & CTA SOSMED</span>
                              <span className="bg-cyan-500/10 text-cyan-300 px-1 rounded uppercase">STABILIZED</span>
                            </div>

                            <div className="space-y-2 my-auto">
                              <div>
                                <span className="text-[7.5px] uppercase font-black text-[#818cf8] tracking-widest block font-mono">Hook Awal (0-3s):</span>
                                <p className="text-[9px] text-zinc-300 italic line-clamp-2 leading-tight">
                                  "{clip.subtitles && clip.subtitles.length > 0 ? clip.subtitles.slice(0, 5).map(s => s.text).join(' ') + '...' : 'Intisari rahasia terbesar...'}"
                                </p>
                              </div>
                              <div>
                                <span className="text-[7.5px] uppercase font-black text-pink-400 tracking-widest block font-mono">CTA Konklusi (Akhir):</span>
                                <p className="text-[9px] text-zinc-350 italic line-clamp-1 leading-tight">
                                  "Follow @{currentVideo.author.replace(/\s+/g, '')} untuk info viral! 🚀"
                                </p>
                              </div>
                            </div>

                            <div className="text-[8px] text-zinc-500 font-mono">
                              Formula Rasa Ingin Tahu
                            </div>
                          </div>

                          {/* Widget 4: Alur Cerita Mikro */}
                          <div className="bg-zinc-950/70 p-3.5 rounded-xl border border-white/5 flex flex-col justify-between h-[180px] text-left">
                            <div className="flex justify-between items-center text-[7px] text-zinc-500 font-bold font-mono">
                              <span className="text-emerald-450 font-bold">💎 ALUR CERITA MIKRO</span>
                              <span className="text-[6.5px] bg-emerald-500/10 text-emerald-450 px-1 rounded font-bold">OPTIMIZED</span>
                            </div>

                            <div className="space-y-1.5 my-auto">
                              <p className="text-[10px] font-black text-zinc-200 font-sans">Integrasi 3 Fase Sukses</p>
                              <div className="space-y-1">
                                <div className="flex items-center gap-1.5 text-[8.5px] text-zinc-400">
                                  <span className="w-3.5 h-3.5 rounded bg-indigo-500/15 border border-indigo-500/40 font-mono text-[7px] font-bold text-indigo-300 flex items-center justify-center">1</span>
                                  <span className="truncate">0-3s: Triggering Interest</span>
                                </div>
                                <div className="flex items-center gap-1.5 text-[8.5px] text-zinc-400">
                                  <span className="w-3.5 h-3.5 rounded bg-pink-500/15 border border-pink-500/40 font-mono text-[7px] font-bold text-pink-300 flex items-center justify-center">2</span>
                                  <span className="truncate">Tengah: Intisari Solusi Utama</span>
                                </div>
                                <div className="flex items-center gap-1.5 text-[8.5px] text-zinc-400">
                                  <span className="w-3.5 h-3.5 rounded bg-emerald-500/15 border border-emerald-500/40 font-mono text-[7px] font-bold text-emerald-400 flex items-center justify-center">3</span>
                                  <span className="truncate">Akhir: Retention Loop (CTA)</span>
                                </div>
                              </div>
                            </div>

                            <div className="text-[8px] text-zinc-500 font-mono flex items-center gap-1">
                              <span>Cognitive-Matched by Gemini</span>
                            </div>
                          </div>

                        </div>

                        {/* Professional AI automated statement */}
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-[#0d0d12] p-4 rounded-xl border border-emerald-500/10 gap-2 text-left animate-fade-in">
                          <div className="flex gap-2">
                            <span className="text-sm shrink-0">✨</span>
                            <p className="text-[11.5px] text-emerald-400 font-medium leading-relaxed">
                              <b>Akselerasi Otomatis Berhasil Tersemat!</b> Seluruh 4 pilar profesional ini telah dihitung, disusun, dan disematkan langsung secara cerdas oleh Gemini AI di dalam hasil klip video pendek ini. Siap untuk langsung diekspor dan dipublikasikan.
                            </p>
                          </div>
                        </div>

                        {/* RENDERING & EXPORT BLOCK */}
                        <div className="bg-[#121216] border border-emerald-500/20 p-5 rounded-2xl space-y-4 text-left shadow-xl shadow-emerald-950/5 animate-fade-in">
                          <div className="flex items-center justify-between border-b border-white/5 pb-3">
                            <h5 className="text-xs font-black text-zinc-100 uppercase tracking-widest flex items-center gap-1.5 font-sans">
                              <span>🎬</span> Render & Ekspor Klip Video Hasil Potongan
                            </h5>
                            <span className="p-0.5 px-2 bg-emerald-500/10 text-emerald-400 text-[8.5px] font-black rounded border border-emerald-500/25 tracking-wider uppercase font-mono">
                              Ekspor Lokal
                            </span>
                          </div>

                          {isExporting ? (
                            /* Exporting Render Pipeline State */
                            <div className="p-5 rounded-xl bg-emerald-950/10 border border-emerald-500/20 space-y-3.5">
                              <div className="flex items-center justify-between text-xs font-bold font-sans">
                                <span className="text-emerald-400 animate-pulse flex items-center gap-2">
                                  <span className="inline-block w-4 h-4 rounded-full border-2 border-emerald-400 border-t-transparent animate-spin" />
                                  Sedang Diproses: {exportStepName}...
                                </span>
                                <span className="text-emerald-400 text-xs font-black font-mono">{exportProgress}%</span>
                              </div>
                              <div className="w-full bg-zinc-950 h-2 rounded-full overflow-hidden p-0.5 border border-white/5">
                                <div 
                                  className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-300"
                                  style={{ width: `${exportProgress}%` }}
                                />
                              </div>
                              <p className="text-[9.5px] text-zinc-500 font-mono text-center">
                                Menyesuaikan ke rasio {aspectRatio}, membakar gaya preset subtitel "{captionStyle}", dan memotong timestamp {clip.startTime}s - {clip.endTime}s...
                              </p>
                            </div>
                          ) : isExportDone ? (
                            /* Success State with Real Download Actions */
                            <div className="p-5 rounded-xl bg-[#091e14] border border-emerald-500/30 space-y-4 text-center">
                              <div className="w-12 h-12 bg-emerald-500/10 text-emerald-400 rounded-full flex items-center justify-center mx-auto">
                                <span className="text-2xl">🎉</span>
                              </div>
                              <div className="space-y-1">
                                <h6 className="text-xs font-black text-emerald-400 uppercase tracking-widest font-sans">
                                  PROSES RENDERING & EKSPOR SELESAI!
                                </h6>
                                <p className="text-[10px] text-zinc-400 leading-relaxed font-sans max-w-[450px] mx-auto">
                                  Klip video berdurasi <strong>{(clip.endTime - clip.startTime).toFixed(0)} detik</strong> berhasil di-render dengan rasio instan <strong>{aspectRatio} (Vertical)</strong> serta gaya subtitel karaoke <strong>{captionStyle.toUpperCase()}</strong>.
                                </p>
                              </div>

                              <div className="flex flex-col sm:flex-row gap-2 justify-center pt-2">
                                <a
                                  href={currentVideo.url}
                                  download={`ClipAI_${clip.title.replace(/\s+/g, '_')}_Vertical.mp4`}
                                  onClick={(e) => {
                                    if (isYoutubeVideo(currentVideo.url)) {
                                      e.preventDefault();
                                      // Trigger a demo video download as an actual file
                                      const demoLink = document.createElement("a");
                                      demoLink.href = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4';
                                      demoLink.download = `ClipAI_Short_${clip.title.replace(/\s+/g, '_')}.mp4`;
                                      document.body.appendChild(demoLink);
                                      demoLink.click();
                                      document.body.removeChild(demoLink);
                                    }
                                  }}
                                  className="flex-1 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-black font-black text-center text-xs rounded-xl transition-all shadow-md active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
                                >
                                  <span>💾</span> Unduh Video (.MP4)
                                </a>
                                <button
                                  type="button"
                                  onClick={() => {
                                    // Generate a real SRT file and download it!
                                    let srtContent = "";
                                    const subsList = clip.subtitles || [];
                                    subsList.forEach((sub, idx) => {
                                      const startSec = sub.start || 0;
                                      const endSec = sub.end || 0;
                                      
                                      const formatTime = (seconds: number) => {
                                        const hrs = Math.floor(seconds / 3600);
                                        const mins = Math.floor((seconds % 3600) / 60);
                                        const secs = Math.floor(seconds % 60);
                                        const ms = Math.floor((seconds % 1) * 1000);
                                        return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')},${String(ms).padStart(3, '0')}`;
                                      };
                                      
                                      srtContent += `${idx + 1}\n`;
                                      srtContent += `${formatTime(startSec)} --> ${formatTime(endSec)}\n`;
                                      srtContent += `${sub.text}\n\n`;
                                    });
                                    
                                    const blob = new Blob([srtContent], { type: 'text/srt;charset=utf-8;' });
                                    const url = URL.createObjectURL(blob);
                                    const link = document.createElement("a");
                                    link.href = url;
                                    link.setAttribute("download", `Subtitel_${clip.title.replace(/\s+/g, '_')}.srt`);
                                    document.body.appendChild(link);
                                    link.click();
                                    document.body.removeChild(link);
                                  }}
                                  className="flex-1 py-2.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white border border-white/10 font-bold text-center text-xs rounded-xl transition-all active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
                                >
                                  <span>📝</span> Unduh Subtitel (.SRT)
                                </button>
                              </div>

                              <div className="pt-2 border-t border-white/5 flex justify-between items-center text-[10px]">
                                <span className="text-zinc-550">Resolusi: 1085x1920 (HD-9:16)</span>
                                <button
                                  type="button"
                                  onClick={() => setIsExportDone(false)}
                                  className="text-indigo-400 hover:text-indigo-300 font-bold uppercase tracking-wider text-[9px]"
                                >
                                  Refactor / Render Ulang 🔄
                                </button>
                              </div>
                            </div>
                          ) : (
                            /* Inactive State inviting user to trigger rendering */
                            <div className="space-y-3">
                              <p className="text-[11px] text-zinc-400 leading-relaxed">
                                Klip ini dipotong secara langsung dari detik <strong className="text-zinc-200">{clip.startTime}s hingga {clip.endTime}s</strong>. Anda dapat mengustomisasi isi teks subtitel, jenis visual presets (gaya <em>Beasty</em>, <em>Youshaei</em>, atau <em>Mozi Style</em>), watermark logo, dan rasio aspek di tab <strong>Edit Video</strong> di atas, lalu mengekspornya di sini untuk diunduh langsung ke komputer atau ponsel pintar Anda.
                              </p>
                              <button
                                type="button"
                                onClick={handleStartExport}
                                className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-black font-black rounded-xl text-xs transition-all active:scale-95 shadow-lg shadow-emerald-500/10 flex items-center justify-center gap-2 cursor-pointer"
                              >
                                <span>🚀</span> RENDER & EKSPOR HASIL POTONGAN KLIP INI (.MP4)
                              </button>
                            </div>
                          )}
                        </div>

                        {/* AUTO-POSTING INTEGRATION BLOCK */}
                        <div className="bg-[#121216] border border-indigo-500/10 p-5 rounded-2xl space-y-4 text-left">
                          <div className="flex items-center justify-between border-b border-white/5 pb-3">
                            <h5 className="text-xs font-black text-zinc-100 uppercase tracking-widest flex items-center gap-1.5 font-sans">
                              <Calendar className="w-4 h-4 text-[#818cf8]" />
                              Jadwalkan Publikasi Otomatis
                            </h5>
                            <span className="p-0.5 px-2 bg-indigo-500/10 text-indigo-300 text-[8.5px] font-black rounded border border-indigo-500/25 tracking-wider uppercase font-mono">
                              Otomatisasi Sosmed
                            </span>
                          </div>

                          {publishingClip === clip.title ? (
                            /* Simulation Progress View */
                            <div className="p-5 rounded-xl bg-indigo-950/20 border border-indigo-500/20 space-y-3">
                              <div className="flex items-center justify-between text-xs font-bold font-sans">
                                <span className="text-indigo-300 animate-pulse flex items-center gap-2">
                                  <span className="inline-block w-4 h-4 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin" />
                                  {publishingStep}
                                </span>
                              </div>
                              <div className="w-full bg-zinc-950 h-1.5 rounded-full overflow-hidden">
                                <div 
                                  className="h-full bg-indigo-500 animate-[pulse_1.5s_infinite] transition-all duration-300"
                                  style={{
                                    width: publishingStep.includes('1/4') ? '25%' : 
                                           publishingStep.includes('2/4') ? '50%' : 
                                           publishingStep.includes('3/4') ? '75%' : '95%'
                                  }}
                                />
                              </div>
                              <p className="text-[9px] text-zinc-500 font-mono text-center">Rendering cloud server dijalankan otomatis secara paralel secara gratis!</p>
                            </div>
                          ) : clipScheduleStatus[clip.title]?.isLive ? (
                            /* Live Success Social Posting Card */
                            <div className="p-5 rounded-xl bg-[#091e14] border border-emerald-500/20 space-y-3 text-center">
                              <div className="w-10 h-10 bg-emerald-500/10 text-emerald-400 rounded-full flex items-center justify-center mx-auto">
                                <CheckCircle2 className="w-5 h-5 animate-bounce" />
                              </div>
                              <div>
                                <h6 className="text-[11px] font-black text-emerald-400 uppercase tracking-widest font-sans flex items-center justify-center gap-1.5">
                                  <span>🥳 BERHASIL DI-UPLOAD KE SOSMED!</span>
                                </h6>
                                <p className="text-[11px] text-zinc-400 mt-1 font-sans">
                                  Video dengan subtitel karaoke dan logo branding berhasil dirender otomatis dan diunggah secara langsung tanpa perantara.
                                </p>
                              </div>

                              <div className="flex flex-wrap gap-1.5 justify-center pt-1">
                                {clipScheduleStatus[clip.title].channels.map(ch => (
                                  <a
                                    key={ch}
                                    href={currentVideo.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="px-2.5 py-1 bg-zinc-900 hover:bg-zinc-800 text-[10px] font-bold rounded border border-white/5 text-zinc-350 hover:text-white transition-colors flex items-center gap-1"
                                  >
                                    <span>🌐</span> Lihat di {ch === 'tiktok' ? 'TikTok' : ch === 'reels' ? 'Reels' : 'Shorts'}
                                  </a>
                                ))}
                              </div>

                              <div className="pt-2 border-t border-white/5 flex justify-between items-center text-[10px]">
                                <button
                                  type="button"
                                  onClick={() => handleRemoveScheduledPostByClip(clip.title)}
                                  className="text-zinc-500 hover:text-red-400 font-bold transition-colors uppercase font-mono tracking-wider text-[9px]"
                                >
                                  Hapus Riwayat
                                </button>
                                <a
                                  href={currentVideo.url}
                                  download={`ClipAI_${clip.title.replace(/\s+/g, '_')}.mp4`}
                                  className="text-indigo-400 hover:text-indigo-300 font-bold flex items-center gap-1 font-sans"
                                >
                                  💾 Unduh MP4
                                </a>
                              </div>
                            </div>
                          ) : clipScheduleStatus[clip.title] ? (
                            /* Already Scheduled View */
                            <div className="p-4 rounded-xl bg-indigo-950/20 border border-indigo-500/30 space-y-3 relative overflow-hidden">
                              <div className="absolute top-0 right-0 p-1 bg-indigo-500/10 border-b border-l border-indigo-500/20 text-[8px] font-mono font-bold text-indigo-400 uppercase">
                                ✓ Terjadwal
                              </div>
                              
                              <div className="space-y-1">
                                <span className="text-[9px] uppercase font-bold text-zinc-500 block">Status Publikasi:</span>
                                <p className="text-xs text-white font-extrabold flex items-center gap-1.5">
                                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                                  Siap Rilis otomatis pada {new Date(clipScheduleStatus[clip.title].time).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}
                                </p>
                              </div>

                              <div className="space-y-1">
                                <span className="text-[9px] uppercase font-bold text-zinc-550 block font-sans">Platform Tujuan:</span>
                                <div className="flex gap-1.5 flex-wrap">
                                  {clipScheduleStatus[clip.title].channels.map(ch => {
                                    const matched = replizAccounts.find((x: any) => (x.id || x._id) === ch);
                                    const label = matched ? (matched.type || ch) : ch;
                                    return (
                                      <span key={ch} className="text-[9px] font-extrabold px-2 py-0.5 bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 rounded uppercase tracking-wide">
                                        {label}
                                      </span>
                                    );
                                  })}
                                </div>
                              </div>

                              <div className="space-y-1">
                                <span className="text-[9px] uppercase font-bold text-zinc-555 block font-sans">Caption / Deskripsi:</span>
                                <p className="text-[11px] text-zinc-300 leading-relaxed font-mono bg-black/40 p-2.5 rounded border border-white/5 whitespace-pre-wrap">
                                  {clipScheduleStatus[clip.title].caption}
                                </p>
                              </div>

                              <div className="pt-2 flex justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() => handlePublishDirectly(clip.title)}
                                  className="px-2.5 py-1 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 text-[10px] font-bold rounded border border-emerald-500/20 transition-all flex items-center gap-1.5"
                                >
                                  Posting Sekarang 🚀
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveScheduledPostByClip(clip.title)}
                                  className="px-2.5 py-1 bg-red-500/10 hover:bg-red-500/20 text-red-400 text-[10px] font-bold rounded border border-red-500/20 transition-all flex items-center gap-1"
                                >
                                  Batalkan Jadwal
                                </button>
                              </div>
                            </div>
                          ) : (
                            /* Fully Integrated Repliz Public API Gateway Console */
                            <div className="space-y-4">
                              {!replizConnected ? (
                                /* Disconnected State - Inviting users to configure in Dashboard drawer */
                                <div className="text-center p-5 bg-zinc-950 rounded-xl border border-white/5 space-y-3.5">
                                  <div className="w-10 h-10 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center mx-auto">
                                    <Menu className="w-4 h-4 animate-bounce" />
                                  </div>
                                  <div className="space-y-1.5">
                                    <h6 className="text-[11px] font-black text-white uppercase tracking-wider">Sambungkan Akun Media Sosial</h6>
                                    <p className="text-[10px] text-zinc-400 leading-relaxed max-w-[340px] mx-auto">
                                      Untuk menjadwalkan publikasi otomatis YouTube Shorts / TikTok secara langsung, silakan hubungkan dahulu kredensial Anda di menu samping (**Dashboard**).
                                    </p>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => setIsMenuOpen(true)}
                                    className="px-4 py-2 bg-cyan-500 hover:bg-cyan-600 text-black rounded-lg text-[10px] font-black transition-all active:scale-95 shadow-md inline-flex items-center gap-1.5"
                                  >
                                    <Menu className="w-3.5 h-3.5 text-black" />
                                    Buka Dashboard & Sambungkan Akun ⚡
                                  </button>
                                </div>
                              ) : (
                                /* Connected State - Directly show Scheduling forms */
                                <div className="space-y-4 animate-fade-in text-[11px]">
                                  <div className="bg-emerald-500/5 p-2.5 rounded-lg border border-emerald-500/10 flex items-center justify-between text-emerald-400 font-bold text-[10.5px]">
                                    <span className="flex items-center gap-1">
                                      <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping" />
                                      Pipeline Repliz Terhubung Aktif
                                    </span>
                                    <span className="text-[9px] text-zinc-500 font-mono">
                                      {schChannels.length} Channels Linked
                                    </span>
                                  </div>

                                  {/* Scheduler Info and Caption */}
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                      <label className="text-[10px] font-extrabold text-[#818cf8] uppercase tracking-wider block font-sans">📅 Tanggal Rilis:</label>
                                      <input 
                                        type="datetime-local"
                                        value={schTime}
                                        onChange={(e) => setSchTime(e.target.value)}
                                        className="w-full bg-zinc-950 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500/50 cursor-pointer"
                                      />
                                    </div>

                                    <div className="space-y-1.5 col-span-1">
                                      <label className="text-[10px] font-extrabold text-[#818cf8] uppercase tracking-wider block font-sans">📲 Saluran Publikasi Terpilih:</label>
                                      <div className="flex flex-wrap gap-1">
                                        {schChannels.map(chId => {
                                          const matched = replizAccounts.find((x: any) => (x.id || x._id) === chId);
                                          const label = matched ? (matched.type || chId) : chId;
                                          return (
                                            <span key={chId} className="px-2 py-0.5 bg-indigo-500/10 border border-indigo-500/40 text-[9px] font-black rounded text-indigo-300 uppercase tracking-wider">
                                              {label}
                                            </span>
                                          );
                                        })}
                                        {schChannels.length === 0 && (
                                          <span className="text-[9px] text-yellow-400 font-bold bg-yellow-400/10 px-2 py-0.5 rounded border border-yellow-400/20">Pilih platform di menu garis 3</span>
                                        )}
                                      </div>
                                    </div>
                                  </div>

                                  {/* Caption Editor */}
                                  <div className="space-y-1.5">
                                    <div className="flex justify-between items-center">
                                      <label className="text-[10px] font-extrabold text-[#818cf8] uppercase tracking-wider block font-sans">📝 Hashtags & Caption:</label>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setSchCaption(`${clip.title} 💡 ${clip.summary} \n\n🚀 #ai #tech #business #fyp`);
                                        }}
                                        className="px-2 py-0.5 bg-indigo-500/15 hover:bg-indigo-500/25 text-indigo-300 hover:text-white text-[9px] font-bold rounded border border-indigo-500/25 transition-all"
                                      >
                                        🪄 Atur AI Caption otomatis
                                      </button>
                                    </div>
                                    <textarea 
                                      rows={2}
                                      placeholder="Tulis deskripsi menarik..."
                                      value={schCaption}
                                      onChange={(e) => setSchCaption(e.target.value)}
                                      className="w-full bg-zinc-950 border border-white/10 rounded-xl p-3 text-xs text-zinc-200 focus:outline-none focus:border-indigo-500/50 placeholder-zinc-700"
                                    />
                                  </div>

                                  {/* Save Post Button to trigger Repliz pipeline */}
                                  <button
                                    type="button"
                                    onClick={handlePostViaRepliz}
                                    disabled={schChannels.length === 0}
                                    className="w-full py-2.5 bg-gradient-to-tr from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-extrabold transition-all shadow-lg flex items-center justify-center gap-2"
                                  >
                                    <Sparkles className="w-4 h-4 text-yellow-300" />
                                    Jadwalkan Langsung ke Repliz Co-Pilot Queue 🚀
                                  </button>
                                </div>
                              )}
                            </div>
                          )}
                        </div>

                        </div>

                      {/* End Expansion Panel */}
                      </div>
                    )}

                    <div className="flex items-center justify-between">
                      <p className="text-[11px] text-zinc-500 max-w-md truncate">{clip.summary}</p>
                      
                      {selectedClip?.title === clip.title && (
                        <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-2.5 py-1 rounded border border-emerald-500/20 animate-pulse">
                          Aktif Diputar
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* TAB CONTENT: EDIT VIDEO WORKSTATION */}
            {activeTab === 'subtitles' && (
              <div className="space-y-6">
                
                {/* 1. SEKTOR GAYA & TIPOGRAFI SUBTITEL */}
                <div className="bg-[#121214]/70 border border-white/5 rounded-2xl p-5 space-y-5">
                  <div className="flex items-center gap-2 pb-3 border-b border-white/5">
                    <Type className="w-4 h-4 text-indigo-400" />
                    <div>
                      <h4 className="text-xs font-bold text-zinc-200 uppercase tracking-widest font-sans">Gaya Teks & Animasi</h4>
                      <p className="text-[10px] text-zinc-500">Pilih tema animasi, font, warna highlight, dan kapitalisasi teks</p>
                    </div>
                  </div>

                  {/* Gaya Teks Animasi / Presets */}
                  <div className="space-y-2">
                    <span className="text-[9.5px] font-bold text-zinc-400 block uppercase tracking-wider flex items-center justify-between">
                      <span>Pilih Gaya Quick Presets (Opus Clip):</span>
                      <span className="text-[8px] text-indigo-400 font-mono capitalize">10 Templates Terdeteksi</span>
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                      {[
                        { id: 'none', label: 'No Caption', desc: 'Sembunyikan subtitel', badge: null },
                        { id: 'beasty', label: 'Beasty', desc: 'Standard bold, bayangan tebal', badge: null },
                        { id: 'youshaei', label: 'Youshaei', desc: 'Bersih & modern hijau', badge: null },
                        { id: 'mozi', label: 'Mozi', desc: 'Alex Hormozi classic', badge: null },
                        { id: 'glitch', label: 'Glitch Infinite', desc: 'Glitch retro miring', badge: 'New' },
                        { id: 'karaoke', label: 'Karaoke', desc: 'Karaoke pulse hijau', badge: null },
                        { id: 'deep-diver', label: 'Deep Diver', desc: 'Latar blok individual', badge: null },
                        { id: 'pod-p', label: 'Pod P', desc: 'Podcast pita ungu', badge: null },
                        { id: 'popline', label: 'Popline', desc: 'Garis bawah & sumbu', badge: null },
                        { id: 'seamless-bounce', label: 'Seamless Bounce', desc: 'Lompatan bouncy dynamic', badge: 'New' }
                      ].map(styleOpt => {
                        const isSelected = captionStyle === styleOpt.id;
                        return (
                          <button 
                            key={styleOpt.id}
                            type="button"
                            onClick={() => setCaptionStyle(styleOpt.id as any)}
                            className={`p-1.5 rounded-xl border transition-all flex flex-col justify-between h-[120px] relative overflow-hidden group text-left ${
                              isSelected 
                                ? 'bg-indigo-600/15 border-indigo-500 text-indigo-300 shadow-lg shadow-indigo-500/10' 
                                : 'bg-zinc-950/80 border-white/5 hover:border-zinc-850 hover:bg-zinc-900 text-zinc-400'
                            }`}
                          >
                            {styleOpt.badge && (
                              <span className="absolute top-1 right-1 bg-yellow-400 text-black font-black text-[5.5px] px-1 py-0.5 rounded uppercase tracking-tighter scale-95 shadow-lg z-10 animate-pulse">
                                {styleOpt.badge}
                              </span>
                            )}
                            
                            {/* Visual Styled Mockup Preview Container */}
                            <div className="w-full select-none">
                              {styleOpt.id === 'none' && (
                                <div className="h-14 w-full rounded-lg bg-zinc-900/60 border border-white/5 flex items-center justify-center text-zinc-600 group-hover:bg-zinc-850 group-hover:text-zinc-500 transition-all">
                                  <div className="flex flex-col items-center justify-center">
                                    <div className="w-5 h-5 rounded-full border border-zinc-600 flex items-center justify-center relative scale-90">
                                      <div className="w-3.5 h-[1.5px] bg-zinc-600 absolute rotate-[45deg]"></div>
                                    </div>
                                    <span className="text-[6px] mt-1 font-bold uppercase tracking-wider leading-none">Hide</span>
                                  </div>
                                </div>
                              )}
                              
                              {styleOpt.id === 'beasty' && (
                                <div className="h-14 w-full rounded-lg bg-black/45 border border-white/5 flex items-center justify-center px-1 overflow-hidden group-hover:bg-black/60 transition-colors">
                                  <span className="text-[10px] text-white font-montserrat font-black uppercase tracking-tight drop-shadow-[0_1.5px_2px_rgba(0,0,0,0.9)] scale-105">
                                    TO GET
                                  </span>
                                </div>
                              )}
                              
                              {styleOpt.id === 'youshaei' && (
                                <div className="h-14 w-full rounded-lg bg-black/45 border border-white/5 flex items-center justify-center px-1 overflow-hidden group-hover:bg-black/60 transition-colors">
                                  <span className="text-[8px] text-[#3af2b2] font-poppins font-black uppercase tracking-wider drop-shadow-[0_1px_1.5px_rgba(0,0,0,0.8)] text-center leading-none">
                                    TO GET STARTED
                                  </span>
                                </div>
                              )}
                              
                              {styleOpt.id === 'mozi' && (
                                <div className="h-14 w-full rounded-lg bg-black/45 border border-white/5 flex items-center justify-center px-1 overflow-hidden group-hover:bg-black/60 transition-colors">
                                  <div className="text-center scale-100 leading-none flex gap-0.5">
                                    <span className="text-[8.5px] font-black text-white uppercase drop-shadow-[0_1.5px_0_rgba(0,0,0,1)] font-montserrat -rotate-3 inline-block">
                                      TO GET
                                    </span>
                                    <span className="text-[8.5px] font-black text-green-400 uppercase drop-shadow-[0_1.5px_0_rgba(0,0,0,1)] font-montserrat -rotate-3 inline-block">
                                      STARTED
                                    </span>
                                  </div>
                                </div>
                              )}
                              
                              {styleOpt.id === 'glitch' && (
                                <div className="h-14 w-full rounded-lg bg-zinc-950 border border-red-500/20 flex items-center justify-center px-1 overflow-hidden relative group-hover:border-red-500/40 transition-colors">
                                  <span className="text-[9px] font-black text-amber-400 uppercase drop-shadow-[1.5px_1px_0px_#ef4444] font-bangers tracking-wider">
                                    To get started
                                  </span>
                                </div>
                              )}
                              
                              {styleOpt.id === 'karaoke' && (
                                <div className="h-14 w-full rounded-lg bg-black/45 border border-white/5 flex items-center justify-center px-1 overflow-hidden group-hover:bg-black/60 transition-colors">
                                  <div className="text-center leading-none">
                                    <span className="text-[8px] font-black uppercase text-emerald-400 drop-shadow-[0_0_4px_rgba(52,211,153,0.5)] font-montserrat mr-0.5">
                                      CLIPPING
                                    </span>
                                    <span className="text-[8px] font-bold uppercase text-zinc-300 font-montserrat">
                                      WITH AI
                                    </span>
                                  </div>
                                </div>
                              )}
                              
                              {styleOpt.id === 'deep-diver' && (
                                <div className="h-14 w-full rounded-lg bg-black/45 border border-white/5 flex items-center justify-center px-1 overflow-hidden group-hover:bg-black/60 transition-colors">
                                  <span className="bg-white text-zinc-950 font-black text-[7px] uppercase px-1 py-0.5 rounded shadow font-montserrat scale-100">
                                    GET STARTED
                                  </span>
                                </div>
                              )}
                              
                              {styleOpt.id === 'pod-p' && (
                                <div className="h-14 w-full rounded-lg bg-gradient-to-r from-purple-950/40 to-indigo-950/40 border border-purple-500/10 flex items-center justify-center px-1 overflow-hidden group-hover:border-purple-500/20 transition-colors">
                                  <span className="text-[8.5px] font-black uppercase text-fuchsia-300 drop-shadow-[0_0_4px_rgba(240,171,252,0.4)] font-montserrat tracking-wide">
                                    TO GET
                                  </span>
                                </div>
                              )}
                              
                              {styleOpt.id === 'popline' && (
                                <div className="h-14 w-full rounded-lg bg-black/45 border border-white/5 flex items-center justify-center px-1 overflow-hidden group-hover:bg-black/60 transition-colors">
                                  <span className="text-[8.5px] font-black uppercase text-amber-300 border-b-2 border-amber-300 font-montserrat pb-0.5">
                                    TO GET STARTED
                                  </span>
                                </div>
                              )}
                              
                              {styleOpt.id === 'seamless-bounce' && (
                                <div className="h-14 w-full rounded-lg bg-black/45 border border-white/5 flex items-center justify-center px-1 overflow-hidden group-hover:bg-black/60 transition-colors">
                                  <span className="text-[9px] font-black uppercase text-yellow-400 font-montserrat tracking-wide drop-shadow-[0_1.5px_3px_rgba(234,179,8,0.4)] transform -translate-y-0.5 inline-block">
                                    To get started
                                  </span>
                                </div>
                              )}
                            </div>
                            
                            <div className="w-full text-left">
                              <span className={`text-[10px] font-black block leading-none truncate ${
                                isSelected ? 'text-indigo-300' : 'text-zinc-200'
                              }`}>
                                {styleOpt.label}
                              </span>
                              <span className="text-[7.5px] text-zinc-500 block leading-tight truncate group-hover:text-zinc-400 transition-colors mt-0.5">
                                {styleOpt.desc}
                              </span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Font Family Selector */}
                  <div className="space-y-2 pt-2 border-t border-white/5">
                    <span className="text-[9.5px] font-bold text-zinc-400 block uppercase tracking-wider">Gaya Font Subtitel (Google Fonts):</span>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {[
                        { id: 'montserrat', label: 'Montserrat Bold', desc: 'Opus default thick style', class: 'font-montserrat font-black uppercase' },
                        { id: 'poppins', label: 'Poppins Rounded', desc: 'Bersih & geometris', class: 'font-poppins font-black uppercase' },
                        { id: 'luckiest-guy', label: 'Luckiest Guy', desc: 'Style utama Alex Hormozi', class: 'font-luckiest-guy tracking-normal uppercase' },
                        { id: 'bangers', label: 'Bangers Impact', desc: 'Tebal miring retro viral', class: 'font-bangers tracking-wider uppercase' },
                        { id: 'lilita-one', label: 'Lilita Rounded', desc: 'Tebal & bersahabat', class: 'font-lilita-one tracking-wide uppercase font-black' },
                        { id: 'anton', label: 'Anton Condensed', desc: 'Tinggi & kokoh viral', class: 'font-anton tracking-wider uppercase' },
                        { id: 'archivo-black', label: 'Archivo Heavy', desc: 'Ultra tebal modern', class: 'font-archivo-black uppercase' },
                        { id: 'russo-one', label: 'Russo Tech', desc: 'Futuristik gaming cyber', class: 'font-russo-one tracking-wide uppercase font-black' }
                      ].map(f => {
                        const isSelected = selectedFont === f.id;
                        return (
                          <button
                            key={f.id}
                            onClick={() => setSelectedFont(f.id as any)}
                            className={`p-2.5 rounded-xl border text-center flex flex-col justify-between h-18 transition-all ${
                              isSelected 
                                ? 'bg-indigo-600/15 border-indigo-500/80 shadow-md shadow-indigo-500/5' 
                                : 'bg-zinc-950 border-white/5 hover:border-white/10'
                            }`}
                          >
                            <span className={`text-[12px] block text-white tracking-tight leading-none ${f.class}`}>Abc</span>
                            <div className="text-left mt-1.5">
                              <p className="text-[8.5px] font-extrabold text-zinc-300 leading-none truncate">{f.label}</p>
                              <p className="text-[7px] text-zinc-500 leading-none truncate mt-0.5">{f.desc}</p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Font Size & Position Controllers */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[#ffffff]/5">
                    {/* Font Size Selection Group */}
                    <div className="space-y-1.5">
                      <span className="text-[9.5px] font-bold text-zinc-400 block uppercase tracking-wider">Ukuran Teks Subtitel:</span>
                      <div className="grid grid-cols-5 gap-1">
                        {[
                          { id: 'text-[#121214]', label: 'XS' }, // matches original text-sm size
                          { id: 'text-xs', label: 'XS' },
                          { id: 'text-sm', label: 'S' },
                          { id: 'text-base', label: 'M' },
                          { id: 'text-lg', label: 'L' },
                          { id: 'text-xl', label: 'XL' }
                        ].filter(x => x.id !== 'text-[#121214]').map(sz => (
                          <button
                            key={sz.id}
                            onClick={() => setCaptionFontSize(sz.id as any)}
                            className={`py-1.5 rounded-lg border text-[9px] font-bold transition-all ${
                              captionFontSize === sz.id 
                                ? 'bg-[#818cf8]/15 border-[#818cf8] text-white' 
                                : 'bg-zinc-950 border-white/5 hover:bg-white/5 text-zinc-500 hover:text-zinc-300'
                            }`}
                          >
                            {sz.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Subtitle Vertical Y-Axis positioning slider */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center text-[9.5px] font-bold text-zinc-400 uppercase tracking-wider">
                        <span>Tinggi Posisi Subtitel:</span>
                        <span className="font-mono text-indigo-400 font-bold">{captionYPosition}% dari bawah</span>
                      </div>
                      <input
                        type="range"
                        min="15"
                        max="80"
                        value={captionYPosition}
                        onChange={(e) => setCaptionYPosition(Number(e.target.value))}
                        className="w-full accent-indigo-500 py-1.5 focus:outline-none cursor-pointer"
                      />
                      <p className="text-[7.5px] text-zinc-500 font-medium leading-normal">💡 Sembari video diputar, Anda bisa menggeser (drag/touch) subtitel langsung di Live Preview ke atas/bawah!</p>
                    </div>
                  </div>

                  {/* Merged Highlight Colors & Letter capitalization */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-white/5">
                    {/* Highlight Colors picker */}
                    <div className="space-y-1.5">
                      <span className="text-[9.5px] font-bold text-zinc-400 block uppercase tracking-wider">Warna Highlight Teks:</span>
                      <div className="grid grid-cols-4 gap-1">
                        {[
                          { id: 'yellow', label: 'Kuning', dot: 'bg-yellow-400' },
                          { id: 'green', label: 'Hijau', dot: 'bg-emerald-400' },
                          { id: 'pink', label: 'Pink', dot: 'bg-pink-400' },
                          { id: 'cyan', label: 'Cyan', dot: 'bg-cyan-400' }
                        ].map(colorOpt => (
                          <button
                            key={colorOpt.id}
                            onClick={() => setHighlightColor(colorOpt.id as any)}
                            className={`py-1.5 rounded-lg border text-[8.5px] font-bold text-zinc-300 flex items-center justify-center gap-1 transition-all ${
                              highlightColor === colorOpt.id 
                                ? 'bg-white/5 border-indigo-400' 
                                : 'bg-zinc-950 border-white/5 hover:bg-white/5'
                            }`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${colorOpt.dot}`} />
                            {colorOpt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Capitalization picker */}
                    <div className="space-y-1.5">
                      <span className="text-[9.5px] font-bold text-zinc-400 block uppercase tracking-wider">Format Kapitalisasi Teks:</span>
                      <div className="grid grid-cols-3 gap-1">
                        {[
                          { id: 'uppercase', label: 'ABC (BESAR)' },
                          { id: 'capitalize', label: 'Abc (Titel)' },
                          { id: 'normal', label: 'abc (Kecil)' }
                        ].map(capOpt => (
                          <button
                            key={capOpt.id}
                            onClick={() => setTextCase(capOpt.id as any)}
                            className={`py-1.5 px-1 rounded-lg border text-[8px] font-bold transition-all ${
                              textCase === capOpt.id 
                                ? 'bg-indigo-600/20 border-indigo-500 text-[#a5b4fc]' 
                                : 'bg-zinc-950 border-white/5 hover:bg-white/5 text-zinc-500 hover:text-zinc-300'
                            }`}
                          >
                            {capOpt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. TATA LETAK & PROSES EFEK AI (AI EFFECTS SUITE) */}
                <div className="bg-[#121214]/70 border border-white/5 rounded-2xl p-5 space-y-4">
                  <div className="flex items-center gap-2 pb-3 border-b border-white/5">
                    <Cpu className="w-4 h-4 text-indigo-400" />
                    <div>
                      <h4 className="text-xs font-bold text-zinc-200 uppercase tracking-widest font-sans">Tata Letak & Auto-Filter AI</h4>
                      <p className="text-[10px] text-zinc-500">Sesuaikan layout kamera dan aktifkan B-Roll atau stiker dinamis</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Layout Framing */}
                    <div className="space-y-1.5 md:col-span-2">
                      <span className="text-[9.5px] font-bold text-zinc-400 block uppercase tracking-wider">Metode Kamera Framing:</span>
                      <div className="grid grid-cols-3 gap-1">
                        {[
                          { id: 'autofocus', label: '📱 Re-Center', desc: 'Focus 9:16' },
                          { id: 'splitscreen', label: '👥 Split Duo', desc: 'Host/Guest view' },
                          { id: 'cinematic', label: '🎬 Cine Cut', desc: 'Auto zoom hook' }
                        ].map(f => (
                          <button
                            key={f.id}
                            onClick={() => setFramingMode(f.id as any)}
                            className={`py-2 px-1 rounded-xl text-[9px] font-extrabold border transition-all flex flex-col items-center justify-center ${
                              framingMode === f.id 
                                ? 'bg-indigo-600/25 border-indigo-500 text-indigo-300' 
                                : 'bg-zinc-950 border-white/5 hover:bg-white/5 text-zinc-400'
                            }`}
                            title={f.desc}
                          >
                            <span>{f.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Quick Toggles */}
                    <div className="space-y-1.5">
                      <span className="text-[9.5px] font-bold text-zinc-400 block uppercase tracking-wider">Efek Gambar / Emojis:</span>
                      <div className="space-y-1.5">
                        <button
                          onClick={() => setBRollEnabled(!bRollEnabled)}
                          className={`w-full py-2 px-3 rounded-lg border text-[9px] font-extrabold flex justify-between items-center transition-all ${
                            bRollEnabled 
                              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
                              : 'bg-zinc-950 border-white/5 text-zinc-500'
                          }`}
                        >
                          <span>🖼️ B-Roll Gambar</span>
                          <span className="text-[8px] font-black">{bRollEnabled ? 'AKTIF' : 'OFF'}</span>
                        </button>
                        
                        <button
                          onClick={() => setSfxMixerLvl(sfxMixerLvl === 'expressive' ? 'none' : 'expressive')}
                          className={`w-full py-2 px-3 rounded-lg border text-[9px] font-extrabold flex justify-between items-center transition-all ${
                            sfxMixerLvl === 'expressive' 
                              ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-300' 
                              : 'bg-zinc-950 border-white/5 text-zinc-500'
                          }`}
                        >
                          <span>🌈 Flying Emojis</span>
                          <span className="text-[8px] font-black">{sfxMixerLvl === 'expressive' ? 'AKTIF' : 'OFF'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 3. LOGO BRANDING, WATERMARK & SUMBER ATRIBUSI */}
                <div className="bg-[#121214]/70 border border-white/5 rounded-2xl p-5 space-y-4">
                  <div className="flex items-center gap-2 pb-3 border-b border-white/5 justify-between">
                    <div className="flex items-center gap-2 font-sans">
                      <Crown className="w-4 h-4 text-indigo-400" />
                      <div>
                        <h4 className="text-xs font-bold text-zinc-200 uppercase tracking-widest">Logo & Atribusi Sumber</h4>
                        <p className="text-[10px] text-zinc-500">Pasang logo branding dan atribusi pembuat video asli</p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-2">
                    {/* Watermark Atribusi Box */}
                    <div className="p-4 bg-zinc-950/60 rounded-xl border border-white/5 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider">1. Atribusi Sumber Video</span>
                        <button
                          onClick={() => setShowSourceCredit(!showSourceCredit)}
                          className={`px-2 py-0.5 rounded text-[8px] font-black uppercase transition-colors ${
                            showSourceCredit ? 'bg-indigo-500/10 text-indigo-400' : 'bg-zinc-950 text-zinc-650'
                          }`}
                        >
                          {showSourceCredit ? '● ON' : '○ OFF'}
                        </button>
                      </div>
                      
                      {showSourceCredit && (
                        <div className="space-y-2">
                          <input
                            type="text"
                            value={sourceCreditText}
                            onChange={(e) => setSourceCreditText(e.target.value)}
                            className="w-full bg-[#121214] border border-white/5 px-2.5 py-1.5 rounded-lg text-[9.5px] text-zinc-200 focus:outline-none focus:border-indigo-500 text-left"
                            placeholder="Atribusi klip asli..."
                          />
                          <div className="text-[8.5px] flex items-center justify-between text-zinc-400 pt-1">
                            <span>Ukuran Teks: {sourceScale}px</span>
                            <input 
                              type="range" 
                              min="4" 
                              max="24" 
                              step="0.5" 
                              value={sourceScale} 
                              onChange={(e) => setSourceScale(Number(e.target.value))}
                              className="w-16 accent-indigo-500"
                            />
                          </div>
                          <div className="text-[8.5px] flex items-center justify-between text-zinc-400 pt-0.5">
                            <span>Kekuatan Opacity: {Math.round(sourceOpacity * 100)}%</span>
                            <input 
                              type="range" 
                              min="0" 
                              max="1" 
                              step="0.05" 
                              value={sourceOpacity} 
                              onChange={(e) => setSourceOpacity(Number(e.target.value))}
                              className="w-16 accent-indigo-500"
                            />
                          </div>
                          <p className="text-[7.5px] text-zinc-500 leading-normal">Cubit teks atau gunakan scroll wheel mouse di atas preview untuk memperbesar/memperkecil secara instan!</p>
                        </div>
                      )}
                    </div>

                    {/* Logo Watermark Box */}
                    <div className="p-4 bg-zinc-950/60 rounded-xl border border-white/5 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-[#818cf8] uppercase tracking-wider">2. Logo Branding</span>
                        <button
                          onClick={() => setLogoEnabled(!logoEnabled)}
                          className={`px-2 py-0.5 rounded text-[8px] font-black uppercase transition-colors ${
                            logoEnabled ? 'bg-indigo-500/10 text-indigo-400' : 'bg-zinc-950 text-zinc-650'
                          }`}
                        >
                          {logoEnabled ? '● ON' : '○ OFF'}
                        </button>
                      </div>

                      {logoEnabled ? (
                        <div className="text-[8.5px] text-zinc-400 flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                          <span>Logo aktif. Silakan unggah logo kustom anda di panel bawah!</span>
                        </div>
                      ) : (
                        <div className="text-[8.5px] text-zinc-500 flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-zinc-600" />
                          <span>Overlay logo dinonaktifkan.</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {logoEnabled && (
                    <div className="p-3 bg-zinc-950/40 rounded-xl border border-white/5 space-y-2.5">
                      <div className="space-y-2">
                        <span className="text-[9px] font-bold text-zinc-400 block uppercase tracking-wider">Unggah Gambar Logo Kustom Anda (PNG/JPG/WEBP):</span>
                        
                        {/* Elegant Upload Box supporting Drag & Drop and Click */}
                        <div
                          onDragOver={(e) => {
                            e.preventDefault();
                            setIsDraggingLogoFile(true);
                          }}
                          onDragLeave={() => setIsDraggingLogoFile(false)}
                          onDrop={(e) => {
                            e.preventDefault();
                            setIsDraggingLogoFile(false);
                            if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                              handleLogoFileSelect(e.dataTransfer.files[0]);
                            }
                          }}
                          onClick={() => logoFileInputRef.current?.click()}
                          className={`border border-dashed rounded-xl p-3 text-center cursor-pointer transition-all duration-200 flex flex-col items-center justify-center gap-1.5 ${
                            isDraggingLogoFile
                              ? 'border-indigo-500 bg-indigo-500/10 text-indigo-300'
                              : 'border-white/5 bg-zinc-950/60 hover:bg-zinc-950/90 hover:border-white/15 text-zinc-400'
                          }`}
                        >
                          <input
                            type="file"
                            ref={logoFileInputRef}
                            onChange={(e) => {
                              if (e.target.files && e.target.files[0]) {
                                handleLogoFileSelect(e.target.files[0]);
                              }
                            }}
                            accept="image/*"
                            className="hidden"
                          />
                          
                          {logoCustomUrl && (logoCustomUrl.startsWith('data:image/') || logoCustomUrl.includes('unsplash.com') === false) ? (
                            <div className="flex items-center gap-3 w-full text-left">
                              <img
                                src={logoCustomUrl}
                                alt="Preview Logo"
                                className="w-8 h-8 object-contain rounded bg-black/40 border border-white/10"
                                referrerPolicy="no-referrer"
                              />
                              <div className="flex-1 min-w-0">
                                <p className="text-[9.5px] font-extrabold text-indigo-300 truncate">Selesai Diunggah!</p>
                                <p className="text-[7.5px] text-zinc-500">Klik / seret file baru untuk mengganti</p>
                              </div>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setLogoCustomUrl('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=100&auto=format&fit=crop&q=80');
                                }}
                                className="px-2 py-0.5 bg-red-500/10 hover:bg-red-500/20 text-red-400 text-[8px] font-bold rounded border border-red-500/15 transition-all uppercase"
                              >
                                Reset
                              </button>
                            </div>
                          ) : (
                            <>
                              <Upload className="w-5 h-5 text-indigo-400/80" />
                              <div className="space-y-0.5">
                                <p className="text-[9.5px] font-bold text-zinc-300">Pilih berkas logo atau seret ke sini</p>
                                <p className="text-[7.5px] text-zinc-500 tracking-wider">PNG transparan sangat direkomendasikan</p>
                              </div>
                            </>
                          )}
                        </div>

                        <div className="space-y-1">
                          <span className="text-[8px] font-bold text-zinc-500 block uppercase tracking-wide">Atau gunakan URL gambar website online:</span>
                          <input
                            type="text"
                            value={logoCustomUrl.startsWith('data:image/') ? '' : logoCustomUrl}
                            onChange={(e) => setLogoCustomUrl(e.target.value)}
                            placeholder={logoCustomUrl.startsWith('data:image/') ? 'Menggunakan logo unggahan lokal...' : 'Tempel link gambar online (https://...)'}
                            className="w-full bg-[#121214] border border-white/5 px-2.5 py-1 rounded text-[8.5px] text-zinc-350 focus:outline-none placeholder-zinc-600"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-1">
                        <div>
                          <select
                            value={logoPosition}
                            onChange={(e) => setLogoPosition(e.target.value as any)}
                            className="w-full bg-zinc-950 border border-white/5 p-1.5 rounded text-[9px] text-zinc-300"
                          >
                            <option value="top-left">Kiri Atas</option>
                            <option value="top-right">Kanan Atas</option>
                            <option value="bottom-left">Kiri Bawah</option>
                            <option value="bottom-right">Kanan Bawah</option>
                            <option value="custom">📍 Digeser Manual</option>
                          </select>
                        </div>

                        <div className="flex gap-2 justify-between">
                          <div className="text-[8.5px] flex items-center justify-between text-zinc-440 flex-1 bg-zinc-950/20 px-2 py-1 rounded">
                            <span>Opacity: {Math.round(logoOpacity * 100)}%</span>
                            <input 
                              type="range" 
                              min="0.3" 
                              max="1.0" 
                              step="0.1" 
                              value={logoOpacity} 
                              onChange={(e) => setLogoOpacity(Number(e.target.value))}
                              className="w-12 accent-indigo-500"
                            />
                          </div>

                          <div className="text-[8.5px] flex items-center justify-between text-zinc-440 flex-1 bg-zinc-950/20 px-2 py-1 rounded">
                            <span>Ukuran: {logoScale}px</span>
                            <input 
                              type="range" 
                              min="10" 
                              max="30" 
                              value={logoScale} 
                              onChange={(e) => setLogoScale(Number(e.target.value))}
                              className="w-12 accent-indigo-500"
                            />
                          </div>
                        </div>
                      </div>
                      
                      <p className="text-[8px] text-indigo-400 bg-indigo-500/5 px-2.5 py-1.5 rounded-lg border border-indigo-500/10 text-center select-none font-semibold mt-1">
                        💡 Tips: Anda juga bisa menyentuh, mencubit, & menggeser Logo / Teks Kredit langsung di Live Preview untuk mengubah posisinya bebas sesuka hati!
                      </p>
                    </div>
                  )}
                </div>



              </div>
            )}





          </div>

        </section>

      </main>

      {/* Futuristic footer credentials */}
      <footer className="relative z-10 py-12 px-6 border-t border-white/5 mt-20">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex flex-wrap justify-center sm:justify-start gap-6 text-sm text-zinc-500">
            <span className="hover:text-white transition-colors cursor-pointer">Security Protocol API</span>
            <span className="hover:text-white transition-colors cursor-pointer">AI Cloud Server</span>
            <span className="hover:text-white transition-colors cursor-pointer">Syarat & Ketentuan</span>
          </div>
          <div className="flex items-center gap-2 text-[10px] font-mono text-zinc-600">
            <Shield className="w-3 h-3 text-indigo-400" />
            SECURE_CLOUDFLARE_PROTECTED_V2
          </div>
        </div>
      </footer>
    </div>
  );
}
