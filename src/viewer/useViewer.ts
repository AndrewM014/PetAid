import { useCallback, useEffect, useRef, useState } from 'react';
import { useTheme } from '../theme/theme';
import { messagesFor, parseFromViewer, type StageProps } from './protocol';

export type StageStatus = 'loading' | 'shown' | 'failed';

/** Keeps the 3D page in step with the props, on both native and web. */
export function useViewer(props: StageProps, post: (json: string) => void) {
  const theme = useTheme();
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState<StageStatus>('loading');
  const { onMark, resetKey } = props;

  const messages = messagesFor(props, theme);
  const themeJson = JSON.stringify(messages.theme);
  const turnableJson = JSON.stringify(messages.turnable);
  const awakeJson = JSON.stringify(messages.awake);
  const playJson = JSON.stringify(messages.play);
  const showJson = JSON.stringify(messages.show);

  useEffect(() => { if (ready) post(themeJson); }, [ready, post, themeJson]);
  useEffect(() => { if (ready) post(turnableJson); }, [ready, post, turnableJson]);
  useEffect(() => { if (ready) post(awakeJson); }, [ready, post, awakeJson]);
  useEffect(() => { if (ready) post(playJson); }, [ready, post, playJson]);
  useEffect(() => { if (ready) post(showJson); }, [ready, post, showJson]);

  const lastReset = useRef(resetKey);
  useEffect(() => {
    if (ready && resetKey !== lastReset.current) post(JSON.stringify({ app: 'petaid', type: 'reset' }));
    lastReset.current = resetKey;
  }, [ready, post, resetKey]);

  const receive = useCallback(
    (data: unknown) => {
      const message = parseFromViewer(data);
      if (!message) return;
      if (message.type === 'ready') setReady(true);
      if (message.type === 'shown') setStatus('shown');
      if (message.type === 'mark') onMark?.(message.id);
      if (message.type === 'error') {
        console.warn(`3D model: ${message.message}`);
        setStatus('failed');
      }
    },
    [onMark],
  );

  const restart = useCallback(() => {
    setReady(false);
    setStatus('loading');
  }, []);

  return { theme, status, receive, restart, fail: useCallback(() => setStatus('failed'), []) };
}
