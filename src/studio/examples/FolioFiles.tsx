import { useState } from 'react'
import { GalleryHorizontalEnd } from 'lucide-react'
import { Card, Segmented, FilePreview } from '../../lib/Primitives.tsx'
const grid = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13 }

// The plates use only ASCII PDF path operators, so byte offsets equal string lengths.
function plate(dusk: boolean, page: number) {
  const [paper, ink, sun, water] = dusk
    ? ['.11 .14 .24', '.98 .91 .73', '.98 .56 .39', '.4 .68 .71']
    : ['.98 .95 .85', '.06 .24 .29', '.99 .38 .21', '.2 .58 .58']
  const label = (x: number, y: number, size: number, text: string) =>
    'BT /F ' + size + ' Tf ' + x + ' ' + y + ' Td (' + text + ') Tj ET\n'
  const disc =
    '0 72 m 40 72 72 40 72 0 c 72 -40 40 -72 0 -72 c -40 -72 -72 -40 -72 0 c -72 40 -40 72 0 72 c f\n'
  let path = paper + ' rg 0 0 480 320 re f\n' + ink + ' rg ' + ink + ' RG .65 w 16 16 448 288 re S\n'
  path +=
    label(32, 276, 10, 'COASTAL PRESS     /     ' + (dusk ? 'NIGHT' : 'DAY') + ' EDITION') +
    label(404, 276, 10, '0' + page + ' / 02')
  path += label(32, 35, 26, page === 1 ? 'Still Water' : 'High Tide') + label(357, 36, 9, 'FIELD SERIES   08')
  path +=
    'q 32 74 416 182 re W n q ' +
    sun +
    ' rg 1 0 0 1 ' +
    (page === 1 ? '324 174' : '150 145') +
    ' cm ' +
    disc +
    'Q\n'
  if (page === 1) {
    path += water + ' rg 28 160 m 134 140 203 242 340 126 c 388 142 410 147 470 132 c 470 70 l 28 70 l f\n'
    path += ink + ' rg 28 211 m 120 224 178 113 326 116 c 414 116 416 143 460 151 c 460 70 l 28 70 l f\n'
  } else {
    path += ink + ' rg 30 120 m 94 101 211 98 270 179 c 345 281 414 230 460 195 c 460 70 l 30 70 l f\n'
    path += water + ' rg 30 136 m 264 18 348 289 458 154 c 458 70 l 30 70 l f\n'
  }
  path += paper + ' RG 1.8 w '
  for (let i = 0; i < 8; i++) {
    const y = 76 + i * 5
    path += '32 ' + y + ' m 172 ' + (y + 14) + ' 312 ' + (y - 19) + ' 448 ' + (y + 2) + ' c S\n'
  }
  path += 'Q\n'
  return '<< /Length ' + path.length + ' >>\nstream\n' + path + 'endstream'
}
function sample(dusk: boolean) {
  const sheet = (id: number) =>
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 480 320] /Resources << /Font << /F 3 0 R >> >> /Contents ' +
    id +
    ' 0 R >>'
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Count 2 /Kids [4 0 R 5 0 R] >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>',
    sheet(6),
    sheet(7),
    plate(dusk, 1),
    plate(dusk, 2),
  ]
  let body = '%PDF-1.4\n',
    index = 'xref\n0 8\n0000000000 65535 f \n'
  objects.forEach((obj, i) => {
    index += String(body.length).padStart(10, '0') + ' 00000 n \n'
    body += i + 1 + ' 0 obj\n' + obj + '\nendobj\n'
  })
  body += index + 'trailer\n<< /Size 8 /Root 1 0 R >>\nstartxref\n' + body.length + '\n%%EOF'
  return new File([body], dusk ? '海岸印刷 · 夜色.pdf' : '海岸印刷 · 日光.pdf', { type: 'application/pdf' })
}
export default function FolioFiles() {
  const [editions] = useState(() => [sample(false), sample(true)])
  const [mode, change] = useState('日光')
  return (
    <Card style={grid}>
      <div style={row}>
        <GalleryHorizontalEnd size={19} color="#168988" aria-hidden />
        <strong style={{ marginRight: 'auto' }}>海岸印刷样册</strong>
        <Segmented aria-label="印刷版本" options={['日光', '夜色']} value={mode} onChange={change} />
      </div>
      <FilePreview file={editions[mode === '日光' ? 0 : 1]} height={432} />
      <span style={quiet}>两幅海岸版画 · 翻页看《涨潮》，放大检查波纹细节。</span>
    </Card>
  )
}
