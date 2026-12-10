import type { SiteContent } from '@/content/defaults';
import type { SiteSettings } from '@/lib/data';
import { waLink } from '@/lib/utils';
import Logo from '../Logo';
import { FacebookIcon, LinkedInIcon, TelegramIcon, WhatsAppIcon } from './icons';
import LocalTime from './LocalTime';
import NewsletterForm from './NewsletterForm';
import SmartLink from './SmartLink';

// Everything here is edited in the admin: Website content → Footer (and Company name for the logo,
// Settings for the email, phone and social links).
export default function Footer({ content, settings, year, hidden }: { content: SiteContent; settings: SiteSettings; year: number; hidden: string[] }) {
  const { footer, general } = content;
  const social = [
    { href: settings.linkedin, label: 'LinkedIn', Icon: LinkedInIcon },
    { href: settings.facebook, label: 'Facebook', Icon: FacebookIcon },
    { href: settings.telegram, label: 'Telegram', Icon: TelegramIcon },
    { href: settings.whatsapp && waLink(settings.whatsapp), label: 'WhatsApp', Icon: WhatsAppIcon },
  ].filter((s) => s.href);
  // the statement: first line in white, the rest in grey
  const [first, ...rest] = footer.tagline.split('\n').filter(Boolean);
  const reach = footer.showContact
    ? [
        settings.email && { label: 'Email', value: settings.email, href: `mailto:${settings.email}` },
        settings.phone && { label: 'Phone', value: settings.phone, href: `tel:${settings.phone.replace(/[^\d+]/g, '')}` },
        settings.whatsapp && { label: 'WhatsApp', value: 'Chat with our trade team', href: waLink(settings.whatsapp), external: true },
      ].filter((r) => !!r)
    : [];
  const logo = <Logo style={general.logo} image={general.logoImage} name={general.brand} />;

  return (
    <footer className="footer">
      <div className="wrap">
        {!footer.bigLogo && <div className="footer__logo">{logo}</div>}
        {(first || reach.length > 0 || footer.clockLabel) && (
          <div className="footer__lead">
            {first && (
              <p className="footer__statement">
                {first}
                {rest.map((line, i) => (
                  <span key={i}>{line}</span>
                ))}
              </p>
            )}
            {(reach.length > 0 || footer.clockLabel) && (
              <ul className="footer__reach">
                {reach.map((r) => (
                  <li key={r.label}>
                    <span>{r.label}</span>
                    <a href={r.href} {...('external' in r ? { target: '_blank', rel: 'noopener' } : {})}>
                      {r.value}
                    </a>
                  </li>
                ))}
                {footer.clockLabel && (
                  <li>
                    <span>{footer.clockLabel}</span>
                    <p>
                      <LocalTime /> <small>local time (EAT)</small>
                    </p>
                  </li>
                )}
              </ul>
            )}
          </div>
        )}
        <div className="footer__top">
          <nav className="footer__cols" aria-label="Footer">
            {footer.columns.map((col, i) => (
              <div key={i}>
                <h4>{col.title}</h4>
                {col.links.map((l, j) => (
                  <SmartLink key={j} link={l.link} hidden={hidden} hideEmpty>
                    {l.label}
                  </SmartLink>
                ))}
              </div>
            ))}
          </nav>
          <div className="footer__side">
            {footer.newsletterVisible && <NewsletterForm title={footer.newsletterTitle} text={footer.newsletterText} placeholder={footer.newsletterPlaceholder} />}
            {social.length > 0 && (
              <div className="social">
                {social.map(({ href, label, Icon }) => (
                  <a key={label} href={href} aria-label={label} target="_blank" rel="noopener">
                    <Icon />
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
        <div className="footer__base">
          <p>
            Copyright © {year} {general.legalName}. All rights reserved.
          </p>
          <div className="footer__base-end">
            {footer.region && <p>{footer.region}</p>}
            {footer.backToTop && (
              <a className="footer__top-link" href="#">
                {footer.backToTop}
              </a>
            )}
          </div>
        </div>
      </div>
      {footer.bigLogo && (
        <div className="footer__giant wrap" aria-hidden="true">
          {logo}
        </div>
      )}
    </footer>
  );
}
