import { memo } from 'react';
import Svg, { Circle, Ellipse, G, Line, Path, Polygon, Polyline, Rect } from 'react-native-svg';
import type { FamilyKind, StickerKind } from '@/domain/types';
import { familyArt, stickerArt } from './artData';
import type { ArtNode } from './types';

const TAGS = { g: G, path: Path, circle: Circle, ellipse: Ellipse, rect: Rect, line: Line, polyline: Polyline, polygon: Polygon } as const;

function renderNodes(nodes: ArtNode[], bare: boolean, key = 'n'): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  nodes.forEach((n, i) => {
    if (bare && n.l === 'bg') return;
    const Tag = TAGS[n.t] as React.ComponentType<Record<string, unknown>>;
    const k = `${key}-${i}`;
    out.push(
      <Tag key={k} {...n.p}>
        {n.c ? renderNodes(n.c, bare, k) : null}
      </Tag>,
    );
  });
  return out;
}

type Props = { width: number; height: number; bare?: boolean; label?: string };

export const FAMILY_LABELS: Record<FamilyKind, string> = {
  kucak: 'Annesinin kucağında, pencere önünde',
  eller: 'Küçük el, annesinin parmağını tutuyor',
  park: 'Sarı ağaçların altında puset yürüyüşü',
  mama: 'Mama sandalyesinde ilk havuç püresi',
  uyku: 'Annesinin göğsünde uyuyan bebek',
  bebek: 'Oturan bebek',
};

export const STICKER_LABELS: Record<StickerKind, string> = {
  bowl: 'Mama kâsesi', window: 'Yağmurlu pencere', socks: 'Küçük çoraplar', cup: 'Bir fincan çay',
  sun: 'Güneş', heart: 'Kalp', arrow: 'Ok', leaf: 'Yaprak', cloud: 'Bulut', flower: 'Çiçek', crown: 'Taç', star: 'Yıldız',
};

/** Aile çizimi. bare: arka plan katmanları olmadan, sayfaya doğrudan boyanmış gibi. */
export const FamilyArt = memo(function FamilyArt({ kind, width, height, bare, label }: Props & { kind: FamilyKind }) {
  const nodes = familyArt[kind] ?? familyArt.kucak;
  return (
    <Svg
      width={width}
      height={height}
      viewBox="0 0 300 240"
      preserveAspectRatio={bare ? 'xMidYMid meet' : 'xMidYMid slice'}
      accessibilityLabel={label ?? FAMILY_LABELS[kind]}
    >
      {renderNodes(nodes, !!bare)}
    </Svg>
  );
});

export const StickerArt = memo(function StickerArt({ kind, width, height, label }: Props & { kind: StickerKind }) {
  const nodes = stickerArt[kind] ?? stickerArt.star;
  return (
    <Svg width={width} height={height} viewBox="0 0 200 160" preserveAspectRatio="xMidYMid meet" accessibilityLabel={label ?? STICKER_LABELS[kind]}>
      {renderNodes(nodes, false)}
    </Svg>
  );
});

export const FAMILY_KINDS = Object.keys(FAMILY_LABELS) as FamilyKind[];
export const STICKER_KINDS: StickerKind[] = ['crown', 'star', 'heart', 'sun', 'flower', 'leaf', 'cloud', 'arrow', 'bowl', 'cup', 'socks', 'window'];
