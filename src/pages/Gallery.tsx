import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCaseStore } from '@/store/useCaseStore'
import {
  Plus, Search, User, Stethoscope, Tag, Trash2, Edit3, Eye,
  Filter, X, Weight, Percent
} from 'lucide-react'

export default function Gallery() {
  const navigate = useNavigate()
  const cases = useCaseStore((s) => s.cases)
  const deleteCase = useCaseStore((s) => s.deleteCase)
  const allNutritionists = useCaseStore((s) => s.getAllNutritionists)()
  const allDiseaseTags = useCaseStore((s) => s.getAllDiseaseTags)()
  const allCustomTags = useCaseStore((s) => s.getAllCustomTags)()

  const [search, setSearch] = useState('')
  const [filterNutritionist, setFilterNutritionist] = useState('')
  const [filterDisease, setFilterDisease] = useState('')
  const [filterCustomTag, setFilterCustomTag] = useState('')
  const [showFilters, setShowFilters] = useState(false)

  const filteredCases = useMemo(() => {
    return cases.filter((c) => {
      const matchSearch =
        !search ||
        c.name.includes(search) ||
        c.nutritionist.includes(search) ||
        c.diseaseTags.some((t) => t.includes(search)) ||
        c.customTags.some((t) => t.includes(search))
      const matchNutritionist = !filterNutritionist || c.nutritionist === filterNutritionist
      const matchDisease = !filterDisease || c.diseaseTags.includes(filterDisease)
      const matchCustomTag = !filterCustomTag || c.customTags.includes(filterCustomTag)
      return matchSearch && matchNutritionist && matchDisease && matchCustomTag
    })
  }, [cases, search, filterNutritionist, filterDisease, filterCustomTag])

  const hasActiveFilters = filterNutritionist || filterDisease || filterCustomTag

  return (
    <div className="bg-slate-50 min-h-screen p-6 md:p-12">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">案例相册</h1>
            <p className="text-slate-500 mt-1">共 {filteredCases.length} 个案例</p>
          </div>
          <button
            onClick={() => navigate('/case/new')}
            className="px-6 py-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600 flex items-center gap-2 transition-colors shadow-lg"
          >
            <Plus className="w-5 h-5" />
            新建案例
          </button>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="搜索客户姓名、标签、营养师..."
                className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-300 focus:border-blue-500 outline-none transition-all"
              />
            </div>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`px-4 py-3 rounded-xl border flex items-center gap-2 transition-colors ${
                hasActiveFilters
                  ? 'border-blue-500 bg-blue-50 text-blue-600'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Filter className="w-4 h-4" />
              筛选
              {hasActiveFilters && <span className="bg-blue-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">!</span>}
            </button>
          </div>

          {showFilters && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 pt-4 border-t border-slate-100">
              <div>
                <label className="text-xs text-slate-500 mb-1 block">服务营养师</label>
                <select
                  value={filterNutritionist}
                  onChange={(e) => setFilterNutritionist(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-300"
                >
                  <option value="">全部营养师</option>
                  {allNutritionists.map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-slate-500 mb-1 block">疾病类型</label>
                <select
                  value={filterDisease}
                  onChange={(e) => setFilterDisease(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-300"
                >
                  <option value="">全部疾病</option>
                  {allDiseaseTags.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-slate-500 mb-1 block">自定义标签</label>
                <select
                  value={filterCustomTag}
                  onChange={(e) => setFilterCustomTag(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-300"
                >
                  <option value="">全部标签</option>
                  {allCustomTags.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {hasActiveFilters && (
            <div className="flex flex-wrap gap-2 mt-4">
              {filterNutritionist && (
                <span className="inline-flex items-center gap-1 bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm">
                  营养师: {filterNutritionist}
                  <button onClick={() => setFilterNutritionist('')}><X className="w-3 h-3" /></button>
                </span>
              )}
              {filterDisease && (
                <span className="inline-flex items-center gap-1 bg-red-100 text-red-700 px-3 py-1 rounded-full text-sm">
                  疾病: {filterDisease}
                  <button onClick={() => setFilterDisease('')}><X className="w-3 h-3" /></button>
                </span>
              )}
              {filterCustomTag && (
                <span className="inline-flex items-center gap-1 bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm">
                  标签: {filterCustomTag}
                  <button onClick={() => setFilterCustomTag('')}><X className="w-3 h-3" /></button>
                </span>
              )}
            </div>
          )}
        </div>

        {filteredCases.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-16 text-center">
            <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Tag className="w-10 h-10 text-slate-400" />
            </div>
            <h3 className="text-lg font-medium text-slate-700 mb-2">暂无案例</h3>
            <p className="text-slate-500 mb-6">点击右上角按钮创建您的第一个减重案例</p>
            <button
              onClick={() => navigate('/case/new')}
              className="px-6 py-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600 inline-flex items-center gap-2 transition-colors"
            >
              <Plus className="w-5 h-5" />
              新建案例
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCases.map((c) => (
              <div
                key={c.id}
                className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden hover:shadow-md transition-shadow group"
              >
                <div className="relative h-56 overflow-hidden">
                  <img
                    src={c.afterImage || c.beforeImage}
                    alt={c.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3">
                    <h3 className="text-white font-bold text-lg">{c.name}</h3>
                    <div className="flex items-center gap-2 text-white/80 text-sm mt-1">
                      <Stethoscope className="w-3 h-3" />
                      {c.nutritionist || '未指定营养师'}
                    </div>
                  </div>
                  <div className="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => navigate(`/case/${c.id}`)}
                      className="bg-white/90 hover:bg-white text-slate-700 rounded-lg p-2 transition-colors"
                      title="查看"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => navigate(`/case/edit/${c.id}`)}
                      className="bg-white/90 hover:bg-white text-slate-700 rounded-lg p-2 transition-colors"
                      title="编辑"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm('确定要删除这个案例吗？')) deleteCase(c.id)
                      }}
                      className="bg-white/90 hover:bg-white text-red-500 rounded-lg p-2 transition-colors"
                      title="删除"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="p-4">
                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div className="bg-slate-50 rounded-lg p-2 text-center">
                      <div className="flex items-center justify-center gap-1 text-slate-400 text-xs mb-1">
                        <Weight className="w-3 h-3" />
                        体重
                      </div>
                      <span className="text-sm font-semibold text-slate-700">
                        {c.weightBefore || '-'} → {c.weightAfter || '-'}
                      </span>
                    </div>
                    <div className="bg-slate-50 rounded-lg p-2 text-center">
                      <div className="flex items-center justify-center gap-1 text-slate-400 text-xs mb-1">
                        <Percent className="w-3 h-3" />
                        体脂
                      </div>
                      <span className="text-sm font-semibold text-slate-700">
                        {c.fatBefore || '-'} → {c.fatAfter || '-'}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {c.diseaseTags.slice(0, 2).map((t) => (
                      <span key={t} className="bg-red-50 text-red-600 px-2 py-0.5 rounded-md text-xs">
                        {t}
                      </span>
                    ))}
                    {c.customTags.slice(0, 2).map((t) => (
                      <span key={t} className="bg-green-50 text-green-600 px-2 py-0.5 rounded-md text-xs">
                        {t}
                      </span>
                    ))}
                    {(c.diseaseTags.length + c.customTags.length) > 4 && (
                      <span className="bg-slate-100 text-slate-500 px-2 py-0.5 rounded-md text-xs">
                        +{(c.diseaseTags.length + c.customTags.length) - 4}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
