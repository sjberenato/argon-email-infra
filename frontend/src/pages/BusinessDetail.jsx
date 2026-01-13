import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useBusiness, useEmailForBusiness, useGenerateEmail, useUpdateEmail } from '../hooks/useBusinesses'
import { 
  Building2, 
  MapPin, 
  Mail, 
  Phone, 
  Globe,
  ArrowLeft,
  Calendar,
  Tag,
  ExternalLink,
  Sparkles,
  Save,
  RefreshCw,
  CheckCircle,
  Edit3
} from 'lucide-react'

function InfoRow({ icon: Icon, label, value, isLink = false }) {
  if (!value) return null
  
  return (
    <div className="flex items-start gap-3 py-3 border-b border-slate-700/50 last:border-0">
      <Icon className="w-5 h-5 text-slate-400 mt-0.5" />
      <div className="flex-1">
        <p className="text-sm text-slate-400">{label}</p>
        {isLink ? (
          <a 
            href={value.startsWith('http') ? value : `https://${value}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-argon-400 hover:text-argon-300 flex items-center gap-1"
          >
            {value}
            <ExternalLink className="w-4 h-4" />
          </a>
        ) : (
          <p className="text-white">{value}</p>
        )}
      </div>
    </div>
  )
}

function EmailEditor({ businessId, businessName }) {
  const { data: email, isLoading: emailLoading } = useEmailForBusiness(businessId)
  const generateMutation = useGenerateEmail()
  const updateMutation = useUpdateEmail()
  
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const [isEditing, setIsEditing] = useState(false)
  const [hasChanges, setHasChanges] = useState(false)
  const [showSaved, setShowSaved] = useState(false)

  // Update local state when email data loads
  useEffect(() => {
    if (email) {
      setSubject(email.subject)
      setBody(email.body)
      setHasChanges(false)
    }
  }, [email])

  const handleGenerate = async () => {
    try {
      await generateMutation.mutateAsync(businessId)
      setIsEditing(false)
    } catch (error) {
      console.error('Failed to generate email:', error)
    }
  }

  const handleSave = async () => {
    if (!email) return
    
    try {
      await updateMutation.mutateAsync({
        emailId: email.id,
        data: { subject, body }
      })
      setHasChanges(false)
      setIsEditing(false)
      setShowSaved(true)
      setTimeout(() => setShowSaved(false), 2000)
    } catch (error) {
      console.error('Failed to save email:', error)
    }
  }

  const handleSubjectChange = (e) => {
    setSubject(e.target.value)
    setHasChanges(true)
  }

  const handleBodyChange = (e) => {
    setBody(e.target.value)
    setHasChanges(true)
  }

  if (emailLoading) {
    return (
      <div className="rounded-xl bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-slate-700/50 p-6">
        <div className="flex items-center justify-center py-8">
          <div className="w-6 h-6 border-2 border-argon-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="rounded-xl bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-slate-700/50 overflow-hidden">
      {/* Header */}
      <div className="px-6 py-4 border-b border-slate-700/50 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-gradient-to-br from-purple-500/20 to-purple-600/10 border border-purple-500/30">
            <Mail className="w-5 h-5 text-purple-400" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-white">CTV Marketing Email</h2>
            <p className="text-sm text-slate-400">
              {email ? (email.is_edited ? 'Edited' : 'AI Generated') : 'Not generated yet'}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          {showSaved && (
            <span className="flex items-center gap-1 text-green-400 text-sm animate-fade-in">
              <CheckCircle className="w-4 h-4" />
              Saved
            </span>
          )}
          
          {email && !isEditing && (
            <button
              onClick={() => setIsEditing(true)}
              className="flex items-center gap-2 px-3 py-2 text-sm bg-slate-700/50 hover:bg-slate-700 text-white rounded-lg transition-all"
            >
              <Edit3 className="w-4 h-4" />
              Edit
            </button>
          )}
          
          {email && isEditing && hasChanges && (
            <button
              onClick={handleSave}
              disabled={updateMutation.isPending}
              className="flex items-center gap-2 px-3 py-2 text-sm bg-green-500/20 hover:bg-green-500/30 text-green-400 border border-green-500/30 rounded-lg transition-all disabled:opacity-50"
            >
              {updateMutation.isPending ? (
                <div className="w-4 h-4 border-2 border-green-400/30 border-t-green-400 rounded-full animate-spin"></div>
              ) : (
                <Save className="w-4 h-4" />
              )}
              Save Changes
            </button>
          )}
          
          <button
            onClick={handleGenerate}
            disabled={generateMutation.isPending}
            className="flex items-center gap-2 px-4 py-2 text-sm bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-400 hover:to-purple-500 text-white rounded-lg transition-all disabled:opacity-50 shadow-lg shadow-purple-500/20"
          >
            {generateMutation.isPending ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                Generating...
              </>
            ) : email ? (
              <>
                <RefreshCw className="w-4 h-4" />
                Regenerate
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Generate with AI
              </>
            )}
          </button>
        </div>
      </div>

      {/* Content */}
      {email || generateMutation.isPending ? (
        <div className="p-6 space-y-4">
          {generateMutation.isPending && !email ? (
            <div className="text-center py-12">
              <Sparkles className="w-12 h-12 text-purple-400 mx-auto mb-4 animate-pulse" />
              <p className="text-white font-medium">Crafting your personalized email...</p>
              <p className="text-slate-400 text-sm mt-2">Our AI is writing a compelling CTV pitch for {businessName}</p>
            </div>
          ) : (
            <>
              {/* Subject Line */}
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Subject Line</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={subject}
                    onChange={handleSubjectChange}
                    className="w-full px-4 py-3 bg-slate-900/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all"
                  />
                ) : (
                  <div className="px-4 py-3 bg-slate-900/30 rounded-lg border border-slate-700/50">
                    <p className="text-white font-medium">{subject}</p>
                  </div>
                )}
              </div>

              {/* Email Body */}
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Email Body</label>
                {isEditing ? (
                  <textarea
                    value={body}
                    onChange={handleBodyChange}
                    rows={12}
                    className="w-full px-4 py-3 bg-slate-900/50 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 transition-all resize-none font-mono text-sm leading-relaxed"
                  />
                ) : (
                  <div className="px-4 py-3 bg-slate-900/30 rounded-lg border border-slate-700/50 max-h-96 overflow-y-auto">
                    <pre className="text-slate-200 whitespace-pre-wrap font-sans text-sm leading-relaxed">{body}</pre>
                  </div>
                )}
              </div>

              {/* Cancel button when editing */}
              {isEditing && (
                <div className="flex justify-end">
                  <button
                    onClick={() => {
                      setSubject(email.subject)
                      setBody(email.body)
                      setHasChanges(false)
                      setIsEditing(false)
                    }}
                    className="text-sm text-slate-400 hover:text-white transition-colors"
                  >
                    Cancel editing
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      ) : (
        <div className="p-6">
          <div className="text-center py-12 border-2 border-dashed border-slate-700 rounded-xl">
            <Sparkles className="w-12 h-12 text-slate-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-white mb-2">No Email Generated Yet</h3>
            <p className="text-slate-400 text-sm mb-6 max-w-md mx-auto">
              Click "Generate with AI" to create a personalized CTV marketing email for {businessName}
            </p>
          </div>
        </div>
      )}

      {/* Error State */}
      {generateMutation.isError && (
        <div className="px-6 pb-6">
          <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
            <p className="text-red-400 text-sm">
              {generateMutation.error?.response?.data?.detail || 'Failed to generate email. Please check your OpenAI API key.'}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

function BusinessDetail() {
  const { id } = useParams()
  const { data: business, isLoading, error } = useBusiness(id)

  if (isLoading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[50vh]">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-argon-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-slate-400 mt-4">Loading business details...</p>
        </div>
      </div>
    )
  }

  if (error || !business) {
    return (
      <div className="p-8">
        <div className="text-center py-12">
          <Building2 className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">Business not found</h3>
          <p className="text-slate-400 mb-6">The business you're looking for doesn't exist.</p>
          <Link
            to="/businesses"
            className="inline-flex items-center gap-2 px-6 py-3 bg-slate-700 rounded-lg text-white hover:bg-slate-600 transition-all"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Businesses
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8">
      {/* Back Link */}
      <Link
        to="/businesses"
        className="inline-flex items-center gap-2 text-slate-400 hover:text-white mb-6 transition-colors animate-fade-in"
      >
        <ArrowLeft className="w-5 h-5" />
        Back to Businesses
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Info Card */}
        <div className="lg:col-span-1 animate-fade-in stagger-1">
          <div className="rounded-xl bg-gradient-to-br from-slate-800/50 to-slate-900/50 border border-slate-700/50 p-6">
            <div className="flex items-start gap-4 mb-6 pb-6 border-b border-slate-700/50">
              <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-argon-500/20 to-argon-600/10 border border-argon-500/30 flex items-center justify-center">
                <Building2 className="w-8 h-8 text-argon-400" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">{business.name}</h1>
                {business.industry && (
                  <span className="inline-flex items-center gap-1 mt-2 px-3 py-1 rounded-full bg-argon-500/20 text-argon-400 text-sm">
                    <Tag className="w-4 h-4" />
                    {business.industry}
                  </span>
                )}
              </div>
            </div>

            <div className="space-y-1">
              <InfoRow 
                icon={MapPin} 
                label="Address" 
                value={[business.address, business.city, business.state, business.zip_code].filter(Boolean).join(', ')} 
              />
              <InfoRow icon={Mail} label="Email" value={business.email} />
              <InfoRow icon={Phone} label="Phone" value={business.phone} />
              <InfoRow icon={Globe} label="Website" value={business.website} isLink />
              <InfoRow 
                icon={Calendar} 
                label="Added" 
                value={new Date(business.created_at).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })} 
              />
            </div>
          </div>
        </div>

        {/* Email Editor - Takes up 2 columns */}
        <div className="lg:col-span-2 animate-fade-in stagger-2">
          <EmailEditor businessId={business.id} businessName={business.name} />
        </div>
      </div>
    </div>
  )
}

export default BusinessDetail
