import TeaTabs from '../TeaTabs';
import { Crumbs, Facts, More, type SectionProps } from './shared';

export default function Tea({ c, content, ctx }: SectionProps) {
  if (!(c.tea.visible)) return null;
  return (
    <section className="section section--dark" id="tea">
      <div className="wrap">
        <TeaTabs
          content={c.tea}
          teaExport={content.teaExport}
          teaImport={content.teaImport}
          asPage={ctx.mode === 'page' && ctx.main === 'tea'}
          top={ctx.mode === 'page' && ctx.main === 'tea' ? <Crumbs ctx={ctx} title={ctx.name('tea')} /> : null}
          more={<More ctx={ctx} k="tea" />}
        />
        <Facts items={c.tea.facts} className="facts facts--dark stagger" />
      </div>
    </section>
  );
}
