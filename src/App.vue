<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import ParkingDetailDialog from './components/ParkingDetailDialog.vue'
import PlayerWizard from './components/PlayerWizard.vue'
import NewsDetailPage from './components/NewsDetailPage.vue'
import SchoolDetailPage from './components/SchoolDetailPage.vue'
import ActionDetailModal from './components/ActionDetailModal.vue'
import ArrivalGuideModal from './components/ArrivalGuideModal.vue'
import EventPopupModal from './components/EventPopupModal.vue'
import HomeRecommendations from './components/HomeRecommendations.vue'
import HomeServiceGuide from './components/HomeServiceGuide.vue'
import HeroSpotlightCarousel from './components/HeroSpotlightCarousel.vue'
import PortalJourneyFlow from './components/journey/PortalJourneyFlow.vue'
import TripSheetModal from './components/journey/TripSheetModal.vue'
import MapPointDetailPage from './components/MapPointDetailPage.vue'
import ListingDetailPage from './components/ListingDetailPage.vue'
import ModuleKingKongBar from './components/ModuleKingKongBar.vue'
import OrderSuccessModal from './components/OrderSuccessModal.vue'
import PortalHeader from './components/PortalHeader.vue'
import ReservationDialog from './components/ReservationDialog.vue'
import ToastNoticeModal from './components/ToastNoticeModal.vue'
import TournamentDetailPage from './components/TournamentDetailPage.vue'
import TourneyRegistrationModal from './components/TourneyRegistrationModal.vue'
import AmenitiesModule from './modules/amenities/AmenitiesModule.vue'
import EntertainmentModule from './modules/entertainment/EntertainmentModule.vue'
import EventFilingModule from './modules/eventFiling/EventFilingModule.vue'
import FeedbackModule from './modules/feedback/FeedbackModule.vue'
import FoodModule from './modules/food/FoodModule.vue'
import FooterServices from './components/FooterServices.vue'
import ForumModule from './modules/forum/ForumModule.vue'
import OverviewModule from './modules/overview/OverviewModule.vue'
import PlayModule from './modules/play/PlayModule.vue'
import ProfileModule from './modules/profile/ProfileModule.vue'
import ShopModule from './modules/shop/ShopModule.vue'
import StayModule from './modules/stay/StayModule.vue'
import TourModule from './modules/tour/TourModule.vue'
import TrainingModule from './modules/training/TrainingModule.vue'
import TransitModule from './modules/transit/TransitModule.vue'
import { useJourneyState } from './store/journeyState'
import { usePortalStore } from './store/usePortalStore'

const { activeJourney } = useJourneyState()
const { state, initHashRouting, returnFromModulePage, players, currentAccount } = usePortalStore()
const onboarding = ref(false)

const profilePage = computed(() => state.isStandalonePage && state.activeModule === 13 && !state.activeDetail)
const eventFilingPage = computed(() => state.isStandalonePage && state.activeModule === 14 && !state.activeDetail)
const requestedAction = computed(() => state.tournamentRegistration ? 'registration' : profilePage.value ? 'profile' : null)
watch([requestedAction, () => currentAccount.value.id], ([action]) => {
  onboarding.value = Boolean(action) && !players.value.length
}, { immediate: true })

function cancelOnboarding() {
  if (state.tournamentRegistration) state.tournamentRegistration = null
  else returnFromModulePage()
}

const moduleMap = {
  1: OverviewModule,
  2: PlayModule,
  3: TourModule,
  4: FoodModule,
  5: StayModule,
  6: TransitModule,
  7: ShopModule,
  8: EntertainmentModule,
  9: TrainingModule,
  10: AmenitiesModule,
  11: FeedbackModule,
  12: ForumModule,
  13: ProfileModule,
  14: EventFilingModule,
} as const

const activeComponent = computed(() => moduleMap[state.activeModule])

onMounted(() => {
  initHashRouting()
})
</script>

<template>
  <div :class="{ 'forum-page': state.isStandalonePage && state.activeModule === 12 && !state.activeDetail }">
    <PlayerWizard v-if="onboarding" :key="currentAccount.id" :account="currentAccount.id" first :continue-label="requestedAction === 'registration' ? '继续赛事报名' : '进入个人中心'" @cancel="cancelOnboarding" @saved="onboarding = false" />
    <PortalHeader />

    <!-- 独立全屏详情页模式 -->
    <template v-if="state.activeDetail">
      <TournamentDetailPage v-if="state.activeDetail.kind === 'tournament'" :key="state.activeDetail.eventId + state.activeDetail.groupId" :selection="state.activeDetail" />
      <MapPointDetailPage v-else-if="state.activeDetail.kind === 'map-point'" :selection="state.activeDetail" />
      <NewsDetailPage v-else-if="state.activeDetail.kind === 'news'" :article-id="state.activeDetail.articleId" />
      <SchoolDetailPage v-else-if="state.activeDetail.kind === 'school'" />
      <ListingDetailPage v-else />
    </template>

    <template v-else-if="activeJourney">
      <PortalJourneyFlow :mode="activeJourney" />
    </template>

    <template v-else-if="!state.isStandalonePage">
      <div class="home-spotlight">
        <HeroSpotlightCarousel />
      </div>
      <HomeServiceGuide />

      <main id="moduleStageAnchor" class="home-recommend-stage" style="scroll-margin-top: 90px">
        <HomeRecommendations />
      </main>
    </template>

    <!-- 业务专区页面：统一频道导航 + 完整业务模块 -->
    <template v-if="state.isStandalonePage">
      <ModuleKingKongBar v-if="!state.activeDetail && !profilePage && !eventFilingPage" />
      <main v-show="!state.activeDetail" id="moduleStageAnchor" class="container stage-wrap subpage-stage" :class="{ 'forum-stage': state.activeModule === 12 }" style="scroll-margin-top: 90px">
        <KeepAlive :key="state.activeModule" include="FoodModule,PlayModule,StayModule,AmenitiesModule,TransitModule,TourModule,ShopModule,TrainingModule,FeedbackModule" :max="1">
          <component v-if="!state.activeDetail && !(profilePage && onboarding)" :is="activeComponent"
            :key="state.activeModule === 2 || state.activeModule === 9 ? state.moduleQuery : state.activeModule" />
        </KeepAlive>
      </main>
    </template>

    <FooterServices />
    <footer class="footer">
      <div class="container footer-row">
        <div class="footer-brand">
          <span class="footer-mark" aria-hidden="true" />
          <span>© 2026 <strong>京山网球</strong> · 中国网球之城 · 京山网旅公众服务平台</span>
        </div>
        <div class="footer-meta">
          <span>指导单位：京山市文化和旅游局 · 市政数局 · 市房管局 · 卫健局</span>
          <span class="footer-sep" aria-hidden="true">|</span>
          <span>运营单位：京山网球产业发展有限公司</span>
        </div>
      </div>
    </footer>

    <ParkingDetailDialog v-if="state.parkingDetailId" :lot-id="state.parkingDetailId" />
    <ActionDetailModal />
    <ArrivalGuideModal />
    <EventPopupModal />
    <TourneyRegistrationModal :enabled="!onboarding" />
    <OrderSuccessModal />
    <TripSheetModal />
    <ReservationDialog />
    <ToastNoticeModal />
  </div>
</template>
