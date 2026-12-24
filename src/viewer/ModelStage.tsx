import React, { useCallback, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';
import type { StageProps } from './protocol';
import { StageCover } from './StageCover';
import { useViewer } from './useViewer';
import { VIEWER_HTML } from './viewerHtml.generated';

const SOURCE = { html: VIEWER_HTML };

export default function ModelStage(props: StageProps) {
  const web = useRef<WebView>(null);
  const post = useCallback((json: string) => web.current?.postMessage(json), []);
  const { theme, status, receive, restart, fail } = useViewer(props, post);

  const reload = useCallback(() => {
    restart();
    web.current?.reload();
  }, [restart]);

  return (
    <View
      style={[StyleSheet.absoluteFill, { backgroundColor: theme.stage }]}
      accessible={!props.onMark}
      accessibilityRole="image"
      accessibilityLabel={props.label}
    >
      <WebView
        ref={web}
        source={SOURCE}
        originWhitelist={['about:blank']}
        onMessage={(event) => receive(event.nativeEvent.data)}
        onError={fail}
        // The system may stop a page in the background to free memory.
        onContentProcessDidTerminate={reload}
        onRenderProcessGone={reload}
        style={styles.web}
        scrollEnabled={false}
        bounces={false}
        overScrollMode="never"
        setSupportMultipleWindows={false}
        allowFileAccess={false}
        showsHorizontalScrollIndicator={false}
        showsVerticalScrollIndicator={false}
      />
      <StageCover status={status} theme={theme} />
    </View>
  );
}

const styles = StyleSheet.create({
  web: { flex: 1, backgroundColor: 'transparent' },
});
