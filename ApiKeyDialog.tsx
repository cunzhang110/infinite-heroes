import React from 'react';

interface ApiKeyDialogProps {
  geminiTextApiKey: string;
  imageApiKey: string;
  missingServices: string[];
  onGeminiTextApiKeyChange: (value: string) => void;
  onImageApiKeyChange: (value: string) => void;
  onSave: () => void;
  onClose: () => void;
}

export const ApiKeyDialog: React.FC<ApiKeyDialogProps> = ({
  geminiTextApiKey,
  imageApiKey,
  missingServices,
  onGeminiTextApiKeyChange,
  onImageApiKeyChange,
  onSave,
  onClose,
}) => {
  const canSave = Boolean(geminiTextApiKey.trim() && imageApiKey.trim());

  return (
    <div className="fixed inset-0 z-[400] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="relative max-w-2xl w-full bg-white border-[6px] border-black shadow-[16px_16px_0px_rgba(0,0,0,1)] p-8 rotate-1 animate-in fade-in zoom-in duration-300">
        <div className="absolute -top-8 -left-8 w-24 h-24 bg-yellow-400 rounded-full flex items-center justify-center border-4 border-black shadow-[4px_4px_0px_rgba(0,0,0,1)] animate-bounce">
          <span className="text-5xl">🔐</span>
        </div>

        <h2
          className="font-comic text-5xl text-red-600 mb-4 uppercase tracking-wide leading-none"
          style={{ textShadow: '2px 2px 0px black' }}
        >
          配置 API 密钥
        </h2>

        <p className="font-comic text-xl text-black mb-4 leading-relaxed">
          这个版本会在你的浏览器里保存密钥，用来生成剧情和漫画图片。
        </p>

        {missingServices.length > 0 && (
          <div className="bg-yellow-100 border-4 border-black p-4 mb-6 text-left">
            <p className="font-comic text-lg text-black">当前缺少：</p>
            <p className="text-base text-gray-800 mt-1">{missingServices.join('、')}</p>
          </div>
        )}

        <div className="space-y-4">
          <label className="block text-left">
            <span className="font-comic text-2xl text-black block mb-2">Gemini 文本 API Key</span>
            <input
              type="password"
              value={geminiTextApiKey}
              onChange={(e) => onGeminiTextApiKeyChange(e.target.value)}
              placeholder="输入用于生成剧情脚本的 Gemini API Key"
              className="w-full border-4 border-black px-4 py-3 text-base font-sans shadow-[4px_4px_0px_rgba(0,0,0,0.35)] focus:outline-none"
            />
          </label>

          <label className="block text-left">
            <span className="font-comic text-2xl text-black block mb-2">第三方生图 API Key</span>
            <input
              type="password"
              value={imageApiKey}
              onChange={(e) => onImageApiKeyChange(e.target.value)}
              placeholder="输入用于 gemini-3.1-flash-image-preview 的第三方 API Key"
              className="w-full border-4 border-black px-4 py-3 text-base font-sans shadow-[4px_4px_0px_rgba(0,0,0,0.35)] focus:outline-none"
            />
          </label>
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-3">
          <button
            onClick={onSave}
            disabled={!canSave}
            className="comic-btn bg-blue-500 text-white text-2xl px-8 py-4 w-full hover:bg-blue-400 disabled:bg-gray-400 disabled:cursor-not-allowed uppercase tracking-widest"
          >
            保存密钥
          </button>
          <button
            onClick={onClose}
            className="comic-btn bg-white text-black text-2xl px-8 py-4 w-full hover:bg-gray-100 uppercase tracking-widest"
          >
            关闭
          </button>
        </div>

        <p className="text-center text-xs text-gray-500 mt-4 font-mono">
          LOCAL_STORAGE_MODE: ENABLED
        </p>
      </div>
    </div>
  );
};
