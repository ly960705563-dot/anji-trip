import { create } from 'zustand'

interface AppState {
  isRecording: boolean
  isLoading: boolean
  showResult: boolean
  sliderValue: number
  setIsRecording: (value: boolean) => void
  setIsLoading: (value: boolean) => void
  setShowResult: (value: boolean) => void
  setSliderValue: (value: number) => void
  startProcessing: () => void
}

export const useAppStore = create<AppState>((set) => ({
  isRecording: false,
  isLoading: false,
  showResult: false,
  sliderValue: 50,
  setIsRecording: (value) => set({ isRecording: value }),
  setIsLoading: (value) => set({ isLoading: value }),
  setShowResult: (value) => set({ showResult: value }),
  setSliderValue: (value) => set({ sliderValue: value }),
  startProcessing: () => {
    set({ isRecording: false, isLoading: true, showResult: false })
    setTimeout(() => {
      set({ isLoading: false, showResult: true })
    }, 2500)
  },
}))
