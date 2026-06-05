import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useCaseStore, type CaseData } from '@/store/useCaseStore'
import ImageUploader from '@/components/ImageUploader'
import TagInput from '@/components/TagInput'
import VoiceRecorder, { type ParsedData } from '@/components/VoiceRecorder'
import {
  ArrowLeft, Save, User, Weight, Percent, FileText, Stethoscope,
  Wand2, Calendar, TrendingDown, Sparkles, Tag, ChevronDown
} from 'lucide-react'

const DEFAULT_DISEASE_SUGGESTIONS = [
  '高血压', '高血脂', 'PCOS', '糖尿病', '胰岛素抵抗', '高尿酸',
  '脂肪肝', '小儿隐匿性阴茎'
]

const DEFAULT_CUSTOM_TAGS = [
  '高执行力', '饮食控制优秀', '运动配合', '情绪稳定', '代谢改善明显',
  '圆肩矫正', '天鹅颈重塑', '腰臀比优化', '探颈矫正', '顽固型肥胖'
]

const NUTRITIONIST_LIST = [
  '邵培培', '李晓燕', '张煜', '骆丹青', '黄玲玲', '陈铧', '廖燕萍', '张红',
  '卢孟青', '汪春燕', '宋密玲', '吴陆旖', '李雪贞', '李岳', '姚应虹',
  '钟婕妤', '李红霞', '郭志楠', '田宝英', '王子珍', '沈燕萍', '宁梅',
  '陈燕儿', '刘红敏', '赵一荻', '魏秀丽', '张小芬', '刘怡'
]

export default function CaseForm() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const addCase = useCaseStore((s) => s.addCase)
  const updateCase = useCaseStore((s) => s.updateCase)
  const getCaseById = useCaseStore((s) => s.getCaseById)
  const allNutritionists = useCaseStore((s) => s.getAllNutritionists)()
  const allDiseaseTags = useCaseStore((s) => s.getAllDiseaseTags)()
  const allCustomTags = useCaseStore((s) => s.getAllCustomTags)()

  const isEdit = Boolean(id)
  const existing = id ? getCaseById(id) : undefined

  const [form, setForm] = useState<Partial<CaseData>>({
    name: '',
    beforeImage: '',
    afterImage: '',
    weightBefore: '',
    weightAfter: '',
    fatBefore: '',
    fatAfter: '',
    nutritionist: '',
    diseaseTags: [],
    customTags: [],
    description: '',
    startDate: '',
    endDate: '',
    weightCurveImage: '',
    weightRecords: [],
  })

  useEffect(() => {
    if (existing) {
      setForm({
        name: existing.name,
        beforeImage: existing.beforeImage,
        afterImage: existing.afterImage,
        weightBefore: existing.weightBefore,
        weightAfter: existing.weightAfter,
        fatBefore: existing.fatBefore,
        fatAfter: existing.fatAfter,
        nutritionist: existing.nutritionist,
        diseaseTags: [...existing.diseaseTags],
        customTags: [...existing.customTags],
        description: existing.description,
        startDate: existing.startDate || '',
        endDate: existing.endDate || '',
        weightCurveImage: existing.weightCurveImage || '',
        weightRecords: existing.weightRecords || [],
      })
    }
  }, [existing])

  const updateField = <K extends keyof CaseData>(field: K, value: CaseData[K]) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const handleVoiceParsed = (data: ParsedData) => {
    setForm((prev) => ({
      ...prev,
      name: data.name || prev.name,
      nutritionist: data.nutritionist || prev.nutritionist,
      weightBefore: data.weightBefore || prev.weightBefore,
      weightAfter: data.weightAfter || prev.weightAfter,
      fatBefore: data.fatBefore || prev.fatBefore,
      fatAfter: data.fatAfter || prev.fatAfter,
      diseaseTags: data.diseaseTags?.length ? data.diseaseTags : prev.diseaseTags,
      customTags: data.customTags?.length ? data.customTags : prev.customTags,
      description: data.description || prev.description,
    }))
  }

  const handleSubmit = () => {
    if (!form.name || !form.beforeImage || !form.afterImage) {
      alert('请填写客户姓名并上传前后对比图')
      return
    }
    const payload = form as Omit<CaseData, 'id' | 'createdAt' | 'updatedAt'>
    if (isEdit && id) {
      updateCase(id, payload)
    } else {
      addCase(payload)
    }
    navigate('/')
  }

  return (
    <div className="bg-[#f8fafc] min-h-screen pb-20">
      {/* Header Section */}
      <div className="bg-white/80 backdrop-blur-md border-b border-slate-200/60 sticky top-0 z-30">
        <div className="max-w-4xl mx-auto px-6 h-20 flex items-center justify-between">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-slate-500 hover:text-blue-600 font-medium transition-colors group"
          >
            <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            返回首页
          </button>
          <h1 className="text-xl font-black text-slate-900">
            {isEdit ? '编辑案例' : '新建案例'}
          </h1>
          <div className="w-20" /> {/* Spacer for centering */}
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 pt-10">
        <div className="bg-white rounded-[2.5rem] shadow-[0_8px_40px_rgba(0,0,0,0.04)] border border-slate-100 overflow-hidden">
          {/* Voice Input Section */}
          <div className="bg-blue-600 p-8 text-white">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-xl flex items-center justify-center">
                <Wand2 className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold">AI 智能录入</h2>
                <p className="text-blue-100 text-sm">点击下方麦克风，描述客户情况，AI 将自动为您填写表单</p>
              </div>
            </div>
            <VoiceRecorder onParsed={handleVoiceParsed} />
          </div>

          <div className="p-8 md:p-12 space-y-12">
            {/* Image Upload Section */}
            <section>
              <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-blue-500" />
                对比照片
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <ImageUploader
                  label="减重前照片"
                  value={form.beforeImage || ''}
                  onChange={(v) => updateField('beforeImage', v)}
                />
                <ImageUploader
                  label="减重后照片"
                  value={form.afterImage || ''}
                  onChange={(v) => updateField('afterImage', v)}
                />
              </div>
            </section>

            {/* Basic Info Section */}
            <section className="space-y-6">
              <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                <User className="w-5 h-5 text-blue-500" />
                基本信息
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">客户姓名</label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => updateField('name', e.target.value)}
                    placeholder="请输入客户姓名"
                    className="bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-medium"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">服务营养师</label>
                  <div className="relative">
                    <select
                      value={form.nutritionist}
                      onChange={(e) => updateField('nutritionist', e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-medium appearance-none cursor-pointer"
                    >
                      <option value="">请选择营养师</option>
                      {NUTRITIONIST_LIST.map((n) => (
                        <option key={n} value={n}>{n}</option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                  </div>
                </div>
              </div>
            </section>

            {/* Metrics Section */}
            <section className="space-y-6">
              <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                <TrendingDown className="w-5 h-5 text-blue-500" />
                减重指标
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">初始体重(kg)</label>
                  <input
                    type="text"
                    value={form.weightBefore}
                    onChange={(e) => updateField('weightBefore', e.target.value)}
                    placeholder="70"
                    className="bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-medium"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">当前体重(kg)</label>
                  <input
                    type="text"
                    value={form.weightAfter}
                    onChange={(e) => updateField('weightAfter', e.target.value)}
                    placeholder="55"
                    className="bg-blue-50/50 border border-blue-100 rounded-2xl px-5 py-4 text-sm focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold text-blue-600"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">初始体脂(%)</label>
                  <input
                    type="text"
                    value={form.fatBefore}
                    onChange={(e) => updateField('fatBefore', e.target.value)}
                    placeholder="32"
                    className="bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-medium"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">当前体脂(%)</label>
                  <input
                    type="text"
                    value={form.fatAfter}
                    onChange={(e) => updateField('fatAfter', e.target.value)}
                    placeholder="24"
                    className="bg-blue-50/50 border border-blue-100 rounded-2xl px-5 py-4 text-sm focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-bold text-blue-600"
                  />
                </div>
              </div>
            </section>

            {/* Timeline Section */}
            <section className="space-y-6">
              <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-blue-500" />
                时间周期
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">开始日期</label>
                  <input
                    type="date"
                    value={form.startDate}
                    onChange={(e) => updateField('startDate', e.target.value)}
                    className="bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-medium"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-wider">结束日期</label>
                  <input
                    type="date"
                    value={form.endDate}
                    onChange={(e) => updateField('endDate', e.target.value)}
                    className="bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all font-medium"
                  />
                </div>
              </div>
            </section>

            {/* Curve Section */}
            <section className="space-y-6">
              <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                <TrendingDown className="w-5 h-5 text-green-500" />
                体重曲线
              </h3>
              <ImageUploader
                label="体重下降曲线图"
                value={form.weightCurveImage || ''}
                onChange={(v) => updateField('weightCurveImage', v)}
              />
            </section>

            {/* Tags Section */}
            <section className="space-y-8">
              <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                <Tag className="w-5 h-5 text-blue-500" />
                分类标签
              </h3>
              <div className="space-y-8">
                <TagInput
                  label="疾病类型标签"
                  tags={form.diseaseTags || []}
                  onChange={(v) => updateField('diseaseTags', v)}
                  suggestions={[...DEFAULT_DISEASE_SUGGESTIONS, ...allDiseaseTags]}
                  placeholder="输入疾病类型，按回车添加"
                />

                <TagInput
                  label="自定义标签"
                  tags={form.customTags || []}
                  onChange={(v) => updateField('customTags', v)}
                  suggestions={[...DEFAULT_CUSTOM_TAGS, ...allCustomTags]}
                  placeholder="输入标签，按回车添加"
                />
              </div>
            </section>

            {/* Description Section */}
            <section className="space-y-6">
              <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-500" />
                案例描述
              </h3>
              <textarea
                value={form.description}
                onChange={(e) => updateField('description', e.target.value)}
                placeholder="描述客户的减重历程、难点及干预方案..."
                rows={6}
                className="w-full bg-slate-50 border border-slate-200 rounded-[2rem] px-6 py-5 text-sm focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all resize-none font-medium leading-relaxed"
              />
            </section>

            {/* Action Buttons */}
            <div className="flex justify-end gap-4 pt-10 border-t border-slate-100">
              <button
                onClick={() => navigate('/')}
                className="px-8 py-4 rounded-2xl border border-slate-200 text-slate-500 font-bold hover:bg-slate-50 transition-all active:scale-95"
              >
                取消
              </button>
              <button
                onClick={handleSubmit}
                className="px-10 py-4 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold hover:shadow-[0_8px_24px_rgba(37,99,235,0.3)] flex items-center gap-2 transition-all active:scale-95 shadow-lg shadow-blue-500/20"
              >
                <Save className="w-5 h-5" />
                {isEdit ? '保存修改' : '创建案例'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
