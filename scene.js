// Original layered landscape. The same tree layout is used across sessions.
let seed = 83;
function rand() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
function forest(x, end, y, h) {
  let result = "";
  for (; x < end; x += 4 + rand() * 6) {
    const s = (0.26 + rand() * 0.85) * h(x);
    result +=
      '<use href="#pine" transform="translate(' +
      x +
      " " +
      y(x) +
      ") scale(" +
      s +
      ')"/>';
  }
  return result;
}
const snow = Array.from(
  { length: 80 },
  () =>
    '<circle cx="' +
    rand() * 1160 +
    '" cy="' +
    rand() * 130 +
    '" r="' +
    (rand() + 0.45) +
    '" fill="white"/>',
).join("");
export const landscape = `<svg viewBox="0 0 1160 208" preserveAspectRatio="none" aria-hidden="true" class="scenery">
<defs>
<linearGradient id="sky" x2="0" y2="1"><stop stop-color="var(--sky)"/><stop offset=".68" stop-color="var(--haze)"/></linearGradient>
<linearGradient id="water" x2="0" y2="1"><stop stop-color="var(--haze)"/><stop offset="1" stop-color="var(--lake)"/></linearGradient>
<linearGradient id="wash"><stop stop-color="var(--mist)"/><stop offset=".43" stop-color="var(--mist)" stop-opacity=".85"/><stop offset=".67" stop-color="var(--mist)" stop-opacity="0"/></linearGradient>
<path id="pine" d="M-1 0V-8L-12-6 -6-13 -11-12 -5-20 -9-18 -4-26 -7-25 -3-32 -5-31 0-46 5-30 3-31 7-23 4-24 10-16 5-18 12-10 7-12 13-6 1-8 1 0Z"/>
</defs>
<path fill="url(#sky)" d="M0 0H1160V208H0Z"/>
<g class="stars">${snow}</g>
<circle class="sun" cx="848" cy="88" r="49" fill="#fff5d6"/>
<path class="cloud" fill="white" opacity=".4" d="M454 70q70-4 103-14t79-2q44 6 121 7L605 62ZM865 63q62-3 89-14t90-1l85 4Z"/>
<path fill="#c0a4dd" d="M0 115L300 99 431 79 502 98 592 91 675 65 707 74 741 71 780 89 853 108 893 101 960 66 982 67 1039 36 1061 46 1105 32 1160 39V157H0Z"/>
<path fill="#9786d8" d="M0 173L348 90 487 117 622 81 656 84 721 106 758 105 810 129 901 117 989 87 1018 83 1102 52 1160 70V159H0Z"/>
<path fill="#7565c0" d="M0 148L350 65 478 93 566 96 640 119 673 120 731 137 890 138 974 111 1039 107 1160 61V156H0Z"/>
<path fill="url(#water)" d="M0 139H1160V208H0Z"/>
<g fill="#6153ac"><path d="M350 111Q525 92 735 146L333 150Z"/>${forest(
  355,
  708,
  (x) => 114 + (x - 355) * 0.093,
  (x) => (760 - x) / 600,
)}</g>
<g class="glint" fill="none" stroke="#fff6db" stroke-linecap="round" stroke-width="2"><path d="M807 142h84m-62 5h39m-64 6h57m-22 6h39m-64 6h45m-23 7h32m-55 11h29m5 13h-27"/></g>
<g fill="#514598"><path d="M895 153L990 133 1050 126 1160 98V156Z"/>${forest(
  925,
  1160,
  (x) => 155 - (x - 918) * 0.21,
  (x) => (x - 900) / 270,
)}</g>
<g fill="#382f78" class="near"><path d="M930 209Q1045 165 1090 139L1170 107V218Z"/>${forest(
  976,
  1172,
  (x) => 203 - (x - 970) * 0.47,
  (x) => (x - 943) / 98,
)}
<path d="M0 139Q290 76 700 213H0Z"/>${forest(
  318,
  640,
  (x) => 148 + (x - 318) * 0.17,
  (x) => (650 - x) / 430,
)}</g>
<g class="boat"><path d="M751 171h32l-6 5h-21Z" fill="#372963"/><path d="M768 143v26h-15ZM771 149v20h10Z" fill="#fffaf1"/></g>
<path fill="url(#wash)" d="M0 0H1160V208H0Z"/>
<g class="birds" fill="none" stroke="#53417e" stroke-width="2" stroke-linecap="round"><path d="M697 44q7-2 11 4 2-7 10-8m10-10q6-1 8 3 3-5 9-5m-78 27q5-1 8 3 2-5 7-5"/></g></svg>`;
