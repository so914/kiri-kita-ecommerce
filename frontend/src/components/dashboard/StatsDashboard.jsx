import { useEffect, useState } from 'react'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Label, Pie, PieChart, XAxis, YAxis } from 'recharts'
import AlertMessage from '@/components/AlertMessage'
import LoadingSpinner from '@/components/LoadingSpinner'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { getStats } from '@/services/statsService'
import { useI18n } from '@/context/I18nContext'
import AdminTranslate from '@/components/AdminTranslate'

const periods = [7, 30, 90]

function shortDate(value, lang) {
  return new Date(`${value}T00:00:00`).toLocaleDateString(lang, { month: 'numeric', day: 'numeric' })
}

function Figure({ title, value, hint }) {
  return (
    <div>
      <p className="text-sm text-muted">{title}</p>
      <p className="mt-2 text-3xl font-bold">{value}</p>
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
    pending: { label: ta('pending'), color: 'var(--chart-4)' },
    confirmed: { label: ta('confirmed'), color: 'var(--chart-5)' },
    shipped: { label: ta('shipped'), color: 'var(--chart-3)' },
    delivered: { label: ta('delivered'), color: 'var(--chart-1)' },
    cancelled: { label: ta('cancelled'), color: 'var(--chart-2)' },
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
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className="heading text-3xl">{ta('Dashboard')}</h2>
        <div className="flex gap-1">
          {periods.map((period) => (
            <button
              key={period}
              type="button"
              onClick={() => setDays(period)}
              className={`px-4 py-2 text-sm font-medium transition ${days === period ? 'bg-ink text-white' : 'bg-mist text-muted hover:text-ink'}`}
            >
              {ta('{count} days', { count: period })}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-8 border-b border-line">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`-mb-px border-b-2 pb-3 text-sm font-medium transition ${
              tab === item.id ? 'border-ink text-ink' : 'border-transparent text-muted hover:text-ink'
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
            <div className="space-y-12">
              <div className="grid gap-8 sm:grid-cols-2 xl:grid-cols-4">
                <Figure title={ta('Revenue')} value={formatPrice(stats.totals.revenue)} hint={ta('Average order {amount}', { amount: formatPrice(stats.totals.averageOrder) })} />
                <Figure title={ta('Orders')} value={stats.totals.orders} hint={ta('{count} pending to process', { count: stats.totals.pendingOrders })} />
                <Figure title={ta('New customers')} value={stats.totals.newCustomers} hint={ta('Last {count} days', { count: stats.days })} />
                <Figure title={ta('Low stock')} value={stats.totals.lowStock} hint={ta('of {count} products (5 or fewer left)', { count: stats.totals.products })} />
              </div>
              <div className="grid gap-8 border-t border-line pt-8 sm:grid-cols-3">
                {[
                  { id: 'users', label: ta('Users'), value: totals.users },
                  { id: 'products', label: ta('Products'), value: totals.products },
                  { id: 'orders', label: ta('Orders'), value: totals.orders },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onNavigate(item.id)}
                    className="text-left transition hover:opacity-70"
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
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-muted">{ta('Cancelled orders are excluded')}</p>
                <div className="flex gap-1">
                  {Object.entries(trendConfig).map(([key, item]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setMetric(key)}
                      className={`px-4 py-2 text-sm font-medium transition ${metric === key ? 'bg-ink text-white' : 'bg-mist text-muted hover:text-ink'}`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
              {trendChart}
            </div>
          ) : null}

          {tab === 'orders' ? (
            totalOrders === 0 ? (
              <Empty>{ta('No orders in this period')}</Empty>
            ) : (
              <div className="grid items-center gap-10 lg:grid-cols-2">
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
                        <span className="h-3 w-3" style={{ backgroundColor: `var(--chart-${{ pending: 4, confirmed: 5, shipped: 3, delivered: 1, cancelled: 2 }[item.status]})` }} />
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
                <div>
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
          ) : null}
        </div>
      ) : null}
    </div>
    </AdminTranslate>
  )
}

export default StatsDashboard
