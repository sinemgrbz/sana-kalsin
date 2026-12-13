import { colors } from '@/theme/tokens';

/** Web: tarayıcının kendi tarih seçicisi. */
export function DateField({ value, onChange, max, label }: { value: string; onChange: (v: string) => void; max?: string; label: string }) {
  return (
    <input
      type="date"
      aria-label={label}
      value={value}
      max={max}
      onChange={(e) => e.target.value && onChange(e.target.value)}
      style={{
        border: 0,
        background: 'transparent',
        color: colors.cherry,
        fontFamily: 'Nunito_700Bold, system-ui, sans-serif',
        fontSize: 15,
        minHeight: 40,
        textAlign: 'right',
        cursor: 'pointer',
      }}
    />
  );
}
