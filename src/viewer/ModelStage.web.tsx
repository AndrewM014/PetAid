import React, { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { StageProps } from './protocol';
import { StageCover } from './StageCover';
import { useViewer } from './useViewer';
import { VIEWER_HTML } from './viewerHtml.generated';

export default function ModelStage(props: StageProps) {
  const frame = useRef<HTMLIFrameElement>(null);
  const post = useCallback((json: string) => frame.current?.contentWindow?.postMessage(json, '*'), []);
  const { theme, status, receive, restart, fail } = useViewer(props, post);

  const latest = useRef(receive);
  useEffect(() => {
    latest.current = receive;
  }, [receive]);

  useEffect(() => {
    const listen = (event: MessageEvent) => {
      if (event.source !== frame.current?.contentWindow) return;
      if (latest.current(event.data) === 'lost') setLost(true);
    };
    window.addEventListener('message', listen);
    // Set the page only once the listener is on, so "ready" is never missed.
    if (frame.current) frame.current.srcdoc = VIEWER_HTML;
    return () => window.removeEventListener('message', listen);
  }, []);

  const [lost, setLost] = useState(false);
  useEffect(() => {
    if (lost) fail();
  }, [lost, fail]);

  const reload = () => {
    setLost(false);
    restart();
    if (frame.current) frame.current.srcdoc = VIEWER_HTML;
  };

  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: theme.stage }]}>
      <iframe
        ref={frame}
        title={props.label}
        sandbox="allow-scripts"
        style={{ border: 0, width: '100%', height: '100%', display: 'block', colorScheme: 'normal' }}
      />
      <StageCover status={status} theme={theme} onRetry={reload} />
    </View>
  );
}
