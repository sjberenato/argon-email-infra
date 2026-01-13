import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useBusinesses } from '../hooks/useBusinesses'
import { 
  Building2, 
  MapPin, 
  Mail, 
  Phone, 
  Globe, 
  ChevronRight,
  Search,
  Filter
} from 'lucide-react'

function Businesses() {
  const [searchTerm, setSearchTerm] = useState('')
  const { data, isLoading, error } = useBusinesses()

  const filteredBusinesses = data?.businesses?.filter(biz =>
    biz.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    biz.city?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    biz.industry?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || []

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8 animate-fade-in">
        <div>
          <h1 className="text-3xl font-bold text-white">Businesses</h1>
          <p className="text-slate-400 mt-2">
            {data?.total || 0} businesses in your database
          </p>
        </div>
        <Link
          to="/upload"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-argon-500 to-argon-600 rounded-lg text-white font-semibold hover:from-argon-400 hover:to-argon-500 transition-all duration-200"
        >
          Add More
        </Link>
      </div>

      {/* Search and Filters */}
      <div className="flex gap-4 mb-6 animate-fade-in stagger-1">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <input
            type="text"
            placeholder="Search businesses by name, city, or industry..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-slate-800/50 border border-slate-700 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-argon-500/50 focus:border-argon-500 transition-all"
          />
        </div>
        <button className="flex items-center gap-2 px-4 py-3 bg-slate-800/50 border border-slate-700 rounded-lg text-slate-300 hover:bg-slate-700/50 transition-all">
          <Filter className="w-5 h-5" />
          Filters
        </button>
      </div>

      {/* Business List */}
      {error ? (
        <div className="text-center py-12">
          <p className="text-red-400">Error loading businesses</p>
        </div>
      ) : isLoading ? (
        <div className="text-center py-12">
          <div className="w-8 h-8 border-2 border-argon-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-slate-400 mt-4">Loading businesses...</p>
        </div>
      ) : filteredBusinesses.length === 0 ? (
        <div className="text-center py-12 animate-fade-in">
          <Building2 className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">No businesses found</h3>
          <p className="text-slate-400 mb-6">
            {searchTerm ? 'Try adjusting your search term' : 'Upload a CSV to get started'}
          </p>
          {!searchTerm && (
            <Link
              to="/upload"
              className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-argon-500 to-argon-600 rounded-lg text-white font-semibold hover:from-argon-400 hover:to-argon-500 transition-all"
            >
              Upload CSV
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {filteredBusinesses.map((business, index) => (
            <Link
              key={business.id}
              to={`/businesses/${business.id}`}
              className="block animate-fade-in"
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <div className="group p-5 rounded-xl bg-gradient-to-r from-slate-800/50 to-slate-900/50 border border-slate-700/50 hover:border-argon-500/50 hover:bg-slate-800/70 transition-all duration-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-argon-500/20 to-argon-600/10 border border-argon-500/30 flex items-center justify-center">
                      <Building2 className="w-6 h-6 text-argon-400" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-white group-hover:text-argon-400 transition-colors">
                        {business.name}
                      </h3>
                      <div className="flex items-center gap-4 mt-1 text-sm text-slate-400">
                        {business.city && (
                          <span className="flex items-center gap-1">
                            <MapPin className="w-4 h-4" />
                            {business.city}, {business.state}
                          </span>
                        )}
                        {business.industry && (
                          <span className="px-2 py-0.5 rounded-full bg-slate-700/50 text-xs">
                            {business.industry}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-6">
                    <div className="hidden md:flex items-center gap-4 text-slate-400">
                      {business.email && (
                        <span className="flex items-center gap-1 text-sm">
                          <Mail className="w-4 h-4" />
                          {business.email}
                        </span>
                      )}
                      {business.phone && (
                        <span className="flex items-center gap-1 text-sm">
                          <Phone className="w-4 h-4" />
                          {business.phone}
                        </span>
                      )}
                      {business.website && (
                        <span className="flex items-center gap-1 text-sm">
                          <Globe className="w-4 h-4" />
                        </span>
                      )}
                    </div>
                    <ChevronRight className="w-5 h-5 text-slate-500 group-hover:text-argon-400 group-hover:translate-x-1 transition-all" />
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

export default Businesses

