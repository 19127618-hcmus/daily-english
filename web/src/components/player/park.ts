// Sample park picture for the "Listen and draw lines" exercise (hand-drawn SVG, 800×460)
const O='#3b2f4f';
function kid(x:number,y:number,shirt:string,hair:string,o:{skin?:string;girl?:number;sit?:number;pants?:string;run?:number;up?:number;fwd?:number}={}){const sk=o.skin||'#f6c9a8',g=o.girl;
 const legs=o.sit?`<path d="M${x-7} ${y-26}h-20v24M${x+5} ${y-26}h-18v24" stroke="${o.pants||'#3d5a99'}" stroke-width="7" fill="none" stroke-linecap="round"/>`:
  `<path d="M${x-5} ${y-28}L${x-8+(o.run||0)} ${y}M${x+5} ${y-28}L${x+8-(o.run||0)*1.6} ${y}" stroke="${o.pants||'#3d5a99'}" stroke-width="7" stroke-linecap="round"/>`;
 const arms=o.up?`<path d="M${x-11} ${y-50}l-8 -20M${x+11} ${y-50}l12 -22" stroke="${sk}" stroke-width="6" stroke-linecap="round"/>`:
  o.fwd?`<path d="M${x-11} ${y-50}l-14 10M${x+11} ${y-50}l18 4" stroke="${sk}" stroke-width="6" stroke-linecap="round"/>`:
  `<path d="M${x-11} ${y-50}l-8 18M${x+11} ${y-50}l8 18" stroke="${sk}" stroke-width="6" stroke-linecap="round"/>`;
 return `<g stroke-linejoin="round">${legs}${arms}<rect x="${x-12}" y="${y-58}" width="24" height="32" rx="${g?6:9}" fill="${shirt}" stroke="${O}" stroke-width="2"/>${g?`<path d="M${x-14} ${y-32}h28l4 10h-36z" fill="${shirt}" stroke="${O}" stroke-width="2"/>`:''}
 <circle cx="${x}" cy="${y-70}" r="13" fill="${sk}" stroke="${O}" stroke-width="2"/><path d="M${x-13} ${y-72}a13 13 0 0 1 26 0c-5-6-15-7-26 0z" fill="${hair}" stroke="${O}" stroke-width="2"/>
 ${g?`<circle cx="${x+15}" cy="${y-72}" r="6" fill="${hair}" stroke="${O}" stroke-width="2"/><circle cx="${x-15}" cy="${y-72}" r="6" fill="${hair}" stroke="${O}" stroke-width="2"/>`:''}
 <circle cx="${x-4}" cy="${y-70}" r="1.6" fill="${O}"/><circle cx="${x+4}" cy="${y-70}" r="1.6" fill="${O}"/><path d="M${x-4} ${y-64}q4 3 8 0" stroke="${O}" stroke-width="1.6" fill="none"/></g>`}
const duck=(x:number,y:number,f?:number)=>`<g transform="translate(${x} ${y}) scale(${f||1} 1)"><ellipse cx="0" cy="0" rx="18" ry="11" fill="#fff" stroke="${O}" stroke-width="2"/><circle cx="12" cy="-12" r="8" fill="#fff" stroke="${O}" stroke-width="2"/><path d="M19 -12l9 2-9 3z" fill="#ffa21f" stroke="${O}" stroke-width="1.5"/><circle cx="14" cy="-14" r="1.5" fill="${O}"/></g>`;
const tree=(x:number,y:number,s:number)=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-9" y="-10" width="18" height="70" rx="4" fill="#9a6440" stroke="${O}" stroke-width="2"/><circle cx="-26" cy="-22" r="32" fill="#43b05c" stroke="${O}" stroke-width="2"/><circle cx="24" cy="-24" r="32" fill="#43b05c" stroke="${O}" stroke-width="2"/><circle cx="0" cy="-50" r="36" fill="#55c26c" stroke="${O}" stroke-width="2"/></g>`;
export const PARK=`<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd3ff"/><stop offset="1" stop-color="#d6f0ff"/></linearGradient></defs>
<rect width="800" height="460" fill="url(#sky)"/><circle cx="90" cy="60" r="30" fill="#ffd93d" stroke="#f2b600" stroke-width="3"/>
<g fill="#fff"><ellipse cx="300" cy="60" rx="46" ry="16"/><ellipse cx="330" cy="48" rx="28" ry="16"/><ellipse cx="470" cy="90" rx="38" ry="12"/></g>
<path d="M0 190Q200 110 430 170T800 150V460H0Z" fill="#a6de7f" stroke="${O}" stroke-width="2"/>
<path d="M0 250Q320 190 800 238V460H0Z" fill="#7fd05c" stroke="${O}" stroke-width="2"/>
<path d="M150 470C260 380 520 350 820 330" stroke="#ecdcb8" stroke-width="50" fill="none"/>
<ellipse cx="620" cy="388" rx="160" ry="56" fill="#5cc6f4" stroke="${O}" stroke-width="2"/><path d="M520 380q20-8 40 0M650 405q20-8 40 0" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/>
${tree(70,210,1)}${tree(760,170,.7)}
<g><rect x="250" y="215" width="110" height="10" rx="3" fill="#b5764a" stroke="${O}" stroke-width="2"/><rect x="250" y="190" width="110" height="9" rx="3" fill="#b5764a" stroke="${O}" stroke-width="2"/><path d="M262 225v26M348 225v26" stroke="${O}" stroke-width="4"/></g>
${kid(300,248,'#ff7a9c','#6b3b1f',{girl:1,sit:1,fwd:1})}<rect x="292" y="190" width="22" height="16" rx="2" fill="#e84a3c" stroke="${O}" stroke-width="2"/>
${kid(150,360,'#3d8bfd','#2b1d10',{run:6,fwd:1,pants:'#2d3a5c'})}<circle cx="190" cy="356" r="11" fill="#e8473b" stroke="${O}" stroke-width="2"/>
${kid(700,190,'#2fbf8f','#f2c14e',{girl:1,up:1,skin:'#ffd9bd'})}<path d="M712 118L600 46" stroke="${O}" stroke-width="1.5"/><path d="M600 20l24 26-24 26-24-26z" fill="#ffd23f" stroke="${O}" stroke-width="2"/><path d="M600 72q-10 14 4 22t-6 22" stroke="#f0477c" stroke-width="3" fill="none"/>
${kid(505,338,'#ffb020','#1b1b1b',{girl:1,fwd:1,skin:'#c98d65'})}<circle cx="530" cy="336" r="3" fill="#d9a066"/><circle cx="540" cy="346" r="3" fill="#d9a066"/>${duck(560,372,-1)}${duck(630,398,-1)}
<g><circle cx="304" cy="420" r="20" fill="none" stroke="${O}" stroke-width="4"/><circle cx="362" cy="420" r="20" fill="none" stroke="${O}" stroke-width="4"/><path d="M304 420l22-26h26l10 26M326 394l-6-10M352 394l4-12" stroke="#f0477c" stroke-width="5" fill="none" stroke-linecap="round"/></g>
${kid(334,408,'#9b6bff','#8a4b26',{fwd:1})}
${kid(570,214,'#7a8794','#555',{fwd:1,pants:'#4a4a4a'})}<g transform="translate(612 212)"><ellipse cx="0" cy="-10" rx="16" ry="9" fill="#fff" stroke="${O}" stroke-width="2"/><circle cx="16" cy="-18" r="8" fill="#fff" stroke="${O}" stroke-width="2"/><circle cx="13" cy="-24" r="4" fill="#8a5a3b"/><path d="M-10 -3v10M8 -3v10" stroke="${O}" stroke-width="3"/></g><path d="M588 166l24 26" stroke="${O}" stroke-width="1.5"/>`;

