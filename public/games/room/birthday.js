// Birthday decorations sit behind the doll. Use the same palette for
// the ribbons, balloons and confetti so the normal room stays untouched.
const palette = ["#ff7794", "#ffcd5f", "#a296f7", "#73d8c7", "#ffafbd"];
function balloon(x, y, angle, index) {
  return `<g transform="translate(${x} ${y}) rotate(${angle})">
   <path d="M-6 74L0 60L6 74Z" fill="${palette[index]}"/>
   <path d="M0 65C-18 63-52 25-52-11A52 54 0 0 1 52-11C52 25 18 63 0 65Z" fill="url(#balloon${index})"/>
   <path d="M-37-14Q-36-36-14-48" stroke="white" stroke-width="9" stroke-linecap="round" opacity=".59" fill="none"/>
   <circle cx="-36" cy="2" r="4.5" fill="white" opacity=".6"/>
   <path d="M10 48Q36 29 39 4" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".43" fill="none"/>
 </g>`;
}
function bouquet(reverse) {
  const colors = reverse ? [2, 1, 3, 0, 4] : [3, 0, 1, 2, 4];
  return `<svg class="balloons ${reverse ? "east" : "west"}" viewBox="0 0 320 710">
 <g stroke="#fbdfac" stroke-width="2" fill="none">
 <path d="M80 227Q105 319 170 510T154 696M213 150Q140 350 170 510T154 696M257 299Q237 370 170 510T154 696M126 336Q147 447 170 510T154 696"/>
 </g>
 ${balloon(66, 178, -20, colors[0])}${balloon(218, 94, 13, colors[1])}
 ${balloon(239, 242, 17, colors[2])}${balloon(145, 159, -12, colors[3])}${balloon(112, 282, -13, colors[4])}
 <path d="M169 509C107 437 107 542 169 509C232 432 230 547 169 509M169 509Q139 551 155 572M169 509Q204 540 186 567" fill="none" stroke="#ef6391" stroke-width="9"/>
 </svg>`;
}
function presents() {
  return `<svg class="presents" viewBox="0 0 300 215">
   <ellipse cx="149" cy="191" rx="140" ry="14" fill="#893b543b"/>
   ${[
     [129, 33, 1.02, "#ac96ef"],
     [4, 67, 0.9, "#f9648e"],
     [98, 113, 0.65, "#68cbbb"],
   ]
     .map(
       ([x, y, s, color]) => `
   <g transform="translate(${x} ${y}) scale(${s})">
    <rect x="8" y="49" width="143" height="100" rx="7" fill="${color}"/>
    <rect x="8" y="49" width="143" height="100" rx="7" fill="url(#gift-light)"/>
    <path d="M8 75H151V86L8 79Z" fill="#83183f42"/>
    <rect x="1" y="42" width="158" height="34" rx="6" fill="${color}"/>
    <rect x="2" y="43" width="155" height="30" rx="6" fill="url(#gift-light)"/>
    <path d="M69 42h22v107H69Z" fill="url(#gold)"/>
    <path d="M80 42C-16-32 4 71 80 42C165-34 171 60 80 42" stroke="url(#gold)" stroke-width="13" fill="none"/>
    <path d="M79 39Q63 74 39 82M81 44Q96 64 119 64" fill="none" stroke="url(#gold)" stroke-width="10"/>
   </g>`,
     )
     .join("")}</svg>`;
}
function cake() {
  const tiers = [
    [22, 147, 236, 62],
    [50, 100, 180, 56],
  ];
  return `<svg class="cake" viewBox="0 0 280 283">
 <ellipse cx="140" cy="267" rx="102" ry="12" fill="#76343233"/>
 <path d="M112 221Q135 253 78 259Q73 272 140 272Q207 272 202 259Q145 253 168 221Z" fill="url(#gold)"/>
 <ellipse cx="140" cy="211" rx="137" ry="26" fill="url(#gold)"/>
 <ellipse cx="140" cy="207" rx="137" ry="24" fill="#fffbe9" stroke="#f3b77d" stroke-width="2"/>
 ${tiers
   .map(
     ([x, y, w, h], i) => `<g transform="translate(${x} ${y})">
 <path d="M0 0v${h}q${w / 2} 29 ${w} 0V0Z" fill="url(#icing)"/>
 <path d="M0 0v${h - 8}q${w / 2} 29 ${w} 0V0Z" stroke="#ffb6c5" stroke-width="3" fill="none"/>
 <path d="M0 0v3${Array.from({ length: 10 }, (_, j) => `q${w / 20} ${j % 3 === 0 ? 54 : 30} ${w / 10} ${(4.5 - j) * 0.96}`).join("")}V0Z" fill="#fff6da"/>
 <ellipse cx="${w / 2}" cy="0" rx="${w / 2}" ry="15" fill="#fffbed"/>
 ${Array.from({ length: 11 }, (_, j) => `<circle cx="${((j + 0.5) * w) / 11}" cy="${h + Math.sin(((j + 0.5) * Math.PI) / 11) * 14}" r="5" fill="#ffe3d6" stroke="#ff9ba9" stroke-width="1"/>`).join("")}
 ${Array.from({ length: 7 }, (_, j) => `<circle cx="${((j + 0.5) * w) / 7}" cy="${h - 18 + Math.sin(((j + 0.5) * Math.PI) / 7) * 14}" r="3.3" fill="#ffe595"/>`).join("")}
 </g>`,
   )
   .join("")}
 ${[91, 140, 189]
   .map(
     (x, i) => `<g transform="translate(${x} ${i === 1 ? 0 : 12})">
  <rect x="-7" y="49" width="14" height="47" rx="3" fill="${palette[i + 1]}"/>
  <path d="M-6 59L6 52M-6 73L6 66M-6 87L6 80" stroke="white" stroke-width="4"/>
  <path d="M0 51V40" stroke="#783946" stroke-width="3"/>
  <g class="flame"><circle r="28" cy="32" fill="url(#halo)"/>
  <path d="M0 44C-19 41-4 24 0 13C4 24 19 41 0 44" fill="#ff9236"/>
  <path d="M0 44Q-10 41 0 26Q10 41 0 44" fill="#fffacd"/></g></g>`,
   )
   .join("")}
 </svg>`;
}
export function birthdayScene(root, title) {
  root.innerHTML = `<svg width="0" height="0" style="position:absolute;width:0;height:0"><defs>
 ${palette.map((color, i) => `<radialGradient id="balloon${i}" cx="35%" cy="30%" r="80%"><stop stop-color="#fff"/><stop offset=".48" stop-color="${color}"/><stop offset=".83" stop-color="${color}"/><stop offset="1" stop-color="#bf4a70"/></radialGradient>`).join("")}
 <linearGradient id="gold"><stop stop-color="#dc883e"/><stop offset=".29" stop-color="#fff7ba"/><stop offset=".73" stop-color="#ffbf5d"/><stop offset="1" stop-color="#d78c51"/></linearGradient>
 <linearGradient id="gift-light"><stop stop-color="white" stop-opacity=".42"/><stop offset=".73" stop-color="white" stop-opacity="0"/><stop offset=".74" stop-color="#833841" stop-opacity=".23"/><stop offset="1" stop-color="#833841" stop-opacity=".13"/></linearGradient>
 <linearGradient id="icing"><stop stop-color="#d94872"/><stop offset=".32" stop-color="#ffafc0"/><stop offset=".67" stop-color="#f7749e"/><stop offset="1" stop-color="#c84065"/></linearGradient>
 <radialGradient id="halo"><stop stop-color="#fff6a1"/><stop offset="1" stop-color="#ffc854" stop-opacity="0"/></radialGradient>
 </defs></svg>
 ${bouquet(false)}${bouquet(true)}${presents()}${cake()}
 <div class="wish">${title}</div>`;
  for (let i = 0; i < 46; i++) {
    const confetti = document.createElement("i");
    confetti.style.left = ((i * 37) % 101) + "%";
    confetti.style.background = palette[i % palette.length];
    confetti.style.animationDuration = 3.5 + (i % 7) * 0.56 + "s";
    confetti.style.animationDelay = -(i * 0.71) + "s";
    root.append(confetti);
  }
}
