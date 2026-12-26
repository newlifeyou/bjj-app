import { Ionicons } from '@expo/vector-icons';
import { ComponentProps } from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { C } from '@/lib/theme';

export function ComingSoon({ icon, title, lines }: { icon: ComponentProps<typeof Ionicons>['name']; title: string; lines: string[] }) {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top']}>
      <View style={{ backgroundColor: '#FFFFFF', paddingHorizontal: 20, paddingTop: 16, paddingBottom: 16 }}>
        <Text style={{ fontSize: 22, fontWeight: '800', color: C.ink }}>{title}</Text>
      </View>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 12 }}>
        <View style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: C.blueSoft, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name={icon} size={34} color={C.blue} />
        </View>
        <Text style={{ fontSize: 18, fontWeight: '800', color: C.ink }}>곧 열려요</Text>
        {lines.map((l) => (
          <Text key={l} style={{ fontSize: 14, color: C.ink2, textAlign: 'center', lineHeight: 21 }}>{l}</Text>
        ))}
      </View>
    </SafeAreaView>
  );
}
