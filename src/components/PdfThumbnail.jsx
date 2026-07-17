import { useEffect, useRef, useState } from 'react'
import { FiBookOpen } from 'react-icons/fi'
import { GlobalWorkerOptions, getDocument } from 'pdfjs-dist'
import workerSrc from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

GlobalWorkerOptions.workerSrc = workerSrc

export default function PdfThumbnail({ url, label }) {
  const canvasRef = useRef(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    if (!url) return undefined
    let destroyed = false
    let task
    async function render() {
      try {
        task = getDocument({ url })
        const pdf = await task.promise
        const page = await pdf.getPage(1)
        const viewport = page.getViewport({ scale: 0.65 })
        const canvas = canvasRef.current
        if (!canvas || destroyed) return
        const context = canvas.getContext('2d')
        canvas.width = Math.ceil(viewport.width)
        canvas.height = Math.ceil(viewport.height)
        await page.render({ canvasContext: context, viewport }).promise
      } catch { if (!destroyed) setFailed(true) }
    }
    render()
    return () => { destroyed = true; task?.destroy() }
  }, [url])

  if (!url || failed) return <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 p-3 text-center text-white"><FiBookOpen className="mb-3 text-2xl text-teal-400" /><span className="line-clamp-2 text-[9px] font-bold uppercase tracking-widest text-slate-300">{label || 'E-book'}</span></div>
  return <canvas ref={canvasRef} className="h-full w-full bg-white object-cover object-top" aria-label={`First page preview for ${label || 'PDF document'}`} />
}
