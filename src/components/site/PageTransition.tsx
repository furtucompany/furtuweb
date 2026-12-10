import { ViewTransition } from 'react';

// Moving between pages: the new page rises over the old one like a sheet, while the menu bar
// stays put (see "Page transitions" in site.css). Browsers without the View Transitions API
// simply switch pages.
export default function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="page-enter" exit="page-exit" default="none">
      {children}
    </ViewTransition>
  );
}

// A product photo that morphs between pages: the related-product card you click and the photo
// on that product's page carry the same name, so the browser flies one into the other. Only
// active when both ends are on screen in the same navigation; otherwise it is a plain element.
// The child must be a single element (the photo's frame).
export function ProductPhoto({ slug, children }: { slug: string; children: React.ReactElement }) {
  return (
    <ViewTransition name={`prod-${slug}`} share="prod-photo" default="none">
      {children}
    </ViewTransition>
  );
}
