import { useAppStore } from '@/store/useAppStore'
import { Info } from 'lucide-react'

export default function ImageSlider() {
  const sliderValue = useAppStore((state) => state.sliderValue)
  const setSliderValue = useAppStore((state) => state.setSliderValue)

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex flex-col items-center">
      <h2 className="text-lg font-semibold mb-4 w-full text-left text-slate-700">
        1. 体态变化分析 (Before & After)
      </h2>

      <div className="slider-container">
        <img
          src="https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?q=80&w=800&auto=format&fit=crop"
          className="slider-img slider-img-before"
          alt="Before"
        />
        <img
          src="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=800&auto=format&fit=crop"
          className="slider-img slider-img-after"
          alt="After"
          style={{ clipPath: `polygon(${sliderValue}% 0, 100% 0, 100% 100%, ${sliderValue}% 100%)` }}
        />
        <div className="slider-line" style={{ left: `${sliderValue}%` }}>
          <div className="slider-button">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="m9 18 6-6-6-6" />
              <path d="m15 18-6-6 6-6" />
            </svg>
          </div>
        </div>
        <input
          type="range"
          min="0"
          max="100"
          value={sliderValue}
          className="slider-range"
          onChange={(e) => setSliderValue(Number(e.target.value))}
        />
      </div>
      <p className="text-xs text-slate-400 mt-3 flex items-center gap-1">
        <Info className="w-3 h-3" />
        左右拖动滑块查看体态对比，AI 将自动提取结构性变化。
      </p>
    </div>
  )
}
