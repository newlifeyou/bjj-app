import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { ReactNode, useState } from 'react';
import { Modal, Platform, Pressable, StyleSheet, Text, TextInput, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BELT_COLORS } from '@/lib/belts';
import { dotted, fromKey, isValidKey, toKey } from '@/lib/dates';
import { C } from '@/lib/theme';

export function Card({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  return <View style={[s.card, style]}>{children}</View>;
}

export function SectionTitle({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <View style={s.sectionRow}>
      <Text style={s.sectionTitle}>{children}</Text>
      {right}
    </View>
  );
}

export function Chip({ label, active, onPress, square }: { label: string; active: boolean; onPress: () => void; square?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      style={[s.chip, square && { borderRadius: 8 }, active ? s.chipOn : s.chipOff]}>
      <Text style={[s.chipText, { color: active ? '#FFFFFF' : C.ink2 }]}>{label}</Text>
    </Pressable>
  );
}

export function PrimaryButton({ label, onPress, style }: { label: string; onPress: () => void; style?: ViewStyle }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [s.primary, pressed && { opacity: 0.85 }, style]}>
      <Text style={s.primaryText}>{label}</Text>
    </Pressable>
  );
}

export function SecondaryButton({ label, onPress, style }: { label: string; onPress: () => void; style?: ViewStyle }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [s.secondary, pressed && { opacity: 0.7 }, style]}>
      <Text style={s.secondaryText}>{label}</Text>
    </Pressable>
  );
}

export function BeltBar({ color, stripes, width = 96, height = 14 }: { color: string; stripes: number; width?: number; height?: number }) {
  const tabW = Math.round(width * 0.38);
  const stripeW = Math.max(3, Math.round(height / 5));
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ width, height, borderRadius: 3, overflow: 'hidden', flexDirection: 'row', borderWidth: color === '화이트' ? 1 : 0, borderColor: C.field }}>
      <View style={{ flex: 1, backgroundColor: BELT_COLORS[color] ?? '#FFFFFF' }} />
      <View
        style={{
          width: tabW,
          backgroundColor: color === '블랙' ? '#C8102E' : '#14171F',
          flexDirection: 'row',
          justifyContent: 'flex-end',
          gap: stripeW,
          paddingRight: stripeW + 1,
        }}>
        {Array.from({ length: stripes }, (_, i) => (
          <View key={i} style={{ width: stripeW, height: '100%', backgroundColor: '#FFFFFF' }} />
        ))}
      </View>
    </View>
  );
}

export function Counter({ label, value, onChange }: { label: string; value: number; onChange: (n: number) => void }) {
  return (
    <View style={s.counterRow}>
      <Text style={{ fontSize: 15, color: C.ink, flex: 1 }}>{label}</Text>
      <Pressable accessibilityLabel={`${label} 줄이기`} onPress={() => onChange(Math.max(0, value - 1))} style={s.counterBtn}>
        <Ionicons name="remove" size={20} color={C.ink2} />
      </Pressable>
      <Text style={s.counterValue}>{value}</Text>
      <Pressable accessibilityLabel={`${label} 늘리기`} onPress={() => onChange(value + 1)} style={s.counterBtn}>
        <Ionicons name="add" size={20} color={C.ink2} />
      </Pressable>
    </View>
  );
}

export function Field({ label, value, onChangeText, placeholder, multiline, keyboardType }: {
  label: string; value: string; onChangeText: (t: string) => void; placeholder?: string; multiline?: boolean; keyboardType?: 'numeric' | 'default';
}) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={s.fieldLabel}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#8A8F98"
        multiline={multiline}
        keyboardType={keyboardType}
        style={[s.input, multiline && { minHeight: 76, paddingTop: 12, textAlignVertical: 'top' }]}
      />
    </View>
  );
}

/** Date field: native calendar on Android/iOS, typed YYYY-MM-DD on web. */
export function DateField({ label, value, onChange }: { label: string; value: string; onChange: (key: string) => void }) {
  const [text, setText] = useState(value);
  const [iosOpen, setIosOpen] = useState(false);

  if (Platform.OS === 'web') {
    return (
      <View style={{ gap: 6 }}>
        <Text style={s.fieldLabel}>{label}</Text>
        <TextInput
          accessibilityLabel={label}
          value={text}
          onChangeText={(t) => {
            setText(t);
            if (isValidKey(t)) onChange(t);
          }}
          placeholder="2026-01-31"
          placeholderTextColor="#8A8F98"
          style={s.input}
        />
      </View>
    );
  }

  const open = () => {
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value: fromKey(value),
        mode: 'date',
        maximumDate: new Date(),
        onValueChange: (_e, date) => onChange(toKey(date)),
      });
    } else {
      setIosOpen((o) => !o);
    }
  };

  return (
    <View style={{ gap: 6 }}>
      <Text style={s.fieldLabel}>{label}</Text>
      <Pressable accessibilityRole="button" accessibilityLabel={`${label}: ${dotted(value)}`} onPress={open} style={[s.input, s.dateBtn]}>
        <Text style={{ fontSize: 15, color: C.ink }}>{dotted(value)}</Text>
        <Ionicons name="calendar-outline" size={20} color={C.ink2} />
      </Pressable>
      {iosOpen && (
        <DateTimePicker
          value={fromKey(value)}
          mode="date"
          display="inline"
          maximumDate={new Date()}
          onValueChange={(_e, date) => onChange(toKey(date))}
        />
      )}
    </View>
  );
}

/** Bottom sheet built on Modal. */
export function Sheet({ visible, onClose, title, right, children, tall }: {
  visible: boolean; onClose: () => void; title: string; right?: ReactNode; children: ReactNode; tall?: boolean;
}) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={s.backdrop}>
        <Pressable style={{ flex: 1 }} onPress={onClose} accessibilityLabel="닫기" />
        <View style={[s.sheet, { paddingBottom: Math.max(insets.bottom, 16) }, tall && { height: '85%' }]}>
          <View style={s.grabber} />
          <View style={s.sheetHeader}>
            <Text style={s.sheetTitle}>{title}</Text>
            {right}
          </View>
          {children}
        </View>
      </View>
    </Modal>
  );
}

export const s = StyleSheet.create({
  card: { backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 14, padding: 16 },
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 10 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: C.ink },
  chip: { minHeight: 36, paddingHorizontal: 14, borderRadius: 18, borderWidth: 1, justifyContent: 'center' },
  chipOn: { backgroundColor: C.blue, borderColor: C.blue },
  chipOff: { backgroundColor: '#FFFFFF', borderColor: C.field },
  chipText: { fontSize: 13, fontWeight: '700' },
  primary: { height: 50, borderRadius: 12, backgroundColor: C.blue, alignItems: 'center', justifyContent: 'center' },
  primaryText: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  secondary: { height: 50, borderRadius: 12, borderWidth: 1, borderColor: C.field, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  secondaryText: { color: C.ink, fontSize: 15, fontWeight: '700' },
  counterRow: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 8, borderTopWidth: 1, borderTopColor: C.lineSoft },
  counterBtn: { width: 44, height: 44, borderRadius: 10, borderWidth: 1, borderColor: C.field, alignItems: 'center', justifyContent: 'center' },
  counterValue: { width: 40, textAlign: 'center', fontSize: 17, fontWeight: '800', color: C.ink },
  fieldLabel: { fontSize: 15, fontWeight: '700', color: C.ink },
  input: { minHeight: 48, borderWidth: 1, borderColor: C.field, borderRadius: 10, paddingHorizontal: 12, fontSize: 15, color: C.ink, backgroundColor: '#FFFFFF' },
  dateBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backdrop: { flex: 1, backgroundColor: 'rgba(20,23,31,0.45)' },
  sheet: { backgroundColor: '#FFFFFF', borderTopLeftRadius: 20, borderTopRightRadius: 20, paddingHorizontal: 20, paddingTop: 10 },
  grabber: { width: 40, height: 4, borderRadius: 2, backgroundColor: C.field, alignSelf: 'center' },
  sheetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 8, minHeight: 44 },
  sheetTitle: { fontSize: 18, fontWeight: '800', color: C.ink },
});
