import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type UpgradeCategory = 'animal' | 'dulce' | 'cuidado' | 'cita' | 'regalo';

export interface Upgrade {
  id: string;
  name: string;
  description: string;
  baseCost: number;
  costMultiplier: number;
  cpsIncrease?: number;
  clickPowerIncrease?: number;
  count: number;
  emoji: string;
  category: UpgradeCategory;
}

export interface Achievement {
  id: string;
  name: string;
  conditionDescription: string;
  unlocked: boolean;
  unlockedAt?: number;
  emoji: string;
}

export interface Letter {
  id: string;
  requiredAmor: number;
  title: string;
  secretMessage: string;
  unlocked: boolean;
}

interface GameState {
  amor: number;
  totalAmor: number;
  clickPower: number;
  cps: number;
  lastSaved: number;
  upgrades: Record<string, Upgrade>;
  achievements: Record<string, Achievement>;
  letters: Record<string, Letter>;
  newAchievementId: string | null;
  newLetterId: string | null;
  feverTime: number;
  offlineEarnings: number;
  totalClicks: number;
  totalSurprises: number;
  currentAvatar: string;

  click: () => void;
  tick: (seconds: number) => void;
  buyUpgrade: (id: string) => void;
  checkAchievements: () => void;
  claimSurprise: (amount: number) => void;
  activateFever: () => void;
  clearNewAchievement: () => void;
  clearNewLetter: () => void;
  setOfflineEarnings: (amount: number) => void;
  claimOfflineEarnings: () => void;
  setAvatar: (avatar: string) => void;
  resetGame: () => void;
}

export const AVATARS = [
  { emoji: '🐧', name: 'Liam' },
  { emoji: '🐶', name: 'Perrito' },
  { emoji: '🐱', name: 'Gatito' },
  { emoji: '🐼', name: 'Panda' },
  { emoji: '🐻', name: 'Osito' },
  { emoji: '🐰', name: 'Conejito' },
  { emoji: '🦊', name: 'Zorrito' },
  { emoji: '🐸', name: 'Ranita' },
  { emoji: '🐨', name: 'Koala' },
  { emoji: '🦆', name: 'Patito' },
  { emoji: '🦋', name: 'Mariposa' },
  { emoji: '🐮', name: 'Vaquita' },
];

const initialUpgrades: Record<string, Upgrade> = {
  // Dulces (Mostly early game CPS)
  'chocolate': { id: 'chocolate', name: 'Barrita de Chocolate', description: '+2 Amor/clic', baseCost: 50, costMultiplier: 1.5, clickPowerIncrease: 2, count: 0, emoji: '🍫', category: 'dulce' },
  'gomitas': { id: 'gomitas', name: 'Bolsita de Gomitas', description: '5 Amor/seg', baseCost: 200, costMultiplier: 1.25, cpsIncrease: 5, count: 0, emoji: '🍬', category: 'dulce' },
  'helado': { id: 'helado', name: 'Helado de Fresa', description: '20 Amor/seg', baseCost: 1500, costMultiplier: 1.25, cpsIncrease: 20, count: 0, emoji: '🍦', category: 'dulce' },
  'donut': { id: 'donut', name: 'Donut Rosado', description: '80 Amor/seg', baseCost: 8000, costMultiplier: 1.25, cpsIncrease: 80, count: 0, emoji: '🍩', category: 'dulce' },
  'pastel': { id: 'pastel', name: 'Pastel de Cumpleaños', description: '300 Amor/seg', baseCost: 40000, costMultiplier: 1.25, cpsIncrease: 300, count: 0, emoji: '🎂', category: 'dulce' },
  'macaron': { id: 'macaron', name: 'Macarons Mágicos', description: '1,500 Amor/seg', baseCost: 250000, costMultiplier: 1.25, cpsIncrease: 1500, count: 0, emoji: '🫐', category: 'dulce' },
  'cascada-chocolate': { id: 'cascada-chocolate', name: 'Cascada de Chocolate', description: '10,000 Amor/seg', baseCost: 2000000, costMultiplier: 1.25, cpsIncrease: 10000, count: 0, emoji: '⛲', category: 'dulce' },

  // Animales (Potenciadores de Clic)
  'gato': { id: 'gato', name: 'Gatito Naranja', description: '+15 Amor/clic', baseCost: 1000, costMultiplier: 1.6, clickPowerIncrease: 15, count: 0, emoji: '🐱', category: 'animal' },
  'conejo': { id: 'conejo', name: 'Conejito Blanco', description: '+50 Amor/clic', baseCost: 5000, costMultiplier: 1.6, clickPowerIncrease: 50, count: 0, emoji: '🐰', category: 'animal' },
  'lola': { id: 'lola', name: 'Lola (Nuestra Hija) 🩷', description: '+300 Amor/clic', baseCost: 40000, costMultiplier: 1.6, clickPowerIncrease: 300, count: 0, emoji: '🎀', category: 'animal' },
  'pinguino-amigo': { id: 'pinguino-amigo', name: 'Amigo de Liam', description: '+1,500 Amor/clic', baseCost: 300000, costMultiplier: 1.6, clickPowerIncrease: 1500, count: 0, emoji: '🐧', category: 'animal' },
  'capibara': { id: 'capibara', name: 'Capibara Relajado', description: '+10,000 Amor/clic', baseCost: 3000000, costMultiplier: 1.6, clickPowerIncrease: 10000, count: 0, emoji: '🦫', category: 'animal' },
  'unicornio': { id: 'unicornio', name: 'Unicornio Mágico', description: '+80,000 Amor/clic', baseCost: 35000000, costMultiplier: 1.65, clickPowerIncrease: 80000, count: 0, emoji: '🦄', category: 'animal' },
  'dragon': { id: 'dragon', name: 'Dragón Guardián', description: '+500,000 Amor/clic', baseCost: 500000000, costMultiplier: 1.7, clickPowerIncrease: 500000, count: 0, emoji: '🐉', category: 'animal' },

  // Cuidado Personal (Mid-game CPS)
  'mascarilla': { id: 'mascarilla', name: 'Mascarilla Relajante', description: '500 Amor/seg', baseCost: 15000, costMultiplier: 1.25, cpsIncrease: 500, count: 0, emoji: '💆‍♀️', category: 'cuidado' },
  'spa': { id: 'spa', name: 'Día de Spa', description: '3,000 Amor/seg', baseCost: 120000, costMultiplier: 1.25, cpsIncrease: 3000, count: 0, emoji: '🛁', category: 'cuidado' },
  'perfume': { id: 'perfume', name: 'Perfume Caro', description: '15,000 Amor/seg', baseCost: 800000, costMultiplier: 1.25, cpsIncrease: 15000, count: 0, emoji: '🌹', category: 'cuidado' },
  'masaje': { id: 'masaje', name: 'Masaje Completo', description: '80,000 Amor/seg', baseCost: 5000000, costMultiplier: 1.25, cpsIncrease: 80000, count: 0, emoji: '💆‍♂️', category: 'cuidado' },

  // Citas (Late Game CPS)
  'cine': { id: 'cine', name: 'Cita en el Cine', description: '500,000 Amor/seg', baseCost: 50000000, costMultiplier: 1.3, cpsIncrease: 500000, count: 0, emoji: '🍿', category: 'cita' },
  'playa': { id: 'playa', name: 'Viaje a la Playa', description: '3,000,000 Amor/seg', baseCost: 400000000, costMultiplier: 1.3, cpsIncrease: 3000000, count: 0, emoji: '🏖️', category: 'cita' },
  'cena-romantica': { id: 'cena-romantica', name: 'Cena de Lujo', description: '15,000,000 Amor/seg', baseCost: 2500000000, costMultiplier: 1.3, cpsIncrease: 15000000, count: 0, emoji: '🍷', category: 'cita' },
  'viaje-paris': { id: 'viaje-paris', name: 'Viaje a París', description: '100 Millones Amor/seg', baseCost: 20000000000, costMultiplier: 1.35, cpsIncrease: 100000000, count: 0, emoji: '🗼', category: 'cita' },

  // Regalos Especiales (End Game / Ultra Expensive)
  'rosas': { id: 'rosas', name: '1000 Rosas Rojas', description: '+2 Millones Amor/clic', baseCost: 80000000, costMultiplier: 1.7, clickPowerIncrease: 2000000, count: 0, emoji: '💐', category: 'regalo' },
  'peluche-gigante': { id: 'peluche-gigante', name: 'Peluche Gigante', description: '+15 Millones Amor/clic', baseCost: 800000000, costMultiplier: 1.7, clickPowerIncrease: 15000000, count: 0, emoji: '🧸', category: 'regalo' },
  'joyas': { id: 'joyas', name: 'Collar de Diamantes', description: '500 Millones Amor/seg', baseCost: 150000000000, costMultiplier: 1.4, cpsIncrease: 500000000, count: 0, emoji: '💎', category: 'regalo' },
  'casa': { id: 'casa', name: 'Nuestra Propia Casa', description: '5 Billones Amor/seg', baseCost: 2000000000000, costMultiplier: 1.5, cpsIncrease: 5000000000, count: 0, emoji: '🏡', category: 'regalo' },
  'anillo-promesa': { id: 'anillo-promesa', name: 'Anillo de Promesa', description: '+100 Billones Amor/clic', baseCost: 50000000000000, costMultiplier: 2.0, clickPowerIncrease: 100000000000, count: 0, emoji: '💍', category: 'regalo' },
};

const initialAchievements: Record<string, Achievement> = {
  'primer-click': { id: 'primer-click', name: 'Hola Liam', conditionDescription: 'Acaricia a Liam por primera vez.', unlocked: false, emoji: '👋' },
  '100-clics': { id: '100-clics', name: 'Dedo Inquieto', conditionDescription: 'Haz 100 clics en total.', unlocked: false, emoji: '👆' },
  '1000-clics': { id: '1000-clics', name: 'Dedos de Acero', conditionDescription: 'Haz 1,000 clics en total.', unlocked: false, emoji: '🦾' },
  '10000-clics': { id: '10000-clics', name: 'Máquina de Tocar', conditionDescription: 'Haz 10,000 clics en total.', unlocked: false, emoji: '⚡' },
  'primer-compra': { id: 'primer-compra', name: 'Compradora', conditionDescription: 'Compra tu primera mejora.', unlocked: false, emoji: '🛍️' },
  '50-mejoras': { id: '50-mejoras', name: 'Adicta a las Compras', conditionDescription: 'Compra 50 mejoras en total.', unlocked: false, emoji: '🛒' },
  '100-mejoras': { id: '100-mejoras', name: 'Dueña del Centro Comercial', conditionDescription: 'Compra 100 mejoras en total.', unlocked: false, emoji: '🏢' },
  'primer-animal': { id: 'primer-animal', name: 'Amante de los Animales', conditionDescription: 'Compra tu primer animal.', unlocked: false, emoji: '🐾' },
  'zoologico': { id: 'zoologico', name: 'Zoológico Propio', conditionDescription: 'Ten al menos 10 animales en total.', unlocked: false, emoji: '🦁' },
  'cazador-sorpresas': { id: 'cazador-sorpresas', name: 'Cazadora de Regalos', conditionDescription: 'Abre 5 regalos sorpresa.', unlocked: false, emoji: '🎁' },
  'maestra-sorpresas': { id: 'maestra-sorpresas', name: 'Maestra de las Sorpresas', conditionDescription: 'Abre 25 regalos sorpresa.', unlocked: false, emoji: '🎊' },
  'millonaria': { id: 'millonaria', name: 'Millonaria', conditionDescription: 'Consigue 1 Millón de puntos de amor en total.', unlocked: false, emoji: '💰' },
  'billonaria': { id: 'billonaria', name: 'Billonaria', conditionDescription: 'Consigue 1 Billón de puntos de amor en total.', unlocked: false, emoji: '🏦' },
  'viajera': { id: 'viajera', name: 'Trotamundos', conditionDescription: 'Desbloquea el Viaje a París.', unlocked: false, emoji: '✈️' },
  'futuro': { id: 'futuro', name: 'Pensando en el Futuro', conditionDescription: 'Desbloquea Nuestra Propia Casa.', unlocked: false, emoji: '🔑' },
};

const initialLetters: Record<string, Letter> = {
  'carta-1': { id: 'carta-1', requiredAmor: 1, title: 'El Comienzo', secretMessage: 'Así como este primer clic, tú también llegaste a mi vida y lo cambió todo. Te amo, Nicole.', unlocked: false },
  'carta-2': { id: 'carta-2', requiredAmor: 1000, title: 'Amor Creciente', secretMessage: '1000 punticos de amor. Cada día junto a ti mi amor crece más y más. Mi bebé hermosa.', unlocked: false },
  'carta-3': { id: 'carta-3', requiredAmor: 2411, title: '24 de Noviembre', secretMessage: 'El 24 de noviembre de 2025 fue el día más bonito de mi vida. Gracias por ser mía, Nicole.', unlocked: false },
  'carta-4': { id: 'carta-4', requiredAmor: 6363, title: 'Nuestro Número', secretMessage: 'El 63 no es solo un número. Es nuestro número. C + N = ❤️', unlocked: false },
  'carta-5': { id: 'carta-5', requiredAmor: 50000, title: 'Aquel Primer Beso', secretMessage: 'Nunca voy a olvidar esas 3 semanas súper nervioso aprendiendo a besarte bien y cuando te di en la barbilla. Todo valió la pena por ti, mi bebé.', unlocked: false },
  'carta-6': { id: 'carta-6', requiredAmor: 500000, title: 'Medio Millón', secretMessage: 'Medio millón de puntos. Eres tan especial, mi enanita pechocha. Siempre vas por más y me enamoras más.', unlocked: false },
  'carta-7': { id: 'carta-7', requiredAmor: 5000000, title: 'Un Océano', secretMessage: 'Si el amor fuera agua, yo tendría un océano entero para ti. Mi amorcito, mi todo. Mi unirvesoo.', unlocked: false },
  'carta-8': { id: 'carta-8', requiredAmor: 100000000, title: 'Cien Millones', secretMessage: 'Ya tienes un imperio construido de amor. Y yo soy el súbdito más feliz del mundo. Te amo Nicole.', unlocked: false },
  'carta-9': { id: 'carta-9', requiredAmor: 10000000000, title: 'Infinito', secretMessage: 'Diez billones... el juego se va quedando sin números, pero mi amor por ti nunca terminará. Te amo para toda la vida.', unlocked: false },
};

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      amor: 0,
      totalAmor: 0,
      clickPower: 1,
      cps: 0,
      lastSaved: Date.now(),
      upgrades: initialUpgrades,
      achievements: initialAchievements,
      letters: initialLetters,
      newAchievementId: null,
      newLetterId: null,
      currentAvatar: '🐧',
      totalClicks: 0,
      totalSurprises: 0,
      feverTime: 0,
      offlineEarnings: 0,

      click: () => {
        set((state) => {
          const power = state.feverTime > 0 ? state.clickPower * 5 : state.clickPower;
          return {
            amor: state.amor + power,
            totalAmor: state.totalAmor + power,
            totalClicks: state.totalClicks + 1,
          };
        });
        get().checkAchievements();
      },

      tick: (seconds: number) => {
        set((state) => {
          const earned = state.cps * seconds;
          const newFever = Math.max(0, state.feverTime - seconds);
          if (earned === 0 && newFever === state.feverTime) return state;
          return {
            amor: state.amor + earned,
            totalAmor: state.totalAmor + earned,
            lastSaved: Date.now(),
            feverTime: newFever,
          };
        });
        get().checkAchievements();
      },

      buyUpgrade: (id: string) => {
        set((state) => {
          const upgrade = state.upgrades[id];
          if (!upgrade) return state;
          const cost = Math.floor(upgrade.baseCost * Math.pow(upgrade.costMultiplier, upgrade.count));
          if (state.amor < cost) return state;
          return {
            amor: state.amor - cost,
            clickPower: upgrade.clickPowerIncrease ? state.clickPower + upgrade.clickPowerIncrease : state.clickPower,
            cps: upgrade.cpsIncrease ? state.cps + upgrade.cpsIncrease : state.cps,
            upgrades: { ...state.upgrades, [id]: { ...upgrade, count: upgrade.count + 1 } },
          };
        });
        get().checkAchievements();
      },

      claimSurprise: (amount: number) => {
        set((state) => ({
          amor: state.amor + amount,
          totalAmor: state.totalAmor + amount,
          totalSurprises: state.totalSurprises + 1,
        }));
        get().checkAchievements();
      },

      activateFever: () => {
        set((state) => ({
          feverTime: 10,
          totalSurprises: state.totalSurprises + 1,
        }));
        get().checkAchievements();
      },

      clearNewAchievement: () => set({ newAchievementId: null }),
      clearNewLetter: () => set({ newLetterId: null }),
      
      setOfflineEarnings: (amount: number) => set({ offlineEarnings: amount }),
      
      claimOfflineEarnings: () => set((state) => {
        const earnings = state.offlineEarnings;
        if (earnings <= 0) return state;
        return {
          amor: state.amor + earnings,
          totalAmor: state.totalAmor + earnings,
          offlineEarnings: 0,
        };
      }),

      setAvatar: (avatar: string) => set({ currentAvatar: avatar }),

      resetGame: () => {
        set({
          amor: 0,
          totalAmor: 0,
          clickPower: 1,
          cps: 0,
          lastSaved: Date.now(),
          upgrades: initialUpgrades,
          achievements: initialAchievements,
          letters: initialLetters,
          newAchievementId: null,
          newLetterId: null,
          totalClicks: 0,
          totalSurprises: 0,
          feverTime: 0,
          offlineEarnings: 0,
          currentAvatar: '🐧',
        });
      },

      checkAchievements: () => {
        set((state) => {
          let updated = false;
          
          // Check Achievements
          const newAchievements = { ...state.achievements };
          let newAchievementId = state.newAchievementId;
          const totalUpgradesBought = Object.values(state.upgrades).reduce((acc, u) => acc + u.count, 0);
          const totalAnimals = Object.values(state.upgrades).filter(u => u.category === 'animal').reduce((acc, u) => acc + u.count, 0);

          const unlockAch = (id: string) => {
            if (newAchievements[id] && !newAchievements[id].unlocked) {
              newAchievements[id] = { ...newAchievements[id], unlocked: true, unlockedAt: Date.now() };
              newAchievementId = id;
              updated = true;
            }
          };

          if (state.totalClicks >= 1) unlockAch('primer-click');
          if (state.totalClicks >= 100) unlockAch('100-clics');
          if (state.totalClicks >= 1000) unlockAch('1000-clics');
          if (state.totalClicks >= 10000) unlockAch('10000-clics');
          if (totalUpgradesBought >= 1) unlockAch('primer-compra');
          if (totalUpgradesBought >= 50) unlockAch('50-mejoras');
          if (totalUpgradesBought >= 100) unlockAch('100-mejoras');
          if (totalAnimals >= 1) unlockAch('primer-animal');
          if (totalAnimals >= 10) unlockAch('zoologico');
          if (state.totalSurprises >= 5) unlockAch('cazador-sorpresas');
          if (state.totalSurprises >= 25) unlockAch('maestra-sorpresas');
          if (state.totalAmor >= 1000000) unlockAch('millonaria');
          if (state.totalAmor >= 1000000000) unlockAch('billonaria');
          if (state.upgrades['viaje-paris']?.count >= 1) unlockAch('viajera');
          if (state.upgrades['casa']?.count >= 1) unlockAch('futuro');

          // Check Letters
          const newLetters = { ...state.letters };
          let newLetterId = state.newLetterId;
          
          Object.values(newLetters).forEach(letter => {
            if (!letter.unlocked && state.totalAmor >= letter.requiredAmor) {
              newLetters[letter.id] = { ...letter, unlocked: true };
              newLetterId = letter.id;
              updated = true;
            }
          });

          if (updated) {
            return { 
              achievements: newAchievements, 
              newAchievementId,
              letters: newLetters,
              newLetterId
            };
          }
          return state;
        });
      },
    }),
    {
      name: 'liam-nicole-game-v3', // Changed version to clear old save structures
      partialize: (state) => ({
        amor: state.amor,
        totalAmor: state.totalAmor,
        clickPower: state.clickPower,
        cps: state.cps,
        lastSaved: state.lastSaved,
        upgrades: state.upgrades,
        achievements: state.achievements,
        letters: state.letters,
        totalClicks: state.totalClicks,
        totalSurprises: state.totalSurprises,
        currentAvatar: state.currentAvatar,
      }),
    }
  )
);

