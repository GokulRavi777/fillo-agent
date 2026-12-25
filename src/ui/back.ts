// Android's back button goes back one step. A screen returns true if it handled it.
import { useEffect, useRef } from 'react';
import { BackHandler } from 'react-native';

export function useBack(handler: () => boolean): void {
  const latest = useRef(handler);
  latest.current = handler;
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => latest.current());
    return () => sub.remove();
  }, []);
}
