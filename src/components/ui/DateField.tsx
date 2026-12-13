import { useEffect, useState } from 'react';
import { TextInput } from 'react-native';
import { parse } from '@/domain/dates';
import { ui } from '@/theme/fonts';
import { colors } from '@/theme/tokens';

/** Mobil: YYYY-AA-GG biçiminde yazılan tarih. (Web sürümü DateField.web.tsx'te, yerel tarih seçici ile.) */
export function DateField({ value, onChange, max, label }: { value: string; onChange: (v: string) => void; max?: string; label: string }) {
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  return (
    <TextInput
      accessibilityLabel={label}
      value={text}
      onChangeText={(t) => {
        setText(t);
        const x = parse(t);
        if (/^\d{4}-\d{2}-\d{2}$/.test(t) && x.m >= 1 && x.m <= 12 && x.d >= 1 && x.d <= 31 && (!max || t <= max)) onChange(t);
      }}
      placeholder="YYYY-AA-GG"
      keyboardType="numbers-and-punctuation"
      style={{ fontFamily: ui.bodyBold, fontSize: 15, color: colors.cherry, minWidth: 120, textAlign: 'right', paddingVertical: 8 }}
    />
  );
}
