import { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from './store/useGameStore';
import { AVATARS } from './store/useGameStore';
import { Award, ShoppingBag, Gift, Settings, AlertTriangle } from 'lucide-react';
import confetti from 'canvas-confetti';
import { FloatingHearts } from './components/FloatingHearts';
import { playPop, playDing, playTada, playFever, playAnimalSound } from './utils/audio';

interface FloatingText {
  id: number;
  x: number;
  y: number;
  value: number;
}

function formatNumber(n: number): string {
  if (n >= 1e9) return (n / 1e9).toFixed(1) + 'B';
  if (n >= 1e6) return (n / 1e6).toFixed(1) + 'M';
  if (n >= 1e3) return (n / 1e3).toFixed(1) + 'K';
  return Math.floor(n).toLocaleString();
}

export default function App() {
  const { amor, cps, clickPower, click, tick, upgrades, buyUpgrade,
    feverTime, activateFever, resetGame,
    achievements, newAchievementId, clearNewAchievement,
    letters, newLetterId, clearNewLetter,
    offlineEarnings, claimOfflineEarnings,
    currentAvatar, setAvatar } = useGameStore() as any;

  const [activeTab, setActiveTab] = useState<'main' | 'shop' | 'letters' | 'achievements'>('main');
  const [shopFilter, setShopFilter] = useState<'animal' | 'dulce' | 'cuidado' | 'cita' | 'regalo'>('animal');
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);
  const [showSurprise, setShowSurprise] = useState(false);
  const [showAchievementPopup, setShowAchievementPopup] = useState(false);
  const [popupAchievement, setPopupAchievement] = useState<any>(null);
  const [selectedLetter, setSelectedLetter] = useState<any>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);
  const floatId = useRef(0);

  // Offline income
  useEffect(() => {
    const state = useGameStore.getState() as any;
    const now = Date.now();
    const secondsAway = Math.floor((now - (state.lastSaved || now)) / 1000);
    if (secondsAway > 5 && state.cps > 0) {
      const offlineGain = Math.min(secondsAway * state.cps, state.cps * 3600 * 24); // Cap at 24 hours
      state.setOfflineEarnings(offlineGain);
    }
  }, []);

  // Game loop
  useEffect(() => {
    const interval = setInterval(() => tick(1), 1000);
    return () => clearInterval(interval);
  }, [tick]);

  // Surprise event
  useEffect(() => {
    const interval = setInterval(() => {
      if (Math.random() > 0.65) setShowSurprise(true);
    }, 12000);
    return () => clearInterval(interval);
  }, []);

  // Achievement popup
  useEffect(() => {
    if (newAchievementId) {
      const ach = achievements[newAchievementId];
      if (ach) {
        setPopupAchievement(ach);
        setShowAchievementPopup(true);
        playDing();
        setTimeout(() => {
          setShowAchievementPopup(false);
          clearNewAchievement();
        }, 3000);
      }
    }
  }, [newAchievementId]);

  // New Letter unlocked popup
  useEffect(() => {
    if (newLetterId) {
      const letter = letters[newLetterId];
      if (letter) {
        setSelectedLetter(letter);
        playTada();
        confetti({
          particleCount: 150,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#f43f5e', '#fb7185', '#fda4af', '#fff1f2', '#fde047']
        });
        clearNewLetter();
      }
    }
  }, [newLetterId]);

  const handleClick = (e: React.TouchEvent | React.MouseEvent) => {
    click();
    playAnimalSound(currentAvatar);
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    let x: number, y: number;
    if ('touches' in e && e.touches.length > 0) {
      x = e.touches[0].clientX - rect.left;
      y = e.touches[0].clientY - rect.top;
    } else {
      x = (e as React.MouseEvent).clientX - rect.left;
      y = (e as React.MouseEvent).clientY - rect.top;
    }
    const id = ++floatId.current;
    const currentPower = feverTime > 0 ? clickPower * 5 : clickPower;
    setFloatingTexts(prev => [...prev, { id, x, y, value: currentPower }]);
    setTimeout(() => setFloatingTexts(prev => prev.filter(f => f.id !== id)), 1200);
  };

  const handleSurprise = () => {
    playFever();
    activateFever();
    setShowSurprise(false);
  };

  const unlockedCount = Object.values(achievements as Record<string, any>).filter((a: any) => a.unlocked).length;
  const totalCount = Object.keys(achievements).length;
  const filteredUpgrades = Object.values(upgrades as Record<string, any>).filter((u: any) => u.category === shopFilter);

  return (
    <div className="relative flex flex-col w-full min-h-screen max-w-md mx-auto bg-gradient-to-b from-rose-50 to-red-50 overflow-hidden select-none">
      <FloatingHearts />

      {/* Achievement popup */}
      <AnimatePresence>
        {showAchievementPopup && popupAchievement && (
          <motion.div
            initial={{ y: -100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -100, opacity: 0 }}
            className="fixed top-4 left-1/2 z-50 -translate-x-1/2 w-[90vw] max-w-sm bg-white rounded-2xl shadow-2xl border-2 border-yellow-200 p-4 flex items-center gap-3"
          >
            <div className="text-4xl">{popupAchievement.emoji}</div>
            <div>
              <p className="text-xs font-bold text-yellow-500 uppercase tracking-wide">¡Trofeo Desbloqueado!</p>
              <p className="font-black text-yellow-700">{popupAchievement.name}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Offline Earnings Modal */}
      <AnimatePresence>
        {offlineEarnings > 0 && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl relative text-center"
            >
              <h3 className="text-2xl font-black text-red-600 mb-2">¡Bienvenida de vuelta!</h3>
              <p className="text-sm text-gray-600 mb-4">Mientras no estabas, tus animales y mejoras siguieron trabajando y recolectaron:</p>
              <div className="text-4xl font-black text-red-500 mb-6 flex justify-center items-center gap-2">
                💕 {formatNumber(offlineEarnings)}
              </div>
              <button
                onClick={() => {
                  playDing();
                  claimOfflineEarnings();
                }}
                className="w-full py-4 rounded-xl bg-red-500 text-white font-bold hover:bg-red-600 transition-colors shadow-lg shadow-red-500/30 text-lg"
              >
                ¡Reclamar Amor!
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Selected Letter Modal */}
      <AnimatePresence>
        {selectedLetter && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.9, y: 20, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.9, y: 20, opacity: 0 }}
              className="bg-amber-50 rounded-2xl p-6 w-full max-w-sm shadow-2xl relative border-4 border-amber-200"
            >
              <button onClick={() => setSelectedLetter(null)} className="absolute top-2 right-4 text-amber-800/50 hover:text-amber-800 font-black text-3xl transition-colors">&times;</button>
              <h3 className="text-xl font-black text-amber-900 mb-4 border-b border-amber-200 pb-2 pr-6">💌 {selectedLetter.title}</h3>
              <p className="text-lg text-amber-950 font-medium italic leading-relaxed whitespace-pre-wrap">
                "{selectedLetter.secretMessage}"
              </p>
              <div className="mt-6 text-right text-sm font-bold text-amber-700/60">
                Para: Mi niña hermosa
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Avatar Picker Modal */}
      <AnimatePresence>
        {showAvatarPicker && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl relative"
            >
              <button onClick={() => setShowAvatarPicker(false)} className="absolute top-3 right-4 text-gray-400 hover:text-gray-700 font-black text-2xl">&times;</button>
              <h3 className="text-xl font-black text-red-800 mb-1">Elige tu Avatar</h3>
              <p className="text-xs text-rose-400 mb-5 font-medium">¿Con quién quieres jugar hoy? 💕</p>
              <div className="grid grid-cols-4 gap-3">
                {AVATARS.map((av) => (
                  <button
                    key={av.emoji}
                    onClick={() => {
                      setAvatar(av.emoji);
                      playAnimalSound(av.emoji);
                      setShowAvatarPicker(false);
                    }}
                    className={`flex flex-col items-center gap-1 p-3 rounded-2xl border-2 transition-all ${
                      currentAvatar === av.emoji
                        ? 'border-red-400 bg-red-50 scale-110 shadow-md'
                        : 'border-gray-100 hover:border-rose-200 hover:bg-rose-50'
                    }`}
                  >
                    <span className="text-3xl leading-none">{av.emoji}</span>
                    <span className="text-[10px] font-bold text-gray-500">{av.name}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Settings Modal */}
      <AnimatePresence>
        {showSettings && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl relative"
            >
              <h3 className="text-xl font-black text-red-800 mb-4 flex items-center gap-2">
                <Settings className="w-6 h-6 text-red-500" /> Ajustes
              </h3>
              <p className="text-sm text-gray-600 mb-6">Si reinicias el progreso, empezarás desde cero (ideal para probar y luego dárselo de regalo 🎁).</p>
              
              <div className="flex gap-3">
                <button
                  onClick={() => setShowSettings(false)}
                  className="flex-1 py-3 rounded-xl bg-gray-100 text-gray-700 font-bold hover:bg-gray-200 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={() => {
                    resetGame();
                    setShowSettings(false);
                  }}
                  className="flex-1 py-3 rounded-xl bg-red-100 text-red-600 font-bold hover:bg-red-200 transition-colors flex items-center justify-center gap-2"
                >
                  <AlertTriangle className="w-4 h-4" /> Reiniciar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Surprise Gift */}
      <AnimatePresence>
        {showSurprise && (
          <motion.button
            initial={{ scale: 0, rotate: -20 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0 }}
            onClick={handleSurprise}
            className="fixed top-20 right-4 z-40 bg-yellow-300 border-4 border-white rounded-full p-4 shadow-2xl"
          >
            <Gift className="w-8 h-8 text-yellow-800" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-rose-100 px-5 py-3 flex items-center justify-between shadow-sm">
        <div>
          <div className="text-2xl font-black text-red-700 flex items-center gap-1">
            ❤️ <span>{formatNumber(amor)}</span>
          </div>
          <div className="text-xs text-rose-400 font-semibold">{formatNumber(cps)} Amor/seg • {formatNumber(feverTime > 0 ? clickPower * 5 : clickPower)}/clic</div>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-rose-100 text-rose-600 px-3 py-1.5 rounded-full text-sm font-bold flex items-center gap-1">
            <Award className="w-4 h-4" /> {unlockedCount}/{totalCount}
          </div>
          <button onClick={() => setShowSettings(true)} className="p-2 text-rose-400 hover:text-rose-600 bg-rose-50 rounded-full transition-colors">
            <Settings className="w-5 h-5" />
          </button>
          <button onClick={() => setShowAvatarPicker(true)} className="p-2 text-rose-400 hover:text-rose-600 bg-rose-50 rounded-full transition-colors text-lg leading-none">
            {currentAvatar}
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto pb-24">

        {/* MAIN TAB */}
        {activeTab === 'main' && (
          <div className="flex flex-col items-center py-8 px-4">
            <motion.h2
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-xl font-black text-red-400 mb-1"
            >¡Toca a {currentAvatar}! {currentAvatar === '🐧' ? '' : ''}</motion.h2>
            <p className="text-sm text-rose-300 mb-8 font-medium">¡Dale amor y desbloquea sorpresas!</p>

            {/* Fever Mode indicator */}
            <AnimatePresence>
              {feverTime > 0 && (
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  className="mb-6 bg-gradient-to-r from-red-500 to-rose-400 text-white px-6 py-2 rounded-full font-black text-lg shadow-lg shadow-red-500/30 flex items-center gap-2 animate-pulse"
                >
                  🔥 FIEBRE DE AMOR x5 ({Math.ceil(feverTime)}s)
                </motion.div>
              )}
            </AnimatePresence>

            {/* Penguin click button */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              animate={{ y: [0, -10, 0] }}
              transition={{ y: { duration: 2, repeat: Infinity, ease: "easeInOut" } }}
              whileTap={{ scale: 0.85, rotate: [-5, 5, -5, 0] }}
              onClick={handleClick}
              onTouchStart={handleClick}
              className={`relative w-52 h-52 bg-white rounded-full border-4 border-rose-100 flex items-center justify-center transition-shadow ${feverTime > 0 ? 'shadow-[0_0_60px_rgba(244,63,94,0.8)] border-red-400' : 'shadow-[0_20px_60px_-12px_rgba(244,63,94,0.35)] active:shadow-[0_10px_30px_-6px_rgba(244,63,94,0.5)]'}`}
              style={{ touchAction: 'manipulation' }}
            >
              <span className="text-9xl pointer-events-none leading-none">{currentAvatar}</span>

              {/* Floating texts */}
              {floatingTexts.map(ft => (
                <motion.div
                  key={ft.id}
                  initial={{ opacity: 1, y: 0, x: ft.x - 40 }}
                  animate={{ opacity: 0, y: -70 }}
                  transition={{ duration: 1.1 }}
                  className="absolute text-red-500 font-black text-xl pointer-events-none"
                  style={{ top: ft.y - 20, left: 0 }}
                >
                  +{formatNumber(ft.value)} 💕
                </motion.div>
              ))}
            </motion.button>

            {/* Owned animals showcase */}
            {Object.values(upgrades as Record<string, any>).filter((u: any) => u.category === 'animal' && u.count > 0).length > 0 && (
              <div className="mt-8 w-full">
                <p className="text-xs font-bold text-rose-300 text-center mb-3 uppercase tracking-wide">Manada de Liam ❤️</p>
                <div className="flex flex-wrap justify-center gap-2">
                  {Object.values(upgrades as Record<string, any>)
                    .filter((u: any) => u.category === 'animal' && u.count > 0)
                    .map((u: any) => (
                      <motion.div
                        key={u.id}
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="flex items-center gap-1 bg-white border border-rose-200 rounded-full px-3 py-1 text-sm shadow-sm"
                      >
                        <span>{u.emoji}</span>
                        <span className="font-bold text-rose-700 text-xs">{u.count}</span>
                      </motion.div>
                    ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* SHOP TAB */}
        {activeTab === 'shop' && (
          <div className="px-4 py-4">
            <h2 className="text-xl font-black text-red-400 text-center mb-4 flex items-center justify-center gap-2">
              <ShoppingBag className="w-5 h-5" /> Tienda
            </h2>

            {/* Category filter */}
            <div className="flex flex-wrap gap-2 mb-4 bg-rose-100 rounded-2xl p-2 justify-center">
              {(['animal', 'dulce', 'cuidado', 'cita', 'regalo'] as const).map(cat => (
                <button
                  key={cat}
                  onClick={() => setShopFilter(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition-all ${shopFilter === cat ? 'bg-white text-red-600 shadow-sm' : 'text-rose-500 hover:text-rose-700'}`}
                >
                  {cat === 'animal' ? '🐾 Animales' : cat === 'dulce' ? '🍬 Dulces' : cat === 'cuidado' ? '💆 Cuidado' : cat === 'cita' ? '🗺️ Citas' : '🎁 Regalos'}
                </button>
              ))}
            </div>

            <div className="flex flex-col gap-3">
              {filteredUpgrades.map((upgrade: any) => {
                const cost = Math.floor(upgrade.baseCost * Math.pow(upgrade.costMultiplier, upgrade.count));
                const canAfford = amor >= cost;
                return (
                  <motion.button
                    key={upgrade.id}
                    whileTap={canAfford ? { scale: 0.97 } : {}}
                    onClick={() => {
                      buyUpgrade(upgrade.id);
                      playDing();
                    }}
                    disabled={!canAfford}
                    className={`w-full text-left p-4 rounded-2xl flex items-center gap-4 border-2 transition-all ${canAfford
                        ? 'bg-white border-rose-200 hover:border-red-300 shadow-sm active:shadow-none'
                        : 'bg-gray-50 border-gray-100 opacity-55'
                      }`}
                  >
                    <div className={`w-14 h-14 flex-shrink-0 rounded-2xl flex items-center justify-center text-3xl ${canAfford ? 'bg-rose-50' : 'bg-gray-100'}`}>
                      {upgrade.emoji}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-black text-red-800 truncate">{upgrade.name}</div>
                      <div className="text-xs text-gray-500">{upgrade.description}</div>
                      <div className={`text-sm font-bold mt-1 ${canAfford ? 'text-red-500' : 'text-gray-400'}`}>
                        {formatNumber(cost)} Amor
                      </div>
                    </div>
                    {upgrade.count > 0 && (
                      <div className="bg-red-100 text-red-600 text-xs font-black rounded-full w-7 h-7 flex items-center justify-center flex-shrink-0">
                        {upgrade.count}
                      </div>
                    )}
                  </motion.button>
                );
              })}
            </div>
          </div>
        )}

        {/* LETTERS TAB */}
        {activeTab === 'letters' && (
          <div className="px-4 py-4">
            <h2 className="text-xl font-black text-red-400 text-center mb-1 flex items-center justify-center gap-2">
              💌 Cartas Secretas
            </h2>
            <p className="text-xs text-center text-rose-300 mb-6 font-medium">Reúne amor total para abrir los sobres</p>

            <div className="grid grid-cols-2 gap-3">
              {Object.values(letters as Record<string, any>).sort((a: any, b: any) => a.requiredAmor - b.requiredAmor).map((letter: any) => (
                <motion.div
                  key={letter.id}
                  onClick={() => {
                    if (letter.unlocked) {
                      playPop();
                      setSelectedLetter(letter);
                    }
                  }}
                  className={`rounded-2xl p-4 flex flex-col items-center justify-center text-center border-2 transition-transform ${letter.unlocked ? 'bg-white border-red-200 shadow-sm hover:scale-105 cursor-pointer active:scale-95' : 'bg-rose-50/50 border-dashed border-rose-200 opacity-60'}`}
                >
                  <div className="text-4xl mb-2">{letter.unlocked ? '📬' : '🔒'}</div>
                  <div className="font-bold text-sm text-red-800 mb-1 leading-tight">{letter.unlocked ? letter.title : 'Carta Cerrada'}</div>
                  {!letter.unlocked && (
                    <div className="text-[10px] text-rose-400 font-bold mt-1 uppercase">Req: {formatNumber(letter.requiredAmor)} 💕</div>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* ACHIEVEMENTS TAB */}
        {activeTab === 'achievements' && (
          <div className="px-4 py-4">
            <h2 className="text-xl font-black text-red-400 text-center mb-1 flex items-center justify-center gap-2">
              <Award className="w-5 h-5" /> Trofeos
            </h2>
            <p className="text-xs text-center text-rose-300 mb-4 font-medium">Completa retos en el juego</p>

            <div className="flex flex-col gap-3">
              {Object.values(achievements as Record<string, any>).map((ach: any) => (
                <motion.div
                  key={ach.id}
                  layout
                  className={`rounded-2xl border-2 overflow-hidden ${ach.unlocked ? 'bg-white border-yellow-200 shadow-sm' : 'bg-gray-50 border-dashed border-gray-200'}`}
                >
                  <div className="p-4 flex items-center gap-3">
                    <div className={`text-3xl flex-shrink-0 ${!ach.unlocked ? 'grayscale opacity-40' : ''}`}>
                      {ach.unlocked ? ach.emoji : '🔒'}
                    </div>
                    <div className="flex-1">
                      <p className={`font-black text-sm ${ach.unlocked ? 'text-yellow-700' : 'text-gray-400'}`}>
                        {ach.unlocked ? ach.name : '???'}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">{ach.conditionDescription}</p>
                    </div>
                    {ach.unlocked && <Award className="w-6 h-6 text-yellow-400" />}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md px-4 pb-4 pt-2 bg-gradient-to-t from-rose-50 via-rose-50/90 to-transparent z-20">
        <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgba(0,0,0,0.12)] border border-rose-100 flex overflow-hidden">
          <button
            onClick={() => setActiveTab('main')}
            className={`flex-1 py-3 flex flex-col items-center gap-1 transition-colors text-[10px] uppercase font-black tracking-wider ${activeTab === 'main' ? 'bg-red-500 text-white' : 'text-gray-400 hover:bg-rose-50'}`}
          >
            <span className="text-xl leading-none">🐧</span>
            <span>Liam</span>
          </button>
          <button
            onClick={() => setActiveTab('shop')}
            className={`flex-1 py-3 flex flex-col items-center gap-1 transition-colors text-[10px] uppercase font-black tracking-wider ${activeTab === 'shop' ? 'bg-red-500 text-white' : 'text-gray-400 hover:bg-rose-50'}`}
          >
            <ShoppingBag className="w-5 h-5" />
            <span>Tienda</span>
          </button>
          <button
            onClick={() => setActiveTab('letters')}
            className={`flex-1 py-3 flex flex-col items-center gap-1 transition-colors text-[10px] uppercase font-black tracking-wider ${activeTab === 'letters' ? 'bg-red-500 text-white' : 'text-gray-400 hover:bg-rose-50'}`}
          >
            <span className="text-xl leading-none">💌</span>
            <span>Cartas</span>
          </button>
          <button
            onClick={() => setActiveTab('achievements')}
            className={`flex-1 py-3 flex flex-col items-center gap-1 transition-colors text-[10px] uppercase font-black tracking-wider ${activeTab === 'achievements' ? 'bg-red-500 text-white' : 'text-gray-400 hover:bg-rose-50'}`}
          >
            <Award className="w-5 h-5" />
            <span>Trofeos</span>
          </button>
        </div>
      </div>
    </div>
  );
}
