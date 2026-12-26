import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Card, Chip, Counter, DateField, Field, PrimaryButton, SecondaryButton, SectionTitle, Sheet } from '@/components/ui';
import { prettyDate, todayKey } from '@/lib/dates';
import { Log, newId, useStore } from '@/lib/store';
import { categoryOf, CLASS_KINDS, CUSTOM_CATEGORY, TECHNIQUES } from '@/lib/techniques';
import { C } from '@/lib/theme';

function blankLog(): Log {
  return { id: newId(), date: todayKey(), kind: '기', mins: 90, techs: [], rounds: 0, subsFor: 0, subsAgainst: 0, good: '', improve: '', injury: '' };
}

export default function LogEditScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { logs, saveLog, deleteLog } = useStore();
  const existing = logs.find((l) => l.id === id);
  const [draft, setDraft] = useState<Log>(() => (existing ? { ...existing, techs: [...existing.techs] } : blankLog()));
  const [minsText, setMinsText] = useState(String(draft.mins));
  const [pickerOpen, setPickerOpen] = useState(false);
  const insets = useSafeAreaInsets();

  const set = <K extends keyof Log>(k: K, v: Log[K]) => setDraft((d) => ({ ...d, [k]: v }));
  const toggleTech = (t: string) =>
    setDraft((d) => ({ ...d, techs: d.techs.includes(t) ? d.techs.filter((x) => x !== t) : [...d.techs, t] }));

  const save = () => {
    saveLog({ ...draft, mins: Math.max(0, parseInt(minsText, 10) || 0) });
    router.back();
  };

  const remove = () => {
    const doDelete = () => {
      deleteLog(draft.id);
      router.back();
    };
    if (Platform.OS === 'web') {
      doDelete();
      return;
    }
    Alert.alert('이 기록을 삭제할까요?', '삭제하면 되돌릴 수 없어요.', [
      { text: '취소', style: 'cancel' },
      { text: '삭제', style: 'destructive', onPress: doDelete },
    ]);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Stack.Screen options={{ title: existing ? '수련 기록' : '새 기록' }} />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }} keyboardShouldPersistTaps="handled">
        <Text style={st.title}>{prettyDate(draft.date)}</Text>

        <Card style={{ gap: 14 }}>
          <View>
            <SectionTitle>수업 종류</SectionTitle>
            <View style={st.wrap}>
              {CLASS_KINDS.map((k) => (
                <Chip key={k} label={k} active={draft.kind === k} onPress={() => set('kind', k)} />
              ))}
            </View>
          </View>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <View style={{ flex: 1 }}>
              <DateField label="날짜" value={draft.date} onChange={(d) => set('date', d)} />
            </View>
            <View style={{ flex: 1 }}>
              <Field label="수련 시간 (분)" value={minsText} onChangeText={setMinsText} keyboardType="numeric" />
            </View>
          </View>
        </Card>

        <Card>
          <SectionTitle right={<Text style={{ fontSize: 12, color: C.muted }}>{draft.techs.length}개 선택</Text>}>배운 기술</SectionTitle>
          <Pressable onPress={() => setPickerOpen(true)} accessibilityRole="button" style={st.picker}>
            <Text style={{ fontSize: 15, color: C.muted }}>기술 찾아서 추가</Text>
            <Ionicons name="chevron-down" size={20} color={C.ink2} />
          </Pressable>
          {draft.techs.length > 0 && (
            <View style={[st.wrap, { marginTop: 10 }]}>
              {draft.techs.map((t) => (
                <Pressable key={t} onPress={() => toggleTech(t)} accessibilityLabel={`${t} 빼기`} style={st.techChip}>
                  <Text style={{ fontSize: 13, fontWeight: '700', color: C.blueDark }}>{t}</Text>
                  <Ionicons name="close" size={16} color={C.blueDark} />
                </Pressable>
              ))}
            </View>
          )}
        </Card>

        <Card style={{ paddingBottom: 8 }}>
          <SectionTitle>스파링 기록</SectionTitle>
          <Counter label="스파링 라운드" value={draft.rounds} onChange={(n) => set('rounds', n)} />
          <Counter label="내가 잡은 서브미션" value={draft.subsFor} onChange={(n) => set('subsFor', n)} />
          <Counter label="탭 당한 횟수" value={draft.subsAgainst} onChange={(n) => set('subsAgainst', n)} />
        </Card>

        <Card style={{ gap: 14 }}>
          <Field label="잘된 점" value={draft.good} onChangeText={(t) => set('good', t)} placeholder="오늘 잘 통한 기술, 좋았던 순간" multiline />
          <Field label="다음에 고칠 점" value={draft.improve} onChangeText={(t) => set('improve', t)} placeholder="막혔던 포지션, 관장님 피드백" multiline />
          <Field label="컨디션·부상" value={draft.injury} onChangeText={(t) => set('injury', t)} placeholder="아픈 곳이 있으면 적어두세요" multiline />
        </Card>

        {existing && (
          <Pressable onPress={remove} accessibilityRole="button" style={{ height: 44, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: C.danger, fontSize: 14, fontWeight: '700' }}>이 기록 삭제</Text>
          </Pressable>
        )}
      </ScrollView>

      <View style={[st.bottomBar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <SecondaryButton label="취소" onPress={() => router.back()} style={{ flex: 1 }} />
        <PrimaryButton label="저장" onPress={save} style={{ flex: 2 }} />
      </View>

      <TechniquePicker visible={pickerOpen} onClose={() => setPickerOpen(false)} selected={draft.techs} onToggle={toggleTech} />
    </KeyboardAvoidingView>
  );
}

function TechniquePicker({ visible, onClose, selected, onToggle }: {
  visible: boolean; onClose: () => void; selected: string[]; onToggle: (t: string) => void;
}) {
  const [cat, setCat] = useState('전체');
  const [customOpen, setCustomOpen] = useState(false);
  const [customText, setCustomText] = useState('');

  const groups = useMemo(() => {
    const customs = selected.filter((t) => categoryOf(t) === CUSTOM_CATEGORY);
    const lib = TECHNIQUES.filter(([c]) => cat === '전체' || c === cat);
    return (cat === '전체' && customs.length ? [['직접 입력한 기술', customs] as [string, string[]]] : []).concat(lib);
  }, [cat, selected]);

  const addCustom = () => {
    const t = customText.trim();
    if (!t) return;
    if (!selected.includes(t)) onToggle(t);
    setCustomText('');
  };

  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      tall
      title="배운 기술 선택"
      right={
        <Pressable onPress={onClose} accessibilityRole="button" style={{ height: 44, justifyContent: 'center', paddingLeft: 16 }}>
          <Text style={{ color: C.blue, fontSize: 15, fontWeight: '800' }}>완료 ({selected.length})</Text>
        </Pressable>
      }>
      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, paddingVertical: 10 }}>
          {['전체', ...TECHNIQUES.map(([c]) => c)].map((c) => (
            <Chip key={c} label={c} active={cat === c} onPress={() => setCat(c)} />
          ))}
        </ScrollView>
      </View>
      <ScrollView style={{ flex: 1 }} keyboardShouldPersistTaps="handled">
        <Pressable onPress={() => setCustomOpen((o) => !o)} accessibilityRole="button" style={st.customRow}>
          <Ionicons name="add" size={22} color={C.blue} />
          <Text style={{ fontSize: 15, fontWeight: '700', color: C.blue }}>직접 입력</Text>
        </Pressable>
        {customOpen && (
          <View style={{ flexDirection: 'row', gap: 8, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.lineSoft }}>
            <TextInput
              accessibilityLabel="기술 이름"
              value={customText}
              onChangeText={setCustomText}
              onSubmitEditing={addCustom}
              placeholder="예) 베림보로 → 백테이크"
              placeholderTextColor="#8A8F98"
              autoFocus
              style={[st.input, { flex: 1 }]}
            />
            <Pressable onPress={addCustom} accessibilityRole="button" style={st.addBtn}>
              <Text style={{ color: '#FFFFFF', fontSize: 14, fontWeight: '700' }}>추가</Text>
            </Pressable>
          </View>
        )}
        {groups.map(([group, list]) => (
          <View key={group}>
            <Text style={st.groupTitle}>{group}</Text>
            {list.map((t) => {
              const on = selected.includes(t);
              return (
                <Pressable
                  key={t}
                  onPress={() => onToggle(t)}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: on }}
                  style={st.techRow}>
                  <Text style={{ fontSize: 15, color: on ? C.blueDark : C.ink, fontWeight: on ? '700' : '400' }}>{t}</Text>
                  <View style={[st.box, on ? { backgroundColor: C.blue, borderWidth: 0 } : null]}>
                    {on && <Ionicons name="checkmark" size={16} color="#FFFFFF" />}
                  </View>
                </Pressable>
              );
            })}
          </View>
        ))}
        <View style={{ height: 24 }} />
      </ScrollView>
    </Sheet>
  );
}

const st = StyleSheet.create({
  title: { fontSize: 22, fontWeight: '800', color: C.ink, marginHorizontal: 4, marginBottom: 2 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  picker: { height: 48, borderWidth: 1, borderColor: C.field, borderRadius: 10, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  techChip: { minHeight: 36, paddingLeft: 12, paddingRight: 8, borderRadius: 18, borderWidth: 1, borderColor: C.blue, backgroundColor: C.blueSoft, flexDirection: 'row', alignItems: 'center', gap: 4 },
  bottomBar: { flexDirection: 'row', gap: 8, backgroundColor: '#FFFFFF', borderTopWidth: 1, borderTopColor: C.line, paddingHorizontal: 16, paddingTop: 12 },
  customRow: { height: 52, flexDirection: 'row', alignItems: 'center', gap: 8, borderBottomWidth: 1, borderBottomColor: C.lineSoft },
  input: { minHeight: 48, borderWidth: 1, borderColor: C.field, borderRadius: 10, paddingHorizontal: 12, fontSize: 15, color: C.ink },
  addBtn: { height: 48, paddingHorizontal: 18, borderRadius: 10, backgroundColor: C.blue, alignItems: 'center', justifyContent: 'center' },
  groupTitle: { fontSize: 13, fontWeight: '800', color: C.muted, paddingTop: 18, paddingBottom: 4 },
  techRow: { height: 50, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: C.lineSoft },
  box: { width: 24, height: 24, borderRadius: 6, borderWidth: 2, borderColor: C.field, alignItems: 'center', justifyContent: 'center' },
});
