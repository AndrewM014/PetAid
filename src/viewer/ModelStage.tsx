import React, { useCallback, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';
import type { StageProps } from './protocol';
import { StageCover } from './StageCover';
import { useViewer } from './useViewer';
import { VIEWER_HTML } from './viewerHtml.generated';

const SOURCE = { html: VIEWER_HTML };
/** Stops allowed within a minute before saying it did not open. More tries would only drain the battery. */
const FRESH_STARTS = 2;
const A_MINUTE = 60000;

export default function ModelStage(props: StageProps) {
  const web = useRef<WebView>(null);
  const [view, setView] = useState(0);
  const stops = useRef<number[]>([]);
  const post = useCallback((json: string) => web.current?.postMessage(json), []);
  const { theme, status, receive, restart, fail } = useViewer(props, post);

  // Android and iOS stop a web view's process to free memory. A stopped view never comes back, so make a new one.
  const startFresh = useCallback(() => {
    restart();
    setView((n) => n + 1);
  }, [restart]);
  const onStopped = useCallback(() => {
    const now = Date.now();
    stops.current = [...stops.current.filter((time) => now - time < A_MINUTE), now];
    if (stops.current.length <= FRESH_STARTS) startFresh();
    else fail();
  }, [startFresh, fail]);
  const onRetry = useCallback(() => {
    stops.current = [];
    startFresh();
  }, [startFresh]);

  return (
    <View
      style={[StyleSheet.absoluteFill, { backgroundColor: theme.stage }]}
      accessible={!props.onMark}
      accessibilityRole="image"
      accessibilityLabel={props.label}
    >
      <WebView
        key={view}
        ref={web}
        source={SOURCE}
        originWhitelist={['about:blank']}
        onMessage={(event) => {
          const type = receive(event.nativeEvent.data);
          if (type === 'lost') onStopped();
        }}
        onError={fail}
        onContentProcessDidTerminate={onStopped}
        onRenderProcessGone={onStopped}
        style={styles.web}
        scrollEnabled={false}
        bounces={false}
        overScrollMode="never"
        setSupportMultipleWindows={false}
        allowFileAccess={false}
        showsHorizontalScrollIndicator={false}
        showsVerticalScrollIndicator={false}
      />
      <StageCover status={status} theme={theme} onRetry={onRetry} />
    </View>
  );
}

const styles = StyleSheet.create({
  web: { flex: 1, backgroundColor: 'transparent' },
});
