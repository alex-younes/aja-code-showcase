declare module 'stats.js' {
  interface Stats {
    dom: HTMLDivElement
    showPanel(id: number): void
    begin(): void
    end(): void
    update(): void
  }
  const StatsConstructor: {
    new (): Stats
  }
  export default StatsConstructor
}
