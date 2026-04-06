import { LinearGradient } from 'expo-linear-gradient';
import type { PropsWithChildren } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { elegant } from '../../theme/elegant';

type Props = PropsWithChildren<{
  edges?: Edge[];
}>;

export function ElegantScreenShell({ children, edges = ['top'] }: Props) {
  return (
    <View style={styles.root}>
      <LinearGradient
        colors={elegant.gradient as unknown as [string, string, string]}
        locations={elegant.gradientLocations as unknown as [number, number, number]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <SafeAreaView style={styles.safe} edges={edges}>
        {children}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: elegant.bg },
  safe: { flex: 1, backgroundColor: 'transparent' },
});
