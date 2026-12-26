import { useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { BeltBar, DateField, PrimaryButton, Sheet } from '@/components/ui';
import { ADULT_BELTS, Belt, BELT_COLORS, beltLabel, isKidsBelt, KIDS_BELTS } from '@/lib/belts';
import { dotted, spanLabel, todayKey } from '@/lib/dates';
import { countBetween, useStore } from '@/lib/store';
import { C } from '@/lib/theme';

export default function BeltScreen() {
  const { belts, logs, startDate, saveBelt, deleteBelt, setStartDate } = useStore();
  const [draft, setDraft] = useState<Belt | null>(null);
  const [kids, setKids] = useState(false);
  const [startOpen, setStartOpen] = useState(false);
  const today = todayKey();

  const openSettings = () => {
    const b = belts[0];
    setDraft({ color: b.color, stripes: b.stripes, since: b.since });
    setKids(isKidsBelt(belts[0].color));
  };

  const oldest = belts[belts.length - 1];
  const showStart = !oldest || oldest.placeholder || startDate < oldest.since;
  const entries: (Belt & { start?: boolean })[] = showStart ? [...belts, { color: '화이트', stripes: 0, since: startDate, start: true }] : belts;

  const askDelete = (index: number) => {
    if (index >= belts.length || belts.length <= 1) return;
    const label = beltLabel(belts[index]);
    if (Platform.OS === 'web') {
      deleteBelt(index);
      return;
    }
    Alert.alert(`${label} 기록을 지울까요?`, '잘못 입력한 승급 기록만 지워주세요.', [
      { text: '취소', style: 'cancel' },
      { text: '지우기', style: 'destructive', onPress: () => deleteBelt(index) },
    ]);
  };

  return (
    <>
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        <View style={st.header}>
          <Text style={{ fontSize: 13, color: C.muted }}>
            주짓수 시작 {dotted(startDate)} · {spanLabel(startDate, today)}째 · 총 {logs.length}회 기록
          </Text>
          <Pressable onPress={() => setStartOpen(true)} accessibilityRole="button" style={{ alignSelf: 'flex-start', paddingVertical: 8 }}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: C.blue }}>시작일 변경</Text>
          </Pressable>
          <PrimaryButton label="승급했어요 · 벨트 변경" onPress={openSettings} style={{ marginTop: 4 }} />
        </View>

        <View style={{ padding: 20 }}>
          {entries.map((e, i) => {
            const current = i === 0;
            const until = i > 0 ? entries[i - 1].since : today;
            const span = spanLabel(e.since, until, current);
            const sessions = countBetween(logs, e.since, i > 0 ? until : undefined);
            const note = e.placeholder
              ? '아래 버튼으로 지금 벨트와 승급한 날을 설정해 주세요'
              : current
              ? `현재 · ${span}째 · 승급 후 ${sessions}회 수련`
              : `${e.start ? '첫 수업 → ' : ''}다음 승급까지 ${span} · ${sessions}회 수련`;
            return (
              <Pressable
                key={`${e.since}-${e.color}-${e.stripes}-${i}`}
                onLongPress={() => askDelete(i)}
                accessibilityHint={!e.start && belts.length > 1 ? '길게 누르면 이 기록을 지울 수 있어요' : undefined}
                style={{ flexDirection: 'row', gap: 14 }}>
                <View style={{ width: 16, alignItems: 'center' }}>
                  <View style={[st.dot, current ? st.dotNow : st.dotPast]} />
                  {i < entries.length - 1 && <View style={st.line} />}
                </View>
                <View style={{ flex: 1, paddingBottom: 22 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <Text style={{ fontSize: 15, fontWeight: '800', color: C.ink, flexShrink: 1 }}>{e.start ? '주짓수 시작' : beltLabel(e)}</Text>
                    <Text style={{ fontSize: 12, color: C.muted }}>{dotted(e.since)}</Text>
                  </View>
                  {!e.start && (
                    <View style={{ marginTop: 8 }}>
                      <BeltBar color={e.color} stripes={e.stripes} />
                    </View>
                  )}
                  <Text style={{ fontSize: 13, marginTop: 6, color: current ? C.blueDark : C.ink2, fontWeight: current ? '700' : '400' }}>{note}</Text>
                </View>
              </Pressable>
            );
          })}
          {belts.length > 1 && <Text style={{ fontSize: 12, color: C.muted }}>잘못 입력한 승급 기록은 길게 눌러서 지울 수 있어요.</Text>}
        </View>
      </ScrollView>

      <Sheet
        visible={!!draft}
        onClose={() => setDraft(null)}
        title="현재 벨트 설정"
        right={
          <Pressable onPress={() => setDraft(null)} accessibilityRole="button" style={{ height: 44, justifyContent: 'center', paddingLeft: 16 }}>
            <Text style={{ color: C.muted, fontSize: 15, fontWeight: '700' }}>취소</Text>
          </Pressable>
        }>
        {draft && (
          <View>
            <View style={{ alignItems: 'center', gap: 8, paddingVertical: 12 }}>
              <BeltBar color={draft.color} stripes={draft.stripes} width={240} height={40} />
              <Text style={{ fontSize: 16, fontWeight: '800', color: C.ink }}>{beltLabel(draft)}</Text>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
              <Text style={st.label}>벨트 색</Text>
              <Pressable onPress={() => setKids((k) => !k)} accessibilityRole="button" style={{ height: 40, justifyContent: 'center' }}>
                <Text style={{ fontSize: 13, fontWeight: '700', color: C.blue }}>{kids ? '성인 벨트 보기' : '키즈 벨트 보기'}</Text>
              </Pressable>
            </View>
            <View style={{ flexDirection: 'row', gap: 6, marginTop: 6 }}>
              {(kids ? KIDS_BELTS : ADULT_BELTS).map((c) => {
                const on = draft.color === c;
                return (
                  <Pressable
                    key={c}
                    onPress={() => setDraft({ ...draft, color: c })}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: on }}
                    style={[st.option, { height: 58 }, on ? st.optionOn : st.optionOff]}>
                    <View style={{ width: 28, height: 10, borderRadius: 2, backgroundColor: BELT_COLORS[c], borderWidth: 1, borderColor: C.field, marginBottom: 4 }} />
                    <Text style={[st.optionText, on && { color: C.blueDark }]}>{c}</Text>
                  </Pressable>
                );
              })}
            </View>
            <Text style={[st.label, { marginTop: 16, marginBottom: 6 }]}>그라우 (줄)</Text>
            <View style={{ flexDirection: 'row', gap: 6 }}>
              {[0, 1, 2, 3, 4].map((n) => {
                const on = draft.stripes === n;
                return (
                  <Pressable
                    key={n}
                    onPress={() => setDraft({ ...draft, stripes: n })}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: on }}
                    style={[st.option, { height: 46 }, on ? st.optionOn : st.optionOff]}>
                    <Text style={[st.optionText, { fontSize: 14 }, on && { color: C.blueDark }]}>{n === 0 ? '없음' : `${n}줄`}</Text>
                  </Pressable>
                );
              })}
            </View>
            <View style={{ marginTop: 16 }}>
              <DateField label="승급한 날" value={draft.since} onChange={(d) => setDraft({ ...draft, since: d })} />
            </View>
            <PrimaryButton
              label="저장"
              style={{ marginTop: 18 }}
              onPress={() => {
                saveBelt(draft);
                setDraft(null);
              }}
            />
          </View>
        )}
      </Sheet>

      <Sheet visible={startOpen} onClose={() => setStartOpen(false)} title="주짓수 시작일">
        <View style={{ gap: 16, paddingTop: 8 }}>
          <DateField label="첫 수업 날" value={startDate} onChange={setStartDate} />
          <PrimaryButton label="완료" onPress={() => setStartOpen(false)} />
        </View>
      </Sheet>
    </>
  );
}

const st = StyleSheet.create({
  header: { backgroundColor: '#FFFFFF', paddingHorizontal: 20, paddingTop: 12, paddingBottom: 20 },
  dot: { width: 14, height: 14, borderRadius: 7, marginTop: 3 },
  dotNow: { backgroundColor: C.blue, borderWidth: 3, borderColor: '#DDE5FB' },
  dotPast: { backgroundColor: '#FFFFFF', borderWidth: 3, borderColor: '#A9B0BC' },
  line: { flex: 1, width: 2, backgroundColor: '#D5D9E0', marginVertical: 4 },
  label: { fontSize: 14, fontWeight: '700', color: C.ink },
  option: { flex: 1, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  optionOn: { borderWidth: 2, borderColor: C.blue, backgroundColor: C.blueSoft },
  optionOff: { borderWidth: 1, borderColor: C.field, backgroundColor: '#FFFFFF' },
  optionText: { fontSize: 12, fontWeight: '700', color: C.ink2 },
});
