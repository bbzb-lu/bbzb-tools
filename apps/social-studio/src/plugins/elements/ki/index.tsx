import type { Anchor, EditorContext, ElementType } from '../../../core/types';
import { addElement, nextName } from '../../../model/elements';
import { kiLabel } from '../../../tokens';
import { kiRatio } from './images';
import { KiInspector } from './KiInspector';
import { KiNode } from './KiNode';
import { kiPropsSchema, type KiProps } from './schema';

const FAILED = 'Die KI-Deklaration konnte nicht geladen werden. Lade die Seite neu.';

async function insertKi(ctx: EditorContext, at?: Anchor): Promise<void> {
  const props: KiProps = { kind: 'generiert', tone: 'dunkel', transparent: false };
  let ratio: number;
  try {
    ratio = await kiRatio(props);
  } catch {
    return ctx.notify('error', FAILED);
  }
  const { width: W, height: H } = ctx.project.format;
  const height = kiLabel.height;
  const width = Math.round(height * ratio);
  const center = (typeof at === 'function' ? at() : at) ?? { x: ctx.currentSlide * W + W / 2, y: H / 2 };
  const id = crypto.randomUUID();
  ctx.apply((d) =>
    addElement(d, {
      id,
      type: 'ki',
      name: nextName(d, 'KI-Deklaration'),
      x: center.x - width / 2,
      y: center.y - height / 2,
      width,
      height,
      rotation: 0,
      opacity: 1,
      visible: true,
      locked: false,
      props,
    }),
  );
  ctx.select(id);
}

export const kiType: ElementType<KiProps> = {
  id: 'ki',
  label: 'KI-Deklaration',
  propsSchema: kiPropsSchema,
  Render: KiNode,
  Inspector: KiInspector,
  // Nur Ecken: das Label verzerrt nie, auch nicht mit Shift.
  anchors: ['top-left', 'top-right', 'bottom-left', 'bottom-right'],
  afterTransform: (el, box) => ({ ...box, height: (box.width * el.height) / el.width }),
  variants: [{ id: 'ki', label: 'KI-Deklaration' }],
  insertVariant: (_variant, ctx, at) => insertKi(ctx, at),
};
