import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface WeightRecord {
  date: string
  weight: number
}

export interface CaseData {
  id: string
  name: string
  beforeImage: string
  afterImage: string
  weightBefore: string
  weightAfter: string
  fatBefore: string
  fatAfter: string
  nutritionist: string
  diseaseTags: string[]
  customTags: string[]
  description: string
  startDate: string
  endDate: string
  weightCurveImage: string
  weightRecords: WeightRecord[]
  createdAt: number
  updatedAt: number
}

interface CaseState {
  cases: CaseData[]
  addCase: (data: Omit<CaseData, 'id' | 'createdAt' | 'updatedAt'>) => void
  updateCase: (id: string, data: Partial<CaseData>) => void
  deleteCase: (id: string) => void
  getCaseById: (id: string) => CaseData | undefined
  getAllNutritionists: () => string[]
  getAllDiseaseTags: () => string[]
  getAllCustomTags: () => string[]
  seedMockData: () => void
}

const generateImageUrl = (prompt: string, size: 'square_hd' | 'square' | 'portrait_4_3' | 'portrait_16_9' | 'landscape_4_3' | 'landscape_16_9' = 'portrait_4_3') => {
  return `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent(prompt)}&image_size=${size}`
}

const MOCK_CASES: Omit<CaseData, 'id' | 'createdAt' | 'updatedAt'>[] = [
  {
    name: '张美玲',
    beforeImage: generateImageUrl('A middle-aged Asian woman, slightly overweight, wearing casual clothes, standing in a living room, realistic photo'),
    afterImage: generateImageUrl('A middle-aged Asian woman, fit and healthy, wearing activewear, smiling, standing in a living room, realistic photo'),
    weightBefore: '78',
    weightAfter: '58',
    fatBefore: '34',
    fatAfter: '22',
    nutritionist: '邵培培',
    diseaseTags: ['高血压', '脂肪肝'],
    customTags: ['饮食控制优秀', '代谢改善明显'],
    description: '通过3个月的饮食干预和适量运动，成功减重20kg，血压恢复正常，脂肪肝转为轻度。',
    startDate: '2024-01-10',
    endDate: '2024-04-15',
    weightCurveImage: generateImageUrl('A clean weight loss progress line chart, blue theme, professional data visualization', 'landscape_4_3'),
    weightRecords: [],
  },
  {
    name: '李建国',
    beforeImage: generateImageUrl('A middle-aged Asian man with a large belly, wearing a white shirt, realistic photo'),
    afterImage: generateImageUrl('A middle-aged Asian man, slim and energetic, wearing a fitted polo shirt, realistic photo'),
    weightBefore: '95',
    weightAfter: '75',
    fatBefore: '30',
    fatAfter: '18',
    nutritionist: '李晓燕',
    diseaseTags: ['糖尿病', '高血脂'],
    customTags: ['高执行力', '运动配合'],
    description: '顽固型肥胖患者，通过低碳饮食和力量训练，成功减掉大肚子，血糖指标显著改善。',
    startDate: '2023-11-05',
    endDate: '2024-03-20',
    weightCurveImage: generateImageUrl('A professional weight loss chart showing a steady downward trend, green theme', 'landscape_4_3'),
    weightRecords: [],
  },
  {
    name: '王小芳',
    beforeImage: generateImageUrl('A young Asian woman, chubby face, wearing a loose dress, realistic photo'),
    afterImage: generateImageUrl('A young Asian woman, V-shaped face, wearing a stylish dress, confident, realistic photo'),
    weightBefore: '68',
    weightAfter: '52',
    fatBefore: '28',
    fatAfter: '19',
    nutritionist: '张煜',
    diseaseTags: ['PCOS'],
    customTags: ['腰臀比优化', '情绪稳定'],
    description: '针对PCOS引起的肥胖，采用抗炎饮食方案，不仅体重下降，皮肤状况也得到了极大改善。',
    startDate: '2024-02-01',
    endDate: '2024-05-01',
    weightCurveImage: generateImageUrl('A beautiful weight loss data visualization chart, pink and purple theme', 'landscape_4_3'),
    weightRecords: [],
  },
  {
    name: '赵大为',
    beforeImage: generateImageUrl('A tall Asian man, overweight, wearing a large t-shirt, realistic photo'),
    afterImage: generateImageUrl('A tall Asian man, muscular and fit, wearing a gym tank top, realistic photo'),
    weightBefore: '110',
    weightAfter: '85',
    fatBefore: '35',
    fatAfter: '15',
    nutritionist: '骆丹青',
    diseaseTags: ['胰岛素抵抗', '高尿酸'],
    customTags: ['顽固型肥胖', '力量训练'],
    description: '大基数减重典型案例，通过科学的宏量营养素分配，成功跨越平台期，实现体型重塑。',
    startDate: '2023-09-15',
    endDate: '2024-02-10',
    weightCurveImage: generateImageUrl('A detailed weight loss graph with multiple data points, professional look', 'landscape_4_3'),
    weightRecords: [],
  },
  {
    name: '陈静',
    beforeImage: generateImageUrl('A young Asian woman, postpartum obesity, wearing comfortable home clothes, realistic photo'),
    afterImage: generateImageUrl('A young Asian woman, restored pre-pregnancy figure, wearing a swimsuit, realistic photo'),
    weightBefore: '72',
    weightAfter: '55',
    fatBefore: '31',
    fatAfter: '21',
    nutritionist: '黄玲玲',
    diseaseTags: ['脂肪肝'],
    customTags: ['产后修复', '天鹅颈重塑'],
    description: '产后肥胖修复，重点在于核心加强和饮食结构调整，成功找回自信。',
    startDate: '2024-01-20',
    endDate: '2024-04-30',
    weightCurveImage: generateImageUrl('A smooth weight loss curve chart, soft colors, elegant design', 'landscape_4_3'),
    weightRecords: [],
  },
  {
    name: '刘伟',
    beforeImage: generateImageUrl('A young Asian boy, obese, wearing a school uniform, realistic photo'),
    afterImage: generateImageUrl('A young Asian boy, healthy weight, wearing a sports uniform, realistic photo'),
    weightBefore: '85',
    weightAfter: '65',
    fatBefore: '33',
    fatAfter: '20',
    nutritionist: '陈铧',
    diseaseTags: ['小儿隐匿性阴茎', '胰岛素抵抗'],
    customTags: ['青少年减重', '饮食习惯重塑'],
    description: '青少年肥胖干预，通过趣味运动和家庭饮食改良，不仅体重达标，生长发育也进入正轨。',
    startDate: '2023-12-01',
    endDate: '2024-03-15',
    weightCurveImage: generateImageUrl('A colorful and clear weight loss progress chart for kids', 'landscape_4_3'),
    weightRecords: [],
  }
]

export const useCaseStore = create<CaseState>()(
  persist(
    (set, get) => ({
      cases: [],

      seedMockData: () => {
        const now = Date.now()
        const mockDataWithIds = MOCK_CASES.map((c, i) => ({
          ...c,
          id: `mock_case_${i}`,
          createdAt: now - i * 86400000,
          updatedAt: now - i * 86400000,
        }))
        set({ cases: mockDataWithIds })
      },

      addCase: (data) => {
        const now = Date.now()
        const newCase: CaseData = {
          ...data,
          id: `case_${now}_${Math.random().toString(36).slice(2, 9)}`,
          createdAt: now,
          updatedAt: now,
        }
        set((state) => ({ cases: [newCase, ...state.cases] }))
      },

      updateCase: (id, data) => {
        set((state) => ({
          cases: state.cases.map((c) =>
            c.id === id ? { ...c, ...data, updatedAt: Date.now() } : c
          ),
        }))
      },

      deleteCase: (id) => {
        set((state) => ({
          cases: state.cases.filter((c) => c.id !== id),
        }))
      },

      getCaseById: (id) => {
        return get().cases.find((c) => c.id === id)
      },

      getAllNutritionists: () => {
        const list = get().cases.map((c) => c.nutritionist).filter(Boolean)
        return Array.from(new Set(list))
      },

      getAllDiseaseTags: () => {
        const all: string[] = []
        get().cases.forEach((c) => all.push(...c.diseaseTags))
        return Array.from(new Set(all))
      },

      getAllCustomTags: () => {
        const all: string[] = []
        get().cases.forEach((c) => all.push(...c.customTags))
        return Array.from(new Set(all))
      },
    }),
    {
      name: 'weight-loss-case-storage',
    }
  )
)
