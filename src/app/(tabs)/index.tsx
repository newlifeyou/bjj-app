import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BeltBar, PrimaryButton } from '@/components/ui';
import { beltLabel } from '@/lib/belts';
import { dayOfWeek, fromKey, spanLabel, todayKey } from '@/lib/dates';
import { countBetween, Log, useStore } from '@/lib/store';
import { categoryOf } from '@/lib/techniques';
import { C } from '@/lib/theme';

export default function JournalScreen() {
  const { logs, belts, loaded } = useStore();
  const now = new Date();
  const monthPrefix = todayKey().slice(0, 7);
  const monthLogs = logs.filter((l) => l.date.startsWith(monthPrefix));
  const monthHours = Math.round((monthLogs.reduce((a, l) => a + (l.mins || 0), 0) / 60) * 10) / 10;
  const belt = belts[0];
  const sinceCount = countBetween(logs, belt.since);

  const header = (
    <View style={st.header}>
      <Text style={st.h1}>수련 일지</Text>
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 16 }}>
        <View style={st.stat}>
          <Text style={st.statLabel}>{now.getMonth() + 1}월 수련</Text>
          <Text style={st.statValue}>{monthLogs.length}회</Text>
        </View>
        <View style={st.stat}>
          <Text style={st.statLabel}>매트 시간</Text>
          <Text style={st.statValue}>{monthHours}h</Text>
        </View>
      </View>
      <Pressable
        onPress={() => router.push('/belt')}
        accessibilityRole="button"
        accessibilityLabel={`현재 벨트 ${beltLabel(belt)}. 승급 히스토리 보기`}
        style={({ pressed }) => [st.beltCard, pressed && { opacity: 0.8 }]}>
        <BeltBar color={belt.color} stripes={belt.stripes} width={84} height={18} />
        <View style={{ flex: 1 }}>
          <Text style={st.statLabel}>현재 벨트</Text>
          <Text style={{ fontSize: 15, fontWeight: '800', color: C.ink, marginTop: 1 }}>{beltLabel(belt)}</Text>
          <Text style={{ fontSize: 12, color: belt.placeholder ? C.blue : C.ink2, marginTop: 1 }}>
            {belt.placeholder ? '내 벨트를 설정해 주세요' : `${spanLabel(belt.since, todayKey())}째 · 승급 후 ${sinceCount}회 수련`}
          </Text>
        </View>
        <Text style={{ fontSize: 13, fontWeight: '700', color: C.blue }}>히스토리</Text>
        <Ionicons name="chevron-forward" size={16} color={C.blue} />
      </Pressable>
      <PrimaryButton label="오늘 수련 기록하기" onPress={() => router.push('/log/new')} style={{ marginTop: 14 }} />
    </View>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#FFFFFF' }} edges={['top']}>
      <FlatList
        style={{ backgroundColor: C.bg }}
        data={logs}
        keyExtractor={(l) => l.id}
        ListHeaderComponent={
          <>
            {header}
            <Text style={st.listTitle}>{logs.length ? '최근 기록' : ''}</Text>
          </>
        }
        ListEmptyComponent={
          loaded ? (
            <View style={{ alignItems: 'center', padding: 32, gap: 6 }}>
              <Text style={{ fontSize: 16, fontWeight: '700', color: C.ink }}>아직 기록이 없어요</Text>
              <Text style={{ fontSize: 14, color: C.ink2, textAlign: 'center' }}>오늘 배운 기술과 스파링을 기록해 보세요.</Text>
            </View>
          ) : undefined
        }
        renderItem={({ item }) => <LogCard log={item} />}
        contentContainerStyle={{ paddingBottom: 24 }}
      />
    </SafeAreaView>
  );
}

function LogCard({ log }: { log: Log }) {
  const cats = [...new Set(log.techs.map(categoryOf))];
  return (
    <Pressable
      onPress={() => router.push({ pathname: '/log/[id]', params: { id: log.id } })}
      accessibilityRole="button"
      style={({ pressed }) => [st.logCard, pressed && { opacity: 0.8 }]}>
      <View style={{ width: 40, alignItems: 'center' }}>
        <Text style={{ fontSize: 12, color: C.muted }}>{dayOfWeek(log.date)}</Text>
        <Text style={{ fontSize: 20, fontWeight: '800', color: C.ink }}>{fromKey(log.date).getDate()}</Text>
        <Text style={{ fontSize: 11, color: C.muted }}>{fromKey(log.date).getMonth() + 1}월</Text>
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={{ fontSize: 14, fontWeight: '700', color: C.ink }}>
          {log.kind} · {log.mins}분
        </Text>
        <Text numberOfLines={1} style={{ fontSize: 13, color: C.ink2, marginTop: 2 }}>
          {log.techs.length ? log.techs.join(', ') : '기술 기록 없음'}
        </Text>
        {log.rounds > 0 && (
          <Text style={{ fontSize: 12, color: C.muted, marginTop: 4 }}>
            스파링 {log.rounds}R · 서브 {log.subsFor} / 탭 {log.subsAgainst}
          </Text>
        )}
        {cats.length > 0 && <Text style={{ fontSize: 12, color: C.blueDark, marginTop: 2 }}>{cats.join(' · ')}</Text>}
        {!!log.injury && <Text style={{ fontSize: 12, color: C.warn, marginTop: 2 }}>부상: {log.injury}</Text>}
      </View>
      <Ionicons name="chevron-forward" size={18} color={C.muted} />
    </Pressable>
  );
}

const st = StyleSheet.create({
  header: { backgroundColor: '#FFFFFF', padding: 20 },
  h1: { fontSize: 22, fontWeight: '800', color: C.ink },
  stat: { flex: 1, backgroundColor: C.bg, borderRadius: 12, padding: 12 },
  statLabel: { fontSize: 12, color: C.muted },
  statValue: { fontSize: 22, fontWeight: '800', color: C.ink, marginTop: 2 },
  beltCard: { marginTop: 8, backgroundColor: C.bg, borderRadius: 12, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 12 },
  listTitle: { fontSize: 15, fontWeight: '700', color: C.ink2, marginHorizontal: 20, marginTop: 20, marginBottom: 10 },
  logCard: {
    marginHorizontal: 16, marginBottom: 10, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: C.line, borderRadius: 14,
    padding: 14, flexDirection: 'row', alignItems: 'center', gap: 14,
  },
});
