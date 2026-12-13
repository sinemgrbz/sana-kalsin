import { memo, useId, useMemo, useRef, useState } from 'react';
import { Image, PanResponder, Platform, StyleSheet, Text, View, type GestureResponderEvent } from 'react-native';
import Svg, { Circle, Defs, Path, Pattern, Rect } from 'react-native-svg';
import { FamilyArt, StickerArt } from '@/art/Art';
import { resolveText } from '@/domain/pages';
import type { Page, PageElement } from '@/domain/types';
import { fontFamily } from '@/theme/fonts';
import { colors, PAGE_H, PAGE_W } from '@/theme/tokens';

type Props = {
  page: Pick<Page, 'bg' | 'texture' | 'els' | 'date'>;
  /** Ekrandaki genişlik (px). Yükseklik oranla hesaplanır. */
  width: number;
  birth: string;
  editable?: boolean;
  selectedId?: string;
  onSelect?: (id: string) => void;
  onDragStart?: (id: string) => void;
  onMove?: (id: string, x: number, y: number) => void;
  onResize?: (id: string, factor: number) => void;
  drawMode?: boolean;
  drawColor?: string;
  drawWidth?: number;
  onStroke?: (d: string) => void;
  label?: string;
};

/**
 * Bir anı sayfasını çizer. Sayfa her zaman 342 × 540 mantıksal birimdir;
 * ekrana `width / 342` oranıyla ölçeklenir. Aynı bileşen küçük önizlemede,
 * sayfa görünümünde, düzenleyicide ve kitapta kullanılır.
 * Arayüz rengi sayfaya karışmaz: sayfa yalnızca kendi kâğıt rengini kullanır.
 */
export const PageCanvas = memo(function PageCanvas(props: Props) {
  const { page, width, birth, editable, selectedId, drawMode } = props;
  const s = width / PAGE_W;
  const height = Math.round(PAGE_H * s);
  const patternId = 'dots' + useId().replace(/[^a-zA-Z0-9]/g, '');

  return (
    <View
      accessibilityRole={editable ? undefined : 'image'}
      accessibilityLabel={props.label}
      style={[styles.page, { width, height, backgroundColor: page.bg || '#FFFDF9' }, Platform.OS === 'web' && editable ? webNoSelect : null]}
    >
      {page.texture === 'dots' ? (
        <Svg width={width} height={height} style={StyleSheet.absoluteFill} pointerEvents="none">
          <Defs>
            <Pattern id={patternId} width={18 * s} height={18 * s} patternUnits="userSpaceOnUse">
              <Circle cx={9 * s} cy={9 * s} r={Math.max(0.8, 1.1 * s)} fill="rgba(37,34,31,0.2)" />
            </Pattern>
          </Defs>
          <Rect width={width} height={height} fill={`url(#${patternId})`} />
        </Svg>
      ) : null}

      {editable ? (
        <View style={StyleSheet.absoluteFill} onStartShouldSetResponder={() => !drawMode} onResponderRelease={() => props.onSelect?.('')} />
      ) : null}

      {page.els.map((el, i) => (
        <ElementView
          key={el.id}
          el={el}
          z={i + 1}
          s={s}
          text={el.t === 'hand' || el.t === 'body' || el.t === 'num' ? resolveText(el, page, birth) : ''}
          editable={!!editable && !drawMode}
          selected={!!editable && selectedId === el.id}
          onSelect={props.onSelect}
          onDragStart={props.onDragStart}
          onMove={props.onMove}
          onResize={props.onResize}
        />
      ))}

      {editable && drawMode ? <DrawLayer s={s} width={width} height={height} color={props.drawColor ?? colors.cherry} sw={props.drawWidth ?? 4} onStroke={props.onStroke} /> : null}
    </View>
  );
});

const webNoSelect = { userSelect: 'none', cursor: 'default' } as unknown as object;

type ElProps = {
  el: PageElement;
  z: number;
  s: number;
  text: string;
  editable: boolean;
  selected: boolean;
  onSelect?: (id: string) => void;
  onDragStart?: (id: string) => void;
  onMove?: (id: string, x: number, y: number) => void;
  onResize?: (id: string, factor: number) => void;
};

function useLatest<T>(v: T) {
  const r = useRef(v);
  r.current = v;
  return r;
}

const ElementView = memo(function ElementView(p: ElProps) {
  const { el, s } = p;
  const latest = useLatest(p);
  const start = useRef({ x: 0, y: 0 });

  const pan = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => latest.current.editable,
        onMoveShouldSetPanResponder: () => latest.current.editable,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: () => {
          const cur = latest.current;
          start.current = { x: cur.el.x, y: cur.el.y };
          cur.onSelect?.(cur.el.id);
          cur.onDragStart?.(cur.el.id);
        },
        onPanResponderMove: (_e, g) => {
          const cur = latest.current;
          const nx = Math.round(Math.max(-80, Math.min(PAGE_W - 30, start.current.x + g.dx / cur.s)));
          const ny = Math.round(Math.max(-60, Math.min(PAGE_H - 30, start.current.y + g.dy / cur.s)));
          cur.onMove?.(cur.el.id, nx, ny);
        },
      }),
    [latest],
  );

  if (el.t === 'draw') {
    return (
      <Svg pointerEvents="none" width={PAGE_W * s} height={PAGE_H * s} viewBox={`0 0 ${PAGE_W} ${PAGE_H}`} style={[StyleSheet.absoluteFill, { zIndex: p.z }]}>
        <Path d={el.d} fill="none" stroke={el.color} strokeWidth={el.sw} strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    );
  }

  const w = el.w * s;
  const boxH = el.t === 'scene' || el.t === 'sticker' ? el.h * s : undefined;

  let content: React.ReactNode = null;
  if (el.t === 'scene') {
    content = el.src ? (
      <Image source={{ uri: el.src }} style={{ width: w, height: boxH }} resizeMode="cover" accessibilityLabel="Anı fotoğrafı" />
    ) : (
      <FamilyArt kind={el.kind ?? 'kucak'} width={w} height={boxH ?? w} bare={el.bare} />
    );
  } else if (el.t === 'sticker') {
    content = <StickerArt kind={el.kind} width={w} height={boxH ?? w} />;
  } else {
    const size = el.size * s;
    const lh = el.lh ?? (el.t === 'num' ? 0.86 : el.t === 'hand' ? 1.1 : 1.5);
    content = (
      <Text
        style={{
          fontFamily: fontFamily(el.font, el.weight),
          fontSize: size,
          lineHeight: Math.round(size * lh),
          color: el.color,
          textAlign: el.align ?? 'left',
          letterSpacing: el.t === 'num' ? -size * 0.03 : 0,
        }}
      >
        {p.text}
      </Text>
    );
  }

  return (
    <View
      {...(p.editable ? pan.panHandlers : null)}
      pointerEvents={p.editable ? 'auto' : 'none'}
      style={{
        position: 'absolute',
        left: el.x * s,
        top: el.y * s,
        width: w,
        height: boxH,
        zIndex: p.z,
        transform: el.r ? [{ rotate: `${el.r}deg` }] : undefined,
        ...(Platform.OS === 'web' && p.editable ? ({ cursor: 'grab' } as object) : null),
      }}
    >
      {content}
      {p.selected ? (
        <>
          <View pointerEvents="none" style={styles.selection} />
          {p.onResize ? <ResizeHandle onResize={(f) => latest.current.onResize?.(el.id, f)} size={Math.max(w, 40)} /> : null}
        </>
      ) : null}
    </View>
  );
});

/** Seçili öğenin sağ alt köşesindeki boyut tutamacı. */
function ResizeHandle({ onResize, size }: { onResize: (factor: number) => void; size: number }) {
  const latest = useLatest({ onResize, size });
  const last = useRef(1);
  const pan = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: () => {
          last.current = 1;
        },
        onPanResponderMove: (_e, g) => {
          const f = Math.max(0.3, Math.min(3, (latest.current.size + g.dx) / latest.current.size));
          latest.current.onResize(f / last.current);
          last.current = f;
        },
      }),
    [latest],
  );
  return (
    <View
      {...pan.panHandlers}
      accessibilityLabel="Boyutlandır"
      style={[styles.handle, Platform.OS === 'web' ? ({ cursor: 'nwse-resize' } as object) : null]}
    />
  );
}

function DrawLayer({ s, width, height, color, sw, onStroke }: { s: number; width: number; height: number; color: string; sw: number; onStroke?: (d: string) => void }) {
  const [live, setLive] = useState('');
  const pts = useRef<[number, number][]>([]);
  const latest = useLatest({ s, onStroke });
  const at = (e: GestureResponderEvent): [number, number] => [
    Math.round(e.nativeEvent.locationX / latest.current.s),
    Math.round(e.nativeEvent.locationY / latest.current.s),
  ];
  const toPath = (list: [number, number][]) => list.map((q, i) => `${i ? 'L' : 'M'}${q[0]} ${q[1]}`).join(' ');
  const pan = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: (e) => {
          pts.current = [at(e)];
          setLive(toPath(pts.current));
        },
        onPanResponderMove: (e) => {
          pts.current.push(at(e));
          setLive(toPath(pts.current));
        },
        onPanResponderRelease: () => {
          const list = pts.current.length > 1 ? pts.current : [...pts.current, [pts.current[0][0] + 1, pts.current[0][1] + 1] as [number, number]];
          latest.current.onStroke?.(toPath(list));
          pts.current = [];
          setLive('');
        },
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  return (
    <>
      {live ? (
        <Svg pointerEvents="none" width={width} height={height} viewBox={`0 0 ${PAGE_W} ${PAGE_H}`} style={[StyleSheet.absoluteFill, { zIndex: 998 }]}>
          <Path d={live} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      ) : null}
      <View
        {...pan.panHandlers}
        accessibilityLabel="Çizim alanı"
        style={[StyleSheet.absoluteFill, { zIndex: 999 }, Platform.OS === 'web' ? ({ cursor: 'crosshair', touchAction: 'none' } as object) : null]}
      />
    </>
  );
}

const styles = StyleSheet.create({
  page: { position: 'relative', overflow: 'hidden' },
  selection: {
    position: 'absolute',
    left: -5,
    top: -5,
    right: -5,
    bottom: -5,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.cherry,
    borderRadius: 4,
  },
  handle: {
    position: 'absolute',
    right: -14,
    bottom: -14,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.cherry,
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
});
