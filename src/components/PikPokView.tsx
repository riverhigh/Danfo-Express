import React, { useState, useRef } from 'react';
import { Heart, UserPlus, UserCheck, ImagePlus, Send, Sparkles } from 'lucide-react';
import { PikPokPost } from '../types/game';
import { soundEngine } from '../audio/soundEngine';

interface PikPokViewProps {
  playerName: string;
  playerPhone: string;
  posts: PikPokPost[];
  following: string[];
  onlinePlayers?: Array<{ playerId: string; name: string; placeName?: string }>;
  onToggleFollow: (handle: string) => void;
  onCreatePost: (caption: string, compressedImageDataUrl?: string) => void;
  onToggleLike: (postId: string) => void;
}

const SEED_PIKPOK_POSTS: PikPokPost[] = [
  {
    id: 'pikpok-seed-1',
    authorName: 'Lagos Vibes',
    authorHandle: '@lagos_vibes',
    authorPhone: '080-411-9001',
    caption: 'Morning gridlock on Third Mainland Bridge hits different with the sunroof open 🚌🌅 #LagosExpress #3MB',
    likes: 1240,
    createdAt: '2h ago',
  },
  {
    id: 'pikpok-seed-2',
    authorName: 'Ikoyi Drip',
    authorHandle: '@ikoyi_drip',
    authorPhone: '080-772-8802',
    caption: 'Just parked at Bourdillon Close after sealing the Apapa warehouse deal. Keep grinding! 🏰💼',
    likes: 892,
    createdAt: '4h ago',
  },
  {
    id: 'pikpok-seed-3',
    authorName: 'Oshodi Suya King',
    authorHandle: '@oshodi_suya',
    authorPhone: '080-334-5521',
    caption: 'Hot peppered suya & cold palm wine ready at Adeola Odeku Buka Grill 🍖🔥',
    likes: 645,
    createdAt: '6h ago',
  },
];

async function compressImageToTinyJpeg(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Read failed'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Decode failed'));
      img.onload = () => {
        const maxDim = 240;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height, 1));
        const w = Math.max(32, Math.round(img.width * scale));
        const h = Math.max(32, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas unavailable'));
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.42));
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

export const PikPokView: React.FC<PikPokViewProps> = ({
  playerName,
  playerPhone,
  posts,
  following,
  onlinePlayers = [],
  onToggleFollow,
  onCreatePost,
  onToggleLike,
}) => {
  const [tab, setTab] = useState<'FOR_YOU' | 'FOLLOWING' | 'PLAYERS'>('FOR_YOU');
  const [caption, setCaption] = useState('');
  const [previewImg, setPreviewImg] = useState<string | undefined>(undefined);
  const [compressing, setCompressing] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const allPosts = [...posts, ...SEED_PIKPOK_POSTS];
  const visiblePosts =
    tab === 'FOLLOWING'
      ? allPosts.filter((p) => following.includes(p.authorHandle))
      : allPosts;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCompressing(true);
    try {
      const tiny = await compressImageToTinyJpeg(file);
      setPreviewImg(tiny);
    } catch {
      // ignore invalid image
    } finally {
      setCompressing(false);
      e.target.value = '';
    }
  };

  return (
    <div className="flex-1 bg-slate-950 text-white flex flex-col overflow-hidden">
      {/* Header Tabs */}
      <div className="px-3 pt-2.5 pb-2 border-b border-white/10 bg-gradient-to-r from-fuchsia-950/60 via-slate-950 to-cyan-950/60 space-y-2 shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-fuchsia-400" />
            <span className="text-xs font-black tracking-wide">PikPok Lagos</span>
          </div>
          <span className="text-[10px] font-mono text-cyan-300">{following.length} Following</span>
        </div>
        <div className="grid grid-cols-3 gap-1 text-[10px] font-black">
          {(
            [
              { id: 'FOR_YOU', label: 'For You' },
              { id: 'FOLLOWING', label: 'Following' },
              { id: 'PLAYERS', label: `Players (${onlinePlayers.length})` },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`py-1 rounded-lg cursor-pointer ${
                tab === t.id ? 'bg-gradient-to-r from-fuchsia-500 to-cyan-500 text-white' : 'bg-white/5 text-slate-300'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Composer */}
      <div className="p-2.5 border-b border-white/10 bg-slate-900/70 space-y-2 shrink-0">
        <div className="flex items-center gap-1.5">
          <input
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            maxLength={140}
            placeholder="Drop a Lagos clip caption..."
            className="flex-1 px-2.5 py-1.5 rounded-xl bg-slate-950 border border-white/15 text-[11px] text-white placeholder:text-slate-500"
          />
          <input ref={fileRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            title="Upload compressed image (240px JPEG)"
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 cursor-pointer shrink-0"
          >
            <ImagePlus className="w-4 h-4" />
          </button>
          <button
            type="button"
            disabled={!caption.trim() && !previewImg}
            onClick={() => {
              if (!caption.trim() && !previewImg) return;
              soundEngine.playCoin();
              onCreatePost(caption.trim() || 'Lagos snap 📸', previewImg);
              setCaption('');
              setPreviewImg(undefined);
            }}
            className="p-2 rounded-xl bg-fuchsia-500 hover:bg-fuchsia-400 disabled:bg-slate-800 text-white cursor-pointer shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
        {compressing && <div className="text-[10px] text-cyan-300">Compressing image...</div>}
        {previewImg && (
          <div className="relative inline-block">
            <img src={previewImg} alt="Compressed snap" className="h-20 rounded-lg border border-cyan-400/40 object-cover" />
            <button
              type="button"
              onClick={() => setPreviewImg(undefined)}
              className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-rose-600 text-white text-[10px] font-black cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}
      </div>

      {/* Feed or Online Players */}
      <div className="flex-1 overflow-y-auto p-2.5 space-y-2.5">
        {tab === 'PLAYERS' ? (
          onlinePlayers.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-400">
              Connect to Online Multiplayer in Server Connect to follow live players!
            </div>
          ) : (
            onlinePlayers.map((p) => {
              const handle = `@${p.name.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`;
              const isFol = following.includes(handle);
              return (
                <div key={p.playerId} className="p-2.5 rounded-xl bg-slate-900 border border-white/10 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-black truncate">{p.name}</div>
                    <div className="text-[10px] text-slate-400 truncate">{handle} · {p.placeName || 'Lagos'}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleFollow(handle)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-black flex items-center gap-1 cursor-pointer shrink-0 ${
                      isFol ? 'bg-slate-800 text-emerald-300 border border-emerald-400/40' : 'bg-fuchsia-500 text-white'
                    }`}
                  >
                    {isFol ? <UserCheck className="w-3 h-3" /> : <UserPlus className="w-3 h-3" />}
                    <span>{isFol ? 'Following' : 'Follow'}</span>
                  </button>
                </div>
              );
            })
          )
        ) : visiblePosts.length === 0 ? (
          <div className="text-center py-8 text-xs text-slate-400">Follow creators to see their snaps here!</div>
        ) : (
          visiblePosts.map((post) => {
            const isFol = following.includes(post.authorHandle);
            const isMine = post.authorPhone === playerPhone && post.authorName === playerName;
            return (
              <div key={post.id} className="p-3 rounded-2xl bg-slate-900 border border-white/10 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-black truncate">{post.authorName}</div>
                    <div className="text-[10px] text-slate-400 truncate">{post.authorHandle} · {post.createdAt}</div>
                  </div>
                  {!isMine && (
                    <button
                      type="button"
                      onClick={() => onToggleFollow(post.authorHandle)}
                      className={`px-2 py-1 rounded-lg text-[9.5px] font-black cursor-pointer shrink-0 ${
                        isFol ? 'bg-slate-800 text-emerald-300' : 'bg-fuchsia-500 text-white'
                      }`}
                    >
                      {isFol ? 'Following' : '+ Follow'}
                    </button>
                  )}
                </div>
                {post.imageDataUrl && (
                  <img
                    src={post.imageDataUrl}
                    alt={post.caption}
                    className="w-full max-h-44 object-cover rounded-xl border border-white/10"
                  />
                )}
                <p className="text-[11px] text-slate-200 leading-snug">{post.caption}</p>
                <div className="flex items-center justify-between pt-1 border-t border-white/5">
                  <button
                    type="button"
                    onClick={() => {
                      soundEngine.playCoin();
                      onToggleLike(post.id);
                    }}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-black cursor-pointer ${
                      post.likedByMe ? 'bg-rose-500/20 text-rose-400' : 'bg-white/5 text-slate-300 hover:text-white'
                    }`}
                  >
                    <Heart className={`w-3.5 h-3.5 ${post.likedByMe ? 'fill-rose-500 text-rose-500' : ''}`} />
                    <span>{post.likes.toLocaleString()}</span>
                  </button>
                  <span className="text-[9px] font-mono text-slate-500">Compressed JPEG · PikPok</span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
