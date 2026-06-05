import { useState, useRef } from 'react'
import { Upload, X, ImageIcon } from 'lucide-react'

interface ImageUploaderProps {
  label: string
  value: string
  onChange: (url: string) => void
}

export default function ImageUploader({ label, value, onChange }: ImageUploaderProps) {
  const [isDragging, setIsDragging] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFile = (file: File) => {
    if (!file.type.startsWith('image/')) return
    const reader = new FileReader()
    reader.onload = (e) => {
      onChange(e.target?.result as string)
    }
    reader.readAsDataURL(file)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
  }

  return (
    <div className="flex flex-col gap-3">
      <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">{label}</label>
      {value ? (
        <div className="group relative rounded-3xl overflow-hidden border-4 border-white shadow-xl aspect-[4/3]">
          <img src={value} alt={label} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
          <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <button
              onClick={() => onChange('')}
              className="bg-white/20 backdrop-blur-md hover:bg-white/40 text-white rounded-2xl px-4 py-2 text-sm font-bold transition-all border border-white/30"
            >
              更换图片
            </button>
          </div>
          <button
            onClick={() => onChange('')}
            className="absolute top-3 right-3 bg-red-500 text-white rounded-xl p-2 shadow-lg hover:bg-red-600 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`
            relative border-2 border-dashed rounded-[2rem] aspect-[4/3] flex flex-col items-center justify-center cursor-pointer transition-all duration-300
            ${isDragging 
              ? 'border-blue-500 bg-blue-50/50 scale-[0.98]' 
              : 'border-slate-200 hover:border-blue-400 hover:bg-blue-50/30 bg-slate-50/50'}
          `}
        >
          <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-4 transition-all duration-300 ${isDragging ? 'bg-blue-500 text-white' : 'bg-white text-slate-400 shadow-sm'}`}>
            {isDragging ? (
              <ImageIcon className="w-8 h-8" />
            ) : (
              <Upload className="w-8 h-8" />
            )}
          </div>
          <span className="text-sm font-bold text-slate-500">点击或拖拽上传</span>
          <span className="text-[10px] text-slate-400 mt-1 uppercase tracking-widest">支持 JPG, PNG, WEBP</span>
        </div>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleChange}
      />
    </div>
  )
}
