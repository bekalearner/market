'use client'

import { useState, useRef } from 'react'
import { useQuery } from '@tanstack/react-query'
import { api } from '@/shared/api/client'
import { Page } from '@/widgets'
import { Button } from '@/shared/ui/shadcn/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/shadcn/card'
import { Skeleton } from '@/shared/ui/shadcn/skeleton'
import { FormItem, DatePicker } from '@/shared/ui/form'
import { FileDown, Printer, Calendar, TrendingUp, Package, ShoppingCart, Percent } from 'lucide-react'

type ReportItem = { productId: string; productName: string; quantitySold: number; totalRevenue: number }
type Report = {
  dateFrom: string; dateTo: string; ordersCount: number;
  totalQuantity: number; totalRevenue: number; totalDiscount: number;
  items: ReportItem[]
}

function today() { return new Date().toISOString().slice(0, 10) }
function daysAgo(n: number) { const d = new Date(); d.setDate(d.getDate() - n); return d.toISOString().slice(0, 10) }
function fmt(n: number) { return n.toLocaleString('ru-RU') }

const fetchReport = (dateFrom: string, dateTo: string) =>
  api.get('/admin/reports/sales', { params: { dateFrom, dateTo } }).then((r) => r.data.data ?? r.data)

export default function ReportsPage() {
  const [dateFrom, setDateFrom] = useState(daysAgo(30))
  const [dateTo, setDateTo] = useState(today())
  const [params, setParams] = useState({ dateFrom: daysAgo(30), dateTo: today() })
  const reportRef = useRef<HTMLDivElement>(null)

  const { data: report, isLoading } = useQuery({
    queryKey: ['admin-report', params.dateFrom, params.dateTo],
    queryFn: () => fetchReport(params.dateFrom, params.dateTo),
  })

  const handleGenerate = () => setParams({ dateFrom, dateTo })

  const handlePrint = () => {
    if (!reportRef.current) return
    const w = window.open('', '_blank')
    if (!w) return
    w.document.write(`<html><head><title>Отчёт по продажам</title><style>
      body { font-family: system-ui, sans-serif; padding: 20px; color: #1a1a1a; }
      table { width: 100%; border-collapse: collapse; margin: 16px 0; }
      th, td { border: 1px solid #ddd; padding: 8px 12px; text-align: left; }
      th { background: #f5f5f5; font-weight: 600; font-size: 13px; }
      td { font-size: 13px; }
      .right { text-align: right; }
      .bold { font-weight: 700; }
      h1 { font-size: 18px; margin-bottom: 4px; }
      .subtitle { color: #666; font-size: 13px; margin-bottom: 20px; }
      .summary { display: flex; gap: 24px; margin-bottom: 20px; }
      .summary div { }
      .summary .label { font-size: 12px; color: #666; }
      .summary .value { font-size: 20px; font-weight: 700; }
      .footer { margin-top: 20px; border-top: 1px solid #ddd; padding-top: 12px; font-size: 13px; }
    </style></head><body>`)
    w.document.write(reportRef.current.innerHTML)
    w.document.write('</body></html>')
    w.document.close()
    w.print()
  }

  return (
    <Page title="Отчёт по продажам">
      {/* Date picker */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex flex-wrap items-end gap-3">
            <FormItem label="Период от" className="w-40">
              <DatePicker value={dateFrom} onChange={(v) => setDateFrom(v ?? '')} />
            </FormItem>
            <FormItem label="до" className="w-40">
              <DatePicker value={dateTo} onChange={(v) => setDateTo(v ?? '')} />
            </FormItem>
            <div className="flex gap-1">
              <Button variant="outline" size="sm" onClick={() => { setDateFrom(today()); setDateTo(today()) }}>Сегодня</Button>
              <Button variant="outline" size="sm" onClick={() => { setDateFrom(daysAgo(7)); setDateTo(today()) }}>7 дней</Button>
              <Button variant="outline" size="sm" onClick={() => { setDateFrom(daysAgo(30)); setDateTo(today()) }}>30 дней</Button>
              <Button variant="outline" size="sm" onClick={() => { setDateFrom(daysAgo(90)); setDateTo(today()) }}>90 дней</Button>
            </div>
            <Button onClick={handleGenerate} className="gap-2"><Calendar className="h-4 w-4" /> Сформировать</Button>
            {report && (
              <Button variant="outline" onClick={handlePrint} className="gap-2"><Printer className="h-4 w-4" /> Печать</Button>
            )}
          </div>
        </CardContent>
      </Card>

      {isLoading && <Skeleton className="h-96 w-full" />}

      {report && (
        <>
          {/* Summary cards */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-6">
            <SummaryCard icon={TrendingUp} label="Выручка" value={`${fmt(report.totalRevenue)} сом`} color="text-green-500" bg="bg-green-500/10" />
            <SummaryCard icon={ShoppingCart} label="Заказов" value={String(report.ordersCount)} color="text-blue-500" bg="bg-blue-500/10" />
            <SummaryCard icon={Package} label="Товаров продано" value={String(report.totalQuantity)} color="text-orange-500" bg="bg-orange-500/10" />
            <SummaryCard icon={Percent} label="Скидки" value={`${fmt(report.totalDiscount)} сом`} color="text-red-500" bg="bg-red-500/10" />
          </div>

          {/* Report document (printable) */}
          <Card>
            <CardContent className="p-6" ref={reportRef}>
              <ReportDocument report={report} />
            </CardContent>
          </Card>
        </>
      )}
    </Page>
  )
}

function SummaryCard({ icon: Icon, label, value, color, bg }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string; color: string; bg: string }) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="text-xl font-bold mt-1">{value}</p>
          </div>
          <div className={`rounded-lg p-2 ${bg}`}><Icon className={`h-5 w-5 ${color}`} /></div>
        </div>
      </CardContent>
    </Card>
  )
}

function ReportDocument({ report }: { report: Report }) {
  const fromDate = new Date(report.dateFrom).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })
  const toDate = new Date(report.dateTo).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })

  return (
    <div>
      <h1 style={{ fontSize: 18, fontWeight: 700, marginBottom: 4 }}>Отчёт по продажам</h1>
      <p className="subtitle" style={{ color: '#666', fontSize: 13, marginBottom: 20 }}>
        Период: {fromDate} — {toDate} &middot; Завершённых заказов: {report.ordersCount}
      </p>

      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr>
            <th style={{ borderBottom: '2px solid #e5e5e5', padding: '8px 12px', textAlign: 'left', fontSize: 12, color: '#666', fontWeight: 600 }}>№</th>
            <th style={{ borderBottom: '2px solid #e5e5e5', padding: '8px 12px', textAlign: 'left', fontSize: 12, color: '#666', fontWeight: 600 }}>Товар</th>
            <th style={{ borderBottom: '2px solid #e5e5e5', padding: '8px 12px', textAlign: 'right', fontSize: 12, color: '#666', fontWeight: 600 }}>Кол-во</th>
            <th style={{ borderBottom: '2px solid #e5e5e5', padding: '8px 12px', textAlign: 'right', fontSize: 12, color: '#666', fontWeight: 600 }}>Сумма</th>
          </tr>
        </thead>
        <tbody>
          {report.items.map((item: ReportItem, i: number) => (
            <tr key={item.productId} style={{ borderBottom: '1px solid #f0f0f0' }}>
              <td style={{ padding: '8px 12px', fontSize: 13, color: '#999' }}>{i + 1}</td>
              <td style={{ padding: '8px 12px', fontSize: 13, fontWeight: 500 }}>{item.productName}</td>
              <td style={{ padding: '8px 12px', fontSize: 13, textAlign: 'right' }}>{item.quantitySold}</td>
              <td style={{ padding: '8px 12px', fontSize: 13, textAlign: 'right', fontWeight: 500 }}>{fmt(item.totalRevenue)} сом</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr style={{ borderTop: '2px solid #e5e5e5' }}>
            <td colSpan={2} style={{ padding: '10px 12px', fontSize: 13, fontWeight: 700 }}>Итого</td>
            <td style={{ padding: '10px 12px', fontSize: 13, textAlign: 'right', fontWeight: 700 }}>{report.totalQuantity}</td>
            <td style={{ padding: '10px 12px', fontSize: 13, textAlign: 'right', fontWeight: 700 }}>{fmt(report.totalRevenue)} сом</td>
          </tr>
          {report.totalDiscount > 0 && (
            <tr>
              <td colSpan={3} style={{ padding: '6px 12px', fontSize: 13, color: '#666' }}>Скидки</td>
              <td style={{ padding: '6px 12px', fontSize: 13, textAlign: 'right', color: '#ef4444' }}>−{fmt(report.totalDiscount)} сом</td>
            </tr>
          )}
        </tfoot>
      </table>

      <div className="footer" style={{ marginTop: 20, borderTop: '1px solid #e5e5e5', paddingTop: 12, fontSize: 12, color: '#999' }}>
        Сформировано: {new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
      </div>
    </div>
  )
}
