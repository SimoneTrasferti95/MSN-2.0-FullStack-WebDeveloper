import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

import LoginIntro from '../components/LoginIntro';
import LoginForm from '../components/LoginForm';
import LanguageSelector from '../components/LanguageSelector';

import type { Language } from '../utils/translations';

import {
  backgroundStyle,
  loginPageStyle
} from '../styles/loginStyles';

const LoginPage = () => {
  const [introStep, setIntroStep] = useState<0 | 1 | 2>(0);
  const [language, setLanguage] = useState<Language>('it');

  useEffect(() => {
    const firstTimer = setTimeout(() => {
      setIntroStep(1);
    }, 5000);

    const secondTimer = setTimeout(() => {
      setIntroStep(2);
    }, 10000);

    return () => {
      clearTimeout(firstTimer);
      clearTimeout(secondTimer);
    };
  }, []);

  return (
    <div style={backgroundStyle}>
      <AnimatePresence mode="wait">
        {introStep === 0 && (
          <LoginIntro
            step={0}
            language={language}
          />
        )}

        {introStep === 1 && (
          <LoginIntro
            step={1}
            language={language}
          />
        )}

        {introStep === 2 && (
          <motion.div
            key="login"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            style={loginPageStyle}
          >
            <LanguageSelector
              language={language}
              onChangeLanguage={setLanguage}
            />

            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                delay: 0.2,
                duration: 0.7
              }}
            >
              <LoginForm language={language} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default LoginPage;