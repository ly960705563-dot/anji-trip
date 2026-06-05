import { useState } from 'react'
import { Mic, Square, Sparkles, Loader2 } from 'lucide-react'

export interface ParsedData {
  name?: string
  nutritionist?: string
  weightBefore?: string
  weightAfter?: string
  fatBefore?: string
  fatAfter?: string
  diseaseTags?: string[]
  customTags?: string[]
  description?: string
}

interface VoiceRecorderProps {
  onParsed: (data: ParsedData) => void
}

export default function VoiceRecorder({ onParsed }: VoiceRecorderProps) {
  const [isRecording, setIsRecording] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [status, setStatus] = useState('准备就绪...')

  const handleClick = () => {
    if (isProcessing) return

    if (!isRecording) {
      setIsRecording(true)
      setStatus('小诺助理正在聆听中...')
    } else {
      setIsRecording(false)
      setIsProcessing(true)
      setStatus('AI 正在深度分析语音内容...')

      setTimeout(() => {
        const parsed: ParsedData = {
          name: '张女士',
          nutritionist: '邵培培',
          weightBefore: '70',
          weightAfter: '55',
          fatBefore: '32',
          fatAfter: '24',
          diseaseTags: ['PCOS', '胰岛素抵抗'],
          customTags: ['高执行力', '天鹅颈重塑', '圆肩矫正'],
          description: '客户张女士，35岁，因PCOS（多囊卵巢综合征）合并胰岛素抵抗导致顽固型肥胖，初始体重70kg，体脂率32%。经邵培培营养师3个月专业干预，成功减重15kg，体脂率降至24%。期间严格执行饮食计划，配合每周4次有氧运动，情绪稳定，执行力强。',
        }
        onParsed(parsed)
        setIsProcessing(false)
        setStatus('识别完成！已为您自动填充表单')
      }, 2500)
    }
  }

  return (
    <div className="relative">
      <div className="flex items-center gap-6">
        <button
          onClick={handleClick}
          disabled={isProcessing}
          className={`
            relative w-20 h-20 rounded-full flex items-center justify-center shadow-2xl
            transition-all duration-500 focus:outline-none active:scale-90
            ${isProcessing
              ? 'bg-slate-400 cursor-not-allowed'
              : isRecording
                ? 'bg-white text-red-500 scale-110'
                : 'bg-white/20 backdrop-blur-md text-white hover:bg-white/30'
            }
          `}
        >
          {isProcessing ? (
            <Loader2 className="w-8 h-8 animate-spin" />
          ) : isRecording ? (
            <Square className="w-8 h-8 fill-current" />
          ) : (
            <Mic className="w-8 h-8" />
          )}
          
          {isRecording && (
            <div className="absolute -inset-4 rounded-full border-2 border-white/50 animate-ping" />
          )}
        </button>

        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <div className={`w-2 h-2 rounded-full ${isRecording ? 'bg-red-400 animate-pulse' : 'bg-blue-300'}`} />
            <p className={`text-sm font-bold tracking-wide uppercase ${isRecording ? 'text-white' : 'text-blue-100'}`}>
              {isRecording ? '正在录音' : isProcessing ? 'AI 分析中' : '语音助手'}
            </p>
          </div>
          <p className="text-white text-lg font-medium leading-tight mb-1">
            {status}
          </p>
          {!isRecording && !isProcessing && (
            <p className="text-blue-200 text-xs">点击麦克风开始口述客户案例</p>
          )}
        </div>

        {isRecording && (
          <div className="flex items-end gap-1 h-8">
            {[...Array(8)].map((_, i) => (
              <div
                key={i}
                className="w-1 bg-white/80 rounded-full animate-bounce"
                style={{
                  height: `${40 + Math.random() * 60}%`,
                  animationDuration: `${0.5 + Math.random() * 0.5}s`,
                  animationDelay: `${i * 0.05}s`,
                }}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
