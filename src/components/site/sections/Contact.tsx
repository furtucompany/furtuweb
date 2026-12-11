import QuoteForm from '../QuoteForm';
import { Display } from '../SmartLink';
import { phoneList, telLink, waDisplay, waLink } from '@/lib/utils';
import { Crumbs, type SectionProps } from './shared';

export default function Contact({ c, settings, ctx }: SectionProps) {
  return (
    <section className="section section--grey" id="contact">
      <div className="wrap contact">
        <div className="contact__info fade">
          {ctx.mode === 'page' && ctx.main === 'contact' && <Crumbs ctx={ctx} title={ctx.name('contact')} />}
          {c.contact.label && <p className="label">{c.contact.label}</p>}
          {ctx.mode === 'page' && ctx.main === 'contact' ? (
            <h1>
              <Display text={c.contact.heading} />
            </h1>
          ) : (
            <h2>
              <Display text={c.contact.heading} />
            </h2>
          )}
          {c.contact.intro && <p className="intro">{c.contact.intro}</p>}
          <ul className="details">
            {settings.email && (
              <li>
                <span>{c.contact.emailLabel}</span>
                <a href={`mailto:${settings.email}`}>{settings.email}</a>
              </li>
            )}
            {phoneList(settings.phone).length > 0 && (
              <li>
                <span>{c.contact.phoneLabel}</span>
                <div className="details__many">
                  {phoneList(settings.phone).map((p) => (
                    <a key={p} href={telLink(p)}>
                      {p}
                    </a>
                  ))}
                </div>
              </li>
            )}
            {settings.whatsapp && (
              <li>
                <span>WhatsApp</span>
                <div className="details__many">
                  <a href={waLink(settings.whatsapp)} target="_blank" rel="noopener">
                    {c.contact.whatsappLabel}
                  </a>
                  <small>{waDisplay(settings.whatsapp)}</small>
                </div>
              </li>
            )}
            {settings.address && (
              <li>
                <span>{c.contact.officeLabel}</span>
                {settings.address}
              </li>
            )}
            {settings.hours && (
              <li>
                <span>{c.contact.hoursLabel}</span>
                {settings.hours}
              </li>
            )}
          </ul>
        </div>
        <QuoteForm types={c.contact.types} labels={c.contact} />
      </div>
    </section>
  );
}
