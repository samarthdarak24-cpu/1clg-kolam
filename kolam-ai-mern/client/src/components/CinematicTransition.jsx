import React, { useEffect } from 'react';
import { motion } from 'framer-motion';

const CinematicTransition = ({ children }) => {
  useEffect(() => {
    // Play sparkling synthetic chime on component mount / route transition
    if (window.kolamSound && typeof window.kolamSound.playChime === 'function') {
      window.kolamSound.playChime();
    }
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96, filter: 'blur(20px)' }}
      animate={{ opacity: 1, scale: 1.0, filter: 'blur(0px)' }}
      exit={{ opacity: 0, scale: 1.04, filter: 'blur(20px)' }}
      transition={{ 
        duration: 0.7, 
        ease: [0.16, 1, 0.3, 1] // premium Apple Vision Pro/Unreal cubic-bezier ease
      }}
      className="min-h-full w-full"
    >
      {children}
    </motion.div>
  );
};

export default CinematicTransition;
