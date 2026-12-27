import React, { useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { GAP, MAX_WIDTH, TYPE, useTheme } from '../theme/theme';
import { BANNER, library, useAds } from './ads';

/**
 * One ad at the end of a page. It takes no space until it has loaded, and none at all offline.
 * Keep it off the guides and the vet page: nobody should meet an ad while a pet needs help.
 */
export function AdBanner() {
  const t = useTheme();
  const { width } = useWindowDimensions();
  const { ready } = useAds();
  const [loaded, setLoaded] = useState(false);
  if (!library || !ready) return null;
  const { BannerAd, BannerAdSize } = library;
  return (
    <View style={[styles.ad, loaded && styles.apart]}>
      {loaded ? <Text style={[TYPE.small, { color: t.textSoft }]}>Advertisement</Text> : null}
      <BannerAd
        unitId={BANNER}
        size={BannerAdSize.INLINE_ADAPTIVE_BANNER}
        width={Math.floor(Math.min(width, MAX_WIDTH) - GAP.l * 2)}
        maxHeight={250}
        onAdLoaded={() => setLoaded(true)}
        onAdFailedToLoad={() => setLoaded(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  ad: { alignItems: 'center', gap: GAP.xs },
  // Room, so a thumb reaching for the last line of the page does not land on the ad.
  apart: { marginTop: GAP.xl },
});
