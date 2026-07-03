"use client"

import { useState, useEffect, useMemo, useCallback } from "react"
import {
  createContact,
  updateContactStage,
  updateContact,
  deleteContact,
} from "@/app/actions/business-actions"
import { formatCurrency } from "@/lib/utils"

// Define stages
const STAGES = [
  { id: "LEAD", name: "Lead" },
  { id: "CONTACTED", name: "Contacted" },
  { id: "NEGOTIATING", name: "Negotiating" },
  { id: "WON", name: "Won" },
  { id: "LOST", name: "Lost" },
]

const TABS = [
  { id: "crm", name: "CRM Pipeline" },
  { id: "orders", name: "WooCommerce Orders" },
  { id: "customers", name: "WooCommerce Customers" },
]

const DATE_RANGES = [
  { id: "today", label: "Today" },
  { id: "week", label: "This Week" },
  { id: "month", label: "This Month" },
  { id: "all", label: "All Time" },
]

const getStatusColor = (status: string) => {
  const s = status.toLowerCase()
  if (["completed", "shipped", "delivered"].includes(s))
    return "bg-green-500/20 text-green-400"
  if (["processing", "on-hold", "pending"].includes(s))
    return "bg-yellow-500/20 text-yellow-400"
  if (["cancelled", "refunded", "failed"].includes(s))
    return "bg-red-500/20 text-red-400"
  return "bg-gray-500/20 text-gray-400"
}

const isDateInRange = (date: Date, range: string) => {
  const now = new Date()
  const orderDate = new Date(date)
  
  switch (range) {
    case "today":
      return (
        orderDate.getDate() === now.getDate() &&
        orderDate.getMonth() === now.getMonth() &&
        orderDate.getFullYear() === now.getFullYear()
      )
    case "week":
      const weekStart = new Date(now)
      weekStart.setDate(now.getDate() - now.getDay())
      weekStart.setHours(0, 0, 0, 0)
      return orderDate >= weekStart
    case "month":
      return (
        orderDate.getMonth() === now.getMonth() &&
        orderDate.getFullYear() === now.getFullYear()
      )
    default:
      return true
  }
}

const Skeleton = () => (
  <div className="animate-pulse space-y-4">
    {[...Array(5)].map((_, i) => (
      <div key={i} className="flex gap-4 py-2">
        <div className="h-4 bg-surface-highlight/50 rounded w-20" />
        <div className="h-4 bg-surface-highlight/50 rounded w-40" />
        <div className="h-4 bg-surface-highlight/50 rounded w-24" />
        <div className="h-4 bg-surface-highlight/50 rounded w-24" />
        <div className="h-4 bg-surface-highlight/50 rounded w-16 ml-auto" />
      </div>
    ))}
  </div>
)

export default function BusinessClient({ contacts }: { contacts: any[] }) {
  const [activeTab, setActiveTab] = useState("crm")
  const [orders, setOrders] = useState<any[]>([])
  const [customers, setCustomers] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isAdding, setIsAdding] = useState(false)
  const [dateRange, setDateRange] = useState("all")
  const [page, setPage] = useState(1)
  const ordersPerPage = 10

  // Filtered orders based on date range
  const filteredOrders = useMemo(() => {
    return orders.filter((order) =>
      isDateInRange(new Date(order.date_created), dateRange)
    )
  }, [orders, dateRange])

  // Paginated orders
  const paginatedOrders = useMemo(() => {
    const start = (page - 1) * ordersPerPage
    return filteredOrders.slice(start, start + ordersPerPage)
  }, [filteredOrders, page])

  // Calculate WooCommerce stats based on filtered orders
  const totalSales = filteredOrders.reduce(
    (sum, order) => sum + parseFloat(order.total || 0),
    0
  )
  const completedOrders = filteredOrders.filter(
    (o) => ["completed", "shipped", "delivered"].includes(o.status.toLowerCase())
  ).length
  const totalOrders = filteredOrders.length
  const avgOrderValue = totalOrders > 0 ? totalSales / totalOrders : 0
  const totalPages = Math.ceil(filteredOrders.length / ordersPerPage)

  // Group contacts by stage
  const contactsByStage = contacts.reduce((acc: Record<string, any[]>, contact) => {
    if (!acc[contact.stage]) acc[contact.stage] = []
    acc[contact.stage].push(contact)
    return acc
  }, {})

  // Calculate summary stats
  const totalPipelineValue = contacts
    .filter((c) => ["LEAD", "CONTACTED", "NEGOTIATING"].includes(c.stage))
    .reduce((sum, c) => sum + (c.dealValue || 0), 0)

  const activeDealsCount = contacts.filter(
    (c) => ["LEAD", "CONTACTED", "NEGOTIATING"].includes(c.stage)
  ).length

  const wonDealsCount = contacts.filter((c) => c.stage === "WON").length
  const totalDealsCount = contacts.length
  const winRate =
    totalDealsCount > 0 ? Math.round((wonDealsCount / totalDealsCount) * 100) : 0

  // Fetch WooCommerce data
  const fetchWooCommerceData = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      if (activeTab === "orders" || orders.length === 0) {
        const ordersRes = await fetch("/api/woocommerce/orders")
        const ordersData = await ordersRes.json()
        if (ordersData.success) {
          setOrders(ordersData.orders)
        } else {
          setError(ordersData.error || "Failed to load orders")
        }
      }
      if (activeTab === "customers" || customers.length === 0) {
        const customersRes = await fetch("/api/woocommerce/customers")
        const customersData = await customersRes.json()
        if (customersData.success) {
          setCustomers(customersData.customers)
        } else {
          setError(customersData.error || "Failed to load customers")
        }
      }
    } catch (err) {
      setError("Could not connect to WooCommerce. Please check your connection.")
    } finally {
      setLoading(false)
    }
  }, [activeTab, orders.length, customers.length])

  useEffect(() => {
    if (activeTab === "orders" || activeTab === "customers") {
      fetchWooCommerceData()
    }
  }, [activeTab, fetchWooCommerceData])

  const findCustomerByOrder = (order: any) => {
    if (!order.billing) return null
    return customers.find(
      (c) =>
        c.email === order.billing.email ||
        (c.first_name === order.billing.first_name &&
          c.last_name === order.billing.last_name)
    )
  }

  return (
    <div className="h-full w-full max-w-7xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-display font-semibold">Business Hub</h1>
        {activeTab === "crm" && (
          <button
            onClick={() => setIsAdding(!isAdding)}
            className="bg-gold text-background font-bold px-4 py-2 rounded-md hover:bg-gold-highlight transition-colors"
          >
            {isAdding ? "Cancel" : "Add Contact"}
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-4 mb-6 border-b border-border pb-4">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              setActiveTab(tab.id)
              setError(null)
            }}
            className={`text-sm font-semibold tracking-widest uppercase transition-colors ${
              activeTab === tab.id
                ? "text-gold border-b-2 border-gold pb-2"
                : "text-text-muted hover:text-text-main pb-2"
            }`}
          >
            {tab.name}
          </button>
        ))}
      </div>

      {activeTab === "crm" && (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="glass-card p-4 rounded-xl">
              <span className="text-[10px] font-semibold tracking-widest text-text-muted uppercase block mb-1">
                Total Pipeline
              </span>
              <span className="text-2xl font-mono text-gold">
                {formatCurrency(totalPipelineValue)}
              </span>
            </div>
            <div className="glass-card p-4 rounded-xl">
              <span className="text-[10px] font-semibold tracking-widest text-text-muted uppercase block mb-1">
                Active Deals
              </span>
              <span className="text-2xl font-mono text-text-main">
                {activeDealsCount}
              </span>
            </div>
            <div className="glass-card p-4 rounded-xl">
              <span className="text-[10px] font-semibold tracking-widest text-text-muted uppercase block mb-1">
                Win Rate
              </span>
              <span className="text-2xl font-mono text-status-rise">{winRate}%</span>
            </div>
            <div className="glass-card p-4 rounded-xl">
              <span className="text-[10px] font-semibold tracking-widest text-text-muted uppercase block mb-1">
                Total Deals
              </span>
              <span className="text-2xl font-mono text-text-main">
                {totalDealsCount}
              </span>
            </div>
          </div>

          {/* Add Contact Form (conditionally rendered) */}
          {isAdding && (
            <div className="glass-card p-4 rounded-xl mb-6">
              <h3 className="text-sm font-semibold tracking-widest text-text-muted uppercase mb-4">
                New Contact
              </h3>
              <form
                action={(formData) => {
                  createContact(formData)
                  setIsAdding(false)
                }}
                className="flex flex-wrap gap-3"
              >
                <input
                  type="text"
                  name="name"
                  placeholder="Name"
                  className="bg-background border border-border rounded-md px-3 py-2 text-text-main text-sm focus:outline-none focus:border-gold"
                  required
                />
                <input
                  type="email"
                  name="email"
                  placeholder="Email"
                  className="bg-background border border-border rounded-md px-3 py-2 text-text-main text-sm focus:outline-none focus:border-gold"
                />
                <input
                  type="text"
                  name="phone"
                  placeholder="Phone"
                  className="bg-background border border-border rounded-md px-3 py-2 text-text-main text-sm focus:outline-none focus:border-gold"
                />
                <input
                  type="text"
                  name="company"
                  placeholder="Company"
                  className="bg-background border border-border rounded-md px-3 py-2 text-text-main text-sm focus:outline-none focus:border-gold"
                />
                <select
                  name="stage"
                  defaultValue="LEAD"
                  className="bg-background border border-border rounded-md px-3 py-2 text-text-main text-sm focus:outline-none focus:border-gold"
                >
                  {STAGES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  step="0.01"
                  name="dealValue"
                  placeholder="Deal Value"
                  className="bg-background border border-border rounded-md px-3 py-2 text-text-main text-sm focus:outline-none focus:border-gold"
                />
                <button
                  type="submit"
                  className="bg-gold text-background font-bold px-4 py-2 rounded-md hover:bg-gold-highlight transition-colors"
                >
                  Add
                </button>
              </form>
            </div>
          )}

          {/* Pipeline Board */}
          <div className="grid grid-cols-5 gap-4 overflow-x-auto pb-4">
            {STAGES.map((stage) => (
              <div key={stage.id} className="glass-card rounded-xl p-3 min-w-[200px]">
                <h3 className="text-sm font-semibold tracking-widest text-text-muted uppercase mb-3">
                  {stage.name} ({contactsByStage[stage.id]?.length || 0})
                </h3>
                <div className="space-y-2">
                  {(contactsByStage[stage.id] || []).map((contact) => (
                    <ContactCard
                      key={contact.id}
                      contact={contact}
                      stages={STAGES}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {activeTab === "orders" && (
        <>
          {/* Error State */}
          {error && (
            <div className="glass-card border border-red-500/30 rounded-xl p-6 mb-6">
              <div className="flex items-center gap-3 mb-4">
                <svg
                  className="w-6 h-6 text-red-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <h3 className="text-lg font-semibold text-red-400">
                  Connection Error
                </h3>
              </div>
              <p className="text-text-muted mb-4">{error}</p>
              <button
                onClick={fetchWooCommerceData}
                className="bg-red-500/20 text-red-400 px-4 py-2 rounded-md hover:bg-red-500/30 transition-colors font-semibold"
              >
                Retry Connection
              </button>
            </div>
          )}

          {/* Orders Summary Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="glass-card p-4 rounded-xl">
              <span className="text-[10px] font-semibold tracking-widest text-text-muted uppercase block mb-1">
                Total Sales
              </span>
              <span className="text-2xl font-mono text-gold">
                {formatCurrency(totalSales)}
              </span>
            </div>
            <div className="glass-card p-4 rounded-xl">
              <span className="text-[10px] font-semibold tracking-widest text-text-muted uppercase block mb-1">
                Completed Orders
              </span>
              <span className="text-2xl font-mono text-text-main">
                {completedOrders}
              </span>
            </div>
            <div className="glass-card p-4 rounded-xl">
              <span className="text-[10px] font-semibold tracking-widest text-text-muted uppercase block mb-1">
                Total Orders
              </span>
              <span className="text-2xl font-mono text-text-main">
                {totalOrders}
              </span>
            </div>
            <div className="glass-card p-4 rounded-xl">
              <span className="text-[10px] font-semibold tracking-widest text-text-muted uppercase block mb-1">
                Avg Order Value
              </span>
              <span className="text-2xl font-mono text-status-rise">
                {formatCurrency(avgOrderValue)}
              </span>
            </div>
          </div>

          {/* Date Range Filter */}
          <div className="glass-card rounded-xl p-4 mb-6">
            <div className="flex items-center gap-4">
              <span className="text-sm font-semibold text-text-muted uppercase tracking-wider">
                Date Range:
              </span>
              <div className="flex gap-2">
                {DATE_RANGES.map((range) => (
                  <button
                    key={range.id}
                    onClick={() => {
                      setDateRange(range.id)
                      setPage(1)
                    }}
                    className={`px-3 py-1 rounded-md text-sm font-semibold transition-colors ${
                      dateRange === range.id
                        ? "bg-gold text-background"
                        : "bg-surface-highlight/30 text-text-muted hover:text-text-main"
                    }`}
                  >
                    {range.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Orders List */}
          <div className="glass-card rounded-xl p-4">
            <h3 className="text-sm font-semibold tracking-widest text-text-muted uppercase mb-4">
              Recent Orders
            </h3>
            {loading ? (
              <Skeleton />
            ) : paginatedOrders.length === 0 ? (
              <p className="text-text-muted">No orders found for this date range.</p>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left py-2 px-3 text-text-muted uppercase tracking-wider">
                          Order #
                        </th>
                        <th className="text-left py-2 px-3 text-text-muted uppercase tracking-wider">
                          Customer
                        </th>
                        <th className="text-left py-2 px-3 text-text-muted uppercase tracking-wider">
                          Date
                        </th>
                        <th className="text-left py-2 px-3 text-text-muted uppercase tracking-wider">
                          Status
                        </th>
                        <th className="text-right py-2 px-3 text-text-muted uppercase tracking-wider">
                          Total
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedOrders.map((order) => {
                        const customer = findCustomerByOrder(order)
                        return (
                          <tr
                            key={order.id}
                            className="border-b border-border/50 hover:bg-surface-highlight/20"
                          >
                            <td className="py-3 px-3 text-text-main font-mono">
                              #{order.number}
                            </td>
                            <td className="py-3 px-3 text-text-main">
                              {customer ? (
                                <button
                                  onClick={() => setActiveTab("customers")}
                                  className="text-gold hover:text-gold-highlight font-semibold transition-colors"
                                >
                                  {order.billing?.first_name}{" "}
                                  {order.billing?.last_name}
                                </button>
                              ) : (
                                <span>
                                  {order.billing?.first_name}{" "}
                                  {order.billing?.last_name}
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-3 text-text-muted">
                              {new Date(order.date_created).toLocaleDateString(
                                "en-IN"
                              )}
                            </td>
                            <td className="py-3 px-3">
                              <span
                                className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(
                                  order.status
                                )}`}
                              >
                                {order.status}
                              </span>
                            </td>
                            <td className="py-3 px-3 text-right font-mono text-gold">
                              {formatCurrency(parseFloat(order.total))}
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-between mt-6 pt-4 border-t border-border">
                    <span className="text-sm text-text-muted">
                      Showing {(page - 1) * ordersPerPage + 1} to{" "}
                      {Math.min(page * ordersPerPage, filteredOrders.length)} of{" "}
                      {filteredOrders.length} orders
                    </span>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setPage(Math.max(1, page - 1))}
                        disabled={page === 1}
                        className="px-3 py-1 rounded-md bg-surface-highlight/30 text-text-muted disabled:opacity-50 disabled:cursor-not-allowed hover:bg-surface-highlight/50 transition-colors"
                      >
                        Previous
                      </button>
                      <span className="px-3 py-1 text-text-main">
                        Page {page} of {totalPages}
                      </span>
                      <button
                        onClick={() => setPage(Math.min(totalPages, page + 1))}
                        disabled={page === totalPages}
                        className="px-3 py-1 rounded-md bg-surface-highlight/30 text-text-muted disabled:opacity-50 disabled:cursor-not-allowed hover:bg-surface-highlight/50 transition-colors"
                      >
                        Next
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </>
      )}

      {activeTab === "customers" && (
        <>
          {/* Error State */}
          {error && (
            <div className="glass-card border border-red-500/30 rounded-xl p-6 mb-6">
              <div className="flex items-center gap-3 mb-4">
                <svg
                  className="w-6 h-6 text-red-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <h3 className="text-lg font-semibold text-red-400">
                  Connection Error
                </h3>
              </div>
              <p className="text-text-muted mb-4">{error}</p>
              <button
                onClick={fetchWooCommerceData}
                className="bg-red-500/20 text-red-400 px-4 py-2 rounded-md hover:bg-red-500/30 transition-colors font-semibold"
              >
                Retry Connection
              </button>
            </div>
          )}

          {/* Customers Summary */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="glass-card p-4 rounded-xl">
              <span className="text-[10px] font-semibold tracking-widest text-text-muted uppercase block mb-1">
                Total Customers
              </span>
              <span className="text-2xl font-mono text-gold">
                {customers.length}
              </span>
            </div>
          </div>

          {/* Customers List */}
          <div className="glass-card rounded-xl p-4">
            <h3 className="text-sm font-semibold tracking-widest text-text-muted uppercase mb-4">
              Customers
            </h3>
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {[...Array(6)].map((_, i) => (
                  <div
                    key={i}
                    className="bg-surface-highlight/30 rounded-lg p-4 space-y-3"
                  >
                    <div className="h-5 bg-surface-highlight/50 rounded w-32 animate-pulse" />
                    <div className="h-4 bg-surface-highlight/50 rounded w-48 animate-pulse" />
                    <div className="h-4 bg-surface-highlight/50 rounded w-24 animate-pulse" />
                  </div>
                ))}
              </div>
            ) : customers.length === 0 ? (
              <p className="text-text-muted">No customers found.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {customers.map((customer) => (
                  <div
                    key={customer.id}
                    className="bg-surface-highlight/30 rounded-lg p-4 hover:bg-surface-highlight/50 transition-colors"
                  >
                    <h4 className="font-semibold text-text-main">
                      {customer.first_name} {customer.last_name}
                    </h4>
                    <p className="text-sm text-text-muted">{customer.email}</p>
                    {customer.phone && (
                      <p className="text-sm text-text-muted">{customer.phone}</p>
                    )}
                    {customer.billing?.city && (
                      <p className="text-xs text-text-muted mt-2">
                        {customer.billing.city}, {customer.billing.country}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}

function ContactCard({
  contact,
  stages,
}: {
  contact: any
  stages: { id: string; name: string }[]
}) {
  const [isEditing, setIsEditing] = useState(false)

  return (
    <div className="bg-surface-highlight/30 rounded-lg p-3 hover:bg-surface-highlight/50 transition-colors">
      {isEditing ? (
        <form
          onSubmit={async (e) => {
            e.preventDefault()
            const formData = new FormData(e.currentTarget)
            const data = Object.fromEntries(formData)
            await updateContact(contact.id, data)
            setIsEditing(false)
          }}
          className="space-y-2"
        >
          <input
            name="name"
            defaultValue={contact.name}
            className="w-full bg-background border border-border rounded-md px-2 py-1 text-sm text-text-main focus:outline-none focus:border-gold"
            required
          />
          <input
            name="company"
            defaultValue={contact.company || ""}
            placeholder="Company"
            className="w-full bg-background border border-border rounded-md px-2 py-1 text-sm text-text-main focus:outline-none focus:border-gold"
          />
          <input
            type="number"
            step="0.01"
            name="dealValue"
            defaultValue={contact.dealValue || ""}
            placeholder="Deal Value"
            className="w-full bg-background border border-border rounded-md px-2 py-1 text-sm text-text-main focus:outline-none focus:border-gold"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              className="bg-gold text-background text-xs font-bold px-2 py-1 rounded-md hover:bg-gold-highlight transition-colors"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="text-text-muted text-xs px-2 py-1 hover:text-text-main"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <>
          <h4 className="font-semibold text-text-main">{contact.name}</h4>
          {contact.company && (
            <p className="text-xs text-text-muted">{contact.company}</p>
          )}
          {contact.dealValue && (
            <p className="text-xs font-mono text-gold mt-1">
              {formatCurrency(contact.dealValue)}
            </p>
          )}
          <div className="flex flex-wrap gap-2 mt-3">
            <select
              value={contact.stage}
              onChange={(e) => updateContactStage(contact.id, e.target.value)}
              className="bg-background border border-border rounded-md px-2 py-1 text-xs focus:outline-none focus:border-gold"
            >
              {stages.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <button
              onClick={() => setIsEditing(true)}
              className="text-text-muted hover:text-text-main text-xs uppercase tracking-widest font-semibold"
            >
              Edit
            </button>
            <form action={deleteContact.bind(null, contact.id)}>
              <button
                type="submit"
                className="text-text-muted hover:text-status-fall text-xs uppercase tracking-widest font-semibold"
              >
                Delete
              </button>
            </form>
          </div>
        </>
      )}
    </div>
  )
}
