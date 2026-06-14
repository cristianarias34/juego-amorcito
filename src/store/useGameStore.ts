import { create } from 'zustand';
import { persist } from 'zustand/middleware';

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
  category: 'animal' | 'dulce' | 'cuidado';
}

export interface Achievement {
  id: string;
  name: string;
  conditionDescription: string;
  secretMessage: string;
  unlocked: boolean;
  unlockedAt?: number;
  emoji: string;
}

interface GameState {
  amor: number;
  totalAmor: number;
  clickPower: number;
  cps: number;
  lastSaved: number;
  upgrades: Record<string, Upgrade>;
  achievements: Record<string, Achievement>;
  newAchievementId: string | null;
  feverTime: number;

  click: () => void;
  tick: (seconds: number) => void;
  buyUpgrade: (id: string) => void;
  checkAchievements: () => void;
  claimSurprise: (amount: number) => void;
  activateFever: () => void;
  clearNewAchievement: () => void;
  resetGame: () => void;
}

const initialUpgrades: Record<string, Upgrade> = {
  // Dulces
  'chocolate': { id: 'chocolate', name: 'Barrita de Chocolate', description: '+2 Amor/clic', baseCost: 50, costMultiplier: 1.4, clickPowerIncrease: 2, count: 0, emoji: '🍫', category: 'dulce' },
  'gomitas': { id: 'gomitas', name: 'Bolsita de Gomitas', description: '5 Amor/seg', baseCost: 150, costMultiplier: 1.15, cpsIncrease: 5, count: 0, emoji: '🍬', category: 'dulce' },
  'helado': { id: 'helado', name: 'Helado de Fresa', description: '15 Amor/seg', baseCost: 800, costMultiplier: 1.15, cpsIncrease: 15, count: 0, emoji: '🍦', category: 'dulce' },
  'donut': { id: 'donut', name: 'Donut Rosado', description: '50 Amor/seg', baseCost: 3000, costMultiplier: 1.15, cpsIncrease: 50, count: 0, emoji: '🍩', category: 'dulce' },
  'pastel': { id: 'pastel', name: 'Pastelito de Cumpleaños', description: '200 Amor/seg', baseCost: 15000, costMultiplier: 1.15, cpsIncrease: 200, count: 0, emoji: '🎂', category: 'dulce' },
  'macaron': { id: 'macaron', name: 'Macarons Franceses', description: '1,000 Amor/seg', baseCost: 80000, costMultiplier: 1.15, cpsIncrease: 1000, count: 0, emoji: '🫐', category: 'dulce' },

  // Animales (potenciadores de clic)
  'gato': { id: 'gato', name: 'Gatito Naranja', description: '+10 Amor/clic', baseCost: 500, costMultiplier: 1.5, clickPowerIncrease: 10, count: 0, emoji: '🐱', category: 'animal' },
  'conejo': { id: 'conejo', name: 'Conejito Blanco', description: '+25 Amor/clic', baseCost: 2000, costMultiplier: 1.5, clickPowerIncrease: 25, count: 0, emoji: '🐰', category: 'animal' },
  'lola': { id: 'lola', name: 'Lola (Nuestra Hija) 🩷', description: '+100 Amor/clic', baseCost: 10000, costMultiplier: 1.5, clickPowerIncrease: 100, count: 0, emoji: '🎀', category: 'animal' },
  'pinguino-amigo': { id: 'pinguino-amigo', name: 'Amigo de Liam', description: '+200 Amor/clic', baseCost: 50000, costMultiplier: 1.5, clickPowerIncrease: 200, count: 0, emoji: '🐧', category: 'animal' },
  'unicornio': { id: 'unicornio', name: 'Unicornio Mágico', description: '+500 Amor/clic', baseCost: 200000, costMultiplier: 1.6, clickPowerIncrease: 500, count: 0, emoji: '🦄', category: 'animal' },
  'oso': { id: 'oso', name: 'Osito Peluche', description: '5,000 Amor/seg', baseCost: 500000, costMultiplier: 1.15, cpsIncrease: 5000, count: 0, emoji: '🐻', category: 'animal' },
  'capibara': { id: 'capibara', name: 'Capibara Relajado', description: '20,000 Amor/seg', baseCost: 2000000, costMultiplier: 1.15, cpsIncrease: 20000, count: 0, emoji: '🦫', category: 'animal' },
  'dragon': { id: 'dragon', name: 'Dragón de Amor', description: '+2,000 Amor/clic', baseCost: 5000000, costMultiplier: 1.6, clickPowerIncrease: 2000, count: 0, emoji: '🐉', category: 'animal' },
  'delfin': { id: 'delfin', name: 'Delfín Saltarín', description: '100,000 Amor/seg', baseCost: 20000000, costMultiplier: 1.15, cpsIncrease: 100000, count: 0, emoji: '🐬', category: 'animal' },
  'elefante': { id: 'elefante', name: 'Elefantito Rosa', description: '+10,000 Amor/clic', baseCost: 100000000, costMultiplier: 1.6, clickPowerIncrease: 10000, count: 0, emoji: '🐘', category: 'animal' },

  // Cuidado personal
  'mascarilla': { id: 'mascarilla', name: 'Mascarilla Facial', description: '500 Amor/seg', baseCost: 7000, costMultiplier: 1.15, cpsIncrease: 500, count: 0, emoji: '💆‍♀️', category: 'cuidado' },
  'spa': { id: 'spa', name: 'Día de Spa Completo', description: '2,000 Amor/seg', baseCost: 30000, costMultiplier: 1.15, cpsIncrease: 2000, count: 0, emoji: '🛁', category: 'cuidado' },
  'perfume': { id: 'perfume', name: 'Perfume de Rosas', description: '+300 Amor/clic', baseCost: 150000, costMultiplier: 1.5, clickPowerIncrease: 300, count: 0, emoji: '🌹', category: 'cuidado' },
};

const initialAchievements: Record<string, Achievement> = {
  'primer-toque': { id: 'primer-toque', name: 'El Primer Toque', conditionDescription: 'Acaricia a Liam por primera vez.', secretMessage: 'Así como este primer clic, tú también llegaste a mi vida y lo cambió todo. Te amo, Nicole.', unlocked: false, emoji: '🐧' },
  '100-amor': { id: '100-amor', name: 'Amor Pequeñito', conditionDescription: 'Consigue 100 Puntos de Amor.', secretMessage: '100 punticos de amor para la niña más hermosa del universo. ¡Sigue así mi chaparrita!', unlocked: false, emoji: '💕' },
  '500-amor': { id: '500-amor', name: 'Corazón Creciente', conditionDescription: 'Consigue 500 Puntos de Amor.', secretMessage: 'Cada día junto a ti mi amor crece más y más. Igual que estos puntos. Mi bebé hermosa.', unlocked: false, emoji: '❤️' },
  'primer-compra': { id: 'primer-compra', name: 'Compradora Nata', conditionDescription: 'Compra tu primera mejora.', secretMessage: '¡Sabía que te gustaría gastar! Te amo, mi reina preciosa.', unlocked: false, emoji: '🛍️' },
  'aniversario': { id: 'aniversario', name: '📅 24 de Noviembre', conditionDescription: 'Consigue 2,411 Puntos de Amor.', secretMessage: 'El 24 de noviembre de 2025 fue el día más bonito de mi vida. Gracias por ser mía, Nicole.', unlocked: false, emoji: '📅' },
  'numero-63': { id: 'numero-63', name: '✨ Nuestro Número', conditionDescription: 'Consigue 6,363 Puntos de Amor.', secretMessage: 'El 63 no es solo un número. Es nuestro número. C + N = ❤️', unlocked: false, emoji: '✨' },
  '10000-amor': { id: '10000-amor', name: 'Lluvia de Amor', conditionDescription: 'Consigue 10,000 Puntos de Amor.', secretMessage: 'Wow, cuánto amor. Pero sigue siendo menos del que yo te tengo a ti, mi chocolatito.', unlocked: false, emoji: '🌧️' },
  'beso-barbilla': { id: 'beso-barbilla', name: '🎯 Puntería Fallida', conditionDescription: 'Compra 5 mejoras en total.', secretMessage: '¿Te acuerdas de nuestro primer beso? Como eres tan chiquita calculé mal y te lo di en la barbilla... ¡y yo estaba rojo como tomate! Jajaja. Te amo mi enanita pechocha.', unlocked: false, emoji: '🎯' },
  'aprender-besar': { id: 'aprender-besar', name: '💋 La Práctica Hace al Maestro', conditionDescription: 'Consigue 50,000 Puntos de Amor.', secretMessage: 'Nunca voy a olvidar esas 3 semanas súper nervioso aprendiendo a besarte bien. Todo valió la pena por ti, mi bebé.', unlocked: false, emoji: '💋' },
  'cn-amor': { id: 'cn-amor', name: 'C + N = ❤️', conditionDescription: 'Compra 10 mejoras en total.', secretMessage: 'Tú y yo juntos para siempre. Te amo muchísimo, Nicole.', unlocked: false, emoji: '💑' },
  '100000-amor': { id: '100000-amor', name: 'Océano de Amor', conditionDescription: 'Consigue 100,000 Puntos de Amor.', secretMessage: 'Si el amor fuera agua, yo tendría un océano entero para ti. Mi amorcito, mi todo.', unlocked: false, emoji: '🌊' },
  'primer-animal': { id: 'primer-animal', name: 'Amante de Animales', conditionDescription: 'Compra tu primer animal.', secretMessage: 'Igual que tú coleccionas animalitos, yo te colecciono a ti en mi corazón. Mi unirvesoo.', unlocked: false, emoji: '🐾' },
  'lola-desbloqueada': { id: 'lola-desbloqueada', name: '🎀 Lola al Rescate', conditionDescription: 'Compra a Lola en la tienda.', secretMessage: '¡Lola está muy contenta de ayudar! Así como ella, yo siempre voy a estar aquí para ti, Nicole.', unlocked: false, emoji: '🎀' },
  '1m-amor': { id: '1m-amor', name: 'Millonaria de Amor', conditionDescription: 'Consigue 1,000,000 Puntos de Amor.', secretMessage: '¡Un millón de puntos! Pero ni así alcanzan para medir cuánto te quiero, mi niña hermosa.', unlocked: false, emoji: '💰' },
  'unicornio-desbloqueado': { id: 'unicornio-desbloqueado', name: '🦄 Magia Pura', conditionDescription: 'Compra el Unicornio Mágico.', secretMessage: 'Tú eres más mágica que cualquier unicornio del mundo. Te amo, mi reina preciosa.', unlocked: false, emoji: '🦄' },
  'liam-veloz': { id: 'liam-veloz', name: '⚡ Liam Turbo', conditionDescription: 'Haz 100 clics al capibara.', secretMessage: '¡Qué rápidas esas manitas! Igual que cuando me escribes cuando extrañas. Mi peque hermocha.', unlocked: false, emoji: '⚡' },
  '10m-amor': { id: '10m-amor', name: 'Imperio del Amor', conditionDescription: 'Consigue 10,000,000 Puntos de Amor.', secretMessage: 'Ya tienes un imperio entero construido con amor. Y yo soy el súbdito más feliz del mundo. Te amo Nicole.', unlocked: false, emoji: '👑' },
  'sin-parar': { id: 'sin-parar', name: '🔥 Imparable', conditionDescription: 'Compra 25 mejoras en total.', secretMessage: 'Igual que tú eres imparable. Siempre vas por más y me enamoras más cada día. Mi todoo, mi unirvesoo.', unlocked: false, emoji: '🔥' },
  'surprise-master': { id: 'surprise-master', name: '🎁 Cazadora de Regalos', conditionDescription: 'Reclama 5 regalos sorpresa.', secretMessage: 'A ti te encantan las sorpresas. Por eso te traje este juego. Te amo mucho, mi bebe baby.', unlocked: false, emoji: '🎁' },
  '100m-amor': { id: '100m-amor', name: '🌟 Leyenda del Amor', conditionDescription: 'Consigue 100,000,000 Puntos de Amor.', secretMessage: '¡LEYENDA! Pero no eres leyenda por los puntos... eres leyenda porque eres la persona más especial de mi vida. Siempre. Te amo infinito, Nicole. ♾️', unlocked: false, emoji: '🌟' },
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
      newAchievementId: null,
      totalClicks: 0,
      totalSurprises: 0,
      feverTime: 0,

      click: () => {
        set((state: any) => {
          const power = state.feverTime > 0 ? state.clickPower * 5 : state.clickPower;
          return {
            amor: state.amor + power,
            totalAmor: state.totalAmor + power,
            totalClicks: (state.totalClicks || 0) + 1,
          };
        });
        get().checkAchievements();
      },

      tick: (seconds: number) => {
        set((state: any) => {
          const earned = state.cps * seconds;
          const newFever = Math.max(0, (state.feverTime || 0) - seconds);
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
        set((state: any) => {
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
        set((state: any) => ({
          amor: state.amor + amount,
          totalAmor: state.totalAmor + amount,
          totalSurprises: (state.totalSurprises || 0) + 1,
        }));
        get().checkAchievements();
      },

      activateFever: () => {
        set((state: any) => ({
          feverTime: 10, // 10 seconds of fever
          totalSurprises: (state.totalSurprises || 0) + 1,
        }));
        get().checkAchievements();
      },

      clearNewAchievement: () => set({ newAchievementId: null }),

      resetGame: () => {
        set({
          amor: 0,
          totalAmor: 0,
          clickPower: 1,
          cps: 0,
          lastSaved: Date.now(),
          upgrades: initialUpgrades,
          achievements: initialAchievements,
          newAchievementId: null,
          totalClicks: 0,
          totalSurprises: 0,
          feverTime: 0,
        });
      },

      checkAchievements: () => {
        set((state: any) => {
          let updated = false;
          const newAchievements = { ...state.achievements };
          let newAchievementId = state.newAchievementId;
          const totalUpgradesBought = Object.values(state.upgrades as Record<string, Upgrade>).reduce((acc, u) => acc + u.count, 0);
          const hasAnimal = Object.values(state.upgrades as Record<string, Upgrade>).some(u => u.category === 'animal' && u.count > 0);

          const unlock = (id: string) => {
            if (newAchievements[id] && !newAchievements[id].unlocked) {
              newAchievements[id] = { ...newAchievements[id], unlocked: true, unlockedAt: Date.now() };
              newAchievementId = id;
              updated = true;
            }
          };

          if (state.totalAmor >= 1) unlock('primer-toque');
          if (state.totalAmor >= 100) unlock('100-amor');
          if (state.totalAmor >= 500) unlock('500-amor');
          if (state.totalAmor >= 2411) unlock('aniversario');
          if (state.totalAmor >= 3000) unlock('primer-animal');
          if (state.totalAmor >= 6363) unlock('numero-63');
          if (state.totalAmor >= 10000) unlock('10000-amor');
          if (state.totalAmor >= 50000) unlock('aprender-besar');
          if (state.totalAmor >= 100000) unlock('100000-amor');
          if (state.totalAmor >= 1000000) unlock('1m-amor');
          if (state.totalAmor >= 10000000) unlock('10m-amor');
          if (state.totalAmor >= 100000000) unlock('100m-amor');
          if (totalUpgradesBought >= 1) unlock('primer-compra');
          if (totalUpgradesBought >= 5) unlock('beso-barbilla');
          if (totalUpgradesBought >= 10) unlock('cn-amor');
          if (totalUpgradesBought >= 25) unlock('sin-parar');
          if (hasAnimal) unlock('primer-animal');
          if (state.upgrades['lola']?.count >= 1) unlock('lola-desbloqueada');
          if (state.upgrades['unicornio']?.count >= 1) unlock('unicornio-desbloqueado');
          if ((state.totalClicks || 0) >= 100) unlock('liam-veloz');
          if ((state.totalSurprises || 0) >= 5) unlock('surprise-master');

          if (updated) return { achievements: newAchievements, newAchievementId };
          return state;
        });
      },
    }),
    {
      name: 'liam-nicole-game-v2',
      partialize: (state: any) => ({
        amor: state.amor,
        totalAmor: state.totalAmor,
        clickPower: state.clickPower,
        cps: state.cps,
        lastSaved: state.lastSaved,
        upgrades: state.upgrades,
        achievements: state.achievements,
        totalClicks: state.totalClicks || 0,
        totalSurprises: state.totalSurprises || 0,
      }),
    }
  )
);
