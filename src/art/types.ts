/** Tasarımdan aktarılan çizimlerin veri biçimi: küçük bir SVG ağacı. */
export type ArtNode = {
  t: 'g' | 'path' | 'circle' | 'ellipse' | 'rect' | 'line' | 'polyline' | 'polygon';
  p: Record<string, string | number>;
  /** bg: arka plan (kenarsız kullanımda gizlenir), wash: boya katmanı, pen: kalem çizgileri */
  l?: 'bg' | 'wash' | 'pen';
  c?: ArtNode[];
};
