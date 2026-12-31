// Clear glass. Only the lower bevel refracts a faint cool tone.
const rim='#a5bec9',body='#c2d6de',shine='#f7feff',reflex='#e7f5fa';
const widths={about:212,vibe:301,social:265,film:246,fun:212};
export function glassType(id,label){
  const w=widths[id]+66;
  const key='glass-'+id;
  const ref=item=>`url(#${key}-${item})`;
  const sparkle=(x,y,r)=>`<g transform="translate(${x} ${y}) scale(${r/15})">
    <path d="M0-16C2-4 3-2 14 0 3 2 2 4 0 16-2 4-3 2-14 0-3-2-2-4 0-16Z" fill="white" stroke="${rim}" stroke-opacity=".74" stroke-width="2" paint-order="stroke" />
  </g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" class="aero-label" viewBox="0 0 ${w} 92" width="${w}" height="92" aria-hidden="true" focusable="false" overflow="visible">
    <defs>
      <text id="${key}-glyph" x="${w/2}" y="62" font-family="'Arial Rounded MT Bold','PingFang SC','Microsoft Yahei',sans-serif" font-weight="900" font-size="50" text-anchor="middle" textLength="${w-66}" lengthAdjust="spacingAndGlyphs" letter-spacing="1.3" stroke-linecap="round" stroke-linejoin="round">${label}</text>
      <linearGradient id="${key}-shell" x1="0" y1="0" x2=".05" y2="1">
        <stop stop-color="#fff"/><stop offset=".22" stop-color="${shine}"/>
        <stop offset=".42" stop-color="${body}" stop-opacity=".72"/>
        <stop offset=".57" stop-color="#fff"/>
        <stop offset=".84" stop-color="${body}" stop-opacity=".72"/>
        <stop offset="1" stop-color="#fff"/>
      </linearGradient>
      <linearGradient id="${key}-face" x1="0" y1="0" x2="0.033" y2="1">
        <stop stop-color="#fff" stop-opacity=".95"/>
        <stop offset=".18" stop-color="${shine}" stop-opacity=".48"/>
        <stop offset=".29" stop-color="#fff" stop-opacity=".94"/>
        <stop offset=".46" stop-color="#fff" stop-opacity=".32"/>
        <stop offset=".50" stop-color="${body}" stop-opacity=".35"/>
        <stop offset=".64" stop-color="${reflex}" stop-opacity=".25"/>
        <stop offset=".86" stop-color="#fff" stop-opacity=".82"/>
        <stop offset="1" stop-color="${shine}" stop-opacity=".5"/>
      </linearGradient>
      <radialGradient id="${key}-drop" cx=".59" cy=".53" r=".56">
        <stop stop-color="#fff" stop-opacity=".22"/><stop offset=".64" stop-color="${shine}" stop-opacity=".54"/>
        <stop offset="1" stop-color="${body}" stop-opacity=".86"/>
      </radialGradient>
      <filter id="${key}-high" x="-15%" y="-50%" width="130%" height="200%" color-interpolation-filters="sRGB">
        <feGaussianBlur in="SourceAlpha" stdDeviation="1.65" result="soft"/>
        <feSpecularLighting in="soft" surfaceScale="3.8" specularConstant="1.15" specularExponent="12" lighting-color="#fff" result="light"><feDistantLight azimuth="232" elevation="47"/></feSpecularLighting>
        <feComposite in="light" in2="SourceAlpha" operator="in"/>
      </filter>
    </defs>
    <g stroke-linejoin="round" stroke-linecap="round">
      <use href="#${key}-glyph" transform="translate(0 1.8)" stroke="${rim}" stroke-width="5.2" fill="none" stroke-opacity=".64"/>
      <use href="#${key}-glyph" stroke="${ref('shell')}" stroke-width="2.8" fill="none"/>
      <use href="#${key}-glyph" stroke="#fff" stroke-opacity=".9" stroke-width="1.2" fill="${ref('face')}"/>
      <use href="#${key}-glyph" fill="#fff" stroke="white" stroke-width="1" filter="${ref('high')}" opacity=".94"/>
    </g>
    <g class="aero-glints">${sparkle(21,24,12)}${sparkle(w-21,52,10)}</g>
    <g fill="${ref('drop')}" stroke="${body}" stroke-width=".8">
      <circle cx="17" cy="53" r="6"/><circle cx="${w-20}" cy="27" r="7.8"/><circle cx="${w-7}" cy="16" r="3.6"/>
    </g>
    <g fill="#fff"><ellipse cx="15" cy="50" rx="2" ry="1.3"/><ellipse cx="${w-23}" cy="23.5" rx="2.8" ry="1.7"/></g>
  </svg>`;
}
