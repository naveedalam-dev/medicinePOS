import { useEffect } from 'react';

type KeyCombo = {
  key: string;
  ctrlKey?: boolean;
  altKey?: boolean;
  shiftKey?: boolean;
};

export function useKeyboardShortcut(
  combo: KeyCombo,
  callback: (e: KeyboardEvent) => void,
  disabled = false
) {
  useEffect(() => {
    if (disabled) return;

    const handler = (event: KeyboardEvent) => {
      // Don't trigger if user is typing in an input (unless it's Escape/F-keys)
      const target = event.target as HTMLElement;
      const isInput = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable;
      const isFunctionKey = event.key.startsWith('F') || event.key === 'Escape';

      if (isInput && !isFunctionKey) {
        // Exception: allow Enter in inputs if specifically bound
        if (event.key !== 'Enter') return;
      }

      const matchKey = event.key.toLowerCase() === combo.key.toLowerCase();
      const matchCtrl = !!combo.ctrlKey === event.ctrlKey;
      const matchAlt = !!combo.altKey === event.altKey;
      const matchShift = !!combo.shiftKey === event.shiftKey;

      if (matchKey && matchCtrl && matchAlt && matchShift) {
        event.preventDefault();
        callback(event);
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [combo, callback, disabled]);
}
