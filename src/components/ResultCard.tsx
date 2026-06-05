import { useAppStore } from '@/store/useAppStore'
import { Quote, Eye, Check, ArrowRight } from 'lucide-react'
import RadarChart from './RadarChart'

export default function ResultCard() {
  const showResult = useAppStore((state) => state.showResult)

  if (!showResult) return null

  return (
    <div className="fade-in-up bg-gradient-to-br from-slate-800 to-slate-900 p-8 rounded-2xl shadow-xl text-white relative overflow-hidden">
      <div className="absolute top-0 right-0 p-4 opacity-10 text-6xl">
        <Quote className="w-16 h-16" />
      </div>

      <h3 className="text-2xl font-bold mb-4 leading-tight text-amber-300">
        不仅轻了15斤，她更打破了多囊魔咒与圆肩魔咒，赢回了轻盈体态与自信！
      </h3>

      <div className="flex flex-wrap gap-2 mb-6">
        <span className="bg-white/20 px-3 py-1 rounded-full text-sm font-medium">
          ✨ 打破顽固型肥胖
        </span>
        <span className="bg-white/20 px-3 py-1 rounded-full text-sm font-medium">
          🦢 天鹅颈重塑
        </span>
        <span className="bg-white/20 px-3 py-1 rounded-full text-sm font-medium">
          🔥 高执行力
        </span>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-black/20 p-4 rounded-xl border border-white/10">
          <p className="text-slate-400 text-xs mb-1">初始/当前体重</p>
          <p className="font-bold text-xl flex items-center">
            70kg <ArrowRight className="text-green-400 mx-1 w-4 h-4" /> 55kg
          </p>
        </div>
        <div className="bg-black/20 p-4 rounded-xl border border-white/10">
          <p className="text-slate-400 text-xs mb-1">体脂率下降</p>
          <p className="font-bold text-xl flex items-center">
            32% <ArrowRight className="text-green-400 mx-1 w-4 h-4" /> 24%
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white/5 p-4 rounded-xl">
        <RadarChart />
        <div className="flex flex-col justify-center">
          <h4 className="font-semibold text-sm text-blue-300 mb-2 flex items-center">
            <Eye className="mr-2 w-4 h-4" />
            AI 视觉体态提取
          </h4>
          <ul className="text-sm space-y-2 text-slate-300">
            <li className="flex items-center">
              <Check className="text-green-400 mr-2 w-4 h-4" />
              探颈问题得到明显矫正
            </li>
            <li className="flex items-center">
              <Check className="text-green-400 mr-2 w-4 h-4" />
              圆肩幅度减小，双肩展开
            </li>
            <li className="flex items-center">
              <Check className="text-green-400 mr-2 w-4 h-4" />
              腰臀比视觉显著优化
            </li>
          </ul>
        </div>
      </div>
    </div>
  )
}
