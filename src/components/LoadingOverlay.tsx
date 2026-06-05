import { Loader2 } from 'lucide-react'
import { useAppStore } from '@/store/useAppStore'

export default function LoadingOverlay() {
  const isLoading = useAppStore((state) => state.isLoading)

  if (!isLoading) return null

  return (
    <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 text-center flex flex-col items-center justify-center h-full min-h-[200px]">
      <Loader2 className="w-12 h-12 text-blue-500 animate-spin mb-4" />
      <p className="text-slate-600 font-medium">多模态大脑运转中...</p>
      <p className="text-xs text-slate-400 mt-2">
        正在进行视觉体态分析与语义结构化提取
      </p>
    </div>
  )
}
