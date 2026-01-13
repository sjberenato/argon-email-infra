import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUploadCSV } from '../hooks/useBusinesses'
import { 
  Upload as UploadIcon, 
  FileSpreadsheet, 
  CheckCircle, 
  XCircle,
  AlertCircle,
  ArrowRight
} from 'lucide-react'

function Upload() {
  const [file, setFile] = useState(null)
  const [isDragging, setIsDragging] = useState(false)
  const navigate = useNavigate()
  const uploadMutation = useUploadCSV()

  const handleDragOver = useCallback((e) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    setIsDragging(false)
    const droppedFile = e.dataTransfer.files[0]
    if (droppedFile?.name.endsWith('.csv')) {
      setFile(droppedFile)
    }
  }, [])

  const handleFileSelect = (e) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      setFile(selectedFile)
    }
  }

  const handleUpload = async () => {
    if (!file) return
    
    try {
      await uploadMutation.mutateAsync(file)
    } catch (error) {
      console.error('Upload failed:', error)
    }
  }

  return (
    <div className="p-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8 animate-fade-in">
        <h1 className="text-3xl font-bold text-white">Upload CSV</h1>
        <p className="text-slate-400 mt-2">
          Import business data from a CSV file to start building your campaign
        </p>
      </div>

      {/* Success State */}
      {uploadMutation.isSuccess && (
        <div className="mb-8 p-6 rounded-xl bg-green-500/10 border border-green-500/30 animate-fade-in">
          <div className="flex items-start gap-4">
            <CheckCircle className="w-6 h-6 text-green-400 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-green-400">Upload Successful!</h3>
              <p className="text-green-300/80 mt-1">
                {uploadMutation.data?.message}
              </p>
              <p className="text-green-300/80 mt-1">
                <strong>{uploadMutation.data?.businesses_created}</strong> businesses imported
              </p>
              <button
                onClick={() => navigate('/businesses')}
                className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-green-500/20 hover:bg-green-500/30 text-green-400 rounded-lg transition-all"
              >
                View Businesses
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Error State */}
      {uploadMutation.isError && (
        <div className="mb-8 p-6 rounded-xl bg-red-500/10 border border-red-500/30 animate-fade-in">
          <div className="flex items-start gap-4">
            <XCircle className="w-6 h-6 text-red-400 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="text-lg font-semibold text-red-400">Upload Failed</h3>
              <p className="text-red-300/80 mt-1">
                {uploadMutation.error?.response?.data?.detail || 'An error occurred while uploading the file'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Upload Zone */}
      <div className="animate-fade-in stagger-1">
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`relative rounded-xl border-2 border-dashed p-12 text-center transition-all duration-200 ${
            isDragging
              ? 'border-argon-500 bg-argon-500/10'
              : file
              ? 'border-argon-500/50 bg-slate-800/30'
              : 'border-slate-700 bg-slate-800/30 hover:border-slate-600'
          }`}
        >
          <input
            type="file"
            accept=".csv"
            onChange={handleFileSelect}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
          
          <div className="space-y-4">
            {file ? (
              <>
                <FileSpreadsheet className="w-16 h-16 text-argon-400 mx-auto" />
                <div>
                  <p className="text-lg font-semibold text-white">{file.name}</p>
                  <p className="text-slate-400 text-sm mt-1">
                    {(file.size / 1024).toFixed(1)} KB
                  </p>
                </div>
                <button
                  onClick={() => setFile(null)}
                  className="text-slate-400 hover:text-white text-sm underline"
                >
                  Choose different file
                </button>
              </>
            ) : (
              <>
                <UploadIcon className={`w-16 h-16 mx-auto transition-colors ${
                  isDragging ? 'text-argon-400' : 'text-slate-500'
                }`} />
                <div>
                  <p className="text-lg font-semibold text-white">
                    {isDragging ? 'Drop your file here' : 'Drag & drop your CSV file'}
                  </p>
                  <p className="text-slate-400 text-sm mt-1">
                    or click to browse from your computer
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Upload Button */}
      {file && !uploadMutation.isSuccess && (
        <div className="mt-6 flex justify-end animate-fade-in">
          <button
            onClick={handleUpload}
            disabled={uploadMutation.isPending}
            className="inline-flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-argon-500 to-argon-600 rounded-lg text-white font-semibold hover:from-argon-400 hover:to-argon-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {uploadMutation.isPending ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                Uploading...
              </>
            ) : (
              <>
                <UploadIcon className="w-5 h-5" />
                Upload CSV
              </>
            )}
          </button>
        </div>
      )}

      {/* CSV Format Info */}
      <div className="mt-8 rounded-xl bg-slate-800/30 border border-slate-700/50 p-6 animate-fade-in stagger-2">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="text-lg font-semibold text-white">CSV Format Requirements</h3>
            <p className="text-slate-400 mt-2">
              Your CSV file must include the following columns:
            </p>
            <div className="mt-4 font-mono text-sm">
              <div className="flex flex-wrap gap-2">
                <span className="px-2 py-1 bg-argon-500/20 text-argon-400 rounded">business_name</span>
                <span className="px-2 py-1 bg-argon-500/20 text-argon-400 rounded">address</span>
                <span className="px-2 py-1 bg-slate-700/50 text-slate-300 rounded">city</span>
                <span className="px-2 py-1 bg-slate-700/50 text-slate-300 rounded">state</span>
                <span className="px-2 py-1 bg-slate-700/50 text-slate-300 rounded">zip</span>
                <span className="px-2 py-1 bg-slate-700/50 text-slate-300 rounded">phone</span>
                <span className="px-2 py-1 bg-slate-700/50 text-slate-300 rounded">email</span>
                <span className="px-2 py-1 bg-slate-700/50 text-slate-300 rounded">website</span>
                <span className="px-2 py-1 bg-slate-700/50 text-slate-300 rounded">industry</span>
              </div>
              <p className="text-slate-500 mt-3 text-xs">
                * Required columns shown in teal, optional columns in gray
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Upload

