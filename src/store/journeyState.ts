import { reactive, ref } from 'vue'

export type JourneyMode = 'match' | 'court'
export type JourneyStep = 1 | 2 | 3 | 4 | 5

export interface JourneyDraft {
  initialized: boolean
  selectedTournamentId: string
  selectedDivisionId: string
  selectedPlayerIds: string[]
  selectedVenueId: string
  selectedCourtId: string
  selectedDateIso: string
  selectedSlotKeys: string[]
  transitMode: 'rail' | 'drive'
  selectedTransitLabel: string
  selectedHotelId: string | null
  selectedRoomId: string | null
  hotelNights: number
  selectedRestaurantId: string | null
  selectedSpotId: string | null
  selectedBundleId: string | null
  createdOrderIds: string[]
}

function createEmptyDraft(): JourneyDraft {
  return {
    initialized: false,
    selectedTournamentId: '',
    selectedDivisionId: '',
    selectedPlayerIds: [],
    selectedVenueId: '',
    selectedCourtId: '',
    selectedDateIso: '',
    selectedSlotKeys: [],
    transitMode: 'rail',
    selectedTransitLabel: '高铁京山南站 + 赛事免费摆渡专线',
    selectedHotelId: null,
    selectedRoomId: null,
    hotelNights: 1,
    selectedRestaurantId: null,
    selectedSpotId: null,
    selectedBundleId: null,
    createdOrderIds: [],
  }
}

const activeJourney = ref<JourneyMode | null>(null)
const journeyStep = ref<JourneyStep>(1)
const journeyDrafts = reactive<Record<JourneyMode, JourneyDraft>>({
  match: createEmptyDraft(),
  court: createEmptyDraft(),
})

let beforeEnterHook: (() => void) | null = null

export function registerJourneyBeforeEnter(hook: () => void) {
  beforeEnterHook = hook
}

export function getJourneyModeLabel(mode: JourneyMode): string {
  return mode === 'match' ? '来京参赛流程' : '来京打球流程'
}

export function getJourneyStepLabel(mode: JourneyMode, step: JourneyStep): string {
  if (step === 1) return mode === 'match' ? '选比赛与报名' : '选球馆与时段'
  if (step === 2) return '怎么去'
  if (step === 3) return '住哪'
  if (step === 4) return '吃与玩'
  return '确认行程'
}

export function parseJourneyFromUrl(): { mode: JourneyMode; step: JourneyStep } | null {
  try {
    const params = new URLSearchParams(window.location.search)
    const rawMode = params.get('journey')
    if (rawMode !== 'match' && rawMode !== 'court') return null
    const rawStep = Number(params.get('step'))
    const step: JourneyStep =
      rawStep >= 1 && rawStep <= 5 && Number.isInteger(rawStep)
        ? (rawStep as JourneyStep)
        : 1
    return { mode: rawMode, step }
  } catch {
    return null
  }
}

export function buildJourneyUrl(mode: JourneyMode, step: JourneyStep): string {
  const url = new URL(window.location.href)
  url.hash = ''
  url.search = ''
  url.searchParams.set('journey', mode)
  url.searchParams.set('step', String(step))
  return url.toString()
}

export function syncJourneyFromLocation() {
  const parsed = parseJourneyFromUrl()
  if (parsed) {
    activeJourney.value = parsed.mode
    journeyStep.value = parsed.step
  } else {
    activeJourney.value = null
  }
}

export function clearJourneyView() {
  activeJourney.value = null
}

function updateJourneyTitle(mode: JourneyMode, step: JourneyStep) {
  document.title = `${getJourneyModeLabel(mode)} · ${getJourneyStepLabel(mode, step)} - 京山网球`
}

export function useJourneyState() {
  function openJourney(mode: JourneyMode, step: JourneyStep = 1) {
    const prevMode = activeJourney.value
    const prevStep = journeyStep.value
    const hadDetailOrModule =
      Boolean(new URLSearchParams(window.location.search).get('detail')) ||
      Boolean(new URLSearchParams(window.location.search).get('module'))

    if (prevMode === mode && prevStep === step && !hadDetailOrModule) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }

    beforeEnterHook?.()
    activeJourney.value = mode
    journeyStep.value = step

    try {
      const nextUrl = buildJourneyUrl(mode, step)
      window.history.pushState(
        {
          hasPortalPrev: true,
          journeyMode: mode,
          journeyStep: step,
          ...(prevMode ? { prevJourneyMode: prevMode, prevJourneyStep: prevStep } : {}),
        },
        '',
        nextUrl,
      )
    } catch {
      // ignore history errors
    }

    updateJourneyTitle(mode, step)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function setJourneyStep(nextStep: JourneyStep, opts?: { replace?: boolean }) {
    const mode = activeJourney.value
    if (!mode || journeyStep.value === nextStep) return
    const prevStep = journeyStep.value
    journeyStep.value = nextStep

    try {
      const nextUrl = buildJourneyUrl(mode, nextStep)
      if (opts?.replace) {
        window.history.replaceState(
          {
            ...window.history.state,
            journeyMode: mode,
            journeyStep: nextStep,
          },
          '',
          nextUrl,
        )
      } else {
        window.history.pushState(
          {
            hasPortalPrev: true,
            journeyMode: mode,
            journeyStep: nextStep,
            prevJourneyMode: mode,
            prevJourneyStep: prevStep,
          },
          '',
          nextUrl,
        )
      }
    } catch {
      // ignore history errors
    }

    updateJourneyTitle(mode, nextStep)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function prevJourneyStep() {
    const mode = activeJourney.value
    if (!mode || journeyStep.value <= 1) return
    const target = (journeyStep.value - 1) as JourneyStep
    const hist = window.history.state
    if (hist?.hasPortalPrev && hist?.prevJourneyMode === mode && hist?.prevJourneyStep === target) {
      window.history.back()
      return
    }
    setJourneyStep(target)
  }

  function returnFromJourney() {
    const mode = activeJourney.value
    if (!mode) return
    const hist = window.history.state

    // 第 2~5 步：始终返回上一步，不直接跳回首页
    if (journeyStep.value > 1) {
      if (hist?.hasPortalPrev && hist?.prevJourneyMode === mode && typeof hist?.prevJourneyStep === 'number') {
        window.history.back()
        return
      }
      setJourneyStep((journeyStep.value - 1) as JourneyStep, { replace: !hist?.hasPortalPrev })
      return
    }

    // 第 1 步：若从站内其他页面进入（首页、个人中心等），退回进入前页面
    if (hist?.hasPortalPrev) {
      window.history.back()
      return
    }

    closeJourney()
  }

  function closeJourney(opts?: { silentHistory?: boolean }) {
    if (!activeJourney.value) return
    activeJourney.value = null
    if (!opts?.silentHistory) {
      try {
        const url = new URL(window.location.href)
        if (url.searchParams.has('journey') || url.searchParams.has('step')) {
          url.searchParams.delete('journey')
          url.searchParams.delete('step')
          url.searchParams.delete('detail')
          window.history.pushState({ hasPortalPrev: true, moduleId: 1 }, '', url.toString())
        }
      } catch {
        // ignore history errors
      }
      document.title = '京山网球 · 中国网球之城'
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  return {
    activeJourney,
    journeyStep,
    journeyDrafts,
    openJourney,
    setJourneyStep,
    prevJourneyStep,
    returnFromJourney,
    closeJourney,
  }
}
