import { create } from 'zustand'

interface WavesState {
  homeActive: boolean
  setHomeActive: (active: boolean) => void
}

export const useWavesStore = create<WavesState>((set) => ({
  homeActive: false,
  setHomeActive: (active) => set({ homeActive: active })
}))


