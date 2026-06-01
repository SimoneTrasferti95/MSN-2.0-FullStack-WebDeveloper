import { motion } from 'framer-motion';

import type { Language } from '../utils/translations';
import { translations } from '../utils/translations';

import {
  introScreenStyle,
  introTitleStyle,
  introSubtitleStyle
} from '../styles/loginStyles';

type LoginIntroProps = {
  step: 0 | 1;
  language: Language;
};

const LoginIntro = ({ step, language }: LoginIntroProps) => {
  const isFirstStep = step === 0;
  const text = translations[language];

  return (
    <motion.div
      key={`intro-${step}-${language}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8 }}
      style={{
        ...introScreenStyle,
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {isFirstStep && (
        <>
          <motion.div
            initial={{
              scale: 0.2,
              rotate: 0,
              opacity: 0
            }}
            animate={{
              scale: [0.2, 1.5, 5.5],
              rotate: [0, 180, 360],
              opacity: [0, 1, 0.15]
            }}
            transition={{
              duration: 5,
              ease: 'easeInOut'
            }}
            style={{
              position: 'absolute',
              fontSize: '180px',
              zIndex: 0,
              filter:
                'drop-shadow(0 0 80px rgba(59,130,246,0.95))'
            }}
          >
            🌍
          </motion.div>

          <motion.div
            initial={{
              opacity: 0,
              y: 40
            }}
            animate={{
              opacity: [0, 1, 0],
              y: [40, 0, -30]
            }}
            transition={{
              duration: 4,
              ease: 'easeInOut'
            }}
            style={{
              position: 'relative',
              zIndex: 2
            }}
          >
            <motion.h1 style={introTitleStyle}>
              {text.introTitle}
            </motion.h1>

            <motion.p style={introSubtitleStyle}>
              {text.introSubtitle}
            </motion.p>
          </motion.div>
        </>
      )}

      {!isFirstStep && (
        <motion.div
          initial={{
            opacity: 0,
            scale: 0.9,
            y: 30
          }}
          animate={{
            opacity: 1,
            scale: 1,
            y: 0
          }}
          transition={{
            duration: 1
          }}
          style={{
            position: 'relative',
            zIndex: 2
          }}
        >
          <motion.h1 style={introTitleStyle}>
            {text.welcomeTitle}
          </motion.h1>

          <motion.p style={introSubtitleStyle}>
            {text.welcomeSubtitle}
          </motion.p>
        </motion.div>
      )}
    </motion.div>
  );
};

export default LoginIntro;