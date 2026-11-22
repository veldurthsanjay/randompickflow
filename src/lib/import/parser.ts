import { sanitizeLabel, validateFileMagicBytes, validateImportFile } from '../security/sanitize';

export interface ParsedTableResult {
  sourceName: string;
  headers: string[];
  rows: string[][];
  suggestedColumnIndex: number;
  notes?: string;
}

const SUPPORTED_EXTENSIONS = ['csv', 'txt', 'xlsx', 'docx', 'pdf', 'png', 'jpg', 'jpeg', 'webp'];

/**
 * Strips a leading UTF-8 BOM if present while preserving all Unicode characters.
 */
function stripBom(text: string): string {
  return text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
}

/**
 * Full RFC 4180 state-machine CSV/TSV parser supporting:
 * - Quoted fields containing commas, semicolons, tabs, and embedded line breaks (\n / \r\n)
 * - Escaped double quotes ("")
 * - Full Unicode strings (CJK, Arabic, Cyrillic, Hindi, accented Latin, emoji)
 */
export function parseDelimitedRecords(rawText: string, delimiter: string): string[][] {
  const text = stripBom(rawText);
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];

    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"' && field.length === 0) {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(field);
      field = '';
    } else if (ch === '\r') {
      if (text[i + 1] === '\n') i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else if (ch === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  // Flush final cell/row
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows
    .map((r) => r.map((cell) => sanitizeLabel(cell)))
    .filter((r) => r.some((cell) => cell.length > 0));
}

/**
 * Detects whether a raw text block uses TSV, CSV, or semicolon delimiters outside quotes.
 */
function detectDelimiter(text: string): string | null {
  let inQuotes = false;
  let tabs = 0;
  let commas = 0;
  let semis = 0;

  // Scan the first 4,000 characters outside quotes
  const limit = Math.min(text.length, 4000);
  for (let i = 0; i < limit; i++) {
    const ch = text[i];
    if (ch === '"') {
      if (inQuotes && text[i + 1] === '"') {
        i++;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }
    if (inQuotes) continue;
    if (ch === '\t') tabs++;
    else if (ch === ',') commas++;
    else if (ch === ';') semis++;
  }

  if (tabs > 0 && tabs >= commas && tabs >= semis) return '\t';
  if (commas > 0) return ',';
  if (semis > 0) return ';';
  return null;
}

/**
 * Parses raw text (multiline, RFC 4180 CSV/TSV with quoted newlines, or single-line comma lists)
 * into a structured preview table while preserving full Unicode names and exact counts.
 */
export function parseRawText(text: string, sourceName = 'Pasted Text'): ParsedTableResult {
  const cleanText = stripBom(text).trim();
  if (!cleanText) {
    return { sourceName, headers: ['Entry'], rows: [], suggestedColumnIndex: 0 };
  }

  const delimiter = detectDelimiter(cleanText);
  const isCsvSource = sourceName.toLowerCase().endsWith('.csv') || sourceName.toLowerCase().includes('csv');

  if (delimiter) {
    const records = parseDelimitedRecords(cleanText, delimiter);
    if (records.length === 0) {
      return { sourceName, headers: ['Entry'], rows: [], suggestedColumnIndex: 0 };
    }

    // Single-line comma/semicolon list like "Alice, Bob, Charlie" -> vertical entries
    if (records.length === 1 && records[0].length > 1 && !isCsvSource) {
      const vertical = records[0].filter(Boolean).map((item) => [item]);
      return {
        sourceName,
        headers: ['Entry'],
        rows: vertical,
        suggestedColumnIndex: 0,
      };
    }

    const maxCols = Math.max(...records.map((r) => r.length), 1);
    const padded = records.map((r) => {
      const copy = [...r];
      while (copy.length < maxCols) copy.push('');
      return copy;
    });

    const headers = padded[0].map((h, i) => h || `Column ${i + 1}`);
    return {
      sourceName,
      headers,
      rows: padded,
      suggestedColumnIndex: 0,
    };
  }

  const lines = cleanText
    .split(/\r?\n/)
    .map((line) => sanitizeLabel(line))
    .filter(Boolean);

  return {
    sourceName,
    headers: ['Entry'],
    rows: lines.map((line) => [line]),
    suggestedColumnIndex: 0,
  };
}

/**
 * Formats an Excel cell value returned by read-excel-file cleanly into a Unicode-safe string.
 */
function formatExcelCell(cell: unknown): string {
  if (cell === null || cell === undefined) return '';
  if (cell instanceof Date) {
    return Number.isNaN(cell.getTime()) ? '' : cell.toISOString().slice(0, 10);
  }
  return sanitizeLabel(String(cell));
}

/**
 * Parses an Excel .xlsx ArrayBuffer/File/Blob using the maintained, zero-CVE read-excel-file library.
 */
export async function parseXlsxData(
  input: File | Blob | ArrayBuffer,
  sourceName = 'Spreadsheet.xlsx'
): Promise<ParsedTableResult> {
  const { default: readXlsxFile } = await import('read-excel-file/universal');
  const data = input instanceof ArrayBuffer ? input : await input.arrayBuffer();

  const sheets = await readXlsxFile(data);
  if (!Array.isArray(sheets) || sheets.length === 0) {
    throw new Error('The Excel workbook contains no readable worksheets.');
  }

  const firstSheet = sheets[0];
  const sheetName = firstSheet.sheet || 'Sheet1';
  const rawRows = firstSheet.data;
  const rows = rawRows
    .map((row) => (Array.isArray(row) ? row.map(formatExcelCell) : []))
    .filter((row) => row.some((c) => c.length > 0));

  if (rows.length === 0) {
    throw new Error('The Excel worksheet appears to be empty.');
  }

  const maxCols = Math.max(...rows.map((r) => r.length), 1);
  const padded = rows.map((r) => {
    const copy = [...r];
    while (copy.length < maxCols) copy.push('');
    return copy;
  });

  const headers = padded[0].map((h, i) => h || `Column ${i + 1}`);
  return {
    sourceName: `${sourceName} (${sheetName})`,
    headers,
    rows: padded,
    suggestedColumnIndex: 0,
  };
}

/**
 * Client-side multi-format file parser using dynamic imports to keep initial bundle lightweight.
 */
export async function parseImportedFile(
  file: File,
  onProgress?: (status: string) => void
): Promise<ParsedTableResult> {
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  if (ext === 'xls') {
    throw new Error(
      'Legacy binary .xls files are not supported for security reasons. Please save the file as .xlsx or .csv and re-import.'
    );
  }

  const check = validateImportFile(file, SUPPORTED_EXTENSIONS);
  if (!check.ok) {
    throw new Error(check.error);
  }

  // Validate actual file signature / magic bytes before invoking any parser
  const headBuffer = await file.slice(0, 4096).arrayBuffer();
  const sigCheck = validateFileMagicBytes(new Uint8Array(headBuffer), ext);
  if (!sigCheck.ok) {
    throw new Error(sigCheck.error);
  }

  if (ext === 'txt' || ext === 'csv') {
    onProgress?.('Reading text file…');
    const text = await file.text();
    return parseRawText(text, file.name);
  }

  if (ext === 'xlsx') {
    onProgress?.('Reading Excel (.xlsx) workbook…');
    try {
      return await parseXlsxData(file, file.name);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('worksheet') || msg.includes('workbook')) throw err;
      throw new Error('Could not read this Excel (.xlsx) file. Verify it is not corrupted or password-protected.');
    }
  }

  if (ext === 'docx') {
    onProgress?.('Extracting text from Word document…');
    try {
      const mammoth = await import('mammoth');
      const arrayBuffer = await file.arrayBuffer();
      const maybeBufferCtor = (globalThis as { Buffer?: { from: (ab: ArrayBuffer) => Uint8Array } }).Buffer;
      const mammothInput =
        typeof maybeBufferCtor?.from === 'function'
          ? ({ arrayBuffer, buffer: maybeBufferCtor.from(arrayBuffer) } as { arrayBuffer: ArrayBuffer })
          : { arrayBuffer };
      const { value } = await mammoth.extractRawText(mammothInput);
      return parseRawText(value, file.name);
    } catch {
      throw new Error('Could not extract text from this Word (.docx) file. Verify it is a valid, uncorrupted document.');
    }
  }

  if (ext === 'pdf') {
    onProgress?.('Extracting text from PDF…');
    try {
      const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
      try {
        if (typeof window !== 'undefined') {
          const workerMod = await import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url');
          pdfjs.GlobalWorkerOptions.workerSrc = workerMod.default;
        } else {
          pdfjs.GlobalWorkerOptions.workerSrc = 'pdfjs-dist/legacy/build/pdf.worker.min.mjs';
        }
      } catch {
        // fallback if worker URL cannot be resolved
      }
      const buffer = await file.arrayBuffer();
      const doc = await pdfjs.getDocument({ data: new Uint8Array(buffer) }).promise;
      const extractedLines: string[] = [];

      for (let pageNum = 1; pageNum <= Math.min(doc.numPages, 40); pageNum++) {
        onProgress?.(`Reading PDF page ${pageNum} of ${doc.numPages}…`);
        const page = await doc.getPage(pageNum);
        const content = await page.getTextContent();
        let currentLine = '';
        let lastY: number | null = null;
        for (const item of content.items) {
          if ('str' in item) {
            const y = Array.isArray(item.transform) ? Math.round(item.transform[5]) : null;
            if (lastY !== null && y !== null && Math.abs(y - lastY) > 4) {
              if (currentLine.trim()) extractedLines.push(currentLine.trim());
              currentLine = item.str;
            } else {
              currentLine += (currentLine && !currentLine.endsWith(' ') ? ' ' : '') + item.str;
            }
            lastY = y;
          }
        }
        if (currentLine.trim()) extractedLines.push(currentLine.trim());
      }

      if (extractedLines.length === 0) {
        throw new Error(
          'No selectable text found in this PDF. For scanned pages, try uploading a screenshot image instead.'
        );
      }

      return parseRawText(extractedLines.join('\n'), file.name);
    } catch (err) {
      if (err instanceof Error && err.message.includes('No selectable text')) throw err;
      throw new Error('Could not parse this PDF document. Verify it is not corrupted or encrypted.');
    }
  }

  if (['png', 'jpg', 'jpeg', 'webp'].includes(ext)) {
    onProgress?.('Preparing image text reader…');
    const Tesseract = await import('tesseract.js');
    const isBrowser = typeof window !== 'undefined' && typeof document !== 'undefined';
    const workerOptions: Record<string, unknown> = {
      logger: (m: { status?: string; progress?: number }) => {
        if (m.status === 'recognizing text' && typeof m.progress === 'number') {
          onProgress?.(`Recognizing text (${Math.round(m.progress * 100)}%)…`);
        }
      },
    };
    if (isBrowser) {
      // Load Tesseract worker and WASM core from same-origin /ocr/ for strict CSP compliance
      workerOptions.workerPath = '/ocr/worker.min.js';
      workerOptions.corePath = '/ocr';
      workerOptions.workerBlobURL = false;
    }

    let worker: Awaited<ReturnType<typeof Tesseract.createWorker>> | null = null;
    try {
      worker = await Tesseract.createWorker('eng', 1, workerOptions);
      const result = await worker.recognize(file);
      const text = result.data.text || '';
      if (!text.trim()) {
        throw new Error('Could not find readable text in this image. Try a clearer photo or screenshot.');
      }
      return {
        ...parseRawText(text, file.name),
        notes: 'Text extracted from your image. Review and edit entries before importing.',
      };
    } catch (err) {
      if (err instanceof Error && err.message.includes('Could not find readable text')) {
        throw err;
      }
      throw new Error(
        'Image text recognition could not complete. Check your internet connection for first-time language model loading, or paste entries directly.'
      );
    } finally {
      if (worker) {
        await worker.terminate().catch(() => {});
      }
    }
  }

  throw new Error('Unsupported file format.');
}

/**
 * Normalizes a public Google Sheets link or direct CSV URL and fetches its rows.
 */
export async function fetchPublicSpreadsheetCsv(rawUrl: string): Promise<ParsedTableResult> {
  const trimmed = rawUrl.trim();
  if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
    throw new Error('Please enter a valid https:// URL to a publicly accessible CSV or Google Sheet.');
  }

  let fetchUrl = trimmed;
  const sheetMatch = trimmed.match(/docs\.google\.com\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (sheetMatch && !trimmed.includes('output=csv') && !trimmed.includes('format=csv')) {
    const sheetId = sheetMatch[1];
    const gidMatch = trimmed.match(/gid=(\d+)/);
    const gidParam = gidMatch ? `&gid=${gidMatch[1]}` : '';
    fetchUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv${gidParam}`;
  }

  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timeoutId = controller
    ? globalThis.setTimeout(() => controller.abort(), 15000)
    : null;

  let response: Response;
  try {
    response = await fetch(fetchUrl, controller ? { signal: controller.signal } : undefined);
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      throw new Error(
        'The spreadsheet request timed out. Check your internet connection and verify the link is publicly accessible.'
      );
    }
    throw new Error(
      'Could not connect to the spreadsheet URL. Check your internet connection or download the sheet as a CSV file and upload it instead.'
    );
  } finally {
    if (timeoutId !== null) globalThis.clearTimeout(timeoutId);
  }

  if (!response.ok) {
    throw new Error(
      `Could not fetch spreadsheet (HTTP ${response.status}). Make sure the sheet is published to the web or accessible as public CSV.`
    );
  }

  const text = await response.text();
  if (text.trim().startsWith('<!DOCTYPE html') || text.trim().startsWith('<html')) {
    throw new Error(
      'The link returned an HTML sign-in page instead of CSV data. Set the spreadsheet sharing to "Anyone with the link" or "Publish to web as CSV".'
    );
  }

  return parseRawText(text, 'Public Spreadsheet CSV');
}
