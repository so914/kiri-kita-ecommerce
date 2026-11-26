import { useEffect, useState } from 'react'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Label, Pie, PieChart, XAxis, YAxis } from 'recharts'
import AlertMessage from '@/components/AlertMessage'
import LoadingSpinner from '@/components/LoadingSpinner'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { getStats } from '@/services/statsService'
import { useI18n } from '@/context/I18nContext'
import AdminTranslate from '@/components/AdminTranslate'

const periods = [7, 30, 90]
const orderStatusColors = {
  pending: '#a8d5c5',
  confirmed: '#56a68e',
  shipped: '#2e9c87',
  delivered: '#1d4d44',
  cancelled: '#b8322a',
}

function shortDate(value, lang) {
  return new Date(`${value}T00:00:00`).toLocaleDateString(lang, { month: 'numeric', day: 'numeric' })
}

function Figure({ title, value, hint }) {
  return (
    <div className="relative overflow-hidden border border-[#e5eee9] bg-white p-5 shadow-[0_8px_24px_rgba(36,103,83,0.06)]">
      <span className="absolute inset-y-0 left-0 w-1 bg-brand" />
      <p className="text-sm font-medium text-muted">{title}</p>
      <p className="mt-3 text-3xl font-bold tracking-tight text-ink">{value}</p>
      {hint ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}
    </div>
  )
}

function Empty({ children }) {
  return <p className="py-20 text-center text-sm text-muted">{children}</p>
}

function StatsDashboard({ totals, onNavigate }) {
  const { ta, formatPrice, lang } = useI18n()
  const [days, setDays] = useState(30)
  const [tab, setTab] = useState('overview')
  const [metric, setMetric] = useState('revenue')
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const tabs = [
    { id: 'overview', label: ta('Overview') },
    { id: 'sales', label: ta('Sales') },
    { id: 'orders', label: ta('Orders') },
    { id: 'products', label: ta('Products') },
    { id: 'customers', label: ta('Customers') },
  ]
  const trendConfig = {
    revenue: { label: ta('Revenue'), color: 'var(--chart-1)' },
    orders: { label: ta('Orders'), color: 'var(--chart-3)' },
  }
  const statusConfig = {
    count: { label: ta('Orders') },
    pending: { label: ta('pending'), color: orderStatusColors.pending },
    confirmed: { label: ta('confirmed'), color: orderStatusColors.confirmed },
    shipped: { label: ta('shipped'), color: orderStatusColors.shipped },
    delivered: { label: ta('delivered'), color: orderStatusColors.delivered },
    cancelled: { label: ta('cancelled'), color: orderStatusColors.cancelled },
  }
  const productConfig = {
    revenue: { label: ta('Revenue'), color: 'var(--chart-1)' },
  }
  const customerConfig = {
    customers: { label: ta('New customers'), color: 'var(--chart-1)' },
  }

  useEffect(() => {
    async function load() {
      try {
        setLoading(true)
        setError('')
        const response = await getStats(days)
        setStats(response.data)
      } catch (err) {
        setError(err.message || 'Could not load statistics')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [days])

  const totalOrders = stats ? stats.ordersByStatus.reduce((sum, item) => sum + item.count, 0) : 0
  const statusData = stats
    ? stats.ordersByStatus.filter((item) => item.count > 0).map((item) => ({ ...item, fill: `var(--color-${item.status})` }))
    : []

  const trendChart = stats ? (
    <ChartContainer config={trendConfig} className="aspect-auto h-72 w-full">
      <AreaChart data={stats.revenueByDay}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} minTickGap={24} tickFormatter={(value) => shortDate(value, lang)} />
        <ChartTooltip
          cursor={false}
          content={
            <ChartTooltipContent
              indicator="line"
              labelFormatter={() => null}
              formatter={(value, name, item) => (
                <div className="flex w-full items-center justify-between gap-4">
                  <span className="text-muted-foreground">{item.payload.date}</span>
                  <span className="font-mono font-medium">{metric === 'revenue' ? formatPrice(value) : value}</span>
                </div>
              )}
            />
          }
        />
        <Area
          dataKey={metric}
          type="monotone"
          fill={`var(--color-${metric})`}
          fillOpacity={0.08}
          stroke={`var(--color-${metric})`}
          strokeWidth={2}
        />
      </AreaChart>
    </ChartContainer>
  ) : null

  return (
    <AdminTranslate>
    <div className="space-y-7 mt-8">
      <div className="flex flex-wrap items-end justify-between gap-4  bg-gradient-to-r from-[#edf7f1] via-white to-white px-6 py-8  ">
        <div>
          <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-brand-strong">Kiri Kita</p>
          <h2 className="heading text-3xl">{ta('Dashboard')}</h2>
        </div>
        <div className="flex gap-1 border border-[#e5eee9] bg-white p-1">
          {periods.map((period) => (
            <button
              key={period}
              type="button"
              onClick={() => setDays(period)}
              className={`px-4 py-2 text-sm font-medium transition ${days === period ? 'bg-brand-strong text-white' : 'bg-white text-muted hover:bg-[#edf7f1] hover:text-brand-strong'}`}
            >
              {ta('{count} days', { count: period })}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-8 border-b border-[#dcebe3] bg-white px-5 pt-4">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`-mb-px border-b-2 pb-3 text-sm font-medium transition ${
              tab === item.id ? 'border-brand-strong text-brand-strong' : 'border-transparent text-muted hover:text-brand-strong'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {error ? <AlertMessage type="error" title={ta('Statistics')} message={error} /> : null}
      {loading && !stats ? <LoadingSpinner label={ta('Loading statistics...')} /> : null}

      {stats ? (
        <div className={loading ? 'opacity-60 transition' : 'transition'}>
          {tab === 'overview' ? (
            <div className="space-y-8">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <Figure title={ta('Revenue')} value={formatPrice(stats.totals.revenue)} hint={ta('Average order {amount}', { amount: formatPrice(stats.totals.averageOrder) })} />
                <Figure title={ta('Orders')} value={stats.totals.orders} hint={ta('{count} pending to process', { count: stats.totals.pendingOrders })} />
                <Figure title={ta('New customers')} value={stats.totals.newCustomers} hint={ta('Last {count} days', { count: stats.days })} />
                <Figure title={ta('Low stock')} value={stats.totals.lowStock} hint={ta('of {count} products (5 or fewer left)', { count: stats.totals.products })} />
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                {[
                  { id: 'users', label: ta('Users'), value: totals.users },
                  { id: 'products', label: ta('Products'), value: totals.products },
                  { id: 'orders', label: ta('Orders'), value: totals.orders },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onNavigate(item.id)}
                    className="border border-[#e5eee9] bg-white p-5 text-left shadow-[0_8px_24px_rgba(36,103,83,0.04)] transition hover:border-[#a8d5c5] hover:bg-[#f6fbf8]"
                  >
                    <p className="text-sm text-muted">{ta('Total {name}', { name: item.label.toLowerCase() })}</p>
                    <p className="mt-2 text-4xl font-bold">{item.value}</p>
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {tab === 'sales' ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border border-[#e5eee9] bg-white p-4">
                <p className="text-sm text-muted">{ta('Cancelled orders are excluded')}</p>
                <div className="flex gap-1">
                  {Object.entries(trendConfig).map(([key, item]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setMetric(key)}
                      className={`px-4 py-2 text-sm font-medium transition ${metric === key ? 'bg-brand-strong text-white' : 'bg-[#f4f8f5] text-muted hover:text-brand-strong'}`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="border border-[#e5eee9] bg-white px-4 py-5 shadow-[0_8px_24px_rgba(36,103,83,0.04)]">{trendChart}</div>
            </div>
          ) : null}

          {tab === 'orders' ? (
            totalOrders === 0 ? (
              <Empty>{ta('No orders in this period')}</Empty>
            ) : (
              <div className="grid items-center gap-10 border border-[#e5eee9] bg-white p-5 shadow-[0_8px_24px_rgba(36,103,83,0.04)] lg:grid-cols-2">
                <ChartContainer config={statusConfig} className="mx-auto aspect-auto h-72 w-full max-w-sm">
                  <PieChart>
                    <ChartTooltip content={<ChartTooltipContent hideLabel nameKey="status" />} />
                    <Pie data={statusData} dataKey="count" nameKey="status" innerRadius={70} strokeWidth={2} stroke="#ffffff">
                      {statusData.map((item) => (
                        <Cell key={item.status} fill={item.fill} />
                      ))}
                      <Label
                        content={({ viewBox }) => {
                          if (viewBox && 'cx' in viewBox && 'cy' in viewBox) {
                            return (
                              <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle" dominantBaseline="middle">
                                <tspan x={viewBox.cx} y={viewBox.cy} className="fill-foreground text-3xl font-bold">
                                  {totalOrders}
                                </tspan>
                                <tspan x={viewBox.cx} y={(viewBox.cy || 0) + 24} className="fill-muted-foreground">
                                  {ta('Orders')}
                                </tspan>
                              </text>
                            )
                          }
                          return null
                        }}
                      />
                    </Pie>
                  </PieChart>
                </ChartContainer>
                <div className="divide-y divide-line">
                  {stats.ordersByStatus.map((item) => (
                    <div key={item.status} className="flex items-center justify-between py-3 text-sm">
                      <span className="flex items-center gap-3">
                        <span className="h-3 w-3" style={{ backgroundColor: orderStatusColors[item.status] }} />
                        {statusConfig[item.status].label}
                      </span>
                      <span className="font-semibold">{item.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            )
          ) : null}

          {tab === 'products' ? (
            <div className="space-y-6">
              <Figure
                title={ta('Low stock')}
                value={stats.totals.lowStock}
                hint={ta('of {count} products have 5 or fewer left', { count: stats.totals.products })}
              />
              {stats.topProducts.length === 0 ? (
                <Empty>{ta('No sales in this period')}</Empty>
              ) : (
                <div className="border border-[#e5eee9] bg-white px-4 py-5 shadow-[0_8px_24px_rgba(36,103,83,0.04)]">
                  <p className="mb-2 text-sm text-muted">{ta('Top products by revenue')}</p>
                  <ChartContainer config={productConfig} className="aspect-auto h-72 w-full">
                    <BarChart data={stats.topProducts} layout="vertical" margin={{ left: 0, right: 16 }}>
                      <CartesianGrid horizontal={false} />
                      <YAxis dataKey="name" type="category" tickLine={false} axisLine={false} width={150} interval={0} tickFormatter={(value) => (value.length > 18 ? `${value.slice(0, 17)}...` : value)} />
                      <XAxis type="number" hide />
                      <ChartTooltip
                        cursor={false}
                        content={
                          <ChartTooltipContent
                            hideLabel
                            formatter={(value, name, item) => (
                              <div className="grid gap-1">
                                <span className="font-medium">{item.payload.name}</span>
                                <span className="text-muted-foreground">
                                  {formatPrice(value)} - {ta('{count} sold', { count: item.payload.quantity })}
                                </span>
                              </div>
                            )}
                          />
                        }
                      />
                      <Bar dataKey="revenue" fill="var(--color-revenue)" radius={0} barSize={26} />
                    </BarChart>
                  </ChartContainer>
                </div>
              )}
            </div>
          ) : null}

          {tab === 'customers' ? (
            <div className="space-y-4">
              <Figure title={ta('New customers')} value={stats.totals.newCustomers} hint={ta('Last {count} days', { count: stats.days })} />
              <div className="border border-[#e5eee9] bg-white px-4 py-5 shadow-[0_8px_24px_rgba(36,103,83,0.04)]">
                <ChartContainer config={customerConfig} className="aspect-auto h-64 w-full">
                  <BarChart data={stats.customersByDay}>
                  <CartesianGrid vertical={false} />
                  <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} minTickGap={24} tickFormatter={(value) => shortDate(value, lang)} />
                  <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={24} />
                  <ChartTooltip cursor={false} content={<ChartTooltipContent nameKey="customers" />} />
                  <Bar dataKey="customers" fill="var(--color-customers)" radius={0} barSize={18} />
                  </BarChart>
                </ChartContainer>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
    </AdminTranslate>
  )
}

export default StatsDashboard
