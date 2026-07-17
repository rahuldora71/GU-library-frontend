import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useDispatch, useSelector } from 'react-redux'
import { FiBookOpen, FiFileText, FiMaximize2, FiUpload, FiX, FiInfo } from 'react-icons/fi'
import { api } from '../../services/api'
import { fetchResources } from '../library/librarySlice'
import { EmptyState, LoadingState, PageHeader } from '../../components/ui'
import PdfThumbnail from '../../components/PdfThumbnail'
import './resources.css'

const fileUrl = (item) => item.file?.url || item.fileUrl || ''

export default function Resources() {
  const dispatch = useDispatch()
  const { resources, status } = useSelector(s => s.library)
  const user = useSelector(s => s.auth.user)
  const [reader, setReader] = useState(null)

  useEffect(() => {
    dispatch(fetchResources())
  }, [dispatch])

  return (
    <div className="page-shell resources-page max-w-7xl mx-auto px-4 sm:px-6 py-8 antialiased text-slate-900 bg-slate-50/50 min-h-screen">
      <PageHeader eyebrow="DIGITAL REPOSITORY" title="E-Books & Academic Resources">
        {['ADMIN', 'LIBRARIAN'].includes(user?.role) && (
          <UploadResource onComplete={() => dispatch(fetchResources())} />
        )}
      </PageHeader>
      
      <p className="text-slate-500 font-medium text-sm sm:text-base mt-1 mb-8">
        Streamline academic learning. Access electronic syllabi, research whitepapers, and class lecture notes directly.
      </p>

      {status === 'loading' ? (
        <LoadingState />
      ) : resources.length ? (
        <div className="ebook-grid grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {resources.map(item => (
            <article className="ebook-card bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all flex gap-5 group" key={item.resourceId || item._id}>
              <div className="ebook-cover w-24 h-32 shrink-0 overflow-hidden rounded-xl border border-slate-800 bg-slate-900 shadow shadow-slate-950/20 transition-transform group-hover:scale-[1.02]">
                <PdfThumbnail url={fileUrl(item)} label={item.category?.replace('_', ' ') || 'E-BOOK'} />
              </div>
              <div className="flex flex-col flex-1 min-w-0">
                <span className="text-[10px] font-bold tracking-wider text-indigo-600 bg-indigo-50 border border-indigo-100/50 rounded px-2 py-0.5 self-start mb-2 uppercase">
                  Digital Media
                </span>
                <h3 className="text-slate-900 font-bold text-base leading-snug tracking-tight mb-1 truncate group-hover:text-indigo-600 transition-colors">
                  {item.title}
                </h3>
                <p className="text-slate-500 font-medium text-xs leading-relaxed mb-4 line-clamp-2">
                  {item.description || 'Online resource from Geeta University Library.'}
                </p>
                <button 
                  disabled={!fileUrl(item)} 
                  onClick={() => setReader(item)}
                  className="inline-flex items-center gap-2 text-xs font-bold bg-teal-50 hover:bg-teal-100 text-teal-700 disabled:opacity-40 disabled:pointer-events-none px-4 py-2.5 rounded-xl transition-all self-start mt-auto shadow-sm"
                >
                  <FiBookOpen className="text-sm" /> Stream Material
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState title="No digital assets posted" copy="Librarians can upload the first administrative academic file or text module." />
      )}

      {reader && <PdfReader item={reader} onClose={() => setReader(null)} />}
    </div>
  )
}

function UploadResource({ onComplete }) {
  const [open, setOpen] = useState(false)
  const [message, setMessage] = useState('')
  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: { category: 'BOOK', visibility: 'PUBLIC' }
  })

  async function submit(values) {
    const file = values.file?.[0]
    if (!file) return

    const form = new FormData()
    form.append('title', values.title)
    form.append('category', values.category)
    form.append('visibility', values.visibility)
    form.append('description', values.description || '')
    form.append('file', file)

    try {
      await api.post('/resources', form)
      setMessage('PDF catalog item provisioned successfully.')
      reset()
      onComplete()
    } catch (error) {
      setMessage(error.response?.data?.message || 'Upload execution structural criteria failed.')
    }
  }

  return (
    <>
      <button className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm px-5 py-2.5 rounded-xl shadow-sm transition-all" onClick={() => setOpen(true)}>
        <FiUpload className="text-base" /> Upload PDF Document
      </button>

      {open && (
        <div className="reader-overlay fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm p-4 flex items-center justify-center animate-fade-in">
          <form className="upload-modal relative bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 w-full max-w-lg shadow-2xl flex flex-col gap-5 max-h-[90vh] overflow-y-auto" onSubmit={handleSubmit(submit)}>
            <button type="button" className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 text-xl" onClick={() => setOpen(false)}>
              <FiX />
            </button>
            
            <div>
              <h2 className="text-xl font-bold tracking-tight text-slate-900 mb-1">Upload Digital Material</h2>
              <p className="text-slate-500 text-xs font-medium">Provision dynamic inline reading matrices accessible directly via standard client streams.</p>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600">Resource Publication Title</label>
              <input 
                {...register('title', { required: 'Document title attribute required.' })} 
                placeholder="Enter resource title" 
                className={`w-full bg-slate-50 border rounded-xl px-3 py-2.5 outline-none text-sm font-medium focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all ${
                  errors.title ? 'border-rose-200 bg-rose-50/20' : 'border-slate-200'
                }`}
              />
              {errors.title && <small className="text-rose-600 text-[11px] font-medium">{errors.title.message}</small>}
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600">Categorization Vector</label>
              <select {...register('category')} className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2.5 outline-none text-sm font-medium focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-700">
                <option value="BOOK">E-Book</option>
                <option value="NOTES">Notes</option>
                <option value="JOURNAL">Journal</option>
                <option value="RESEARCH_PAPER">Research paper</option>
                <option value="QUESTION_PAPER">Question paper</option>
                <option value="SYLLABUS">Syllabus</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600">Brief Overview Abstract</label>
              <textarea {...register('description')} maxLength="2000" placeholder="Provide abstract structural summary definitions..." className="w-full min-h-[80px] bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 outline-none text-sm font-medium focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all resize-y" />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600">PDF Storage File Asset</label>
              <input 
                type="file" 
                accept="application/pdf,.pdf" 
                {...register('file', {
                  required: 'Asset object file definition instance required.',
                  validate: {
                    pdf: files => files?.[0]?.type === 'application/pdf' || 'System mandates validation constraints filtering standalone PDF file structures only.',
                    size: files => files?.[0]?.size <= 10 * 1024 * 1024 || 'Object parameter payload constraints threshold exceeded (10 MB limit).'
                  }
                })}
                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 outline-none text-sm font-medium file:mr-3 file:py-1 file:px-2.5 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-slate-100 file:text-slate-700 file:cursor-pointer text-slate-500"
              />
              {errors.file && <small className="text-rose-600 text-[11px] font-medium leading-tight">{errors.file.message}</small>}
            </div>

            {message && (
              <p className="p-3 text-xs font-semibold rounded-xl bg-slate-50 border border-slate-200 text-slate-700 flex items-start gap-2">
                <FiInfo className="mt-0.5 text-indigo-500 shrink-0 text-sm" /> <span>{message}</span>
              </p>
            )}

            <button className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm px-6 py-3 rounded-xl shadow-sm transition-all mt-2">
              Commit File Broadcast
            </button>
          </form>
        </div>
      )}
    </>
  )
}

function PdfReader({ item, onClose }) {
  const url = fileUrl(item)
  return (
    <div className="reader-overlay fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm p-4 sm:p-6 flex items-center justify-center animate-fade-in">
      <section className="pdf-reader w-full max-w-6xl h-[85vh] bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col border border-slate-200">
        <header className="px-5 py-4 flex items-center justify-between bg-slate-900 text-white shrink-0 border-b border-slate-800">
          <div className="flex items-center gap-3 min-w-0">
            <FiFileText className="text-teal-400 text-lg shrink-0" />
            <span className="font-semibold text-sm tracking-tight truncate max-w-[240px] sm:max-w-md">{item.title}</span>
          </div>
          <div className="flex items-center gap-3">
            <a href={url} target="_blank" rel="noreferrer" title="Expand Full Screen View" className="text-slate-400 hover:text-white transition-colors text-lg p-1.5 hover:bg-slate-800 rounded-lg">
              <FiMaximize2 />
            </a>
            <button className="text-slate-400 hover:text-white transition-colors text-xl p-1.5 hover:bg-slate-800 rounded-lg" onClick={onClose}>
              <FiX />
            </button>
          </div>
        </header>
        <iframe title={`Document Viewport: ${item.title}`} src={`${url}#toolbar=0&navpanes=0&view=FitH`} className="w-full flex-1 border-0 bg-slate-100" />
      </section>
    </div>
  )
}
