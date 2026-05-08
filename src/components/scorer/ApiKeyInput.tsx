"use client";

import { useState } from "react";

interface ApiKeyInputProps {
  apiKey: string;
  onApiKeyChange: (key: string) => void;
  /** When true, renders only the inline trigger (badge-style). The parent handles layout. */
  inline?: boolean;
}

export function ApiKeyInput({ apiKey, onApiKeyChange, inline }: ApiKeyInputProps) {
  const [expanded, setExpanded] = useState(false);
  const [visible, setVisible] = useState(false);

  const isConnected = apiKey.trim().length > 0;
  const maskedKey = apiKey.length > 12
    ? `${apiKey.slice(0, 7)}${"*".repeat(8)}${apiKey.slice(-4)}`
    : "*".repeat(apiKey.length);

  const handleDisconnect = () => {
    onApiKeyChange("");
    setVisible(false);
  };

  // Connected state — compact green badge inline
  if (isConnected && !expanded) {
    return (
      <div className={inline ? "" : "mt-3"}>
        <div className="p-2.5 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500" />
              <span className="text-xs font-medium text-green-800">API key connected</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setExpanded(true)}
                className="text-xs text-green-600 hover:text-green-800 transition-colors"
              >
                Edit
              </button>
              <button
                onClick={handleDisconnect}
                className="text-xs text-red-500 hover:text-red-700 transition-colors"
              >
                Disconnect
              </button>
            </div>
          </div>
          <p className="text-xs text-green-600 mt-1 font-mono">{maskedKey}</p>
        </div>
      </div>
    );
  }

  // Not connected, not expanded — inline trigger
  if (!expanded) {
    return (
      <button
        onClick={() => setExpanded(true)}
        className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-700 transition-colors group whitespace-nowrap"
      >
        <svg className="w-3.5 h-3.5 text-gray-400 group-hover:text-gray-600 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.75 5.25a3 3 0 013 3m3 0a6 6 0 01-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1121.75 8.25z" />
        </svg>
        <span>Connect your own API key</span>
      </button>
    );
  }

  // Expanded — full input panel
  return (
    <div className={inline ? "" : "mt-3"}>
      <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg space-y-2.5">
        <div className="flex items-center justify-between">
          <label className="text-xs font-medium text-gray-700">
            Your API key
          </label>
          <button
            onClick={() => { setExpanded(false); setVisible(false); }}
            className="text-xs text-gray-400 hover:text-gray-600 transition-colors"
          >
            Cancel
          </button>
        </div>

        <p className="text-xs text-gray-500 leading-relaxed">
          Connect your own key to use your API credits. Your key is stored locally in your browser and never saved on our servers.
        </p>

        <div className="relative">
          <input
            type={visible ? "text" : "password"}
            value={apiKey}
            onChange={(e) => onApiKeyChange(e.target.value)}
            placeholder="Paste your API key here..."
            className="w-full pl-3 pr-9 py-2 text-xs font-mono bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400"
          />
          <button
            type="button"
            onClick={() => setVisible(!visible)}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 text-gray-400 hover:text-gray-600 transition-colors"
          >
            {visible ? (
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
              </svg>
            ) : (
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178zM15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            )}
          </button>
        </div>

        <div className="flex items-center justify-end">
          {apiKey.trim() && (
            <button
              onClick={() => setExpanded(false)}
              className="text-xs font-medium text-green-600 hover:text-green-800 transition-colors flex items-center gap-1"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Save
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
