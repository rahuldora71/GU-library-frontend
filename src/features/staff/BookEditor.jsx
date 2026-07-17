import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { FiImage, FiUpload } from 'react-icons/fi'
import { api } from '../../services/api'
import './book-editor.css'

const textFields = [
  ['title', 'Book title'],
  ['author', 'Author'],
  ['isbn', 'ISBN'],
  ['subject', 'Subject / category'],
  ['edition', 'Edition'],
  ['publisher', 'Publisher'],
  ['language', 'Language']
]

export default function BookEditor({ onDone }) {
  const { register, handleSubmit, watch, reset, formState: { errors } } = useForm({
    defaultValues: { language: 'English', totalCopies: 1, availableCopies: 1, price: 0 }
  })
  const [message, setMessage] = useState('')
  const cover = watch('coverImage')

  async function submit(values) {
    if (Number(values.availableCopies) > Number(values.totalCopies)) {
      setMessage('Available copies cannot exceed total copies.')
      return
    }

    const form = new FormData()
    Object.entries(values).forEach(([key, value]) => {
      if (key !== 'coverImage' && value !== undefined) form.append(key, value)
    })

    if (values.coverImage?.[0]) form.append('coverImage', values.coverImage[0])

    try {
      await api.post('/books', form)
      setMessage('Book asset saved successfully to database inventory.')
      reset()
      onDone()
    } catch (error) {
      setMessage(error.response?.data?.message || 'Unable to save the catalog book record.')
    }
  }

  return (
    <section className="book-editor bg-white border border-slate-200/85 rounded-2xl shadow-sm p-6 sm:p-8">
      <header className="border-b border-slate-100 pb-4 mb-6">
        <h2 className="text-xl font-bold tracking-tight text-slate-900 mb-1">Add New Catalogue Asset</h2>
        <p className="text-slate-500 text-xs font-medium">Populate required attributes to provision a metadata record in the inventory schemas.</p>
      </header>

      <form onSubmit={handleSubmit(submit)} className="flex flex-col lg:flex-row gap-6 items-start">
        {/* Fine-Tuned Interactive File Uploader Container */}
        <div className="w-full lg:w-48 shrink-0 flex flex-col gap-1.5 self-stretch lg:self-auto">
          <label className={`cover-field border-2 border-dashed rounded-2xl p-5 flex flex-col items-center justify-center text-center cursor-pointer min-h-[200px] lg:h-64 transition-all relative ${
            cover?.[0] 
              ? 'bg-indigo-50/40 border-indigo-300 text-indigo-700' 
              : 'bg-slate-50 border-slate-200 text-slate-400 hover:border-slate-300 hover:bg-slate-100/50'
          }`}>
            <span className="flex flex-col items-center gap-2 font-semibold text-xs tracking-wide">
              <FiImage className={`text-3xl ${cover?.[0] ? 'text-indigo-500' : 'text-slate-400'}`} />
              <p className="max-w-[140px] truncate px-1">
                {cover?.[0] ? cover[0].name : 'Upload cover image'}
              </p>
              {!cover?.[0] && <small className="text-[10px] text-slate-400 font-normal">PNG, JPEG up to 5MB</small>}
            </span>
            <input 
              type="file" 
              accept="image/png,image/jpeg,image/webp" 
              className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
              {...register('coverImage', {
                validate: {
                  size: files => !files?.[0] || files[0].size <= 5 * 1024 * 1024 || 'Cover graphic file size threshold exceeded (5 MB limit).'
                }
              })}
            />
          </label>
          {errors.coverImage && <small className="text-rose-600 text-[11px] font-medium leading-tight px-1 mt-1 block">{errors.coverImage.message}</small>}
        </div>

        {/* Input Fields Content Workspace */}
        <div className="flex-1 w-full flex flex-col gap-5">
          <div className="book-fields grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {textFields.map(([key, labelText]) => (
              <div key={key} className="flex flex-col gap-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-600">{labelText}</label>
                {key === 'language' ? (
                  <select {...register(key)} className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2.5 outline-none text-sm font-medium focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-slate-700">
                    <option>English</option>
                    <option>Hindi</option>
                    <option>Other</option>
                  </select>
                ) : (
                  <input 
                    {...register(key, {
                      required: key !== 'language' ? `${labelText} parameter field is required.` : false,
                      minLength: { value: 2, message: 'Must contain at least 2 alphanumeric characters.' }
                    })} 
                    placeholder={`Enter ${labelText.toLowerCase()}`}
                    className={`w-full bg-slate-50/50 border rounded-xl px-3 py-2.5 outline-none text-sm font-medium focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all ${
                      errors[key] ? 'border-rose-200 bg-rose-50/20 focus:border-rose-500 focus:ring-rose-500/10' : 'border-slate-200'
                    }`}
                  />
                )}
                {errors[key] && <small className="text-rose-600 text-[11px] font-medium leading-tight px-0.5">{errors[key].message}</small>}
              </div>
            ))}

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600">Total Copies</label>
              <input 
                type="number" 
                min="1" 
                step="1" 
                {...register('totalCopies', {
                  required: 'Total copies catalog baseline metric required.',
                  valueAsNumber: true,
                  min: { value: 1, message: 'Minimum repository standard requires 1 copy.' }
                })}
                className={`w-full bg-slate-50/50 border rounded-xl px-3 py-2.5 outline-none text-sm font-medium focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all ${
                  errors.totalCopies ? 'border-rose-200 bg-rose-50/20' : 'border-slate-200'
                }`}
              />
              {errors.totalCopies && <small className="text-rose-600 text-[11px] font-medium leading-tight px-0.5">{errors.totalCopies.message}</small>}
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600">Available Copies</label>
              <input 
                type="number" 
                min="0" 
                step="1" 
                {...register('availableCopies', {
                  required: true,
                  valueAsNumber: true,
                  min: { value: 0, message: 'Value metrics cannot fall below zero boundaries.' }
                })}
                className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-3 py-2.5 outline-none text-sm font-medium focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600">Asset Retail Value (₹)</label>
              <input 
                type="number" 
                min="0" 
                step="0.01" 
                {...register('price', {
                  valueAsNumber: true,
                  min: { value: 0, message: 'Value parameters cannot evaluate as negative.' }
                })}
                className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-3 py-2.5 outline-none text-sm font-medium focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              />
            </div>

            <div className="flex flex-col gap-1.5 sm:col-span-2 md:col-span-3">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600">Physical Shelf Location</label>
              <input {...register('shelfLocation')} placeholder="Index parameters mapping (e.g. Stack-04-Rack-02)" className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-3 py-2.5 outline-none text-sm font-medium focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all" />
            </div>

            <div className="flex flex-col gap-1.5 sm:col-span-2 md:col-span-3">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-600">Abstract Overview / Description</label>
              <textarea maxLength="2000" {...register('description')} placeholder="Provide comprehensive abstract notes (maximum 2,000 characters)..." className="w-full min-h-[100px] bg-slate-50/50 border border-slate-200 rounded-xl px-3 py-2.5 outline-none text-sm font-medium focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all resize-y" />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4 mt-2">
            <button className="inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm px-6 py-3 rounded-xl shadow-sm transition-all w-full sm:w-auto">
              <FiUpload className="text-base" /> Commit Inventory Record
            </button>
            {message && (
              <p className="p-3 text-xs font-semibold rounded-xl bg-slate-100 border border-slate-200 text-slate-700 flex-1 text-center sm:text-left">
                {message}
              </p>
            )}
          </div>
        </div>
      </form>
    </section>
  )
}