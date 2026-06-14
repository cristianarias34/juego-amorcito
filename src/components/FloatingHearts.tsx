import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface Heart {
  id: number;
  x: number;
  scale: number;
  duration: number;
}

export function FloatingHearts() {
  const [hearts, setHearts] = useState<Heart[]>([]);

  useEffect(() => {
    let heartId = 0;
    const interval = setInterval(() => {
      // Add a new heart every 800ms
      const x = Math.random() * 100; // 0 to 100% of screen width
      const scale = 0.5 + Math.random() * 1.5; // size
      const duration = 5 + Math.random() * 5; // 5 to 10 seconds

      const newHeart: Heart = {
        id: ++heartId,
        x,
        scale,
        duration,
      };

      setHearts(prev => [...prev, newHeart]);

      // Remove heart after duration
      setTimeout(() => {
        setHearts(prev => prev.filter(h => h.id !== newHeart.id));
      }, duration * 1000);
    }, 800);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      <AnimatePresence>
        {hearts.map((heart) => (
          <motion.div
            key={heart.id}
            initial={{ opacity: 0, y: '100vh', x: `${heart.x}vw`, scale: heart.scale }}
            animate={{ opacity: [0, 0.5, 0], y: '-10vh' }}
            transition={{ duration: heart.duration, ease: 'linear' }}
            className="absolute text-rose-300 opacity-30 select-none text-2xl"
          >
            ❤️
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
