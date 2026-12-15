// All expressions share one silhouette so the alpha hit mask stays valid.
export const PETS = {
  ginger: {name: '茶トラ', fur: '#ffbb68', stripe: '#df8142', belly: '#fff6dd'},
  gray: {name: 'グレー', fur: '#adb9cf', stripe: '#7888a5', belly: '#f6faff'},
  cream: {name: 'クリーム', fur: '#f8dfb2', stripe: '#d8ae7d', belly: '#fffaf1'}
};

function eyes(mood) {
  if (mood === 'happy' || mood === 'recovering') {
    const y = mood === 'happy' ? 183 : 226;
    return `<path d="M159 210 Q179 ${y} 199 210 M301 210 Q321 ${y} 341 210" fill="none" stroke-width="8"/>`;
  }
  const r = mood === 'surprised' ? 21 : 14;
  return [179, 321].map(x => `
    <ellipse cx="${x}" cy="207" rx="${r}" ry="${r+3}" fill="#53382e" stroke="none"/>
    <circle cx="${x-4}" cy="200" r="5" fill="white" stroke="none"/>
    <circle cx="${x+5}" cy="213" r="2" fill="#ffe7bc" stroke="none"/>`).join('');
}

export function catArt({fur, stripe, belly}, mood = 'idle', portrait = false) {
  const mouth = mood === 'surprised'
    ? '<ellipse cx="250" cy="260" rx="10" ry="13" fill="#ea8175" stroke-width="4"/>'
    : `${mood === 'happy' ? '<path d="M235 255Q250 294 265 255" fill="#fb8c80" stroke-width="4"/>' : ''}
       <path d="M250 238V248Q237 265 224 251M250 248Q263 265 276 251" stroke-width="5" fill="none"/>`;
  const viewBox = portrait ? '54 17 392 320' : '0 0 500 500';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">
    <defs>
      <linearGradient id="fur" x2="0" y2="1">
        <stop stop-color="${fur}"/><stop offset=".65" stop-color="${fur}"/>
        <stop offset="1" stop-color="${stripe}"/>
      </linearGradient>
    </defs>
    <g stroke="#644335" stroke-width="${portrait ? 10 : 5.5}" stroke-linecap="round" stroke-linejoin="round">
      <path d="M345 365C456 405 482 286 431 299C403 306 440 352 362 335" fill="${fur}"/>
      <path d="M423 318Q430 292 450 306Q458 313 454 329Z" fill="${belly}" stroke="none"/>
      <path d="M407 344l12 21m6-30 15 12" stroke="${stripe}" stroke-width="9"/>
      <ellipse cx="250" cy="331" rx="138" ry="119" fill="url(#fur)"/>
      <ellipse cx="250" cy="363" rx="94" ry="83" fill="${belly}" stroke="none"/>
      <path d="M128 317C116 390 195 409 191 337M372 317C384 390 305 409 309 337" fill="${fur}"/>
      <path d="M182 310Q250 349 318 310" fill="none" stroke="#d86146" stroke-width="18"/>
      <circle cx="250" cy="345" r="17" stroke-width="4" fill="#ffd757"/>
      <path d="M236 343h28m-14 11v6" stroke-width="3"/><circle cx="250" cy="352" r="3" fill="#654233" stroke="none"/>
      <path d="M95 153Q79 95 99 49Q106 34 126 45L197 98Q250 86 303 98L374 45Q394 34 401 49Q421 95 405 153C480 265 387 320 250 320C113 320 20 265 95 153Z" fill="url(#fur)"/>
      <path d="M112 66Q101 102 115 139L170 108Q131 72 112 66M388 66Q399 102 385 139L330 108Q369 72 388 66" fill="#ff9983" stroke="none"/>
      <path d="M240 95Q250 171 260 95M206 99Q231 159 226 96M294 99Q269 159 274 96M87 177Q155 205 82 193M413 177Q345 205 418 193" fill="${stripe}" stroke="none"/>
      <path d="M90 247C146 287 194 206 250 216C306 206 354 287 410 247C377 341 123 341 90 247" fill="${belly}" stroke="none"/>
      <g fill="#ff927f" stroke="none" opacity=".87">
        <ellipse cx="142" cy="240" rx="25" ry="13"/><ellipse cx="358" cy="240" rx="25" ry="13"/>
      </g>
      <path d="M135 237l-3 6m14-6-3 6m214-6-3 6m14-6-3 6" stroke="#ffd2b6" stroke-width="3"/>
      ${eyes(mood)}
      <path d="M239 228Q250 222 261 228Q261 235 250 239Q239 235 239 228Z" fill="#d07668" stroke-width="3"/>
      ${mouth}
      <path d="M114 227L65 218M112 247L60 251M386 227L435 218M388 247L440 251" fill="none" stroke-width="4"/>
      <g fill="${belly}">
        <ellipse cx="173" cy="418" rx="47" ry="30"/><ellipse cx="327" cy="418" rx="47" ry="30"/>
      </g>
      <path d="M158 445q-4-8 0-14m20 15q-3-7 0-13m164 12q4-8 0-14m-20 15q3-7 0-13" fill="none" stroke-width="4"/>
    </g>
  </svg>`;
}
