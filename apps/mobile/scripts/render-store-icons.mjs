import { writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Resvg } from '@resvg/resvg-js'

const outDir = join(dirname(fileURLToPath(import.meta.url)), '../assets/images')
const MARK = 'M221.86 110.385C221.86 22.3852 333.86 -25.6148 393.86 38.3852C453.86 102.385 393.86 190.385 341.86 150.385C309.86 126.385 221.86 110.385 221.86 110.385ZM221.86 110.385C221.86 110.385 133.86 94.3852 93.86 70.3852C33.86 22.3852 -26.14 102.385 33.86 158.385C93.86 214.385 221.86 182.385 221.86 110.385Z'
const DARK = '#0B0E13'
const LIGHT = '#F8FBFF'

function markGroup(width, stroke, strokePaint) {
  const scale = width / 428
  const height = 196 * scale
  const x = (1024 - width) / 2
  const y = (1024 - height) / 2
  return `<g transform="translate(${x.toFixed(2)},${y.toFixed(2)}) scale(${scale.toFixed(6)})">
    <path d="${MARK}" stroke="${strokePaint}" stroke-width="${stroke}" stroke-linejoin="round" fill="none"/>
  </g>`
}

function canvas({ background, width, stroke = 28, strokePaint = 'url(#finovai)' }) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <defs>
    <linearGradient id="finovai" x1="9" y1="9" x2="418" y2="9" gradientUnits="userSpaceOnUse">
      <stop stop-color="#2B7AE8"/>
      <stop offset="0.5" stop-color="#00D4AA"/>
      <stop offset="1" stop-color="#2B7AE8"/>
    </linearGradient>
  </defs>
  ${background ? `<rect width="1024" height="1024" fill="${background}"/>` : ''}
  ${markGroup(width, stroke, strokePaint)}
</svg>`
}

function write(name, svgText) {
  const png = new Resvg(svgText, { fitTo: { mode: 'width', value: 1024 } }).render().asPng()
  writeFileSync(join(outDir, name), png)
  console.log(name, png.length)
}

write('icon.png', canvas({ background: DARK, width: 700 }))
write('ios-icon-light.png', canvas({ background: LIGHT, width: 700 }))
write('ios-icon-tinted.png', canvas({ background: null, width: 700, strokePaint: '#FFFFFF' }))
write('splash-icon.png', canvas({ background: null, width: 520, stroke: 26 }))
write('android-icon-foreground.png', canvas({ background: null, width: 560 }))
write('android-icon-background.png', `<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024"><rect width="1024" height="1024" fill="${DARK}"/></svg>`)
write('android-icon-monochrome.png', canvas({ background: null, width: 560, strokePaint: '#FFFFFF' }))
write('favicon.png', canvas({ background: LIGHT, width: 720 }))
