import { useBusinesses } from '../hooks/useBusinesses'
import { Building2, Mail, TrendingUp, Upload } from 'lucide-react'
import { Link } from 'react-router-dom'

function StatCard({ icon: Icon, label, value, trend, color = 'argon' }) {
  const colorClasses = {
    argon: 'from-argon-500/20 to-argon-600/10 border-argon-500/30 text-argon-400',
    blue: 'from-blue-500/20 to-blue-600/10 border-blue-500/30 text-blue-400',
    purple: 'from-purple-500/20 to-purple-600/10 border-purple-500/30 text-purple-400',
    amber: 'from-amber-500/20 to-amber-600/10 border-amber-500/30 text-amber-400',
  }

  return (
    <div className={`rounded-xl bg-gradient-to-br ${colorClasses[color]} border p-6 animate-fade-in`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-slate-400 font-medium">{label}</p>
          <p className="text-3xl font-bold text-white mt-2">{value}</p>
          {trend && (
            <p className="text-sm text-argon-400 mt-2 flex items-center gap-1">
              <TrendingUp className="w-4 h-4" />
              {trend}
            </p>
          )}
        </div>
        <div className={`p-3 rounded-lg bg-gradient-to-br ${colorClasses[color]}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </div>
  )
}

function Dashboard() {
  const { data, isLoading, error } = useBusinesses()

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8 animate-fade-in">
        <h1 className="text-3xl font-bold text-white">Dashboard</h1>
        <p className="text-slate-400 mt-2">Welcome to the Argon CTV Platform</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="stagger-1">
          <StatCard
            icon={Building2}
            label="Total Businesses"
            value={isLoading ? '...' : data?.total || 0}
            color="argon"
          />
        </div>
        <div className="stagger-2">
          <StatCard
            icon={Mail}
            label="Emails Generated"
            value="0"
            color="blue"
          />
        </div>
        <div className="stagger-3">
          <StatCard
            icon={TrendingUp}
            label="Campaigns Active"
            value="0"
            color="purple"
          />
        </div>
        <div className="stagger-4">
          <StatCard
            icon={Upload}
            label="CSV Uploads"
            value={data?.businesses?.length > 0 ? '1' : '0'}
            color="amber"
          />
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fade-in stagger-5">
        {/* Get Started Card */}
        <div className="rounded-xl bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-slate-700/50 p-6">
          <h2 className="text-xl font-bold text-white mb-4">Get Started</h2>
          <p className="text-slate-400 mb-6">
            Upload a CSV file with business data to begin building your CTV campaign.
          </p>
          <Link
            to="/upload"
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-argon-500 to-argon-600 rounded-lg text-white font-semibold hover:from-argon-400 hover:to-argon-500 transition-all duration-200 shadow-lg shadow-argon-500/20"
          >
            <Upload className="w-5 h-5" />
            Upload CSV
          </Link>
        </div>

        {/* Recent Activity */}
        <div className="rounded-xl bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-slate-700/50 p-6">
          <h2 className="text-xl font-bold text-white mb-4">Recent Activity</h2>
          {error ? (
            <p className="text-red-400">Error loading data</p>
          ) : isLoading ? (
            <p className="text-slate-400">Loading...</p>
          ) : data?.businesses?.length > 0 ? (
            <ul className="space-y-3">
              {data.businesses.slice(0, 3).map((biz, i) => (
                <li key={biz.id} className="flex items-center gap-3 p-3 rounded-lg bg-slate-800/30">
                  <div className="w-8 h-8 rounded-full bg-argon-500/20 flex items-center justify-center">
                    <Building2 className="w-4 h-4 text-argon-400" />
                  </div>
                  <div>
                    <p className="text-white font-medium">{biz.name}</p>
                    <p className="text-sm text-slate-400">{biz.city}, {biz.state}</p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-slate-500">No businesses uploaded yet</p>
          )}
        </div>
      </div>
    </div>
  )
}

export default Dashboard

