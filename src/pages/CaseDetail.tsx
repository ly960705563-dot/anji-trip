import { useParams, useNavigate } from 'react-router-dom'
import { useCaseStore } from '@/store/useCaseStore'
import {
  ArrowLeft, Edit3, Weight, Percent, Stethoscope,
  Calendar, Tag, FileText, Trash2, TrendingDown, Clock
} from 'lucide-react'
import RadarChart from '@/components/RadarChart'

export default function CaseDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const getCaseById = useCaseStore((s) => s.getCaseById)
  const deleteCase = useCaseStore((s) => s.deleteCase)
  const c = id ? getCaseById(id) : undefined

  if (!c) {
    return (
      <div className="min-h-screen p-6 md:p-12 bg-slate-50 flex items-center justify-center">
        <div className="max-w-md w-full text-center bg-white p-10 rounded-3xl shadow-xl border border-slate-100">
          <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <FileText className="w-10 h-10 text-slate-300" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800 mb-2">案例不存在</h1>
          <p className="text-slate-500 mb-8">该案例可能已被删除或链接有误</p>
          <button
            onClick={() => navigate('/')}
            className="w-full px-6 py-4 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-200"
          >
            返回首页
          </button>
        </div>
      </div>
    )
  }

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '未设置'
    return new Date(dateStr).toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' })
  }

  const durationDays = c.startDate && c.endDate
    ? Math.ceil((new Date(c.endDate).getTime() - new Date(c.startDate).getTime()) / (1000 * 60 * 60 * 24))
    : null

  return (
    <div className="min-h-screen bg-[#f8fafc] pb-20">
      {/* Header Section */}
      <div className="bg-white border-b border-slate-200/60 sticky top-0 z-30 backdrop-blur-md bg-white/80">
        <div className="max-w-5xl mx-auto px-6 h-20 flex items-center justify-between">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-slate-500 hover:text-blue-600 font-medium transition-colors group"
          >
            <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            返回相册
          </button>
          <div className="flex gap-3">
            <button
              onClick={() => {
                if (confirm('确定要删除这个案例吗？')) {
                  deleteCase(c.id)
                  navigate('/')
                }
              }}
              className="p-2.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
              title="删除案例"
            >
              <Trash2 className="w-5 h-5" />
            </button>
            <button
              onClick={() => navigate(`/case/edit/${c.id}`)}
              className="px-6 py-2.5 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 flex items-center gap-2 transition-all shadow-lg shadow-blue-200 active:scale-95"
            >
              <Edit3 className="w-4 h-4" />
              编辑案例
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 pt-10">
        {/* Hero Section: Before & After */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          <div className="group relative aspect-[3/4] rounded-[2.5rem] overflow-hidden shadow-2xl shadow-slate-200 border-4 border-white">
            <img src={c.beforeImage} alt="减重前" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            <div className="absolute bottom-6 left-6">
              <span className="bg-white/20 backdrop-blur-md border border-white/30 text-white px-4 py-1.5 rounded-full text-sm font-bold">
                减重前
              </span>
            </div>
          </div>
          <div className="group relative aspect-[3/4] rounded-[2.5rem] overflow-hidden shadow-2xl shadow-blue-100 border-4 border-white">
            <img src={c.afterImage} alt="减重后" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-blue-900/60 via-transparent to-transparent" />
            <div className="absolute bottom-6 left-6">
              <span className="bg-blue-500 text-white px-4 py-1.5 rounded-full text-sm font-bold shadow-lg">
                减重后
              </span>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Info & Stats */}
          <div className="lg:col-span-2 space-y-8">
            {/* Basic Info Card */}
            <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-slate-100">
              <div className="flex items-start justify-between mb-8">
                <div>
                  <h1 className="text-4xl font-black text-slate-900 mb-3">{c.name}</h1>
                  <div className="flex flex-wrap items-center gap-4 text-slate-400">
                    <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-lg">
                      <Stethoscope className="w-4 h-4 text-blue-500" />
                      <span className="text-sm font-medium text-slate-600">{c.nutritionist || '未指定营养师'}</span>
                    </div>
                    <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-lg">
                      <Clock className="w-4 h-4 text-slate-400" />
                      <span className="text-sm font-medium text-slate-500">{new Date(c.createdAt).toLocaleDateString('zh-CN')}</span>
                    </div>
                  </div>
                </div>
                <div className="bg-blue-50 text-blue-600 px-4 py-2 rounded-2xl font-black text-xl">
                  -{Number(c.weightBefore) - Number(c.weightAfter)} <span className="text-sm font-bold">kg</span>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="bg-slate-50/50 p-5 rounded-2xl border border-slate-100">
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">初始体重</p>
                  <p className="text-2xl font-black text-slate-800">{c.weightBefore}<span className="text-sm font-bold ml-1">kg</span></p>
                </div>
                <div className="bg-blue-50/50 p-5 rounded-2xl border border-blue-100">
                  <p className="text-[10px] text-blue-400 font-bold uppercase tracking-wider mb-1">当前体重</p>
                  <p className="text-2xl font-black text-blue-600">{c.weightAfter}<span className="text-sm font-bold ml-1">kg</span></p>
                </div>
                <div className="bg-slate-50/50 p-5 rounded-2xl border border-slate-100">
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">初始体脂</p>
                  <p className="text-2xl font-black text-slate-800">{c.fatBefore}<span className="text-sm font-bold ml-1">%</span></p>
                </div>
                <div className="bg-blue-50/50 p-5 rounded-2xl border border-blue-100">
                  <p className="text-[10px] text-blue-400 font-bold uppercase tracking-wider mb-1">当前体脂</p>
                  <p className="text-2xl font-black text-blue-600">{c.fatAfter}<span className="text-sm font-bold ml-1">%</span></p>
                </div>
              </div>
            </div>

            {/* Description Card */}
            {c.description && (
              <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-slate-100">
                <h3 className="text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-blue-500" />
                  案例深度解析
                </h3>
                <p className="text-slate-600 leading-relaxed text-lg whitespace-pre-wrap">{c.description}</p>
              </div>
            )}

            {/* Weight Curve Card */}
            {c.weightCurveImage && (
              <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-slate-100">
                <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-2">
                  <TrendingDown className="w-5 h-5 text-green-500" />
                  体重变化趋势
                </h3>
                <div className="rounded-2xl overflow-hidden bg-slate-50 border border-slate-100">
                  <img src={c.weightCurveImage} alt="体重下降曲线" className="w-full h-auto" />
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Timeline & Tags */}
          <div className="space-y-8">
            {/* Timeline Card */}
            <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-slate-100">
              <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-blue-500" />
                减重周期
              </h3>
              <div className="space-y-6 relative before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-100">
                <div className="relative pl-8">
                  <div className="absolute left-0 top-1.5 w-6 h-6 rounded-full bg-white border-4 border-slate-200" />
                  <p className="text-xs text-slate-400 font-bold uppercase mb-1">开始日期</p>
                  <p className="text-slate-700 font-bold">{formatDate(c.startDate)}</p>
                </div>
                <div className="relative pl-8">
                  <div className="absolute left-0 top-1.5 w-6 h-6 rounded-full bg-blue-500 border-4 border-blue-100" />
                  <p className="text-xs text-blue-400 font-bold uppercase mb-1">结束日期</p>
                  <p className="text-slate-700 font-bold">{formatDate(c.endDate)}</p>
                </div>
                {durationDays && (
                  <div className="mt-6 pt-6 border-t border-slate-50">
                    <div className="bg-blue-50 rounded-2xl p-4 text-center">
                      <p className="text-xs text-blue-400 font-bold uppercase mb-1">总历时</p>
                      <p className="text-2xl font-black text-blue-600">{durationDays} <span className="text-sm">天</span></p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Tags Card */}
            <div className="bg-white rounded-[2rem] p-8 shadow-sm border border-slate-100">
              <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                <Tag className="w-5 h-5 text-blue-500" />
                分类标签
              </h3>
              
              <div className="space-y-6">
                <div>
                  <p className="text-xs text-slate-400 font-bold uppercase mb-3 tracking-wider">疾病类型</p>
                  <div className="flex flex-wrap gap-2">
                    {c.diseaseTags.map((t) => (
                      <span key={t} className="bg-red-50 text-red-600 px-3 py-1.5 rounded-xl text-sm font-bold border border-red-100">
                        {t}
                      </span>
                    ))}
                    {c.diseaseTags.length === 0 && <span className="text-slate-300 text-sm italic">暂无标签</span>}
                  </div>
                </div>
                
                <div>
                  <p className="text-xs text-slate-400 font-bold uppercase mb-3 tracking-wider">特征标签</p>
                  <div className="flex flex-wrap gap-2">
                    {c.customTags.map((t) => (
                      <span key={t} className="bg-green-50 text-green-600 px-3 py-1.5 rounded-xl text-sm font-bold border border-green-100">
                        {t}
                      </span>
                    ))}
                    {c.customTags.length === 0 && <span className="text-slate-300 text-sm italic">暂无标签</span>}
                  </div>
                </div>

                <div className="pt-6 border-t border-slate-50">
                  <RadarChart />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
