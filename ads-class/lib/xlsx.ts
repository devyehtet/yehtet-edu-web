/*
 * A small .xlsx writer for the templates: one or more sheets with styled cells, formulas, merged
 * cells, frozen panes and dropdown lists. Excel and Google Sheets work the formulas out on opening.
 * The parts go into a plain zip (stored, not compressed), so no library is needed.
 */
export interface Style {
  fmt?: string; bold?: boolean; italic?: boolean; color?: string; fill?: string; size?: number;
  wrap?: boolean; align?: 'left' | 'center' | 'right'; border?: boolean;
}
/** A cell with a formula may also carry v, the value it works out to now, for viewers that never calculate. */
export type Cell = { v?: string | number; f?: string; s?: Style } | null;
export interface Sheet {
  name: string; rows: Cell[][]; widths: number[]; heights?: Record<number, number>;
  merges?: string[]; freeze?: { cols: number; rows: number }; lists?: { range: string; items: readonly string[] }[];
}

/** Column letters from a 0-based index: 0 is A, 26 is AA. */
export const col = (n: number): string => (n < 26 ? '' : col(Math.floor(n / 26) - 1)) + String.fromCharCode(65 + (n % 26));

const esc = (s: string) => s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

class Styles {
  fonts = ['<font><sz val="10"/><name val="Arial"/></font>'];
  fills = ['<fill><patternFill patternType="none"/></fill>', '<fill><patternFill patternType="gray125"/></fill>'];
  borders = ['<border><left/><right/><top/><bottom/><diagonal/></border>',
    '<border><left style="thin"><color rgb="FFC9CFC4"/></left><right style="thin"><color rgb="FFC9CFC4"/></right><top style="thin"><color rgb="FFC9CFC4"/></top><bottom style="thin"><color rgb="FFC9CFC4"/></bottom><diagonal/></border>'];
  formats: string[] = [];
  xfs = ['<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'];
  private seen = new Map<string, number>();
  private add(list: string[], xml: string) { const at = list.indexOf(xml); return at >= 0 ? at : list.push(xml) - 1; }
  id(s: Style | undefined): number {
    if (!s) return 0;
    const key = JSON.stringify(s);
    const known = this.seen.get(key);
    if (known !== undefined) return known;
    const font = this.add(this.fonts, `<font>${s.bold ? '<b/>' : ''}${s.italic ? '<i/>' : ''}<sz val="${s.size ?? 10}"/>${s.color ? `<color rgb="FF${s.color}"/>` : ''}<name val="Arial"/></font>`);
    const fill = s.fill ? this.add(this.fills, `<fill><patternFill patternType="solid"><fgColor rgb="FF${s.fill}"/><bgColor indexed="64"/></patternFill></fill>`) : 0;
    const fmt = s.fmt ? 164 + this.add(this.formats, s.fmt) : 0;
    const align = s.wrap || s.align ? `<alignment vertical="center"${s.align ? ` horizontal="${s.align}"` : ''}${s.wrap ? ' wrapText="1"' : ''}/>` : '<alignment vertical="center"/>';
    const id = this.xfs.push(`<xf numFmtId="${fmt}" fontId="${font}" fillId="${fill}" borderId="${s.border ? 1 : 0}" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">${align}</xf>`) - 1;
    this.seen.set(key, id);
    return id;
  }
  xml() {
    const fmts = this.formats.length ? `<numFmts count="${this.formats.length}">${this.formats.map((f, n) => `<numFmt numFmtId="${164 + n}" formatCode="${esc(f)}"/>`).join('')}</numFmts>` : '';
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">${fmts}`
      + `<fonts count="${this.fonts.length}">${this.fonts.join('')}</fonts><fills count="${this.fills.length}">${this.fills.join('')}</fills>`
      + `<borders count="${this.borders.length}">${this.borders.join('')}</borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>`
      + `<cellXfs count="${this.xfs.length}">${this.xfs.join('')}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
  }
}

function sheetXml(sh: Sheet, styles: Styles): string {
  const rows = sh.rows.map((row, r) => {
    const height = sh.heights?.[r + 1];
    const cells = row.map((c, n) => {
      if (!c) return '';
      const ref = `${col(n)}${r + 1}`, s = styles.id(c.s), sa = s ? ` s="${s}"` : '';
      if (c.f !== undefined) {
        const now = typeof c.v === 'number' ? (Number.isFinite(c.v) ? `<v>${c.v}</v>` : '') : c.v ? `<v>${esc(c.v)}</v>` : '';
        return `<c r="${ref}"${sa}${typeof c.v === 'string' && c.v ? ' t="str"' : ''}><f>${esc(c.f)}</f>${now}</c>`;
      }
      if (typeof c.v === 'number') return Number.isFinite(c.v) ? `<c r="${ref}"${sa}><v>${c.v}</v></c>` : `<c r="${ref}"${sa}/>`;
      if (c.v !== undefined && c.v !== '') return `<c r="${ref}"${sa} t="inlineStr"><is><t xml:space="preserve">${esc(c.v)}</t></is></c>`;
      return s ? `<c r="${ref}"${sa}/>` : '';
    }).join('');
    return `<row r="${r + 1}"${height ? ` ht="${height}" customHeight="1"` : ''}>${cells}</row>`;
  }).join('');
  const f = sh.freeze;
  const view = f ? `<sheetViews><sheetView workbookViewId="0"><pane${f.cols ? ` xSplit="${f.cols}"` : ''}${f.rows ? ` ySplit="${f.rows}"` : ''} topLeftCell="${col(f.cols)}${f.rows + 1}" activePane="bottomRight" state="frozen"/></sheetView></sheetViews>` : '';
  const cols = `<cols>${sh.widths.map((w, n) => `<col min="${n + 1}" max="${n + 1}" width="${w}" customWidth="1"/>`).join('')}</cols>`;
  const merges = sh.merges?.length ? `<mergeCells count="${sh.merges.length}">${sh.merges.map(m => `<mergeCell ref="${m}"/>`).join('')}</mergeCells>` : '';
  const lists = sh.lists?.length ? `<dataValidations count="${sh.lists.length}">${sh.lists.map(l => `<dataValidation type="list" allowBlank="1" showErrorMessage="1" sqref="${l.range}"><formula1>"${esc(l.items.join(','))}"</formula1></dataValidation>`).join('')}</dataValidations>` : '';
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">${view}${cols}<sheetData>${rows}</sheetData>${merges}${lists}</worksheet>`;
}

/** The parts of the workbook by path, before zipping. */
export function xlsxParts(sheets: Sheet[]): Record<string, string> {
  const styles = new Styles();
  const parts: Record<string, string> = {};
  sheets.forEach((sh, n) => { parts[`xl/worksheets/sheet${n + 1}.xml`] = sheetXml(sh, styles); });
  const name = (s: string) => esc(s.replace(/[\\/?*[\]:]/g, ' ').slice(0, 31));
  parts['[Content_Types].xml'] = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'
    + sheets.map((_, n) => `<Override PartName="/xl/worksheets/sheet${n + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('') + '</Types>';
  parts['_rels/.rels'] = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>';
  parts['xl/workbook.xml'] = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>'
    + sheets.map((s, n) => `<sheet name="${name(s.name)}" sheetId="${n + 1}" r:id="rId${n + 1}"/>`).join('') + '</sheets><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>';
  parts['xl/_rels/workbook.xml.rels'] = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
    + sheets.map((_, n) => `<Relationship Id="rId${n + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${n + 1}.xml"/>`).join('')
    + `<Relationship Id="rId${sheets.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`;
  parts['xl/styles.xml'] = styles.xml();
  return parts;
}

const CRC = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc32 = (b: Uint8Array) => { let c = 0xffffffff; for (const x of b) c = CRC[(c ^ x) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };

/** A zip with every file stored as is. */
export function zip(files: Record<string, string>): Uint8Array {
  const enc = new TextEncoder(), local: Uint8Array[] = [], central: Uint8Array[] = [];
  let offset = 0;
  for (const [path, text] of Object.entries(files)) {
    const name = enc.encode(path), data = enc.encode(text), crc = crc32(data);
    const head = new Uint8Array(30 + name.length), h = new DataView(head.buffer);
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true);
    h.setUint16(10, 0, true); h.setUint16(12, 0x21, true); h.setUint32(14, crc, true); h.setUint32(18, data.length, true);
    h.setUint32(22, data.length, true); h.setUint16(26, name.length, true); h.setUint16(28, 0, true); head.set(name, 30);
    const dir = new Uint8Array(46 + name.length), d = new DataView(dir.buffer);
    d.setUint32(0, 0x02014b50, true); d.setUint16(4, 20, true); d.setUint16(6, 20, true); d.setUint16(8, 0x0800, true);
    d.setUint16(10, 0, true); d.setUint16(12, 0, true); d.setUint16(14, 0x21, true); d.setUint32(16, crc, true);
    d.setUint32(20, data.length, true); d.setUint32(24, data.length, true); d.setUint16(28, name.length, true);
    d.setUint32(42, offset, true); dir.set(name, 46);
    local.push(head, data); central.push(dir); offset += head.length + data.length;
  }
  const size = central.reduce((s, b) => s + b.length, 0), end = new Uint8Array(22), e = new DataView(end.buffer);
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, central.length, true); e.setUint16(10, central.length, true);
  e.setUint32(12, size, true); e.setUint32(16, offset, true);
  const out = new Uint8Array(offset + size + 22);
  let at = 0;
  for (const b of [...local, ...central, end]) { out.set(b, at); at += b.length; }
  return out;
}

export const xlsx = (sheets: Sheet[]) => zip(xlsxParts(sheets));
