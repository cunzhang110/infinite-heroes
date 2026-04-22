import { useMemo, useState } from 'react';

const GEMINI_STORAGE_KEY = 'infinite-heroes.gemini-text-api-key';
const IMAGE_STORAGE_KEY = 'infinite-heroes.third-party-image-api-key';

type RequiredKeys = {
  text: boolean;
  image: boolean;
};

const readStoredValue = (key: string) => {
  if (typeof window === 'undefined') return '';
  return window.localStorage.getItem(key) || '';
};

const writeStoredValue = (key: string, value: string) => {
  if (typeof window === 'undefined') return;

  if (value) {
    window.localStorage.setItem(key, value);
    return;
  }

  window.localStorage.removeItem(key);
};

export const useApiKeys = () => {
  const [showApiKeyDialog, setShowApiKeyDialog] = useState(false);
  const [requiredKeys, setRequiredKeys] = useState<RequiredKeys>({ text: true, image: true });
  const [geminiTextApiKey, setGeminiTextApiKey] = useState(() => readStoredValue(GEMINI_STORAGE_KEY));
  const [imageApiKey, setImageApiKey] = useState(() => readStoredValue(IMAGE_STORAGE_KEY));

  const missingServices = useMemo(() => {
    const missing: string[] = [];
    if (requiredKeys.text && !geminiTextApiKey.trim()) missing.push('Gemini 文本密钥');
    if (requiredKeys.image && !imageApiKey.trim()) missing.push('第三方生图密钥');
    return missing;
  }, [geminiTextApiKey, imageApiKey, requiredKeys]);

  const validateApiKeys = (requirements: Partial<RequiredKeys> = {}) => {
    const nextRequirements: RequiredKeys = {
      text: requirements.text ?? true,
      image: requirements.image ?? true,
    };

    setRequiredKeys(nextRequirements);

    const hasText = !nextRequirements.text || Boolean(geminiTextApiKey.trim());
    const hasImage = !nextRequirements.image || Boolean(imageApiKey.trim());
    const isValid = hasText && hasImage;

    if (!isValid) setShowApiKeyDialog(true);

    return isValid;
  };

  const saveApiKeys = () => {
    const trimmedGeminiKey = geminiTextApiKey.trim();
    const trimmedImageKey = imageApiKey.trim();

    writeStoredValue(GEMINI_STORAGE_KEY, trimmedGeminiKey);
    writeStoredValue(IMAGE_STORAGE_KEY, trimmedImageKey);
    setGeminiTextApiKey(trimmedGeminiKey);
    setImageApiKey(trimmedImageKey);

    if ((!requiredKeys.text || trimmedGeminiKey) && (!requiredKeys.image || trimmedImageKey)) {
      setShowApiKeyDialog(false);
    }
  };

  return {
    showApiKeyDialog,
    setShowApiKeyDialog,
    geminiTextApiKey,
    imageApiKey,
    setGeminiTextApiKey,
    setImageApiKey,
    missingServices,
    getGeminiTextApiKey: () => geminiTextApiKey.trim(),
    getImageApiKey: () => imageApiKey.trim(),
    validateApiKeys,
    saveApiKeys,
  };
};
