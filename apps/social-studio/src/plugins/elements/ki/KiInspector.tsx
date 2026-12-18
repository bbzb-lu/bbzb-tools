import { Segmented, Switch } from '@bbzb/ui';
import type { Element } from '../../../model/types';
import { apply } from '../../../store/document';
import { OpacitySlider } from '../../../ui/OpacitySlider';
import { Section } from '../../../ui/Section';
import { kiRatio } from './images';
import type { KiProps } from './schema';

const kindNames: Record<KiProps['kind'], string> = { kreis: 'Kreis «KI»', generiert: 'KI generiert', modifiziert: 'KI modifiziert' };

/** Ein apply je Wahl. Wechselt die Form (Kreis ↔ Label), bleibt die Höhe und die Mitte, die Breite folgt dem neuen Bild. */
async function change(el: Element<KiProps>, patch: Partial<KiProps>) {
  const props = { ...el.props, ...patch };
  let ratio: number;
  try {
    ratio = await kiRatio(props);
  } catch {
    return;
  }
  apply((d) => {
    const e = d.elements[el.id] as Element<KiProps> | undefined;
    if (!e) return;
    const width = e.height * ratio;
    e.x += (e.width - width) / 2;
    e.width = width;
    e.props = { ...e.props, ...patch };
  });
}

export function KiInspector({ el }: { el: Element<KiProps> }) {
  return (
    <Section heading="Darstellung" id="darstellung-ki" collapsible defaultOpen>
      <OpacitySlider el={el} />
      <fieldset className="choice">
        <legend>Art</legend>
        <select aria-label="Art" value={el.props.kind} onChange={(e) => void change(el, { kind: e.target.value as KiProps['kind'] })}>
          {Object.entries(kindNames).map(([k, n]) => (
            <option key={k} value={k}>{n}</option>
          ))}
        </select>
      </fieldset>
      <Segmented legend="Fläche" value={el.props.tone} options={[['hell', 'Hell'], ['dunkel', 'Dunkel']]} onChange={(tone) => void change(el, { tone })} />
      <Switch checked={el.props.transparent} onChange={(transparent) => void change(el, { transparent })}>
        Transparent
        <span aria-hidden="true" className="switch-state">{el.props.transparent ? 'Ja' : 'Nein'}</span>
      </Switch>
    </Section>
  );
}
