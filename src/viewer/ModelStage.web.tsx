import React, { useCallback, useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import type { StageProps } from './protocol';
import { StageCover } from './StageCover';
import { useViewer } from './useViewer';
import { VIEWER_HTML } from './viewerHtml.generated';

export default function ModelStage(props: StageProps) {
  const frame = useRef<HTMLIFrameElement>(null);
  const post = useCallback((json: string) => frame.current?.contentWindow?.postMessage(json, '*'), []);
  const { theme, status, receive } = useViewer(props, post);

  const latest = useRef(receive);
  useEffect(() => {
    latest.current = receive;
  }, [receive]);

  useEffect(() => {
    const listen = (event: MessageEvent) => {
      if (event.source === frame.current?.contentWindow) latest.current(event.data);
    };
    window.addEventListener('message', listen);
    // Set the page only once the listener is on, so "ready" is never missed.
    if (frame.current) frame.current.srcdoc = VIEWER_HTML;
    return () => window.removeEventListener('message', listen);
  }, []);

  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: theme.stage }]}>
      <iframe
        ref={frame}
        title={props.label}
        sandbox="allow-scripts"
        style={{ border: 0, width: '100%', height: '100%', display: 'block', colorScheme: 'normal' }}
      />
      <StageCover status={status} theme={theme} />
    </View>
  );
}
