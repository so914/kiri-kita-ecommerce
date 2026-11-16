import { useEffect, useState } from 'react'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Label, Pie, PieChart, XAxis, YAxis } from 'recharts'
import AlertMessage from '@/components/AlertMessage'
import LoadingSpinner from '@/components/LoadingSpinner'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { getStats } from '@/services/statsService'

const periods = [7, 30, 90]

const tabs = [
  { id: 'overview', label: 'Overview' },
  { id: 'sales', label: 'Sales' },
  { id: 'orders', label: 'Orders' },
  { id: 'products', label: 'Products' },
  { id: 'customers', label: 'Customers' },
]

const money = new Intl.NumberFormat('ja-JP', { style: 'currency', currency: 'JPY', maximumFractionDigits: 0 })

const trendConfig = {
  revenue: { label: 'Revenue', color: 'var(--chart-1)' },
  orders: { label: 'Orders', color: 'var(--chart-3)' },
}

const statusConfig = {
  count: { label: 'Orders' },
  pending: { label: 'Pending', color: 'var(--chart-4)' },
  confirmed: { label: 'Confirmed', color: 'var(--chart-5)' },
  shipped: { label: 'Shipped', color: 'var(--chart-3)' },
  delivered: { label: 'Delivered', color: 'var(--chart-1)' },
  cancelled: { label: 'Cancelled', color: 'var(--chart-2)' },
}

const productConfig = {
  revenue: { label: 'Revenue', color: 'var(--chart-1)' },
}

const customerConfig = {
  customers: { label: 'New customers', color: 'var(--chart-1)' },
}

function shortDate(value) {
  return value.slice(5).replace('-', '/')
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
  const [days, setDays] = useState(30)
  const [tab, setTab] = useState('overview')
  const [metric, setMetric] = useState('revenue')
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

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
        <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} minTickGap={24} tickFormatter={shortDate} />
        <ChartTooltip
          cursor={false}
          content={
            <ChartTooltipContent
              indicator="line"
              labelFormatter={() => null}
              formatter={(value, name, item) => (
                <div className="flex w-full items-center justify-between gap-4">
                  <span className="text-muted-foreground">{item.payload.date}</span>
                  <span className="font-mono font-medium">{metric === 'revenue' ? money.format(value) : value}</span>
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
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className="heading text-3xl">Dashboard</h2>
        <div className="flex gap-1">
          {periods.map((period) => (
            <button
              key={period}
              type="button"
              onClick={() => setDays(period)}
              className={`px-4 py-2 text-sm font-medium transition ${days === period ? 'bg-ink text-white' : 'bg-mist text-muted hover:text-ink'}`}
            >
              {period} days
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

      {error ? <AlertMessage type="error" title="Statistics" message={error} /> : null}
      {loading && !stats ? <LoadingSpinner label="Loading statistics..." /> : null}

      {stats ? (
        <div className={loading ? 'opacity-60 transition' : 'transition'}>
          {tab === 'overview' ? (
            <div className="space-y-12">
              <div className="grid gap-8 sm:grid-cols-2 xl:grid-cols-4">
                <Figure title="Revenue" value={money.format(stats.totals.revenue)} hint={`Average order ${money.format(stats.totals.averageOrder)}`} />
                <Figure title="Orders" value={stats.totals.orders} hint={`${stats.totals.pendingOrders} pending to process`} />
                <Figure title="New customers" value={stats.totals.newCustomers} hint={`Last ${stats.days} days`} />
                <Figure title="Low stock" value={stats.totals.lowStock} hint={`of ${stats.totals.products} products (5 or fewer left)`} />
              </div>
              <div className="grid gap-8 border-t border-line pt-8 sm:grid-cols-3">
                {[
                  { id: 'users', label: 'Users', value: totals.users },
                  { id: 'products', label: 'Products', value: totals.products },
                  { id: 'orders', label: 'Orders', value: totals.orders },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onNavigate(item.id)}
                    className="text-left transition hover:opacity-70"
                  >
                    <p className="text-sm text-muted">Total {item.label.toLowerCase()}</p>
                    <p className="mt-2 text-4xl font-bold">{item.value}</p>
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {tab === 'sales' ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-muted">Cancelled orders are excluded</p>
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
              <Empty>No orders in this period</Empty>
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
                                  orders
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
                title="Low stock"
                value={stats.totals.lowStock}
                hint={`of ${stats.totals.products} products have 5 or fewer left`}
              />
              {stats.topProducts.length === 0 ? (
                <Empty>No sales in this period</Empty>
              ) : (
                <div>
                  <p className="mb-2 text-sm text-muted">Top products by revenue</p>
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
                                  {money.format(value)} - {item.payload.quantity} sold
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
              <Figure title="New customers" value={stats.totals.newCustomers} hint={`Verified accounts, last ${stats.days} days`} />
              <ChartContainer config={customerConfig} className="aspect-auto h-64 w-full">
                <BarChart data={stats.customersByDay}>
                  <CartesianGrid vertical={false} />
                  <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} minTickGap={24} tickFormatter={shortDate} />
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
  )
}

export default StatsDashboard
