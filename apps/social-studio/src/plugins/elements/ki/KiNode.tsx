import { Group, Image as KImage, Rect } from 'react-konva';
import { useEffect, useState } from 'react';
import { loadUrlImage, MISSING_BRAND_NODE, useMissingBrandNotice } from '../../../canvas/images';
import { inGroupDrag } from '../../../canvas/multiGesture';
import type { ElementRenderProps } from '../../../core/types';
import { updateElement } from '../../../model/elements';
import { apply } from '../../../store/document';
import { colors } from '../../../tokens';
import { kiUrl } from './images';
import type { KiProps } from './schema';

export function KiNode({ el }: ElementRenderProps<KiProps>) {
  const { id, width, height } = el;
  const url = kiUrl(el.props);
  // Beim Wechsel bleibt das alte Bild stehen, bis das neue geladen ist.
  const [state, setState] = useState<{ url: string; img?: HTMLImageElement }>();
  useEffect(() => {
    if (!url) return;
    let live = true;
    loadUrlImage(url).then(
      (img) => live && setState({ url, img }),
      () => live && setState({ url }),
    );
    return () => {
      live = false;
    };
  }, [url]);
  // Fehlendes Bild: Platzhalter, der Export bricht dann ab statt es wegzulassen.
  const failed = !url || (state?.url === url && !state.img);
  useMissingBrandNotice(failed);

  return (
    <Group
      id={id}
      x={el.x}
      y={el.y}
      rotation={el.rotation}
      opacity={el.opacity}
      draggable={!el.locked}
      listening={!el.locked}
      onDragEnd={(e) => {
        if (e.target !== e.currentTarget || inGroupDrag(id)) return; // mehrere: commitMove schreibt alle
        apply((d) => updateElement(d, id, { x: e.target.x(), y: e.target.y() }));
      }}
    >
      {failed && <Rect name={MISSING_BRAND_NODE} width={width} height={height} fill={colors.blauschwarz} />}
      {!failed && state?.img && <KImage image={state.img} width={width} height={height} />}
    </Group>
  );
}
