import type { Language } from '../utils/translations';

type LanguageSelectorProps = {
  language: Language;
  onChangeLanguage: (language: Language) => void;
};

const LanguageSelector = ({
  language,
  onChangeLanguage
}: LanguageSelectorProps) => {
  return (
    <select
      value={language}
      onChange={(event) =>
        onChangeLanguage(event.target.value as Language)
      }
      style={{
        position: 'absolute',
        top: '24px',
        right: '24px',
        padding: '10px 14px',
        borderRadius: '12px',
        border: '1px solid rgba(255,255,255,0.18)',
        background: 'rgba(15, 23, 42, 0.75)',
        color: 'white',
        fontFamily: 'Inter, sans-serif',
        outline: 'none',
        cursor: 'pointer'
      }}
    >
      <option value="it">Italiano</option>
      <option value="en">English</option>
      <option value="es">Español</option>
      <option value="fr">Français</option>
      <option value="de">Deutsch</option>
    </select>
  );
};

export default LanguageSelector;