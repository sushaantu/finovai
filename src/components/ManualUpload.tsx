import { useEffect, useMemo, useRef, useState } from 'react'
import { FileUp, Lock, Save, Sparkles, Upload, X } from 'lucide-react'
import { AuthFlow } from '@/components/auth'
import { useAuth } from '@/hooks/useAuth'

interface ParsedPurchase {
  date: string
  description: string
  amount: number
  category?: string
  merchant?: string
  notes?: string
}

interface PurchaseSummary {
  count: number
  total: number
  categories: { category: string; total: number; count: number }[]
}

const EXAMPLE_CSV = `fecha,descripcion,monto,categoria,comercio
2026-05-01,Supermercado semanal,1240.50,Despensa,La Comer
2026-05-03,Cafe y pan dulce,168.00,Comida,Panaderia Rosetta
2026-05-04,Uber a oficina,215.00,Transporte,Uber
2026-05-06,Netflix,249.00,Suscripciones,Netflix
2026-05-08,Farmacia,382.30,Salud,Farmacia San Pablo`

const HEADER_ALIASES: Record<string, keyof ParsedPurchase> = {
  fecha: 'date',
  date: 'date',
  purchase_date: 'date',
  descripcion: 'description',
  descripcion_compra: 'description',
  description: 'description',
  concepto: 'description',
  monto: 'amount',
  amount: 'amount',
  importe: 'amount',
  total: 'amount',
  categoria: 'category',
  category: 'category',
  comercio: 'merchant',
  merchant: 'merchant',
  establecimiento: 'merchant',
  notas: 'notes',
  notes: 'notes',
}

function parseCsvLine(line: string): string[] {
  const values: string[] = []
  let current = ''
  let insideQuotes = false

  for (let index = 0; index < line.length; index++) {
    const character = line[index]
    const nextCharacter = line[index + 1]

    if (character === '"' && nextCharacter === '"') {
      current += '"'
      index++
    } else if (character === '"') {
      insideQuotes = !insideQuotes
    } else if (character === ',' && !insideQuotes) {
      values.push(current.trim())
      current = ''
    } else {
      current += character
    }
  }

  values.push(current.trim())
  return values
}

function normalizeHeader(value: string): keyof ParsedPurchase | null {
  const normalized = value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9_]+/g, '_')

  return HEADER_ALIASES[normalized] || null
}

function normalizeDate(value: string): string {
  const trimmed = value.trim()
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed

  const match = trimmed.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})$/)
  if (match) {
    const day = Number(match[1])
    const month = Number(match[2])
    const rawYear = Number(match[3])
    const year = rawYear < 100 ? 2000 + rawYear : rawYear
    const date = new Date(Date.UTC(year, month - 1, day))

    if (
      date.getUTCFullYear() === year &&
      date.getUTCMonth() === month - 1 &&
      date.getUTCDate() === day
    ) {
      return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    }
  }

  return ''
}

function parseAmount(value: string): number {
  const compactValue = value
    .trim()
    .replace(/\s/g, '')
    .replace(/[^\d,.-]/g, '')

  if (!compactValue) return Number.NaN

  const commaIndex = compactValue.lastIndexOf(',')
  const dotIndex = compactValue.lastIndexOf('.')
  const normalized =
    commaIndex > dotIndex
      ? compactValue.replace(/\./g, '').replace(',', '.')
      : compactValue.replace(/,/g, '')

  return Math.abs(Number(normalized))
}

function parsePurchases(text: string): ParsedPurchase[] {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)

  if (lines.length < 2) {
    throw new Error('Agrega encabezados y al menos una compra.')
  }

  const rawHeaders = parseCsvLine(lines[0])
  const headers = rawHeaders.map(normalizeHeader)
  const fallbackHeaders: (keyof ParsedPurchase)[] = ['date', 'description', 'amount', 'category', 'merchant']
  const hasRecognizedHeaders = headers.some(Boolean)

  const rows = hasRecognizedHeaders ? lines.slice(1) : lines
  const columnMap = hasRecognizedHeaders ? headers : fallbackHeaders

  const purchases = rows.map((line, index) => {
    const values = parseCsvLine(line)
    const purchase: Partial<ParsedPurchase> = {}

    columnMap.forEach((key, columnIndex) => {
      if (!key) return
      const value = values[columnIndex]?.trim()
      if (!value) return

      if (key === 'amount') {
        purchase.amount = parseAmount(value)
      } else if (key === 'date') {
        purchase.date = value
      } else if (key === 'description') {
        purchase.description = value
      } else if (key === 'category') {
        purchase.category = value
      } else if (key === 'merchant') {
        purchase.merchant = value
      } else if (key === 'notes') {
        purchase.notes = value
      }
    })

    const date = normalizeDate(purchase.date || '')
    const description = purchase.description?.trim()
    const amount = purchase.amount

    if (!date || !description || typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) {
      throw new Error(`La fila ${index + 1} necesita fecha, descripción y monto válido.`)
    }

    return {
      date,
      description,
      amount,
      category: purchase.category?.trim() || undefined,
      merchant: purchase.merchant?.trim() || undefined,
      notes: purchase.notes?.trim() || undefined,
    }
  })

  if (purchases.length > 300) {
    throw new Error('Sube máximo 300 compras por archivo para mantener la revisión clara.')
  }

  return purchases
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    maximumFractionDigits: 0,
  }).format(value)
}

export default function ManualUpload() {
  const sectionRef = useRef<HTMLElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isVisible, setIsVisible] = useState(false)
  const [rawData, setRawData] = useState(EXAMPLE_CSV)
  const [error, setError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [saveMessage, setSaveMessage] = useState<string | null>(null)
  const [isAuthOpen, setIsAuthOpen] = useState(false)
  const { isAuthenticated, token } = useAuth()

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsVisible(true)
      },
      { threshold: 0.15 }
    )

    if (sectionRef.current) observer.observe(sectionRef.current)
    return () => observer.disconnect()
  }, [])

  const purchases = useMemo(() => {
    try {
      const parsedPurchases = parsePurchases(rawData)
      setError(null)
      return parsedPurchases
    } catch (parseError) {
      setError(parseError instanceof Error ? parseError.message : 'No pudimos leer esas compras.')
      return []
    }
  }, [rawData])

  const localSummary = useMemo<PurchaseSummary>(() => {
    const categories = new Map<string, { category: string; total: number; count: number }>()

    purchases.forEach((purchase) => {
      const category = purchase.category || 'Sin categoria'
      const current = categories.get(category) || { category, total: 0, count: 0 }
      current.total += purchase.amount
      current.count++
      categories.set(category, current)
    })

    return {
      count: purchases.length,
      total: purchases.reduce((sum, purchase) => sum + purchase.amount, 0),
      categories: [...categories.values()].sort((a, b) => b.total - a.total),
    }
  }, [purchases])

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const text = await file.text()
    setRawData(text)
    setSaveMessage(null)
  }

  const savePurchases = async () => {
    if (!isAuthenticated || !token) {
      setIsAuthOpen(true)
      return
    }

    if (purchases.length === 0 || error) return

    setIsSaving(true)
    setSaveMessage(null)

    try {
      const response = await fetch('/api/purchases/import', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          source: 'manual_upload',
          uploadName: 'Carga manual de compras',
          currency: 'MXN',
          purchases,
        }),
      })

      if (!response.ok) {
        const data = await response.json().catch(() => null)
        throw new Error(data?.error || 'No pudimos guardar tus compras.')
      }

      const data = await response.json()
      setSaveMessage(`Guardamos ${data.importedCount} compras. Ya puedes preguntarle a FinovAI sobre esos gastos.`)
    } catch (saveError) {
      setSaveMessage(saveError instanceof Error ? saveError.message : 'No pudimos guardar tus compras.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <section ref={sectionRef} id="cargar-compras" className="relative scroll-mt-28 overflow-hidden bg-[--color-bg] px-5 py-28 sm:px-6">
      <div className="absolute inset-0 grid-bg opacity-10" />

      <div className="relative mx-auto max-w-7xl">
        <div
          className={`mb-12 max-w-3xl transition-all duration-1000 ${
            isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'
          }`}
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/5 px-4 py-2 text-[11px] font-semibold uppercase tracking-widest text-emerald-400">
            <FileUp className="size-3.5" />
            Sin conexión bancaria
          </span>
          <h2 className="mt-8 text-4xl font-display text-[--color-text] md:text-5xl">
            Carga tus compras manualmente
          </h2>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-[--color-text-muted]">
            Para el MVP, FinovAI trabaja con datos que el usuario sube: CSV del banco, extractos copiados o compras escritas a mano.
            No necesitamos credenciales bancarias para entregar claridad.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_420px]">
          <div
            className={`rounded-3xl border border-white/[0.06] bg-gradient-to-b from-white/[0.04] to-transparent p-5 transition-all duration-700 sm:p-6 ${
              isVisible ? 'translate-y-0 opacity-100' : 'translate-y-12 opacity-0'
            }`}
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-medium text-white">Pega un CSV o sube un archivo</p>
                <p className="mt-1 text-xs text-zinc-500">Columnas sugeridas: fecha, descripcion, monto, categoria, comercio.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,text/csv,text/plain"
                  className="hidden"
                  onChange={handleFileChange}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-sm text-zinc-300 transition-colors hover:bg-white/5 hover:text-white"
                >
                  <Upload className="size-4" />
                  Subir CSV
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRawData('')
                    setSaveMessage(null)
                  }}
                  className="inline-flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-sm text-zinc-400 transition-colors hover:bg-white/5 hover:text-white"
                >
                  <X className="size-4" />
                  Limpiar
                </button>
              </div>
            </div>

            <textarea
              value={rawData}
              onChange={(event) => {
                setRawData(event.target.value)
                setSaveMessage(null)
              }}
              spellCheck={false}
              className="min-h-[320px] w-full resize-y rounded-2xl border border-white/10 bg-black/30 p-4 font-[ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace] text-xs leading-relaxed tracking-normal text-zinc-200 normal-case outline-none transition-colors placeholder:text-zinc-600 focus:border-emerald-500/50"
              placeholder="fecha,descripcion,monto,categoria,comercio"
            />

            {error && (
              <p className="mt-3 rounded-xl border border-amber-500/20 bg-amber-500/10 px-4 py-3 text-sm text-amber-300">
                {error}
              </p>
            )}
          </div>

          <aside
            className={`rounded-3xl border border-white/[0.06] bg-gradient-to-b from-white/[0.04] to-transparent p-6 transition-all duration-700 lg:sticky lg:top-28 lg:self-start ${
              isVisible ? 'translate-y-0 opacity-100' : 'translate-y-12 opacity-0'
            }`}
            style={{ transitionDelay: '120ms' }}
          >
            <div className="flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400">
                <Sparkles className="size-5" />
              </div>
              <div>
                <p className="text-sm font-medium text-white">Resumen detectado</p>
                <p className="text-xs text-zinc-500">Antes de guardarlo</p>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-white/5 bg-white/[0.03] p-4">
                <p className="text-[10px] uppercase tracking-widest text-zinc-500">Compras</p>
                <p className="mt-2 text-3xl font-semibold text-white">{localSummary.count}</p>
              </div>
              <div className="rounded-2xl border border-white/5 bg-white/[0.03] p-4">
                <p className="text-[10px] uppercase tracking-widest text-zinc-500">Total</p>
                <p className="mt-2 text-2xl font-semibold text-emerald-400">{formatCurrency(localSummary.total)}</p>
              </div>
            </div>

            <div className="mt-6 space-y-3">
              {localSummary.categories.slice(0, 4).map((category) => (
                <div key={category.category} className="flex items-center justify-between gap-3 text-sm">
                  <div className="min-w-0">
                    <p className="truncate text-zinc-200">{category.category}</p>
                    <p className="text-xs text-zinc-500">{category.count} compras</p>
                  </div>
                  <p className="shrink-0 font-medium text-zinc-300">{formatCurrency(category.total)}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 overflow-hidden rounded-2xl border border-white/5">
              {purchases.slice(0, 4).map((purchase) => (
                <div key={`${purchase.date}-${purchase.description}-${purchase.amount}`} className="border-b border-white/5 px-4 py-3 last:border-b-0">
                  <div className="flex items-center justify-between gap-3">
                    <p className="truncate text-sm text-white">{purchase.description}</p>
                    <p className="shrink-0 text-sm font-medium text-emerald-400">{formatCurrency(purchase.amount)}</p>
                  </div>
                  <p className="mt-1 text-xs text-zinc-500">{purchase.date}</p>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={savePurchases}
              disabled={isSaving || purchases.length === 0 || !!error}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-500 px-5 py-3 text-sm font-semibold text-white transition-all hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isAuthenticated ? <Save className="size-4" /> : <Lock className="size-4" />}
              {isSaving ? 'Guardando...' : isAuthenticated ? 'Guardar compras' : 'Inicia sesión para guardar'}
            </button>

            {saveMessage && (
              <p className="mt-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
                {saveMessage}
              </p>
            )}
          </aside>
        </div>
      </div>

      <AuthFlow
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onSuccess={() => setIsAuthOpen(false)}
      />
    </section>
  )
}
