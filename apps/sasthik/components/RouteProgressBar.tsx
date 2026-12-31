'use client';

import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';

const RouteProgressBar = () => {
  const pathname = usePathname();
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(true);
    setProgress(22);

    const step1 = setTimeout(() => setProgress(65), 110);
    const step2 = setTimeout(() => setProgress(92), 260);
    const done = setTimeout(() => {
      setProgress(100);
      setTimeout(() => setVisible(false), 240);
    }, 420);

    return () => {
      clearTimeout(step1);
      clearTimeout(step2);
      clearTimeout(done);
    };
  }, [pathname]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="route-progress"
          className="fixed top-0 left-0 right-0 h-[2.5px] z-[60] pointer-events-none origin-left"
          initial={{ opacity: 1, scaleX: 0 }}
          animate={{ opacity: 1, scaleX: progress / 100 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          style={{
            background: 'linear-gradient(90deg, #0B3B2E 0%, #9AA5B1 65%, #0B3B2E 100%)',
          }}
        />
      )}
    </AnimatePresence>
  );
};

export default RouteProgressBar;
