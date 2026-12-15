export const PETS={
 ginger:{name:'茶トラ',fur:'#f2bd79',stripe:'#c18549',belly:'#fff0d0'},
 gray:{name:'グレー',fur:'#a9b2c4',stripe:'#79869f',belly:'#e9ecf4'},
 cream:{name:'クリーム',fur:'#e8d4b1',stripe:'#bda583',belly:'#fff7e9'}
};
export function catArt({fur,stripe,belly}){
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 500"><g stroke="#745e50" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
 <path d="M350 366 Q454 400 451 321 Q440 295 420 319 Q441 357 365 341" fill="${fur}"/>
 <ellipse cx="250" cy="332" rx="130" ry="117" fill="${fur}"/><ellipse cx="250" cy="347" rx="86" ry="87" fill="${belly}" stroke="none"/>
 <path d="M111 159 Q92 108 108 52 Q114 39 127 46 L201 105 Q250 91 299 105 L373 46 Q386 39 392 52 Q408 108 389 159 C411 186 414 228 397 261 C376 303 315 321 250 321 C185 321 124 303 103 261 C86 228 89 186 111 159Z" fill="${fur}"/>
 <path d="M123 72 Q116 107 132 143 L176 114Z M377 72 Q384 107 368 143 L324 114Z" fill="#e7a18f" stroke="none"/>
 <path d="M223 111 L233 143 M250 109 L250 142 M277 111 L267 143 M111 187 L140 195 M389 187 L360 195" fill="none" stroke="${stripe}" stroke-width="9"/>
 <ellipse cx="250" cy="246" rx="86" ry="52" fill="${belly}" stroke="none"/>
 <ellipse cx="157" cy="239" rx="24" ry="12" fill="#e9a497" stroke="none"/><ellipse cx="343" cy="239" rx="24" ry="12" fill="#e9a497" stroke="none"/>
 <path d="M165 209 Q182 189 199 209 M301 209 Q318 189 335 209" fill="none" stroke-width="7"/>
 <path d="M240 229 Q250 223 260 229 Q258 239 250 240 Q242 239 240 229Z" fill="#bf7b79" stroke-width="3"/>
 <path d="M250 240 V250 Q240 265 227 253 M250 250 Q260 265 273 253 M130 241 L85 232 M130 255 L84 264 M370 241 L415 232 M370 255 L416 264" fill="none" stroke-width="3"/>
 <ellipse cx="177" cy="411" rx="45" ry="29" fill="${fur}"/><ellipse cx="323" cy="411" rx="45" ry="29" fill="${fur}"/>
 </g></svg>`;
}
