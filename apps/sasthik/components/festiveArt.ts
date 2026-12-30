// Original SVG artwork, 64x64. `g` is the shared gold gradient.
const svg = (body: string) =>
  'data:image/svg+xml;charset=utf-8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 64 64"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF1B8"/><stop offset=".45" stop-color="#D4AF37"/><stop offset="1" stop-color="#8A6414"/></linearGradient></defs>${body}</svg>`
  );

export const ROCKET = svg(
  '<path d="M32 2C41 12 42 28 39 42H25C22 28 23 12 32 2Z" fill="#BE123C"/><path d="M32 2C36 7 38 11 39 16H25C26 11 28 7 32 2Z" fill="url(#g)"/><circle cx="32" cy="25" r="5" fill="#FFF7D6" stroke="url(#g)" stroke-width="2"/><path d="M25 32L17 48L27 42ZM39 32L47 48L37 42Z" fill="url(#g)"/><path d="M27 43Q32 66 37 43Z" fill="#F59E0B"/>'
);

const burst = svg(
  '<g stroke="url(#g)" stroke-width="2.5" stroke-linecap="round"><path d="M32 4V20M32 44V60M4 32H20M44 32H60M12 12L23 23M41 41L52 52M52 12L41 23M23 41L12 52"/></g><circle cx="32" cy="32" r="5" fill="url(#g)"/>'
);
const lantern = svg(
  '<path d="M32 2V12" stroke="url(#g)" stroke-width="2"/><path d="M32 10L52 27L32 46L12 27Z" fill="#BE123C" stroke="url(#g)" stroke-width="3"/><circle cx="32" cy="28" r="7" fill="url(#g)"/><path d="M22 40V60M32 46V63M42 40V60" stroke="url(#g)" stroke-width="3"/>'
);
const toast = svg(
  '<g fill="url(#g)" stroke="#8A6414"><path d="M10 10L27 8L25 30Q19 36 14 31ZM54 10L37 8L39 30Q45 36 50 31Z"/><path d="M19 34L17 54M45 34L47 54M10 56L24 54M40 54L54 56" stroke-width="3"/></g>'
);
const pot = svg(
  '<path d="M16 26Q4 58 32 60Q60 58 48 26Z" fill="#B45309"/><rect x="14" y="21" width="36" height="7" rx="3" fill="url(#g)"/><path d="M18 21Q20 8 27 14Q32 2 37 14Q45 8 46 21Z" fill="#FFF7E0"/><path d="M14 40Q32 50 50 40" stroke="url(#g)" stroke-width="3" fill="none"/>'
);
const rose = svg(
  '<circle cx="32" cy="28" r="22" fill="#9F1239"/><path d="M32 12C48 14 48 40 32 42C18 40 18 22 32 22C40 24 40 34 32 34C27 33 27 28 32 28" fill="none" stroke="#FDA4AF" stroke-width="2.5"/><path d="M32 50Q18 44 12 54Q24 62 32 50Q44 44 52 54Q40 62 32 50Z" fill="#15803D"/>'
);
const kalash = svg(
  '<path d="M20 26Q8 52 32 58Q56 52 44 26Z" fill="url(#g)"/><rect x="18" y="21" width="28" height="7" rx="3" fill="url(#g)" stroke="#8A6414"/><path d="M32 20Q10 16 14 6Q28 8 32 20Q36 8 50 6Q54 16 32 20Z" fill="#15803D"/><circle cx="32" cy="12" r="8" fill="#92400E"/><path d="M17 40H47" stroke="#BE123C" stroke-width="3"/>'
);
const dandiya = svg(
  '<g stroke-linecap="round" stroke-width="6"><path d="M12 52L52 12" stroke="#7E22CE"/><path d="M12 12L52 52" stroke="#BE123C"/><path d="M18 46L24 40M40 24L46 18M18 18L24 24M40 40L46 46" stroke="url(#g)" stroke-width="8"/></g>'
);
const rings = svg(
  '<g fill="none" stroke="url(#g)" stroke-width="5"><circle cx="24" cy="38" r="17"/><circle cx="42" cy="38" r="17"/></g><path d="M24 8L31 14L24 23L17 14Z" fill="#E0F2FE" stroke="#94A3B8"/>'
);
const bauble = svg(
  '<path d="M32 2V12" stroke="#8A6414" stroke-width="2"/><rect x="26" y="11" width="12" height="7" fill="url(#g)"/><circle cx="32" cy="39" r="22" fill="#991B1B"/><path d="M11 39L18 34L25 44L32 34L39 44L46 34L53 39" fill="none" stroke="url(#g)" stroke-width="3"/><ellipse cx="23" cy="29" rx="5" ry="8" fill="#fff" opacity=".35"/>'
);

export const ART = {
  diwali: [lantern, burst],
  new_year: [toast, burst],
  pongal: [pot],
  valentines: [rose],
  akshaya_tritiya: [kalash],
  navratri: [dandiya],
  wedding: [rings, rose],
  christmas: [bauble],
};

export const CHRISTMAS = {
  tree: svg(
    '<rect x="28" y="52" width="8" height="10" fill="#78350F"/><path d="M32 8L46 27H40L52 41H45L58 55H6L19 41H12L24 27H18Z" fill="#14532D"/><path d="M22 27Q32 34 43 27M16 41Q32 50 50 41" fill="none" stroke="url(#g)" stroke-width="2"/><g fill="#DC2626"><circle cx="28" cy="22" r="2.5"/><circle cx="39" cy="37" r="2.5"/><circle cx="21" cy="50" r="2.5"/><circle cx="43" cy="51" r="2.5"/></g><path d="M32 1L34 6L39 7L35 10L36 15L32 12L28 15L29 10L25 7L30 6Z" fill="url(#g)"/>'
  ),
  bell: svg(
    '<path d="M32 10C18 10 19 30 16 40L9 49H55L48 40C45 30 46 10 32 10Z" fill="url(#g)" stroke="#8A6414" stroke-width="1.5"/><circle cx="32" cy="54" r="5" fill="#8A6414"/><path d="M32 12L18 4V18ZM32 12L46 4V18Z" fill="#B91C1C"/><circle cx="32" cy="12" r="4" fill="#DC2626"/>'
  ),
  santa: svg(
    '<path d="M12 64Q14 42 32 42Q50 42 52 64Z" fill="#B91C1C"/><circle cx="32" cy="28" r="14" fill="#F2C6A0"/><path d="M18 30Q14 54 32 56Q50 54 46 30Q39 39 32 35Q25 39 18 30Z" fill="#fff" stroke="#CBD5E1"/><path d="M17 22Q22 0 42 5Q52 9 54 22L44 15L47 22Z" fill="#B91C1C"/><rect x="16" y="18" width="32" height="7" rx="3.5" fill="#fff" stroke="#CBD5E1"/><circle cx="54" cy="23" r="4.5" fill="#fff" stroke="#CBD5E1"/><circle cx="27" cy="28" r="2" fill="#1F2937"/><circle cx="37" cy="28" r="2" fill="#1F2937"/><circle cx="32" cy="33" r="3" fill="#E58A7B"/>'
  ),
};