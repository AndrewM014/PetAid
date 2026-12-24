import { useCallback, useEffect, useRef, useState } from 'react';
import { useTheme } from '../theme/theme';
import { readModel } from './modelFile';
import { messagesFor, parseFromViewer, type StageProps } from './protocol';

/** A page that says nothing for this long is not going to. Old phones need several seconds. */
const GIVE_UP_AFTER = 20000;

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
  const model = props.scene.model;
  const sent = useRef(new Set<string>());
  useEffect(() => {
    if (!ready) return;
    if (model === 'kit' || sent.current.has(model)) {
      post(showJson);
      return;
    }
    let wanted = true;
    readModel(model)
      .then((data) => {
        if (!wanted) return;
        sent.current.add(model);
        post(JSON.stringify({ app: 'petaid', type: 'model', name: model, data }));
        post(showJson);
      })
      .catch((error) => {
        console.warn(`3D model: ${error}`);
        if (wanted) setStatus('failed');
      });
    return () => { wanted = false; };
  }, [ready, post, showJson, model]);

  useEffect(() => {
    if (status !== 'loading') return;
    const timer = setTimeout(() => setStatus('failed'), GIVE_UP_AFTER);
    return () => clearTimeout(timer);
  }, [status]);

  const lastReset = useRef(resetKey);
  useEffect(() => {
    if (ready && resetKey !== lastReset.current) post(JSON.stringify({ app: 'petaid', type: 'reset' }));
    lastReset.current = resetKey;
  }, [ready, post, resetKey]);

  const receive = useCallback(
    (data: unknown) => {
      const message = parseFromViewer(data);
      if (!message) return undefined;
      if (message.type === 'ready') setReady(true);
      if (message.type === 'shown') setStatus('shown');
      if (message.type === 'mark') onMark?.(message.id);
      if (message.type === 'error') {
        console.warn(`3D model: ${message.message}`);
        setStatus('failed');
      }
      return message.type;
    },
    [onMark],
  );

  const restart = useCallback(() => {
    sent.current.clear();
    setReady(false);
    setStatus('loading');
  }, []);

  return { theme, status, receive, restart, fail: useCallback(() => setStatus('failed'), []) };
}
