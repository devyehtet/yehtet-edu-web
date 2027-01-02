import React, { useState, useEffect, useRef } from 'react';
import { createClient, type User } from '@supabase/supabase-js';
import { createStudentSession, studentAuthOptions } from './studentSession';
import { motion } from 'framer-motion';
import { trackCourseEvent, trackPublicPage } from './marketingTracking';
import { readAuthenticatedPayment } from './authenticatedPayment';
import { getPublishedVideoUpdate, googleAdsEcosystemVideoUrl, googleAdsKeywordResearchVideoUrl } from './lessonVideoUpdates';
import { getEnrollmentTransport, getPaymentSlipError, paymentSlipAccept, submitEnrollmentRequest } from './enrollmentSubmission';
import FullStackRegistrationPage from './FullStackRegistrationPage';
import { fullStackCourse } from './fullStackRegistration';
import StudentCourseShelf from './StudentCourseShelf';
import { fullStackCurriculum, fullStackSkills } from './fullStackCurriculum';
import { fullStackOrientation, getLoomEmbedUrl, isSelfReportedOrientation } from './fullStackOrientation';
import { enrollmentPhoneCountries, formatEnrollmentPhone, getEnrollmentPhoneCountry, isValidEnrollmentName, isValidEnrollmentPhone } from './enrollmentContact';
import {
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  BarChart3,
  BookOpen,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ClipboardCheck,
  CreditCard,
  Download,
  ExternalLink,
  GraduationCap,
  Landmark,
  LayoutDashboard,
  ListFilter,
  Lock,
  MessageCircle,
  Mic,
  Pencil,
  PlayCircle,
  Plus,
  Radio,
  ScreenShare,
  Search,
  Send,
  Settings,
  ShieldCheck,
  Smartphone,
  Trash2,
  UploadCloud,
  Users,
  Video,
  X,
} from 'lucide-react';

// =====================================================================
// Types & routing
// =====================================================================

type PageName =
  | 'Home'
  | 'Courses'
  | 'Teaching Method'
  | 'Growth Resources'
  | 'Learning Path'
  | 'Course Detail'
  | 'Full Stack Registration'
  | 'Admin Panel'
  | 'Student Dashboard'
  | 'Lesson Player'
  | 'Quiz'
  | 'Assignments'
  | 'Resources'
  | 'Live Meeting'
  | 'Reports'
  | 'Login';

type IconType = React.ComponentType<{ className?: string }>;
type NavItem = { label: string; target: PageName };

type Student = {
  id: string;
  name: string;
  email: string;
  phone?: string;
  password?: string;
  authProvider?: 'supabase';
  tuitionPayment?: TuitionPaymentRecord;
  course: string;
  courses?: string[];
  progress: number;
  status: 'Active' | 'Pending';
  lastActive: string;
  joined: string;
  assignments: string;
  quizScore: string;
};
type TuitionPaymentRecord = {
  id: string;
  studentId: string;
  studentName: string;
  studentEmail: string;
  course: string;
  tuitionFee: number;
  paidAmount: number;
  paidDate: string;
  note?: string;
};

type Role = 'admin' | 'student' | null;
type LoginRequest = { role: 'admin' | 'student'; username: string; password: string };
type LoginResult = { ok: boolean; message?: string };
type MeetingDay = 'Saturday' | 'Sunday';
type MeetingScheduleDay = MeetingDay | 'Instant';
type RecordingAccess = 'Admin only' | 'Students after class' | 'Private';
type LiveClassMeeting = {
  id: string;
  title: string;
  day: MeetingScheduleDay;
  startTime: string;
  endTime: string;
  host: string;
  recordingAccess: RecordingAccess;
  isInstant?: boolean;
};
type LearningProgress = {
  completedLessonIds: string[];
  currentLessonId: string;
  watchProgressByLessonId: Record<string, number>;
};
type StudentProgressById = Record<string, LearningProgress>;
type LessonRecord = {
  videoRevision?: string;
  id: string;
  courseTitle: string;
  title: string;
  moduleTitle: string;
  moduleName: string;
  moduleIndex: number;
  lessonIndex: number;
  globalIndex: number;
  duration: string;
  outcome: string;
  practice: string;
  resource: string;
  resourceUrl?: string;
  videoUrl: string;
  requiredWatchPercentage: number;
};
type CourseModule = {
  title: string;
  name: string;
  status: 'Completed' | 'In progress' | 'Locked';
  progress: number;
  lessons: string[];
};
type CourseCardRecord = {
  title: string;
  level: string;
  lessons: string;
  modules: string;
};
type CourseVisualRecord = {
  imageUrl: string;
  imageAlt: string;
  badge: string;
};
type CourseDetailConfig = {
  title: string;
  description: string;
  modules: CourseModule[];
  metrics: Array<{ icon: IconType; label: string; value: string; detail: string }>;
};
type UrlRouteState = {
  page: PageName;
  courseTitle?: string;
  enrollmentOpen: boolean;
};
type EnrollmentFormValues = {
  course: string;
  name: string;
  email: string;
  phoneCountry: string;
  phone: string;
  contactPreference: string;
  paymentStatus: string;
  paymentPlan: string;
  paymentAccount: string;
  paymentSlipStatus: string;
  paymentReference: string;
  note: string;
};
type EnrollmentPaymentAccount = {
  key: string;
  region: string;
  title: string;
  bank: string;
  name: string;
  accountLabel: string;
  accountNumber: string;
  helper: string;
  icon: IconType;
};
type EnrollmentChoiceOption = {
  value: string;
  title: string;
  detail: string;
};
type LessonComment = {
  id: string;
  lessonId: string;
  studentId: string;
  studentName: string;
  text: string;
  createdAt: number;
};
type CommentMutationHandlers = {
  onUpdateComment: (commentId: string, text: string) => void;
  onDeleteComment: (commentId: string) => void;
};

const pageSlugs: Record<PageName, string> = {
  Home: '',
  Courses: 'courses',
  'Teaching Method': 'teaching-method',
  'Growth Resources': 'marketing-resources',
  'Learning Path': 'learning-path',
  'Course Detail': 'course-detail',
  'Full Stack Registration': 'register/full-stack-digital-marketer',
  'Admin Panel': 'admin',
  'Student Dashboard': 'dashboard',
  'Lesson Player': 'lessons',
  Quiz: 'quiz',
  Assignments: 'assignments',
  Resources: 'resources',
  'Live Meeting': 'live',
  Reports: 'reports',
  Login: 'login',
};

const slugToPage: Record<string, PageName> = Object.entries(pageSlugs).reduce(
  (acc, [page, slug]) => {
    acc[slug] = page as PageName;
    return acc;
  },
  {} as Record<string, PageName>,
);

const pageToPath = (page: PageName) => {
  const slug = pageSlugs[page];
  return slug ? `/${slug}` : '/';
};

const readUrlPage = (): PageName => {
  if (typeof window === 'undefined') return 'Home';
  const legacyHashSlug = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  const raw = legacyHashSlug || window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  return (slugToPage[raw] as PageName) || 'Home';
};

function getPathSegments() {
  if (typeof window === 'undefined') return [];
  const legacyHashSlug = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  const raw = legacyHashSlug || window.location.pathname;
  return raw
    .replace(/^\/+|\/+$/g, '')
    .toLowerCase()
    .split('/')
    .filter(Boolean);
}

const publicNavItems: NavItem[] = [
  { label: 'Home', target: 'Home' },
  { label: 'Courses', target: 'Courses' },
  { label: 'Teaching', target: 'Teaching Method' },
  { label: 'Resources', target: 'Growth Resources' },
  { label: 'Learning Path', target: 'Learning Path' },
];

const studentNavItems: NavItem[] = [
  { label: 'Dashboard', target: 'Student Dashboard' },
  { label: 'Courses', target: 'Courses' },
  { label: 'Lessons', target: 'Lesson Player' },
  { label: 'Assignments', target: 'Assignments' },
  { label: 'Resources', target: 'Resources' },
  { label: 'Live Class', target: 'Live Meeting' },
];

const adminNavItems: NavItem[] = [
  { label: 'Admin Panel', target: 'Admin Panel' },
  { label: 'Reports', target: 'Reports' },
];

const protectedPages: PageName[] = [
  'Student Dashboard',
  'Lesson Player',
  'Quiz',
  'Assignments',
  'Resources',
  'Live Meeting',
  'Reports',
  'Admin Panel',
];

const adminOnlyPages: PageName[] = ['Admin Panel', 'Reports'];

const appEnv = import.meta.env as unknown as Record<string, string | undefined>;

function getEnvSetting(...keys: string[]) {
  return keys.map((key) => appEnv[key]?.trim()).find(Boolean) || '';
}

function isLocalDevelopmentHost() {
  if (typeof window === 'undefined') return false;
  return ['localhost', '127.0.0.1', '::1'].includes(window.location.hostname);
}

const serverAuthCredentials = {
  admin: {
    username: (getEnvSetting('VITE_ADMIN_USERNAME') || (isLocalDevelopmentHost() ? 'info@yehtet.com' : '')).toLowerCase(),
    password: getEnvSetting('VITE_ADMIN_PASSWORD') || (isLocalDevelopmentHost() ? '1234567890' : ''),
  },
};

const defaultStudentPassword = getEnvSetting('VITE_STUDENT_DEFAULT_PASSWORD') || (isLocalDevelopmentHost() ? 'yehtet3Du' : '');
const loginAttemptStorageKey = 'ye-htet-login-attempts';
const maxLoginAttempts = 5;
const loginLockMs = 15 * 60 * 1000;
const sessionTimeoutMs = 2 * 60 * 60 * 1000;
const maxLessonCommentLength = 800;

const meetingStorageKey = 'ye-htet-live-class-meetings';
const learningStorageKey = 'ye-htet-digital-marketing-progress';
const studentProgressStorageKey = 'ye-htet-digital-marketing-progress-by-student';
const lessonStorageKey = 'ye-htet-digital-marketing-lessons';
const studentStorageKey = 'ye-htet-digital-marketing-students';
const tuitionPaymentStorageKey = 'ye-htet-digital-marketing-tuition-payments';
const lessonCommentStorageKey = 'ye-htet-digital-marketing-lesson-comments';
const deletedLessonCommentStorageKey = 'ye-htet-digital-marketing-deleted-lesson-comments';
const firstLessonVideoUrl = 'https://vimeo.com/1195114426?fl=pl&fe=sh';
const firstLessonDuration = '2.11 min';
const secondLessonVideoUrl = 'https://vimeo.com/1195115453?share=copy&fl=sv&fe=ci';
const whyDigitalMarketingVideoUrl = 'https://vimeo.com/1200543349?fl=ip&fe=ec';
const traditionalVsDigitalVideoUrl = 'https://vimeo.com/1200545080?fl=ip&fe=ec';
const digitalMarketingEcosystemVideoUrl = 'https://vimeo.com/1200546085?fl=ip&fe=ec';
const marketingFunnelBasicsVideoUrl = 'https://vimeo.com/1201042718?share=copy&fl=sv&fe=ci';
const keyDigitalMarketingMetricsVideoUrl = 'https://vimeo.com/1201047277?share=copy&fl=sv&fe=ci';
const ecosystemMapTemplateTitle = 'Digital Marketing Ecosystem Map Template';
const ecosystemMapTemplateVideoUrl = 'https://vimeo.com/1201236025?share=copy&fl=sv&fe=ci';
const ecosystemMapTemplatePartTwoTitle = 'Digital Marketing Ecosystem Map Template (Part - 2)';
const ecosystemMapTemplatePartTwoVideoUrl = 'https://vimeo.com/1201511142?share=copy&fl=sv&fe=ci';
const ecosystemMapTemplateResourceUrl = 'https://docs.google.com/spreadsheets/d/15xlkz9C2_WcPAtvmewHaaZkxeHNXjCb636ywovCOP08/edit?gid=597559664#gid=597559664';
const marketingFunnelFrameworkPartOneTitle = 'Marketing Funnel Framework l Template (Part-1)';
const marketingFunnelFrameworkPartOneVideoUrl = 'https://vimeo.com/1201560354?share=copy&fl=sv&fe=ci';
const marketingFunnelFrameworkPartOneResourceUrl = 'https://docs.google.com/spreadsheets/d/15b7jVEagkjRTopsz5BU0LBIMV5px-EBJBbejlB2ho78/edit?gid=478517468#gid=478517468';
const marketingFunnelFrameworkPartTwoTitle = 'Marketing Funnel Framework l Template (Part-2)';
const marketingFunnelFrameworkPartTwoVideoUrl = 'https://vimeo.com/1201900568?share=copy&fl=sv&fe=ci';
const understandingCustomerPsychologyVideoUrl = 'https://vimeo.com/1202908271?share=copy&fl=sv&fe=ci';
const contentSocialMediaStrategyVideoUrl = 'https://vimeo.com/1203916268?share=copy&fl=sv&fe=ci';
const organicSocialMediaStrategyVideoUrl = 'https://vimeo.com/1204279505?share=copy&fl=sv&fe=ci';
const socialMediaAlgorithmsVideoUrl = 'https://vimeo.com/1204621767?share=copy&fl=sv&fe=ci';
const introductionToMetaAdsVideoUrl = 'https://vimeo.com/1204870302?share=copy&fl=sv&fe=ci';
const metaAdsObjectivesVideoUrl = 'https://vimeo.com/1206212829?share=copy&fl=sv&fe=ci';
const digitalMarketingFunnelStudyNotesVideoUrl = 'https://vimeo.com/1206540165?share=copy&fl=sv&fe=ci';
const metaAdsCampaignStructureVideoUrl = 'https://vimeo.com/1207845244?share=copy&fl=sv&fe=ci';
const campaignBudgetOptimizationVideoUrl = 'https://vimeo.com/1211967521?share=copy&fl=sv&fe=ci';
const learningPhaseCampaignPerformanceVideoUrl = 'https://vimeo.com/1212277196?share=copy&fl=sv&fe=ci';
const estimatedAdRecallLiftVideoUrl = 'https://vimeo.com/1213680870?share=copy&fl=sv&fe=ci';
const createMetaBusinessSuiteAdAccountVideoUrl = 'https://vimeo.com/1213885142?share=copy&fl=sv&fe=ci';
const metaSaveAudienceCreateVideoUrl = 'https://vimeo.com/1217918769?share=copy&fl=sv&fe=ci';
const metaAwarenessCampaignVideoUrl = 'https://vimeo.com/1217941282?share=copy&fl=sv&fe=ci';
const webDevelopingMetaPixelInstallVideoUrl = 'https://vimeo.com/1218834233?share=copy&fl=sv&fe=ci';
const webDevelopingMetaPixelInstallResourceUrl = 'https://drive.google.com/file/d/1EUScXpBgjTJuutqK-5uNkGedK3_cZ9i7/view?usp=sharing';
const metaTrafficObjectiveVideoUrl = 'https://vimeo.com/1218857834?share=copy&fl=sv&fe=ci';
const metaEngagementObjectiveVideoUrl = 'https://vimeo.com/1225709314?share=copy&fl=sv&fe=ci';
const metaLeadObjectiveVideoUrl = 'https://vimeo.com/1226057410?share=copy&fl=sv&fe=ci';
const metaAppPromotionObjectiveVideoUrl = 'https://vimeo.com/1226230774?share=copy&fl=sv&fe=ci';
const metaSaleObjectiveVideoUrl = 'https://vimeo.com/1226413762?share=copy&fl=sv&fe=ci';
const mediaPlanningBuyingCourseIntroductionVideoUrl = 'https://vimeo.com/1227469361?share=copy&fl=sv&fe=ci';
const mediaPlanningBuyingLearningScheduleVideoUrl = 'https://vimeo.com/1227473013';
const mediaPlanningBuyingRoadmapVideoUrl = 'https://vimeo.com/1227476188';
const mediaPlanningBuyingFoundationVideoUrl = 'https://vimeo.com/1229234923?share=copy&fl=sv&fe=ci';
const mediaPlanningBuyingFunnelVideoUrl = 'https://vimeo.com/1229236174?share=copy&fl=sv&fe=ci';
const mediaPlanningBuyingClientBriefVideoUrl = 'https://vimeo.com/1230629707?share=copy&fl=sv&fe=ci';
const mediaPlanningBuyingAudienceStrategyJourneyVideoUrl = 'https://vimeo.com/1232809385?share=copy&fl=sv&fe=ci';
const mediaPlanningBuyingTargetAudienceFoundationVideoUrl = 'https://vimeo.com/1232809669?share=copy&fl=sv&fe=ci';
const mediaPlanningBuyingCustomerJourneyVideoUrl = 'https://vimeo.com/1235969665?share=copy&fl=sv&fe=ci';
const mediaPlanningBuyingCustomerJourneyResourceUrl = 'https://docs.google.com/spreadsheets/d/11ELMUqX1yvsHiahhm0FBq7ccoLB2UGQ8Ziklf2OefBE/edit?usp=sharing';
const mediaPlanningBuyingClientBriefResourceUrl = 'https://docs.google.com/document/d/1cFEkbqW1vdKaDo9o90f5plnLvu4c6HZACi2i3H3S9Nc/edit?usp=sharing';
const sampleLessonVideoUrl = 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4';
const defaultLessonVideoUrls = [
  firstLessonVideoUrl,
  secondLessonVideoUrl,
  whyDigitalMarketingVideoUrl,
  traditionalVsDigitalVideoUrl,
  digitalMarketingEcosystemVideoUrl,
  marketingFunnelBasicsVideoUrl,
  keyDigitalMarketingMetricsVideoUrl,
  ecosystemMapTemplateVideoUrl,
  ecosystemMapTemplatePartTwoVideoUrl,
  marketingFunnelFrameworkPartOneVideoUrl,
  marketingFunnelFrameworkPartTwoVideoUrl,
  understandingCustomerPsychologyVideoUrl,
  contentSocialMediaStrategyVideoUrl,
  organicSocialMediaStrategyVideoUrl,
  socialMediaAlgorithmsVideoUrl,
  introductionToMetaAdsVideoUrl,
  metaAdsObjectivesVideoUrl,
  digitalMarketingFunnelStudyNotesVideoUrl,
  metaAdsCampaignStructureVideoUrl,
  campaignBudgetOptimizationVideoUrl,
  learningPhaseCampaignPerformanceVideoUrl,
  estimatedAdRecallLiftVideoUrl,
  createMetaBusinessSuiteAdAccountVideoUrl,
  metaSaveAudienceCreateVideoUrl,
  metaAwarenessCampaignVideoUrl,
  webDevelopingMetaPixelInstallVideoUrl,
  metaTrafficObjectiveVideoUrl,
  metaEngagementObjectiveVideoUrl,
  metaLeadObjectiveVideoUrl,
  metaAppPromotionObjectiveVideoUrl,
  metaSaleObjectiveVideoUrl,
];
const mediaPlanningBuyingVideoUrls = [
  mediaPlanningBuyingCourseIntroductionVideoUrl,
  mediaPlanningBuyingLearningScheduleVideoUrl,
  mediaPlanningBuyingRoadmapVideoUrl,
  mediaPlanningBuyingFoundationVideoUrl,
  mediaPlanningBuyingFunnelVideoUrl,
  mediaPlanningBuyingClientBriefVideoUrl,
  mediaPlanningBuyingAudienceStrategyJourneyVideoUrl,
  mediaPlanningBuyingTargetAudienceFoundationVideoUrl,
  mediaPlanningBuyingCustomerJourneyVideoUrl,
];

function isStaleMediaPlanningBuyingCourseIntroductionVideoUrl(value: string | undefined) {
  const normalized = normalizeLessonVideoUrl(value);
  return normalized === sampleLessonVideoUrl || normalized.includes('1195114426');
}

const weeklyMeetingDays: MeetingDay[] = ['Saturday', 'Sunday'];
const meetingScheduleDays: MeetingScheduleDay[] = ['Saturday', 'Sunday', 'Instant'];
const recordingAccessOptions: RecordingAccess[] = ['Students after class', 'Admin only', 'Private'];

const defaultLiveMeetings: LiveClassMeeting[] = [
  {
    id: 'weekly-saturday',
    title: 'Digital Marketing Live Class',
    day: 'Saturday',
    startTime: '19:00',
    endTime: '20:30',
    host: 'Ye Htet',
    recordingAccess: 'Students after class',
  },
  {
    id: 'weekly-sunday',
    title: 'Campaign Practice Live Class',
    day: 'Sunday',
    startTime: '19:00',
    endTime: '20:30',
    host: 'Ye Htet',
    recordingAccess: 'Students after class',
  },
];

function isLiveClassMeeting(value: unknown): value is LiveClassMeeting {
  const meeting = value as LiveClassMeeting;
  return (
    typeof meeting?.id === 'string'
    && typeof meeting.title === 'string'
    && meetingScheduleDays.includes(meeting.day)
    && typeof meeting.startTime === 'string'
    && typeof meeting.endTime === 'string'
    && typeof meeting.host === 'string'
    && recordingAccessOptions.includes(meeting.recordingAccess)
  );
}

function normalizeStoredMeetings(value: unknown): LiveClassMeeting[] {
  return Array.isArray(value) && value.length > 0 && value.every(isLiveClassMeeting) ? value : defaultLiveMeetings;
}

function readStoredMeetings(): LiveClassMeeting[] {
  if (typeof window === 'undefined') return defaultLiveMeetings;
  try {
    const stored = window.localStorage.getItem(meetingStorageKey);
    if (!stored) return defaultLiveMeetings;
    return normalizeStoredMeetings(JSON.parse(stored));
  } catch {
    return defaultLiveMeetings;
  }
}

function formatMeetingWindow(meeting: LiveClassMeeting) {
  if (meeting.isInstant) return 'Open now';
  return `Every ${meeting.day} · ${meeting.startTime} – ${meeting.endTime}`;
}

function formatLocalTime(date: Date) {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function slugifyRoomPart(value: string) {
  return value
    .trim()
    .replace(/[^a-z0-9]+/gi, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72) || 'LiveClass';
}

function getJitsiRoomName(meeting: LiveClassMeeting) {
  return `YeHtetDigitalEdu-${slugifyRoomPart(meeting.id)}`;
}

function getJitsiMeetingUrl(meeting: LiveClassMeeting) {
  const params = new URLSearchParams({
    'config.prejoinConfig.enabled': 'true',
    'config.startWithAudioMuted': 'false',
    'config.startWithVideoMuted': 'false',
    'config.disableDeepLinking': 'true',
  });
  return `https://meet.jit.si/${encodeURIComponent(getJitsiRoomName(meeting))}#${params.toString()}`;
}

// =====================================================================
// Static data
// =====================================================================

const defaultCourseTitle = 'Digital Marketing Beginner to Professional';
const defaultCourseTuitionFee = 620000;
const mediaPlanningBuyingCourseTitle = 'Digital Media Planning & Buying';
const mediaPlanningBuyingTuitionFee = 650000;
const capstoneSupportCourseTitle = 'Campaign Portfolio & Capstone Support';

const digitalMarketingLessons = [
  'Digital Marketing: Beginner to Professional',
  'Course Overview: What You Will Learn',
  'Why Digital Marketing Matters Today',
  'Traditional Marketing vs Digital Marketing',
  'The Digital Marketing Ecosystem',
  'Marketing Funnel Basics',
  'Key Digital Marketing Metrics',
  ecosystemMapTemplateTitle,
  ecosystemMapTemplatePartTwoTitle,
  marketingFunnelFrameworkPartOneTitle,
  marketingFunnelFrameworkPartTwoTitle,
  'Understanding Customer Psychology',
  'Content Strategy Basics',
  'Organic Social Media Strategy',
  'How Social Media Algorithms Work',
  'Introduction to Meta Ads',
  'Meta Ads Objectives and Business Goals',
  'Digital Marketing Funnel Study Notes',
  'Meta Ads Campaign Structure',
  'Campaign Budget Optimization Explained',
  'Learning Phase and Campaign Performance',
  'Estimated Ad Recall Lift Explained',
  'Create a Meta Business Suite & Ad Account',
  'Meta - Save Audience Create',
  'Meta - Awareness Campaign',
  'Web Developing & Meta Pixel Install',
  'Meta - Traffic Objective',
  'Meta - Engagement Objective',
  'Meta - Lead Objective',
  'Meta - App Promotion Objective',
  'Meta - Sale Objective',
  'Meta Ads Budget and Bidding Strategies',
  'The Google Ads Ecosystem',
  'Google Ads Keyword Research & Planning',
  'Search Intent and Keyword Strategy',
  'Google Ads Basics: Your Digital Storefront',
  'Performance Max: AI-Powered Campaigns',
  'SEO Fundamentals',
  'SEO vs SEM: Organic and Paid Search',
  'Analytics and Data-Driven Decision Making',
  'GA4 Basics: Your Marketing Command Center',
  'Tracking and Pixel Fundamentals',
  'Full-Funnel Budget Allocation Strategy',
  'Advanced Optimization Beyond A/B Testing',
  'The Optimization Stack That Scales',
  'Cross-Platform Marketing Strategy',
  'Platform Integration and 360 Customer View',
  'Digital Marketing Career Paths',
  'Specialized Digital Marketing Career Trajectories',
  'Capstone Project: Portfolio Masterpiece',
  'Building Your Marketing Portfolio',
  'Your Digital Marketing Future Starts Now',
  'Your Future is Digital, Strategic, and Yours',
];

const modules: CourseModule[] = [
  { title: 'Module 01', name: 'Digital Marketing Foundation', status: 'Completed' as const, progress: 100, lessons: digitalMarketingLessons.slice(0, 12) },
  { title: 'Module 02', name: 'Content & Social Media Strategy', status: 'In progress' as const, progress: 65, lessons: digitalMarketingLessons.slice(12, 18) },
  { title: 'Module 03', name: 'Meta Ads Strategy & Campaign Setup', status: 'Locked' as const, progress: 0, lessons: digitalMarketingLessons.slice(18, 32) },
  { title: 'Module 04', name: 'TikTok, Google Ads, SEO & Analytics', status: 'Locked' as const, progress: 0, lessons: digitalMarketingLessons.slice(32, 43) },
  { title: 'Module 05', name: 'Optimization, Career Path & Capstone', status: 'Locked' as const, progress: 0, lessons: digitalMarketingLessons.slice(43, 53) },
];

const mediaPlanningBuyingModules: CourseModule[] = [
  {
    title: 'Course Introduction',
    name: 'Course Introduction',
    status: 'Completed',
    progress: 100,
    lessons: [
      'Course Introduction',
      'Course Structure & Learning Schedule',
      '8-Week Learning Roadmap',
    ],
  },
  {
    title: 'Module 01',
    name: 'Media Planning & Buying Foundation',
    status: 'In progress',
    progress: 20,
    lessons: [
      'Media Planning နဲ့ Media Buying',
      'Digital Marketing Funnel',
      'Client Brief & Campaign Planning',
      'Audience Strategy and Customer Journey',
    ],
  },
  {
    title: 'Module 02',
    name: 'Audience Strategy & Customer Journey',
    status: 'Locked',
    progress: 0,
    lessons: [
      'Target Audience Foundation',
      'Customer Journey and Persona Building',
      'Platform-Based Audience Behavior',
      'Assignment: Audience Strategy Sheet',
    ],
  },
  {
    title: 'Module 03',
    name: 'Budget Planning & KPI Forecasting',
    status: 'Locked',
    progress: 0,
    lessons: [
      'Budget Planning Foundation',
      'Platform Budget Allocation',
      'Testing နဲ့ Scaling Budgets',
      'KPI & Forecasting Foundation',
      'Budget Pacing & Performance',
      'Assignment: Budget and KPI Forecast',
    ],
  },
  {
    title: 'Module 04',
    name: 'Meta Ads Foundation',
    status: 'Locked',
    progress: 0,
    lessons: [
      'Meta Campaign Structure',
      'Meta Campaign Objectives',
      'Meta Audience Targeting',
      'Meta Pixel၊ CAPI နဲ့ Standard Events',
      'ABO နဲ့ CBO',
      'Meta Placements နဲ့ Ad Formats',
    ],
  },
  {
    title: 'Module 05',
    name: 'Meta Campaign Objectives',
    status: 'Locked',
    progress: 0,
    lessons: [
      'Awareness Campaign',
      'Traffic Campaign',
      'Engagement Campaign',
      'Leads Campaign',
      'App Promotion Campaign',
      'Sales Campaign',
      'Conversion Locations & Optimization Goals',
      'Legacy Objectives နဲ့ ODAX 6',
    ],
  },
  {
    title: 'Module 06',
    name: 'Google Ads Foundation',
    status: 'Locked',
    progress: 0,
    lessons: [
      'Google Ads Account Structure',
      'Google Campaign Types',
      'Keyword Planning & Match Types',
      'Search Intent & Negative Keywords',
      'Responsive Search Ads',
      'Quality Score၊ Remarketing နဲ့ Tracking',
    ],
  },
  {
    title: 'Module 07',
    name: 'Google Campaign Objectives',
    status: 'Locked',
    progress: 0,
    lessons: [
      'Sales Campaign',
      'Leads Campaign',
      'Website Traffic Campaign',
      'Product & Brand Consideration',
      'Brand Awareness & Reach',
      'App Promotion Campaign',
      'Local Store Visits & Promotions',
      'Objective & Campaign Type Mapping',
    ],
  },
  {
    title: 'Module 08',
    name: 'TikTok Ads Foundation',
    status: 'Locked',
    progress: 0,
    lessons: [
      'TikTok Campaign Structure',
      'TikTok နဲ့ Meta Ads ကွာခြားချက်',
      'TikTok Audience Targeting',
      'TikTok Pixel၊ Events API နဲ့ Spark Ads',
      'TikTok Creative Structure',
      'TikTok Ad Formats',
    ],
  },
  {
    title: 'Module 09',
    name: 'TikTok Campaign Objectives',
    status: 'Locked',
    progress: 0,
    lessons: [
      'Reach Campaign',
      'Traffic Campaign',
      'Video Views Campaign',
      'Community Interaction Campaign',
      'Product Sales Campaign',
      'Website Conversions Campaign',
      'Lead Generation Campaign',
      'App Promotion Campaign',
      'Funnel & Objective Mapping',
    ],
  },
  {
    title: 'Module 10',
    name: 'Testing, Creative & Optimization',
    status: 'Locked',
    progress: 0,
    lessons: [
      'Campaign Testing Framework',
      'A/B Testing Process',
      'Creative Strategy for Media Buyers',
      'Campaign Problem Diagnosis',
      'Kill၊ Keep နဲ့ Scale Framework',
    ],
  },
  {
    title: 'Module 11',
    name: 'Reporting & Final Media Plan',
    status: 'Locked',
    progress: 0,
    lessons: [
      'Reporting & Client Communication',
      'Reporting Cadence & Key Metrics',
      'Full Media Plan Development',
      'Final Project & Presentation',
      'Media Planning & Buying Tools',
      'Marketing Glossary',
      'Frequently Asked Questions',
      'Course Outcomes',
    ],
  },
];

const capstoneSupportModules: CourseModule[] = [
  {
    title: 'Capstone',
    name: 'Portfolio Project Support',
    status: 'Locked',
    progress: 0,
    lessons: [
      'Choose one campaign project',
      'Prepare campaign objective and media plan',
      'Build creative direction and reporting outline',
      'Present a portfolio-ready case study',
    ],
  },
];

// Public curriculum only; videos are published separately in the lesson catalog.
const fullStackModules: CourseModule[] = [{
  title: 'Getting Started', name: 'Course orientation', status: 'Locked', progress: 0,
  lessons: fullStackOrientation.map((lesson) => lesson.title),
}, ...fullStackCurriculum.map((level) => ({
  title: `Level ${level.level}`, name: level.name, status: 'Locked', progress: 0,
  lessons: level.lessons.map((lesson) => lesson.title),
} as CourseModule))];

const getCourseLessonCount = (courseModules: CourseModule[]) => courseModules.reduce((total, module) => total + module.lessons.length, 0);
const mediaPlanningBuyingLessonCount = getCourseLessonCount(mediaPlanningBuyingModules);
const mediaPlanningBuyingModuleLabel = 'Intro + 11 modules';

const courseCards: CourseCardRecord[] = [
  { title: defaultCourseTitle, level: 'Beginner to Professional', lessons: `${digitalMarketingLessons.length} lessons`, modules: '8 modules' },
  { title: mediaPlanningBuyingCourseTitle, level: 'Intermediate to Professional', lessons: `${mediaPlanningBuyingLessonCount} topics`, modules: mediaPlanningBuyingModuleLabel },
  { title: fullStackCourse.name, level: '14-week video course', lessons: `${fullStackCourse.lessonCount} lessons`, modules: '5 levels + 1 capstone' },
  { title: capstoneSupportCourseTitle, level: 'Project-based', lessons: 'Portfolio project', modules: 'Capstone module' },
];

const courseVisualsByTitle: Record<string, CourseVisualRecord> = {
  [fullStackCourse.name]: { imageUrl: fullStackCourse.cover, imageAlt: 'Full Stack Digital Marketer: 14 weeks, 42 lessons, 84 learning hours, five levels and one capstone', badge: 'Video course' },
  [defaultCourseTitle]: {
    imageUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Digital marketing analytics dashboard on a laptop',
    badge: 'Digital strategy',
  },
  [mediaPlanningBuyingCourseTitle]: {
    imageUrl: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Media planning dashboard with campaign performance charts',
    badge: 'Media buying',
  },
  [capstoneSupportCourseTitle]: {
    imageUrl: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=80',
    imageAlt: 'Students collaborating on a portfolio project',
    badge: 'Portfolio',
  },
};

const heroLearningImageUrl = 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1400&q=80';
const adminOperationsImageUrl = 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80';
const teachingMethodImageUrl = 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1400&q=80';
const growthResourcesImageUrl = 'https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1400&q=80';
const practicalWorkshopImageUrl = 'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=1400&q=80';

const courseDetailsByTitle: Record<string, CourseDetailConfig> = {
  [fullStackCourse.name]: {
    title: 'Full Stack Digital Marketer',
    description: 'Build a complete marketing skill set across strategy, content, SEO, analytics, paid media, email, and AI. 42 lessons, 40 hands-on labs, and one capstone across 14 weeks.',
    modules: fullStackModules,
    metrics: [
      { icon: PlayCircle, label: 'Lessons', value: `${fullStackCourse.lessonCount}`, detail: `${fullStackCourse.labs} hands-on labs` },
      { icon: CalendarDays, label: 'Duration', value: `${fullStackCourse.weeks} weeks`, detail: `${fullStackCourse.learningHours} learning hours` },
      { icon: BookOpen, label: 'Course structure', value: `${fullStackCourse.levels} levels`, detail: '1 capstone' },
    ],
  },
  [defaultCourseTitle]: {
    title: 'Digital Marketing — Beginner to Professional.',
    description: 'Start with foundation, continue through paid ads, SEO, analytics, optimization, and finish with your portfolio project.',
    modules,
    metrics: [
      { icon: BookOpen, label: 'Modules', value: '8+', detail: 'Structured roadmap' },
      { icon: PlayCircle, label: 'Video lessons', value: `${digitalMarketingLessons.length}`, detail: 'Vimeo + progress tracking' },
      { icon: CalendarDays, label: 'Next course', value: 'Media Buying', detail: 'Continue the path' },
    ],
  },
  [mediaPlanningBuyingCourseTitle]: {
    title: 'Digital Media Planning & Buying.',
    description: 'Learn campaign planning, budget allocation, audience strategy, buying setup, optimization, reporting, and client-ready media plan delivery across Meta, Google, and TikTok.',
    modules: mediaPlanningBuyingModules,
    metrics: [
      { icon: BookOpen, label: 'Modules', value: '11 + Intro', detail: 'Planning to capstone' },
      { icon: ClipboardCheck, label: 'Topics', value: `${mediaPlanningBuyingLessonCount}`, detail: 'Activities + assignments' },
      { icon: BarChart3, label: 'Platforms', value: '3', detail: 'Meta, Google, TikTok' },
    ],
  },
  [capstoneSupportCourseTitle]: {
    title: 'Campaign Portfolio & Capstone Support.',
    description: 'Turn your campaign strategy into a portfolio-ready case study with media plan, creative direction, and reporting summary.',
    modules: capstoneSupportModules,
    metrics: [
      { icon: BookOpen, label: 'Module', value: '1', detail: 'Guided support' },
      { icon: ClipboardCheck, label: 'Deliverable', value: '1', detail: 'Portfolio project' },
      { icon: GraduationCap, label: 'Outcome', value: 'Case', detail: 'Client-ready work' },
    ],
  },
};

const publicCourseSlugsByTitle: Record<string, string> = {
  [fullStackCourse.name]: fullStackCourse.id,
  [defaultCourseTitle]: 'digital-marketing-beginner-to-professional',
  [mediaPlanningBuyingCourseTitle]: 'digital-media-planning-buying',
};

const courseTitlesByPublicSlug: Record<string, string> = {
  ...Object.fromEntries(Object.entries(publicCourseSlugsByTitle).map(([title, slug]) => [slug, title])),
  'digital-marketing': defaultCourseTitle,
  'digital-marketing-beginner': defaultCourseTitle,
  'media-planning-buying': mediaPlanningBuyingCourseTitle,
  'digital-media-buying': mediaPlanningBuyingCourseTitle,
};

function slugifyCourseTitle(courseTitle: string) {
  return courseTitle
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function getCourseRouteSlug(courseTitle: string) {
  return publicCourseSlugsByTitle[courseTitle] || slugifyCourseTitle(courseTitle || defaultCourseTitle);
}

function getCourseTitleFromRouteSlug(slug?: string) {
  if (!slug) return defaultCourseTitle;
  const normalizedSlug = slug.toLowerCase();
  return courseTitlesByPublicSlug[normalizedSlug] || courseCards.find((course) => getCourseRouteSlug(course.title) === normalizedSlug)?.title || defaultCourseTitle;
}

function getCoursePublicPath(courseTitle: string) {
  return `/courses/${getCourseRouteSlug(courseTitle)}`;
}

function getEnrollmentPublicPath(courseTitle: string) {
  return `/enroll/${getCourseRouteSlug(courseTitle)}`;
}

function readUrlRoute(): UrlRouteState {
  if (typeof window === 'undefined') return { page: 'Home', enrollmentOpen: false };
  const segments = getPathSegments();
  const [section, slug] = segments;

  if (section === 'enroll') {
    if (slug === fullStackCourse.id) return { page: 'Full Stack Registration', courseTitle: fullStackCourse.name, enrollmentOpen: false };
    return {
      page: 'Course Detail',
      courseTitle: getCourseTitleFromRouteSlug(slug),
      enrollmentOpen: true,
    };
  }

  if (section === 'courses' && slug) {
    const courseTitle = getCourseTitleFromRouteSlug(slug);
    return {
      page: courseTitle === fullStackCourse.name ? 'Student Dashboard' : 'Course Detail',
      courseTitle,
      enrollmentOpen: false,
    };
  }

  return {
    page: readUrlPage(),
    courseTitle: undefined,
    enrollmentOpen: false,
  };
}

function buildCurrentPath(active: PageName, selectedCourseTitle: string, isEnrollmentOpen: boolean, enrollmentCourseTitle: string) {
  if (isEnrollmentOpen) return getEnrollmentPublicPath(enrollmentCourseTitle || selectedCourseTitle || defaultCourseTitle);
  if (active === 'Course Detail') return getCoursePublicPath(selectedCourseTitle || defaultCourseTitle);
  return pageToPath(active);
}

const stableLessonIdsByTitle: Record<string, string> = {
  [ecosystemMapTemplateTitle]: 'm1-l8-ecosystem-map-template',
  [ecosystemMapTemplatePartTwoTitle]: 'm1-l8-ecosystem-map-template-part-2',
  [marketingFunnelFrameworkPartOneTitle]: 'm1-l8-marketing-funnel-framework-template-part-1',
  [marketingFunnelFrameworkPartTwoTitle]: 'm1-l8-marketing-funnel-framework-template-part-2',
  'Understanding Customer Psychology': 'm1-l8',
  'Organic Social Media Strategy': 'm2-l3',
  'How Social Media Algorithms Work': 'm2-l4',
  'Introduction to Meta Ads': 'm2-l5',
  'Meta Ads Objectives and Business Goals': 'm2-l6',
  'Digital Marketing Funnel Study Notes': 'm2-l7',
  'Meta Ads Campaign Structure': 'm3-l1',
  'Campaign Budget Optimization Explained': 'm3-l3',
  'Learning Phase and Campaign Performance': 'm3-l4',
  'Estimated Ad Recall Lift Explained': 'm3-l5',
  'Create a Meta Business Suite & Ad Account': 'm3-l5-meta-business-suite-ad-account',
  'Meta - Save Audience Create': 'm3-l5-meta-save-audience-create',
  'Meta - Awareness Campaign': 'm3-l5-meta-awareness-campaign',
  'Web Developing & Meta Pixel Install': 'm3-l5-web-developing-meta-pixel-install',
  'Meta - Traffic Objective': 'm3-l5-meta-traffic-objective',
  'Meta - Engagement Objective': 'm3-l5-meta-engagement-objective',
  'Meta - Lead Objective': 'm3-l5-meta-lead-objective',
  'Meta - App Promotion Objective': 'm3-l5-meta-app-promotion-objective',
  'Meta - Sale Objective': 'm3-l5-meta-sale-objective',
  'Meta Ads Budget and Bidding Strategies': 'm3-l6',
  'Audience Targeting in Meta Ads': 'm3-l7',
  'Creative Strategy for Meta Ads': 'm3-l8',
  'TikTok Ads Overview and Creative Best Practices': 'm3-l9',
  'TikTok Targeting and Scaling Strategy': 'm4-l1',
  'The Google Ads Ecosystem': 'm4-l2',
  'Google Ads Keyword Research & Planning': 'm4-l2-keyword-research-planning',
  'Search Intent and Keyword Strategy': 'm4-l3',
  'Google Ads Basics: Your Digital Storefront': 'm4-l4',
  'Performance Max: AI-Powered Campaigns': 'm4-l5',
  'SEO Fundamentals': 'm4-l6',
  'SEO vs SEM: Organic and Paid Search': 'm4-l7',
  'Analytics and Data-Driven Decision Making': 'm4-l8',
  'GA4 Basics: Your Marketing Command Center': 'm4-l9',
  'Tracking and Pixel Fundamentals': 'm4-l10',
  'Full-Funnel Budget Allocation Strategy': 'm4-l11',
  'Advanced Optimization Beyond A/B Testing': 'm5-l1',
  'The Optimization Stack That Scales': 'm5-l2',
  'Cross-Platform Marketing Strategy': 'm5-l3',
  'Platform Integration and 360 Customer View': 'm5-l4',
  'Digital Marketing Career Paths': 'm5-l5',
  'Specialized Digital Marketing Career Trajectories': 'm5-l6',
  'Capstone Project: Portfolio Masterpiece': 'm5-l7',
  'Building Your Marketing Portfolio': 'm5-l8',
  'Your Digital Marketing Future Starts Now': 'm5-l9',
  'Your Future is Digital, Strategic, and Yours': 'm5-l10',
};

const retiredLessonIds = new Set(['m2-l2', 'm3-l2', 'm4-l1', 'm3-l7', 'm3-l8', 'm3-l9']);
const retiredLessonTitles = new Set(['Mastering Social Media in 2025', 'Mastering Social Media in 2026', 'Campaign, Ad Set, and Ad Level Explained', 'TikTok Targeting and Scaling Strategy', 'Audience Targeting in Meta Ads', 'Creative Strategy for Meta Ads', 'TikTok Ads Overview and Creative Best Practices']);

const lessonResourceUrlsByTitle: Record<string, string> = {
  [ecosystemMapTemplateTitle]: ecosystemMapTemplateResourceUrl,
  [ecosystemMapTemplatePartTwoTitle]: ecosystemMapTemplateResourceUrl,
  [marketingFunnelFrameworkPartOneTitle]: marketingFunnelFrameworkPartOneResourceUrl,
  [marketingFunnelFrameworkPartTwoTitle]: marketingFunnelFrameworkPartOneResourceUrl,
  'Web Developing & Meta Pixel Install': webDevelopingMetaPixelInstallResourceUrl,
  'Client Brief & Campaign Planning': mediaPlanningBuyingClientBriefResourceUrl,
  'Customer Journey and Persona Building': mediaPlanningBuyingCustomerJourneyResourceUrl,
};

const lessonDurationsByTitle: Record<string, string> = {
  'Meta Ads Campaign Structure': '45 min',
};

function getCourseModulesByTitle(courseTitle: string) {
  if (courseTitle === fullStackCourse.name) return fullStackModules;
  if (courseTitle === mediaPlanningBuyingCourseTitle) return mediaPlanningBuyingModules;
  if (courseTitle === capstoneSupportCourseTitle) return capstoneSupportModules;
  return modules;
}

function getCourseLessonId(courseTitle: string, title: string, moduleIndex: number, lessonIndex: number) {
  if (courseTitle === defaultCourseTitle) return stableLessonIdsByTitle[title] || `m${moduleIndex + 1}-l${lessonIndex + 1}`;
  if (courseTitle === mediaPlanningBuyingCourseTitle) {
    // Keep existing progress and comments attached when Module 02 is reordered.
    const audienceLessonIds: Record<string, string> = {
      'Customer Journey and Persona Building': 'dmpb-m3-l4',
      'Platform-Based Audience Behavior': 'dmpb-m3-l5',
      'Assignment: Audience Strategy Sheet': 'dmpb-m3-l6',
    };
    return (moduleIndex === 2 && audienceLessonIds[title]) || `dmpb-m${moduleIndex + 1}-l${lessonIndex + 1}`;
  }
  return `capstone-m${moduleIndex + 1}-l${lessonIndex + 1}`;
}

function buildLessonCatalogForCourse(courseTitle: string, courseModules: CourseModule[], videoUrls: string[] = []) {
  return courseModules.flatMap((module, moduleIndex) =>
    module.lessons.map((title, lessonIndex) => {
      const globalIndex = courseModules.slice(0, moduleIndex).reduce((total, item) => total + item.lessons.length, 0) + lessonIndex;
      const resourceUrl = lessonResourceUrlsByTitle[title];
      return {
        id: getCourseLessonId(courseTitle, title, moduleIndex, lessonIndex),
        courseTitle,
        title,
        moduleTitle: module.title,
        moduleName: module.name,
        moduleIndex,
        lessonIndex,
        globalIndex,
        duration: lessonDurationsByTitle[title] || (globalIndex === 0 && courseTitle === defaultCourseTitle ? firstLessonDuration : `${10 + ((globalIndex * 3) % 13)} min`),
        outcome: getLessonOutcome(title),
        practice: getLessonPractice(title),
        resource: resourceUrl ? title : `${module.name} checklist`,
        resourceUrl,
        videoUrl: courseTitle === defaultCourseTitle && title === 'The Google Ads Ecosystem' ? googleAdsEcosystemVideoUrl : courseTitle === defaultCourseTitle && title === 'Google Ads Keyword Research & Planning' ? googleAdsKeywordResearchVideoUrl : videoUrls[globalIndex] || sampleLessonVideoUrl,
        requiredWatchPercentage: 80,
      };
    }),
  );
}

const lessonCatalog: LessonRecord[] = [
  ...buildLessonCatalogForCourse(defaultCourseTitle, modules, defaultLessonVideoUrls),
  ...buildLessonCatalogForCourse(mediaPlanningBuyingCourseTitle, mediaPlanningBuyingModules, mediaPlanningBuyingVideoUrls),
  ...buildLessonCatalogForCourse(capstoneSupportCourseTitle, capstoneSupportModules),
  ...fullStackOrientation.map((lesson, index) => ({
    ...lesson, courseTitle: fullStackCourse.name,
    moduleTitle: 'Getting Started', moduleName: 'Course orientation', moduleIndex: 0,
    lessonIndex: index, globalIndex: index, duration: 'Orientation video',
    resource: 'Course curriculum', resourceUrl: undefined, requiredWatchPercentage: 80,
  })),
  {
    id: 'full-stack-level-1-strategy-1',
    courseTitle: fullStackCourse.name,
    title: 'LEVEL 1 - STRATEGY',
    moduleTitle: 'Level 1', moduleName: 'Strategy', moduleIndex: 1,
    lessonIndex: 0, globalIndex: fullStackOrientation.length,
    duration: 'Video lesson',
    videoUrl: 'https://vimeo.com/1258691406?share=copy&fl=sv&fe=ci',
    outcome: 'Begin Level 1: Strategy.',
    practice: 'Review the Strategy video and take notes for class.',
    resource: 'Course curriculum', resourceUrl: undefined, requiredWatchPercentage: 80,
  },
  {
    id: 'full-stack-level-1-the-full-stack-marketer',
    courseTitle: fullStackCourse.name,
    title: 'Lesson 1- The full stack marketer',
    moduleTitle: 'Level 1', moduleName: 'Strategy', moduleIndex: 1,
    lessonIndex: 1, globalIndex: fullStackOrientation.length + 1,
    duration: 'Video lesson',
    videoUrl: 'https://vimeo.com/1258691799?share=copy&fl=sv&fe=ci',
    outcome: 'Understand the role of the full stack marketer.',
    practice: 'Review the lesson and take notes for class.',
    resource: 'Course curriculum', resourceUrl: undefined, requiredWatchPercentage: 80,
  },
  {
    id: 'full-stack-level-1-go-broad-across-channels-deep-in-one',
    courseTitle: fullStackCourse.name,
    title: 'Go Broad Across Channels, Deep in One',
    moduleTitle: 'Level 1', moduleName: 'Strategy', moduleIndex: 1,
    lessonIndex: 2, globalIndex: fullStackOrientation.length + 2,
    duration: 'Video lesson',
    videoUrl: 'https://vimeo.com/1258919972?share=copy&fl=sv&fe=ci',
    outcome: 'Explore broad channel knowledge and deep specialization in one channel.',
    practice: 'Review the lesson and take notes for class.',
    resource: 'Course curriculum', resourceUrl: undefined, requiredWatchPercentage: 80,
  },
  {
    id: 'full-stack-level-1-marketing-stack-five-layers',
    courseTitle: fullStackCourse.name,
    title: 'Marketing works as a stack of five layers',
    moduleTitle: 'Level 1', moduleName: 'Strategy', moduleIndex: 1,
    lessonIndex: 3, globalIndex: fullStackOrientation.length + 3,
    duration: 'Video lesson',
    videoUrl: 'https://vimeo.com/1259114068?share=copy&fl=sv&fe=ci',
    outcome: 'Understand marketing as a stack of five layers.',
    practice: 'Review the lesson and take notes for class.',
    resource: 'Course curriculum', resourceUrl: undefined, requiredWatchPercentage: 80,
  },
  {
    id: 'full-stack-level-1-meet-kopi-kart-practice-brand',
    courseTitle: fullStackCourse.name,
    title: 'Meet Kopi Kart, our practice brand',
    moduleTitle: 'Level 1', moduleName: 'Strategy', moduleIndex: 1,
    lessonIndex: 4, globalIndex: fullStackOrientation.length + 4,
    duration: 'Video lesson',
    videoUrl: 'https://vimeo.com/1259202712',
    outcome: 'Meet Kopi Kart, the practice brand for class.',
    practice: 'Review the lesson and take notes for class.',
    resource: 'Course curriculum', resourceUrl: undefined, requiredWatchPercentage: 80,
  },
];

function getCourseLessons(courseTitle: string, allLessons: LessonRecord[]) {
  return allLessons.filter((lesson) => (lesson.courseTitle || defaultCourseTitle) === courseTitle);
}

function normalizeRequiredWatchPercentage(value: string | number | undefined) {
  const parsed = typeof value === 'number' ? value : Number(value || 80);
  if (!Number.isFinite(parsed)) return 80;
  return Math.min(100, Math.max(1, Math.round(parsed)));
}

function normalizeLessonVideoUrl(value: string | undefined) {
  return sanitizeLessonVideoUrl(value);
}

function reindexLessons(lessons: LessonRecord[]) {
  const lessonCountsByModule = new Map<string, number>();
  const globalCountsByCourse = new Map<string, number>();
  return lessons.map((lesson, globalIndex) => {
    const courseTitle = lesson.courseTitle || defaultCourseTitle;
    const moduleKey = `${courseTitle}:${lesson.moduleIndex}`;
    const lessonIndex = lessonCountsByModule.get(moduleKey) || 0;
    const courseGlobalIndex = globalCountsByCourse.get(courseTitle) || 0;
    lessonCountsByModule.set(moduleKey, lessonIndex + 1);
    globalCountsByCourse.set(courseTitle, courseGlobalIndex + 1);
    return { ...lesson, courseTitle, globalIndex: courseGlobalIndex, lessonIndex };
  });
}

function normalizeStoredLessons(value: unknown): LessonRecord[] {
  if (!Array.isArray(value)) return lessonCatalog;
  try {
    const parsed = value as Partial<LessonRecord>[];
    const defaultsById = new Map(lessonCatalog.map((lesson) => [lesson.id, lesson]));
    const mergedDefaults = lessonCatalog.map((lesson) => {
      const storedLesson = parsed.find((item) => item?.id === lesson.id);
      const isDefaultCourseLesson = lesson.courseTitle === defaultCourseTitle;
      const isStoredSampleVideo = Boolean(
        storedLesson?.videoUrl
        && normalizeLessonVideoUrl(storedLesson.videoUrl) === sampleLessonVideoUrl,
      );
      const shouldUseMediaPlanningBuyingIntroVideo =
        lesson.courseTitle === mediaPlanningBuyingCourseTitle
        && lesson.globalIndex === 0
        && isStaleMediaPlanningBuyingCourseIntroductionVideoUrl(storedLesson?.videoUrl);
      const isStoredLessonTitleMismatch = Boolean(
        storedLesson?.title
        && storedLesson.title !== lesson.title,
      );
      const shouldUseDefaultLessonResource = Boolean(lesson.resourceUrl && !storedLesson?.resourceUrl);
      let storedLessonOverrides: Partial<LessonRecord> | undefined = storedLesson;
      if (storedLesson && lesson.courseTitle === mediaPlanningBuyingCourseTitle) {
        storedLessonOverrides = isStoredLessonTitleMismatch ? undefined : {
          videoUrl: shouldUseMediaPlanningBuyingIntroVideo || isStoredSampleVideo ? lesson.videoUrl : storedLesson.videoUrl,
          requiredWatchPercentage: storedLesson.requiredWatchPercentage,
          resource: shouldUseDefaultLessonResource ? lesson.resource : storedLesson.resource,
          resourceUrl: shouldUseDefaultLessonResource ? lesson.resourceUrl : storedLesson.resourceUrl,
          duration: storedLesson.duration,
        };
      }
      const shouldUseNewFirstLessonVideo =
        isDefaultCourseLesson
        && lesson.globalIndex === 0
        && storedLesson?.videoUrl
        && normalizeLessonVideoUrl(storedLesson.videoUrl) === sampleLessonVideoUrl;
      const shouldUseNewFirstLessonDuration =
        isDefaultCourseLesson
        && lesson.globalIndex === 0
        && storedLesson?.duration === '10 min';
      const shouldUseNewSecondLessonVideo =
        isDefaultCourseLesson
        && lesson.globalIndex === 1
        && storedLesson?.videoUrl
        && normalizeLessonVideoUrl(storedLesson.videoUrl) === sampleLessonVideoUrl;
      const defaultLessonVideoUrl = defaultLessonVideoUrls[lesson.globalIndex];
      const shouldUseNewDefaultLessonVideo =
        isDefaultCourseLesson
        && lesson.globalIndex > 1
        && Boolean(defaultLessonVideoUrl)
        && storedLesson?.videoUrl
        && normalizeLessonVideoUrl(storedLesson.videoUrl) === sampleLessonVideoUrl;
      const enforcedLessonDuration = lessonDurationsByTitle[lesson.title];
      return normalizeLessonRecord({
        ...lesson,
        ...storedLessonOverrides,
        ...(shouldUseNewFirstLessonVideo ? { videoUrl: firstLessonVideoUrl } : {}),
        ...(shouldUseNewFirstLessonDuration ? { duration: firstLessonDuration } : {}),
        ...(shouldUseNewSecondLessonVideo ? { videoUrl: secondLessonVideoUrl } : {}),
        ...(shouldUseNewDefaultLessonVideo ? { videoUrl: defaultLessonVideoUrl } : {}),
        ...(enforcedLessonDuration ? { duration: enforcedLessonDuration } : {}),
        ...getPublishedVideoUpdate(lesson.courseTitle, lesson.id, storedLesson?.videoRevision),
      }, lesson);
    });
    const defaultCustomLessonFallback = getCourseLessons(defaultCourseTitle, lessonCatalog).slice(-1)[0] || lessonCatalog[0];
    const customLessons = parsed
      .filter((item) => (
        typeof item?.id === 'string'
        && !defaultsById.has(item.id)
        && !item.id.startsWith('dmpb-')
        && !((item.courseTitle || defaultCourseTitle) === defaultCourseTitle && (
          retiredLessonIds.has(item.id) || (typeof item.title === 'string' && retiredLessonTitles.has(item.title))
        ))
      ))
      .map((item) => normalizeLessonRecord(item, defaultCustomLessonFallback))
      .filter(Boolean) as LessonRecord[];

    return reindexLessons([...mergedDefaults, ...customLessons]);
  } catch {
    return lessonCatalog;
  }
}

function readStoredLessons(): LessonRecord[] {
  if (typeof window === 'undefined') return lessonCatalog;
  try {
    const stored = window.localStorage.getItem(lessonStorageKey);
    if (!stored) return lessonCatalog;
    return normalizeStoredLessons(JSON.parse(stored));
  } catch {
    return lessonCatalog;
  }
}

function normalizeLessonRecord(value: Partial<LessonRecord>, fallback: LessonRecord): LessonRecord {
  const courseTitle = typeof value.courseTitle === 'string' && value.courseTitle.trim() ? value.courseTitle.trim() : fallback.courseTitle || defaultCourseTitle;
  const courseModules = getCourseModulesByTitle(courseTitle);
  const moduleIndex = Number.isInteger(value.moduleIndex) ? value.moduleIndex as number : fallback.moduleIndex;
  const module = courseModules[moduleIndex] || courseModules[fallback.moduleIndex] || courseModules[0] || modules[0];
  const title = typeof value.title === 'string' && value.title.trim() ? value.title.trim() : fallback.title;
  return {
    id: typeof value.id === 'string' && value.id.trim() ? value.id : fallback.id,
    courseTitle,
    title,
    moduleTitle: module.title,
    moduleName: module.name,
    moduleIndex: moduleIndex >= 0 && moduleIndex < courseModules.length ? moduleIndex : fallback.moduleIndex,
    lessonIndex: Number.isInteger(value.lessonIndex) ? value.lessonIndex as number : fallback.lessonIndex,
    globalIndex: Number.isInteger(value.globalIndex) ? value.globalIndex as number : fallback.globalIndex,
    duration: typeof value.duration === 'string' && value.duration.trim() ? value.duration : fallback.duration,
    outcome: typeof value.outcome === 'string' && value.outcome.trim() ? value.outcome : getLessonOutcome(title),
    practice: typeof value.practice === 'string' && value.practice.trim() ? value.practice : getLessonPractice(title),
    resource: typeof value.resource === 'string' && value.resource.trim() ? value.resource.trim() : fallback.resource,
    resourceUrl: sanitizeResourceUrl(value.resourceUrl || fallback.resourceUrl) || undefined,
    videoUrl: normalizeLessonVideoUrl(value.videoUrl || fallback.videoUrl),
    videoRevision: typeof value.videoRevision === 'string' ? value.videoRevision : undefined,
    requiredWatchPercentage: normalizeRequiredWatchPercentage(value.requiredWatchPercentage),
  };
}

function getLessonVideoUrl(lesson: LessonRecord) {
  return normalizeLessonVideoUrl(lesson.videoUrl);
}

function getVimeoVideoId(rawUrl: string) {
  try {
    const url = new URL(rawUrl);
    if (!url.hostname.includes('vimeo.com')) return null;
    const parts = url.pathname.split('/').filter(Boolean);
    if (url.hostname === 'player.vimeo.com' && parts[0] === 'video') return parts[1] || null;
    return parts.find((part) => /^\d+$/.test(part)) || null;
  } catch {
    return null;
  }
}

function getVimeoPrivateHash(rawUrl: string, videoId: string) {
  try {
    const url = new URL(rawUrl);
    const explicitHash = url.searchParams.get('h');
    if (explicitHash) return explicitHash;
    const parts = url.pathname.split('/').filter(Boolean);
    const idIndex = parts.findIndex((part) => part === videoId);
    return idIndex >= 0 ? parts[idIndex + 1] || null : null;
  } catch {
    return null;
  }
}

function getEmbeddableLessonUrl(rawUrl: string, playerId?: string) {
  const videoUrl = normalizeLessonVideoUrl(rawUrl);
  const loomUrl = getLoomEmbedUrl(videoUrl);
  if (loomUrl) return loomUrl;
  const vimeoId = getVimeoVideoId(videoUrl);
  if (!vimeoId) return videoUrl;
  const url = new URL(`https://player.vimeo.com/video/${vimeoId}`);
  const privateHash = getVimeoPrivateHash(videoUrl, vimeoId);
  if (privateHash) url.searchParams.set('h', privateHash);
  url.searchParams.set('api', '1');
  url.searchParams.set('title', '0');
  url.searchParams.set('byline', '0');
  url.searchParams.set('portrait', '0');
  url.searchParams.set('badge', '0');
  url.searchParams.set('dnt', '1');
  if (playerId) url.searchParams.set('player_id', playerId);
  return url.toString();
}

function isVimeoLessonUrl(rawUrl: string) {
  return Boolean(getVimeoVideoId(rawUrl));
}

const defaultLearningProgress: LearningProgress = {
  completedLessonIds: [],
  currentLessonId: lessonCatalog[0]?.id || '',
  watchProgressByLessonId: {},
};

function normalizeLearningProgress(value: Partial<LearningProgress> | undefined, lessons: LessonRecord[] = lessonCatalog): LearningProgress {
  const validIds = new Set(lessons.map((lesson) => lesson.id));
  const completedLessonIds = Array.isArray(value?.completedLessonIds)
    ? value.completedLessonIds.filter((id) => validIds.has(id))
    : [];
  const currentLessonId = typeof value?.currentLessonId === 'string' && validIds.has(value.currentLessonId)
    ? value.currentLessonId
    : getNextLessonId(completedLessonIds, lessons);
  const watchProgressByLessonId = Object.fromEntries(
    Object.entries(value?.watchProgressByLessonId || {})
      .filter(([id, progress]) => validIds.has(id) && typeof progress === 'number' && Number.isFinite(progress))
      .map(([id, progress]) => [id, Math.min(100, Math.max(0, Math.round(progress as number)))]),
  );
  return { completedLessonIds, currentLessonId, watchProgressByLessonId };
}

function getLessonOutcome(title: string) {
  if (title.toLowerCase().includes('ads')) return 'Understand the campaign decision, setup step, and optimization habit behind this advertising lesson.';
  if (title.toLowerCase().includes('seo')) return 'Learn how search visibility works and how to plan actions that improve organic discovery.';
  if (title.toLowerCase().includes('analytics') || title.toLowerCase().includes('metrics')) return 'Read key performance signals and connect numbers to better marketing decisions.';
  if (title.toLowerCase().includes('portfolio') || title.toLowerCase().includes('capstone')) return 'Turn the lesson into a portfolio-ready proof of work.';
  return 'Build a practical digital marketing foundation you can apply in real campaigns.';
}

function getLessonPractice(title: string) {
  if (title.toLowerCase().includes('funnel')) return 'Sketch a simple funnel for one product and write the goal for each stage.';
  if (title.toLowerCase().includes('creative')) return 'Draft three ad creative angles and match each one to a customer problem.';
  if (title.toLowerCase().includes('budget')) return 'Split a sample campaign budget across awareness, traffic, and conversion.';
  if (title.toLowerCase().includes('career')) return 'Write one role you want and the first skill proof you will build for it.';
  return `Write three notes from "${title}" and one action you can try this week.`;
}

function readStoredLearningProgress(lessons: LessonRecord[] = lessonCatalog): LearningProgress {
  if (typeof window === 'undefined') return defaultLearningProgress;
  try {
    const stored = window.localStorage.getItem(learningStorageKey);
    if (!stored) return defaultLearningProgress;
    const parsed = JSON.parse(stored) as Partial<LearningProgress>;
    return normalizeLearningProgress(parsed, lessons);
  } catch {
    return defaultLearningProgress;
  }
}

function readStoredStudentProgress(lessons: LessonRecord[] = lessonCatalog): StudentProgressById {
  if (typeof window === 'undefined') return {};
  try {
    const stored = window.localStorage.getItem(studentProgressStorageKey);
    if (!stored) return {};
    const parsed = JSON.parse(stored) as Record<string, Partial<LearningProgress>>;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return Object.fromEntries(
      Object.entries(parsed)
        .filter(([studentId, progress]) => studentId && progress && typeof progress === 'object' && !Array.isArray(progress))
        .map(([studentId, progress]) => [studentId, normalizeLearningProgress(progress, lessons)]),
    );
  } catch {
    return {};
  }
}

function sanitizeLearningProgress(progress: LearningProgress, lessons: LessonRecord[]) {
  return normalizeLearningProgress(progress, lessons);
}

function sanitizeStudentProgressById(progressById: StudentProgressById, lessons: LessonRecord[]) {
  return Object.fromEntries(
    Object.entries(progressById).map(([studentId, progress]) => [studentId, sanitizeLearningProgress(progress, lessons)]),
  );
}

function getStudentProgress(studentId: string, progressById: StudentProgressById, lessons: LessonRecord[]) {
  return progressById[studentId] ? sanitizeLearningProgress(progressById[studentId], lessons) : normalizeLearningProgress(undefined, lessons);
}

function isSameLearningProgress(a: LearningProgress | undefined, b: LearningProgress) {
  return Boolean(
    a
      && a.currentLessonId === b.currentLessonId
      && JSON.stringify(a.completedLessonIds) === JSON.stringify(b.completedLessonIds)
      && JSON.stringify(a.watchProgressByLessonId) === JSON.stringify(b.watchProgressByLessonId),
  );
}

function isJsonEqual(a: unknown, b: unknown) {
  return JSON.stringify(a) === JSON.stringify(b);
}

function sanitizeUserText(value: string, maxLength = maxLessonCommentLength) {
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLength);
}

function getTrustedHttpsUrl(rawUrl: string | undefined, allowedHosts: string[]) {
  const value = rawUrl?.trim();
  if (!value) return '';
  try {
    const url = new URL(value);
    if (url.protocol !== 'https:') return '';
    const hostname = url.hostname.toLowerCase();
    const isAllowed = allowedHosts.some((host) => hostname === host || hostname.endsWith(`.${host}`));
    return isAllowed ? url.toString() : '';
  } catch {
    return '';
  }
}

function sanitizeResourceUrl(rawUrl: string | undefined) {
  return getTrustedHttpsUrl(rawUrl, ['docs.google.com', 'drive.google.com']);
}

function sanitizeLessonVideoUrl(rawUrl: string | undefined) {
  if (rawUrl && getLoomEmbedUrl(rawUrl)) return rawUrl.trim();
  const vimeoUrl = getTrustedHttpsUrl(rawUrl, ['vimeo.com', 'player.vimeo.com']);
  if (vimeoUrl) return vimeoUrl;
  const sampleUrl = getTrustedHttpsUrl(rawUrl, ['interactive-examples.mdn.mozilla.net']);
  return sampleUrl || sampleLessonVideoUrl;
}

const firebaseConfig = {
  apiKey: getEnvSetting('VITE_FIREBASE_API_KEY'),
  projectId: getEnvSetting('VITE_FIREBASE_PROJECT_ID'),
};

const firestoreBaseUrl = firebaseConfig.projectId
  ? `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/(default)/documents`
  : '';
const supabaseConfig = {
  url: getEnvSetting('VITE_SUPABASE_URL', 'NEXT_PUBLIC_SUPABASE_URL').replace(/\/$/, ''),
  publishableKey: getEnvSetting('VITE_SUPABASE_PUBLISHABLE_KEY', 'NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY'),
};
const supabaseRestBaseUrl = `${supabaseConfig.url}/rest/v1`;

type JsonObject = Record<string, unknown>;

type SupabaseLessonCommentRow = {
  id?: unknown;
  lesson_id?: unknown;
  student_id?: unknown;
  student_name?: unknown;
  text?: unknown;
  created_at?: unknown;
};

type SupabaseStudentProgressRow = {
  student_id?: unknown;
  current_lesson_id?: unknown;
  completed_lesson_ids?: unknown;
  watch_progress_by_lesson_id?: unknown;
};

type SupabaseAppStateKey = 'meetings' | 'lessons';
type SupabaseAppStateRow = {
  state_key?: unknown;
  data?: unknown;
  updated_at?: unknown;
};

type FirestoreFields = Record<string, {
  stringValue?: string;
  integerValue?: string;
  doubleValue?: number;
  arrayValue?: { values?: Array<{ stringValue?: string }> };
  mapValue?: { fields?: FirestoreFields };
}>;

function readFirestoreString(fields: FirestoreFields, key: string) {
  return fields[key]?.stringValue || '';
}

function readFirestoreNumber(fields: FirestoreFields, key: string) {
  const value = fields[key];
  const parsed = Number(value?.integerValue ?? value?.doubleValue ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
}

function firestoreString(value: string) {
  return { stringValue: value };
}

function firestoreInteger(value: number) {
  return { integerValue: String(Math.round(value)) };
}

function isSupabaseConfigured() {
  return Boolean(supabaseConfig.url && supabaseConfig.publishableKey);
}

function canWriteToSupabase() {
  return isSupabaseConfigured() && getEnvSetting('VITE_SUPABASE_READ_ONLY').toLowerCase() !== 'true';
}

function mapAuthenticatedStudent(user: User): Student | null {
  const email = user.email?.toLowerCase();
  // Enrollment is assigned by an administrator, never by editable user metadata.
  const enrollment = user.app_metadata;
  if (!user.id || !email || enrollment?.lms_status !== 'Active') return null;
  const courses = Array.isArray(enrollment.lms_courses)
    ? enrollment.lms_courses.filter((title: unknown): title is string => typeof title === 'string' && Object.prototype.hasOwnProperty.call(courseDetailsByTitle, title))
    : [];
  if (!courses.length) return null;
  const legacyStudent = seededStudentAccounts.find((student) => student.id === enrollment.lms_legacy_id && student.email.toLowerCase() === email);
  const student = normalizeStoredStudent({
    id: legacyStudent?.id || user.id, email, name: user.user_metadata?.name || email,
    phone: user.user_metadata?.phone || '', authProvider: 'supabase',
    course: courses[0], courses, status: 'Active',
    joined: legacyStudent?.joined || new Date(user.created_at).toLocaleDateString('en-US'),
  }, 0);
  return { ...student, tuitionPayment: readAuthenticatedPayment(enrollment.lms_payment, { ...student, courses }) };
}

const supabaseStudentClient = isSupabaseConfigured() ? createClient(supabaseConfig.url, supabaseConfig.publishableKey, {
  auth: studentAuthOptions(supabaseConfig.url),
  global: { fetch: (input, init) => fetch(input, { ...init, signal: init?.signal || AbortSignal.timeout(15000) }) },
}) : null;
const studentSession = supabaseStudentClient ? createStudentSession({
  auth: supabaseStudentClient.auth,
  projectUrl: supabaseConfig.url,
  storage: {
    getItem: (key) => window.localStorage.getItem(key),
    setItem: (key, value) => window.localStorage.setItem(key, value),
    removeItem: (key) => window.localStorage.removeItem(key),
  },
  mapUser: mapAuthenticatedStudent,
  idleMs: sessionTimeoutMs,
}) : null;

async function signInSupabaseStudent(email: string, password: string): Promise<Student | null> {
  if (!isSupabaseConfigured()) return null;
  return studentSession!.signIn(email, password);
}

function isFirebaseConfigured() {
  return Boolean(firebaseConfig.apiKey && firebaseConfig.projectId && firestoreBaseUrl);
}

function getSupabaseHeaders(extra: Record<string, string> = {}) {
  return {
    apikey: supabaseConfig.publishableKey,
    Authorization: `Bearer ${supabaseConfig.publishableKey}`,
    ...extra,
  };
}

function readSupabaseString(value: unknown) {
  return typeof value === 'string' ? value : '';
}

function readSupabaseNumber(value: unknown) {
  const parsed = typeof value === 'number' ? value : Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
}

function readSupabaseStringArray(value: unknown) {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
}

async function fetchSupabaseAppState<T>(stateKey: SupabaseAppStateKey, normalize: (value: unknown) => T) {
  if (!isSupabaseConfigured()) return null;
  try {
    const response = await fetch(`${supabaseRestBaseUrl}/app_state?state_key=eq.${encodeURIComponent(stateKey)}&select=data&limit=1`, {
      headers: getSupabaseHeaders(),
    });
    if (!response.ok) return null;
    const data = await response.json() as SupabaseAppStateRow[];
    if (!Array.isArray(data) || data.length === 0) return null;
    return normalize(data[0]?.data);
  } catch {
    return null;
  }
}

async function saveSupabaseAppState(stateKey: SupabaseAppStateKey, data: unknown) {
  if (!canWriteToSupabase()) return;
  try {
    await fetch(`${supabaseRestBaseUrl}/app_state?on_conflict=state_key`, {
      method: 'POST',
      headers: getSupabaseHeaders({
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates,return=minimal',
      }),
      body: JSON.stringify({
        state_key: stateKey,
        data,
        updated_at: Date.now(),
      }),
    });
  } catch {
    // Local storage remains the offline fallback if the data server is unavailable.
  }
}

function serializeSupabaseLessonComment(comment: LessonComment) {
  return {
    id: comment.id,
    lesson_id: comment.lessonId,
    student_id: comment.studentId,
    student_name: comment.studentName,
    text: comment.text,
    created_at: comment.createdAt,
  };
}

function parseSupabaseLessonComment(row: SupabaseLessonCommentRow): LessonComment | null {
  const id = readSupabaseString(row.id);
  const lessonId = readSupabaseString(row.lesson_id);
  const studentId = readSupabaseString(row.student_id);
  const studentName = readSupabaseString(row.student_name);
  const text = sanitizeUserText(readSupabaseString(row.text));
  const createdAt = readSupabaseNumber(row.created_at);
  if (!id || !lessonId || !studentId || !studentName || !text || !createdAt) return null;
  return { id, lessonId, studentId, studentName, text, createdAt };
}

async function fetchSupabaseLessonComments() {
  if (!isSupabaseConfigured()) return [];
  try {
    const response = await fetch(`${supabaseRestBaseUrl}/lesson_comments?select=*&order=created_at.desc`, {
      headers: getSupabaseHeaders(),
    });
    if (!response.ok) return [];
    const data = await response.json() as SupabaseLessonCommentRow[];
    if (!Array.isArray(data)) return [];
    return data.map(parseSupabaseLessonComment).filter(Boolean) as LessonComment[];
  } catch {
    return [];
  }
}

async function saveLessonCommentToSupabase(comment: LessonComment) {
  if (!canWriteToSupabase()) return;
  try {
    await fetch(`${supabaseRestBaseUrl}/lesson_comments?on_conflict=id`, {
      method: 'POST',
      headers: getSupabaseHeaders({
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates,return=minimal',
      }),
      body: JSON.stringify(serializeSupabaseLessonComment(comment)),
    });
  } catch {
    // Keep local storage as the fallback if Supabase is temporarily unavailable.
  }
}

async function deleteLessonCommentFromSupabase(commentId: string) {
  if (!canWriteToSupabase()) return;
  try {
    await fetch(`${supabaseRestBaseUrl}/lesson_comments?id=eq.${encodeURIComponent(commentId)}`, {
      method: 'DELETE',
      headers: getSupabaseHeaders({
        Prefer: 'return=minimal',
      }),
    });
  } catch {
    // Deleted ids are kept locally so removed comments do not reappear during a temporary outage.
  }
}

function serializeSupabaseLearningProgress(studentId: string, progress: LearningProgress) {
  return {
    student_id: studentId,
    current_lesson_id: progress.currentLessonId,
    completed_lesson_ids: progress.completedLessonIds,
    watch_progress_by_lesson_id: progress.watchProgressByLessonId,
    updated_at: Date.now(),
  };
}

function parseSupabaseLearningProgress(row: SupabaseStudentProgressRow, lessons: LessonRecord[]) {
  const studentId = readSupabaseString(row.student_id);
  if (!studentId) return null;
  const watchProgressValue = row.watch_progress_by_lesson_id;
  const watchProgressByLessonId = watchProgressValue && typeof watchProgressValue === 'object' && !Array.isArray(watchProgressValue)
    ? Object.fromEntries(
        Object.entries(watchProgressValue as JsonObject)
          .map(([lessonId, value]) => [lessonId, readSupabaseNumber(value)])
          .filter(([, value]) => Number.isFinite(value)),
      )
    : {};
  const progress = normalizeLearningProgress({
    completedLessonIds: readSupabaseStringArray(row.completed_lesson_ids),
    currentLessonId: readSupabaseString(row.current_lesson_id),
    watchProgressByLessonId,
  }, lessons);
  return { studentId, progress };
}

async function fetchSupabaseStudentProgress(lessons: LessonRecord[]) {
  if (!isSupabaseConfigured()) return {};
  try {
    const response = await fetch(`${supabaseRestBaseUrl}/student_progress?select=*`, {
      headers: getSupabaseHeaders(),
    });
    if (!response.ok) return {};
    const data = await response.json() as SupabaseStudentProgressRow[];
    if (!Array.isArray(data)) return {};
    return Object.fromEntries(
      data
        .map((row) => parseSupabaseLearningProgress(row, lessons))
        .filter(Boolean)
        .map((item) => [item!.studentId, item!.progress]),
    );
  } catch {
    return {};
  }
}

async function saveStudentProgressToSupabase(studentId: string, progress: LearningProgress) {
  if (!canWriteToSupabase()) return;
  try {
    await fetch(`${supabaseRestBaseUrl}/student_progress?on_conflict=student_id`, {
      method: 'POST',
      headers: getSupabaseHeaders({
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates,return=minimal',
      }),
      body: JSON.stringify(serializeSupabaseLearningProgress(studentId, progress)),
    });
  } catch {
    // Keep local storage as the fallback if Supabase is temporarily unavailable.
  }
}

function serializeLessonComment(comment: LessonComment) {
  return {
    fields: {
      id: firestoreString(comment.id),
      lessonId: firestoreString(comment.lessonId),
      studentId: firestoreString(comment.studentId),
      studentName: firestoreString(comment.studentName),
      text: firestoreString(comment.text),
      createdAt: firestoreInteger(comment.createdAt),
    },
  };
}

function parseFirestoreLessonComment(document: { name?: string; fields?: FirestoreFields }): LessonComment | null {
  const fields = document.fields || {};
  const id = readFirestoreString(fields, 'id') || document.name?.split('/').pop() || '';
  const lessonId = readFirestoreString(fields, 'lessonId');
  const studentId = readFirestoreString(fields, 'studentId');
  const studentName = readFirestoreString(fields, 'studentName');
  const text = sanitizeUserText(readFirestoreString(fields, 'text'));
  const createdAt = readFirestoreNumber(fields, 'createdAt');
  if (!id || !lessonId || !studentId || !studentName || !text || !createdAt) return null;
  return { id, lessonId, studentId, studentName, text, createdAt };
}

function mergeLessonComments(...commentGroups: LessonComment[][]) {
  const byId = new Map<string, LessonComment>();
  commentGroups.flat().forEach((comment) => byId.set(comment.id, comment));
  return Array.from(byId.values()).sort((a, b) => b.createdAt - a.createdAt);
}

async function fetchFirebaseLessonComments() {
  if (!isFirebaseConfigured()) return [];
  try {
    const response = await fetch(`${firestoreBaseUrl}/lessonComments?key=${firebaseConfig.apiKey}`);
    if (!response.ok) return [];
    const data = await response.json() as { documents?: Array<{ name?: string; fields?: FirestoreFields }> };
    return (data.documents || [])
      .map(parseFirestoreLessonComment)
      .filter(Boolean) as LessonComment[];
  } catch {
    return [];
  }
}

async function saveLessonCommentToFirebase(comment: LessonComment) {
  if (!isFirebaseConfigured()) return;
  try {
    await fetch(`${firestoreBaseUrl}/lessonComments/${encodeURIComponent(comment.id)}?key=${firebaseConfig.apiKey}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(serializeLessonComment(comment)),
    });
  } catch {
    // Keep local storage as the fallback if Firebase is temporarily unavailable.
  }
}

async function deleteLessonCommentFromFirebase(commentId: string) {
  if (!isFirebaseConfigured()) return;
  try {
    await fetch(`${firestoreBaseUrl}/lessonComments/${encodeURIComponent(commentId)}?key=${firebaseConfig.apiKey}`, {
      method: 'DELETE',
    });
  } catch {
    // Deleted ids are kept locally so removed comments do not reappear during a temporary outage.
  }
}

function serializeLearningProgress(studentId: string, progress: LearningProgress) {
  const watchFields = Object.fromEntries(
    Object.entries(progress.watchProgressByLessonId).map(([lessonId, value]) => [lessonId, firestoreInteger(value)]),
  );
  return {
    fields: {
      studentId: firestoreString(studentId),
      currentLessonId: firestoreString(progress.currentLessonId),
      completedLessonIds: {
        arrayValue: {
          values: progress.completedLessonIds.map((lessonId) => firestoreString(lessonId)),
        },
      },
      watchProgressByLessonId: {
        mapValue: { fields: watchFields },
      },
    },
  };
}

function parseFirestoreLearningProgress(document: { name?: string; fields?: FirestoreFields }, lessons: LessonRecord[]) {
  const fields = document.fields || {};
  const studentId = readFirestoreString(fields, 'studentId') || document.name?.split('/').pop() || '';
  if (!studentId) return null;
  const completedLessonIds = fields.completedLessonIds?.arrayValue?.values
    ?.map((value) => value.stringValue || '')
    .filter(Boolean) || [];
  const watchProgressByLessonId = Object.fromEntries(
    Object.entries(fields.watchProgressByLessonId?.mapValue?.fields || {})
      .map(([lessonId, value]) => [lessonId, Number(value.integerValue ?? value.doubleValue ?? 0)])
      .filter(([, value]) => Number.isFinite(value)),
  );
  const progress = normalizeLearningProgress({
    completedLessonIds,
    currentLessonId: readFirestoreString(fields, 'currentLessonId'),
    watchProgressByLessonId,
  }, lessons);
  return { studentId, progress };
}

function getProgressScore(progress: LearningProgress) {
  const watchTotal = Object.values(progress.watchProgressByLessonId).reduce((total, value) => total + value, 0);
  return (progress.completedLessonIds.length * 10000) + watchTotal;
}

function mergeStudentProgress(local: StudentProgressById, cloud: StudentProgressById, lessons: LessonRecord[]) {
  const merged: StudentProgressById = {};
  const ids = new Set([...Object.keys(local), ...Object.keys(cloud)]);
  ids.forEach((studentId) => {
    const localProgress = local[studentId] ? sanitizeLearningProgress(local[studentId], lessons) : undefined;
    const cloudProgress = cloud[studentId] ? sanitizeLearningProgress(cloud[studentId], lessons) : undefined;
    if (localProgress && cloudProgress) {
      merged[studentId] = getProgressScore(localProgress) > getProgressScore(cloudProgress) ? localProgress : cloudProgress;
      return;
    }
    if (localProgress) merged[studentId] = localProgress;
    if (cloudProgress) merged[studentId] = cloudProgress;
  });
  return merged;
}

async function fetchFirebaseStudentProgress(lessons: LessonRecord[]) {
  if (!isFirebaseConfigured()) return {};
  try {
    const response = await fetch(`${firestoreBaseUrl}/studentProgress?key=${firebaseConfig.apiKey}`);
    if (!response.ok) return {};
    const data = await response.json() as { documents?: Array<{ name?: string; fields?: FirestoreFields }> };
    return Object.fromEntries(
      (data.documents || [])
        .map((document) => parseFirestoreLearningProgress(document, lessons))
        .filter(Boolean)
        .map((item) => [item!.studentId, item!.progress]),
    );
  } catch {
    return {};
  }
}

async function saveStudentProgressToFirebase(studentId: string, progress: LearningProgress) {
  if (!isFirebaseConfigured()) return;
  try {
    await fetch(`${firestoreBaseUrl}/studentProgress/${encodeURIComponent(studentId)}?key=${firebaseConfig.apiKey}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(serializeLearningProgress(studentId, progress)),
    });
  } catch {
    // Keep local storage as the fallback if Firebase is temporarily unavailable.
  }
}

function getCompletedSet(progress: LearningProgress) {
  return new Set(progress.completedLessonIds);
}

function getNextLessonId(completedLessonIds: string[], lessons: LessonRecord[] = lessonCatalog) {
  const completed = new Set(completedLessonIds);
  return lessons.find((lesson) => !completed.has(lesson.id))?.id || lessons[lessons.length - 1]?.id || '';
}

function getCurrentLesson(progress: LearningProgress, lessons: LessonRecord[] = lessonCatalog) {
  const current = lessons.find((lesson) => lesson.id === progress.currentLessonId);
  if (current && isLessonUnlocked(current, progress, lessons)) return current;
  return lessons.find((lesson) => !getCompletedSet(progress).has(lesson.id)) || lessons[0];
}

function getCompletedLessonCount(progress: LearningProgress, lessons: LessonRecord[] = lessonCatalog) {
  const validIds = new Set(lessons.map((lesson) => lesson.id));
  return progress.completedLessonIds.filter((id) => validIds.has(id)).length;
}

function getCourseProgressPercent(progress: LearningProgress, lessons: LessonRecord[] = lessonCatalog) {
  if (lessons.length === 0) return 0;
  const total = lessons.every((lesson) => lesson.courseTitle === fullStackCourse.name)
    ? Math.max(lessons.length, fullStackCourse.lessonCount + fullStackOrientation.length) : lessons.length;
  return Math.round((getCompletedLessonCount(progress, lessons) / total) * 100);
}

function isLessonUnlocked(lesson: LessonRecord, progress: LearningProgress, lessons: LessonRecord[] = lessonCatalog) {
  const completed = getCompletedSet(progress);
  const firstIncomplete = lessons.find((item) => !completed.has(item.id)) || lessons[lessons.length - 1];
  return completed.has(lesson.id) || lesson.globalIndex <= firstIncomplete.globalIndex;
}

function getModuleLearningState(moduleIndex: number, progress: LearningProgress, lessons: LessonRecord[] = lessonCatalog) {
  const moduleLessons = lessons.filter((lesson) => lesson.moduleIndex === moduleIndex);
  const completed = getCompletedSet(progress);
  const completedCount = moduleLessons.filter((lesson) => completed.has(lesson.id)).length;
  const progressValue = moduleLessons.length ? Math.round((completedCount / moduleLessons.length) * 100) : 0;
  const unlocked = moduleLessons.some((lesson) => isLessonUnlocked(lesson, progress, lessons));
  const status = moduleLessons.length > 0 && completedCount === moduleLessons.length ? 'Completed' : unlocked ? 'In progress' : 'Locked';
  return { completedCount, progressValue, status };
}

const homeStats: Array<{ label: string; value: string; icon: IconType }> = [
  { label: 'Lessons', value: `${digitalMarketingLessons.length}`, icon: PlayCircle },
  { label: 'Modules', value: '8+', icon: BookOpen },
  { label: 'Live Class', value: 'Weekly', icon: CalendarDays },
  { label: 'Next Course', value: 'Media Buying', icon: ArrowRight },
];

const homeBenefits: Array<{ title: string; text: string; icon: IconType }> = [
  { title: `${digitalMarketingLessons.length} structured lessons`, text: 'Open your lesson list and continue from the next available video.', icon: BookOpen },
  { title: 'No skipping system', text: 'Watch the required video progress to unlock the next lesson.', icon: Lock },
  { title: 'Assignments & capstone', text: 'Download the task, finish your work, and submit it before the deadline.', icon: ClipboardCheck },
  { title: 'Next course path', text: 'Finish this course first, then continue to Digital Media Planning & Buying.', icon: Video },
];

const platformSignals: Array<{ label: string; value: string; detail: string }> = [
  { label: 'Student access', value: '50+', detail: 'Prepared accounts for enrolled learners' },
  { label: 'Course paths', value: '3', detail: 'Digital Marketing, Media Buying, and Full Stack Digital Marketer' },
  { label: 'Lesson activity', value: 'Live', detail: 'Progress and questions stay organized by lesson' },
  { label: 'Payment plans', value: 'Clear', detail: 'Paid amounts, balances, and dates in one place' },
];

const enrollmentSteps: Array<{ title: string; text: string; icon: IconType }> = [
  { title: 'Choose the right course', text: 'Review the course outcome, modules, and study path before enrolling.', icon: BookOpen },
  { title: 'Payment level', text: 'Students see the course fee and choose the payment readiness before submitting.', icon: CreditCard },
  { title: 'Confirm enrollment', text: 'Course access and learning timeline are prepared after payment review.', icon: ShieldCheck },
  { title: 'Receive account access', text: 'Student logs in with the assigned email and password.', icon: Users },
];

const publicPageSeoDetails: Record<string, { title: string; description: string; path: string }> = {
  'Full Stack Registration': {
    title: 'Register - Full Stack Digital Marketer | Ye Htet Digital Edu',
    description: 'Register for Full Stack Digital Marketer, starting 7 December 2026. Choose live sessions or video class. 42 lessons, 40 labs, 14 weeks and 84 hours.',
    path: fullStackCourse.path,
  },
  Home: {
    title: 'Ye Htet Digital Edu - Digital Marketing LMS',
    description: 'Learn digital marketing, media planning, and media buying with guided video lessons, practical templates, and student progress tracking.',
    path: '/',
  },
  Courses: {
    title: 'Digital Marketing Courses | Ye Htet Digital Edu',
    description: 'Explore digital marketing and media buying courses with clear outcomes, practical projects, and guided enrollment.',
    path: '/courses',
  },
  'Teaching Method': {
    title: 'Teaching Method | Ye Htet Digital Edu',
    description: 'See how Ye Htet Digital Edu teaches digital marketing with guided lessons, assignments, feedback, live support, and portfolio practice.',
    path: '/teaching-method',
  },
  'Growth Resources': {
    title: 'Digital Marketing Resources | Ye Htet Digital Edu',
    description: 'Read practical digital marketing, media planning, SEO, AEO, and GEO learning resources for students and business owners.',
    path: '/marketing-resources',
  },
  'Learning Path': {
    title: 'Learning Path | Ye Htet Digital Edu',
    description: 'Follow a structured roadmap from digital marketing fundamentals to media buying, optimization, reporting, and portfolio work.',
    path: '/learning-path',
  },
  Login: {
    title: 'Student Login | Ye Htet Digital Edu',
    description: 'Log in to access assigned lessons, resources, comments, and progress tracking in Ye Htet Digital Edu LMS.',
    path: '/login',
  },
};

const courseCatalogDetails: Record<
  string,
  {
    duration: string;
    credential: string;
    workload: string;
    outcome: string;
    project: string;
    skills: string[];
  }
> = {
  [fullStackCourse.name]: {
    duration: '14 weeks', credential: '1 capstone', workload: '84 learning hours',
    outcome: 'Plan, create, measure, and pitch a complete digital marketing campaign.',
    project: 'One portfolio-ready campaign pitch', skills: [...fullStackSkills],
  },
  [defaultCourseTitle]: {
    duration: '8 modules',
    credential: 'Certificate-ready',
    workload: 'Beginner friendly',
    outcome: 'Build a complete digital marketing foundation from funnel to campaign execution.',
    project: 'Final portfolio and campaign setup practice',
    skills: ['Marketing funnel', 'Meta ads', 'SEO basics', 'Analytics', 'Content planning'],
  },
  [mediaPlanningBuyingCourseTitle]: {
    duration: 'Intro + 11 modules',
    credential: 'Portfolio outcome',
    workload: 'Intermediate path',
    outcome: 'Plan, buy, optimize, and report campaigns across Meta, Google, and TikTok.',
    project: 'Client-ready media plan and KPI forecast',
    skills: ['Media planning', 'Budget pacing', 'Audience strategy', 'KPI forecasting', 'Reporting'],
  },
  [capstoneSupportCourseTitle]: {
    duration: 'Guided capstone',
    credential: 'Case-study support',
    workload: 'Project based',
    outcome: 'Turn your campaign work into a clean, presentation-ready portfolio case.',
    project: 'Campaign case study and presentation',
    skills: ['Case study', 'Creative direction', 'Campaign report', 'Presentation'],
  },
};

const learningAssuranceCards: Array<{ title: string; text: string; icon: IconType; tag: string }> = [
  {
    title: 'Guided course path',
    text: 'Lessons are arranged in sequence so students know exactly what to study next.',
    icon: BookOpen,
    tag: 'Structured',
  },
  {
    title: 'Practical assignments',
    text: 'Templates, briefs, and campaign exercises help students apply each topic.',
    icon: ClipboardCheck,
    tag: 'Hands-on',
  },
  {
    title: 'Progress tracking',
    text: 'Watch progress, comments, and learning activity stay connected to each lesson.',
    icon: BarChart3,
    tag: 'Tracked',
  },
  {
    title: 'Enrollment support',
    text: 'Students can submit contact details, payment level, and slip attachment in one flow.',
    icon: ShieldCheck,
    tag: 'Clear access',
  },
];

const learningJourneyRows: Array<{ step: string; title: string; text: string; icon: IconType }> = [
  { step: '01', title: 'Explore the syllabus', text: 'Review course modules, outcomes, and skill coverage before enrolling.', icon: Search },
  { step: '02', title: 'Enroll and confirm payment', text: 'Submit your student detail, payment status, and slip attachment.', icon: CreditCard },
  { step: '03', title: 'Study in order', text: 'Watch lessons, unlock the next topic, and keep progress organized.', icon: PlayCircle },
  { step: '04', title: 'Finish with proof of skill', text: 'Complete assignments, templates, and the final portfolio project.', icon: GraduationCap },
];

const careerSkillTags = [
  'Meta ads setup',
  'Audience research',
  'Marketing funnel',
  'Media buying',
  'Budget planning',
  'KPI forecasting',
  'Campaign reporting',
  'Landing page tracking',
  'Creative testing',
  'Client communication',
];

const relatedPublicPages: Array<{ title: string; text: string; image: string; target: PageName; cta: string }> = [
  {
    title: 'Teaching method',
    text: 'See how lessons, templates, assignments, and live support are organized for practical learning.',
    image: teachingMethodImageUrl,
    target: 'Teaching Method',
    cta: 'View teaching method',
  },
  {
    title: 'Growth resources',
    text: 'Learn the basics of SEO, AEO, GEO, tracking, media planning, and campaign strategy before enrolling.',
    image: growthResourcesImageUrl,
    target: 'Growth Resources',
    cta: 'Read resources',
  },
];

const teachingMethodCards: Array<{ title: string; text: string; icon: IconType }> = [
  {
    title: 'Concept first',
    text: 'Each topic starts with the business reason behind the tactic, so students understand why the tool matters.',
    icon: BookOpen,
  },
  {
    title: 'Watch and practice',
    text: 'Video lessons are paired with templates, exercises, and campaign examples students can apply immediately.',
    icon: PlayCircle,
  },
  {
    title: 'Feedback loop',
    text: 'Students can ask questions under lessons and bring blockers into live class or admin review.',
    icon: MessageCircle,
  },
  {
    title: 'Portfolio outcome',
    text: 'The learning path points toward a campaign plan, reporting summary, and portfolio-ready case study.',
    icon: GraduationCap,
  },
];

const teachingProofPoints = [
  'Sequential lessons with unlock behavior',
  'Downloadable templates and resource files',
  'Assignment-driven campaign practice',
  'Lesson comments for questions and feedback',
  'Live class support for review and discussion',
  'Portfolio and capstone project direction',
];

const resourceGuides: Array<{ title: string; summary: string; keywords: string[] }> = [
  {
    title: 'What is digital marketing?',
    summary: 'Digital marketing is the process of reaching, educating, and converting customers through online channels such as content, ads, search, tracking, and analytics.',
    keywords: ['Digital marketing', 'Funnel', 'Customer journey'],
  },
  {
    title: 'What is media planning and buying?',
    summary: 'Media planning decides the audience, message, channel, budget, and KPI. Media buying turns that plan into campaigns across platforms like Meta, Google, and TikTok.',
    keywords: ['Media planning', 'Media buying', 'KPI'],
  },
  {
    title: 'What are SEO, AEO, and GEO?',
    summary: 'SEO helps search engines crawl, index, and rank useful pages. AEO prepares concise answers for search assistants. GEO focuses on visibility inside generative AI search experiences.',
    keywords: ['SEO', 'AEO', 'GEO'],
  },
  {
    title: 'Why tracking matters before running ads',
    summary: 'Campaign tracking connects clicks, landing pages, events, leads, and sales so students can optimize based on data instead of guessing.',
    keywords: ['Meta Pixel', 'Analytics', 'Conversion tracking'],
  },
];

const answerEngineTopics: Array<{ question: string; answer: string }> = [
  {
    question: 'Who is Ye Htet Digital Edu for?',
    answer: 'It is for students, freelancers, and business owners who want practical digital marketing and media buying training with lessons, templates, and guided projects.',
  },
  {
    question: 'What courses are available?',
    answer: 'The public course paths cover Digital Marketing Beginner to Professional, Digital Media Planning & Buying, and Full Stack Digital Marketer, with portfolio support available as a practical capstone path.',
  },
  {
    question: 'How does enrollment work?',
    answer: 'Students choose a course, submit contact details, select payment readiness, attach a payment slip when available, and wait for account access confirmation.',
  },
  {
    question: 'What makes the training practical?',
    answer: 'The training combines video lessons, downloadable templates, assignments, campaign planning exercises, live class support, and lesson-level questions.',
  },
];

const enrollmentTransport = getEnrollmentTransport(
  supabaseConfig.url,
  getEnvSetting('VITE_ENROLLMENT_STORAGE'),
  getEnvSetting('VITE_FORMSPREE_ENROLLMENT_ENDPOINT', 'VITE_FORMSPREE_CONTACT_ENDPOINT') || 'https://formspree.io/f/xrpbqvjb',
);
const registrationFormEndpoint = getEnvSetting('VITE_FORMSPREE_REGISTRATION_ENDPOINT', 'VITE_FORMSPREE_ENROLLMENT_ENDPOINT', 'VITE_FORMSPREE_CONTACT_ENDPOINT') || 'https://formspree.io/f/xrpbqvjb';
const enrollmentContactOptions = ['Phone call', 'Viber', 'Telegram', 'Messenger', 'Email'];
const enrollmentPaymentOptions: EnrollmentChoiceOption[] = [
  { value: 'Ready to pay', title: 'Ready to pay', detail: 'I will transfer after checking the payment account.' },
  { value: 'Payment already sent', title: 'Payment already sent', detail: 'Slip file must be attached before continuing.' },
  { value: 'Need payment instructions', title: 'Need instructions', detail: 'Admin should explain the payment steps first.' },
  { value: 'Need installment support', title: 'Need installment support', detail: 'I want admin help with partial payment timing.' },
];
const enrollmentPaymentPlanOptions: EnrollmentChoiceOption[] = [
  { value: 'Full payment', title: 'Full payment', detail: 'Pay the full course fee in one transfer.' },
  { value: 'Installment / partial payment', title: 'Installment / partial payment', detail: 'Start with a partial payment and settle the balance later.' },
  { value: 'Admin guidance needed', title: 'Admin guidance needed', detail: 'Let the admin confirm the best payment plan.' },
];
const enrollmentPaymentSlipDefault = 'No slip file attached yet';
const enrollmentPaymentSlipAttached = 'Slip attached in enrollment form';
const enrollmentPaymentAccounts: EnrollmentPaymentAccount[] = [
  {
    key: 'Myanmar - KBZ Pay',
    region: 'Myanmar',
    title: 'KBZ Pay',
    bank: 'KBZ Pay',
    name: 'Khant Kyaw Swar',
    accountLabel: 'Phone number',
    accountNumber: '095414499',
    helper: 'For students paying from Myanmar.',
    icon: Smartphone,
  },
  {
    key: 'Thailand - SCB Bank',
    region: 'Thailand',
    title: 'SCB Bank',
    bank: 'SCB (Siam Commercial Bank)',
    name: 'Ye Htet Aung',
    accountLabel: 'Account number',
    accountNumber: '816-288602-3',
    helper: 'For students paying from Thailand.',
    icon: Landmark,
  },
];

const instructorHighlights: Array<{ label: string; value: string }> = [
  { label: 'Teaching focus', value: 'Practical digital marketing execution' },
  { label: 'Live support', value: 'Weekly live class and lesson comments' },
  { label: 'Student outcome', value: 'Portfolio-ready campaign planning' },
];

const studentTestimonials: Array<{ name: string; role: string; quote: string }> = [
  {
    name: 'Digital Marketing Student',
    role: 'Beginner to Professional',
    quote: 'The lesson order makes it easy to start from zero and continue without getting lost.',
  },
  {
    name: 'Media Buying Student',
    role: 'Planning & Buying',
    quote: 'Templates, video lessons, and progress tracking help me keep the study plan clear.',
  },
  {
    name: 'Course Learner',
    role: 'Guided learning',
    quote: 'Progress, comments, and resources stay connected, so every lesson feels easy to follow.',
  },
];

const publicFaqs: Array<{ question: string; answer: string }> = [
  {
    question: 'How do students get access?',
    answer: 'Students receive an assigned login email and password after enrollment is confirmed.',
  },
  {
    question: 'Can students ask questions under each video?',
    answer: 'Yes. Students can leave comments or questions under each lesson video.',
  },
  {
    question: 'Does progress save across devices?',
    answer: 'Yes. Progress, comments, and lesson activity can sync beyond one browser when the shared data server is connected.',
  },
  {
    question: 'Is there live class support?',
    answer: 'Yes. Weekly and instant live class rooms are available through the Live Class area.',
  },
];

const seededStudentPassword = defaultStudentPassword;

const seededStudentAccounts: Student[] = [
  { id: 'STU-SEED-001', name: 'Kaung Thant Khine', email: 'kaungthantkhine@gmail.com', password: seededStudentPassword, course: defaultCourseTitle, progress: 0, status: 'Active', lastActive: 'Not started', joined: 'Jun 13, 2026', assignments: '0 / 0 submitted', quizScore: 'Not started' },
  { id: 'STU-SEED-002', name: 'Aung Naing Win', email: 'aungnaingwin971985@gmail.com', password: seededStudentPassword, course: defaultCourseTitle, progress: 0, status: 'Active', lastActive: 'Not started', joined: 'Jun 13, 2026', assignments: '0 / 0 submitted', quizScore: 'Not started' },
  { id: 'STU-SEED-003', name: 'Mya Myat Tar Khin', email: 'myamyattarkhin.01@gmail.com', password: seededStudentPassword, course: defaultCourseTitle, progress: 0, status: 'Active', lastActive: 'Not started', joined: 'Jun 13, 2026', assignments: '0 / 0 submitted', quizScore: 'Not started' },
  { id: 'STU-SEED-004', name: 'Seint Seint YJ', email: 'seintseint.yj@gmail.com', password: seededStudentPassword, course: defaultCourseTitle, progress: 0, status: 'Active', lastActive: 'Not started', joined: 'Jun 13, 2026', assignments: '0 / 0 submitted', quizScore: 'Not started' },
  { id: 'STU-SEED-005', name: 'Train 163201', email: 'train163201@gmail.com', password: seededStudentPassword, course: defaultCourseTitle, progress: 0, status: 'Active', lastActive: 'Not started', joined: 'Jun 13, 2026', assignments: '0 / 0 submitted', quizScore: 'Not started' },
  { id: 'STU-SEED-006', name: 'Yamon Zin', email: 'yamonzin14@gmail.com', password: seededStudentPassword, course: defaultCourseTitle, progress: 0, status: 'Active', lastActive: 'Not started', joined: 'Jun 13, 2026', assignments: '0 / 0 submitted', quizScore: 'Not started' },
  { id: 'STU-SEED-007', name: 'Ye Thu Leo', email: 'yethu.leo.mm@gmail.com', password: seededStudentPassword, course: defaultCourseTitle, progress: 0, status: 'Active', lastActive: 'Not started', joined: 'Jun 13, 2026', assignments: '0 / 0 submitted', quizScore: 'Not started' },
  { id: 'STU-SEED-008', name: 'Htet Ben', email: 'htetben7@gmail.com', password: seededStudentPassword, course: defaultCourseTitle, progress: 0, status: 'Active', lastActive: 'Not started', joined: 'Jun 22, 2026', assignments: '0 / 0 submitted', quizScore: 'Not started' },
  { id: 'STU-SEED-009', name: 'Thet Paing Phyo', email: 'thetpaingphyo70@gmail.com', password: seededStudentPassword, course: defaultCourseTitle, progress: 0, status: 'Active', lastActive: 'Not started', joined: 'Jun 24, 2026', assignments: '0 / 0 submitted', quizScore: 'Not started' },
  { id: 'STU-SEED-010', name: 'Ei Khin', email: 'ei2khin@gmail.com', password: seededStudentPassword, course: defaultCourseTitle, progress: 0, status: 'Active', lastActive: 'Not started', joined: 'Jun 24, 2026', assignments: '0 / 0 submitted', quizScore: 'Not started' },
  { id: 'STU-SEED-011', name: 'Theint', email: 'theint100498@gmail.com', password: seededStudentPassword, course: defaultCourseTitle, progress: 0, status: 'Active', lastActive: 'Not started', joined: 'Jun 24, 2026', assignments: '0 / 0 submitted', quizScore: 'Not started' },
  { id: 'STU-SEED-012', name: 'Mon Kyi Phyu', email: 'monkyiphyu27@gmail.com', password: seededStudentPassword, course: defaultCourseTitle, progress: 0, status: 'Active', lastActive: 'Not started', joined: 'Jun 26, 2026', assignments: '0 / 0 submitted', quizScore: 'Not started' },
  { id: 'STU-SEED-013', name: 'Zwe Zarni Hein', email: 'zwezarnihein1@gmail.com', password: seededStudentPassword, course: defaultCourseTitle, progress: 0, status: 'Active', lastActive: 'Not started', joined: 'Aug 2, 2026', assignments: '0 / 0 submitted', quizScore: 'Not started' },
  { id: 'STU-SEED-014', name: 'Sai Khant Kyaw', email: 'saikhantkyaw1552@gmail.com', password: seededStudentPassword, course: defaultCourseTitle, progress: 0, status: 'Active', lastActive: 'Not started', joined: 'Aug 21, 2026', assignments: '0 / 0 submitted', quizScore: 'Not started' },
  { id: 'STU-SEED-015', name: 'Hsu Aein Si Htwe', email: 'hsuaeinsihtwe1@gmail.com', password: seededStudentPassword, course: defaultCourseTitle, progress: 0, status: 'Active', lastActive: 'Not started', joined: 'Aug 21, 2026', assignments: '0 / 0 submitted', quizScore: 'Not started' },
  { id: 'STU-SEED-016', name: 'Ye Khant Zan', email: 'yekhantzan@gmail.com', password: seededStudentPassword, course: defaultCourseTitle, progress: 0, status: 'Active', lastActive: 'Not started', joined: 'Aug 21, 2026', assignments: '0 / 0 submitted', quizScore: 'Not started' },
  { id: 'STU-SEED-017', name: 'M Hirfan', email: 'mhirfan997@gmail.com', password: seededStudentPassword, course: defaultCourseTitle, progress: 0, status: 'Active', lastActive: 'Not started', joined: 'Aug 21, 2026', assignments: '0 / 0 submitted', quizScore: 'Not started' },
  { id: 'STU-SEED-018', name: 'Thit San Kha', email: 'thitsankha39@gmail.com', password: seededStudentPassword, course: defaultCourseTitle, progress: 0, status: 'Active', lastActive: 'Not started', joined: 'Aug 21, 2026', assignments: '0 / 0 submitted', quizScore: 'Not started' },
  { id: 'STU-SEED-019', name: 'Ko Phyo', email: 'noveldesignstudio@gmail.com', password: seededStudentPassword, course: defaultCourseTitle, progress: 0, status: 'Active', lastActive: 'Not started', joined: 'Aug 22, 2026', assignments: '0 / 0 submitted', quizScore: 'Not started' },
  { id: 'STU-SEED-020', name: 'Ye Min Htet', email: 'yeminhtet81023@gmail.com', password: seededStudentPassword, course: defaultCourseTitle, courses: [defaultCourseTitle, mediaPlanningBuyingCourseTitle], progress: 0, status: 'Active', lastActive: 'Not started', joined: 'Aug 22, 2026', assignments: '0 / 0 submitted', quizScore: 'Not started' },
  { id: 'STU-SEED-021', name: 'Wai Lynn', email: 'wailynn576@gmail.com', password: seededStudentPassword, course: defaultCourseTitle, progress: 0, status: 'Active', lastActive: 'Not started', joined: 'Aug 23, 2026', assignments: '0 / 0 submitted', quizScore: 'Not started' },
  { id: 'STU-SEED-022', name: 'Hein Htet Wai', email: 'heinhtetwai1822@gmail.com', password: seededStudentPassword, course: defaultCourseTitle, progress: 0, status: 'Active', lastActive: 'Not started', joined: 'Aug 23, 2026', assignments: '0 / 0 submitted', quizScore: 'Not started' },
  { id: 'STU-SEED-023', name: 'Aung KLM', email: 'aung.klm1379@gmail.com', password: seededStudentPassword, course: defaultCourseTitle, progress: 0, status: 'Active', lastActive: 'Not started', joined: 'Aug 23, 2026', assignments: '0 / 0 submitted', quizScore: 'Not started' },
  { id: 'STU-SEED-024', name: 'Teresa Teresa', email: 'teresateresa251199@gmail.com', password: seededStudentPassword, course: defaultCourseTitle, progress: 0, status: 'Active', lastActive: 'Not started', joined: 'Aug 23, 2026', assignments: '0 / 0 submitted', quizScore: 'Not started' },
  { id: 'STU-SEED-025', name: 'Aung Moe Htwe', email: 'aungmoehtwe220@gmail.com', password: seededStudentPassword, course: defaultCourseTitle, progress: 0, status: 'Active', lastActive: 'Not started', joined: 'Aug 23, 2026', assignments: '0 / 0 submitted', quizScore: 'Not started' },
  { id: 'STU-SEED-026', name: 'Min Min', email: 'minmin154993@gmail.com', password: seededStudentPassword, course: defaultCourseTitle, progress: 0, status: 'Active', lastActive: 'Not started', joined: 'Aug 23, 2026', assignments: '0 / 0 submitted', quizScore: 'Not started' },
  { id: 'STU-SEED-027', name: 'Yoon Thiri Hlaing', email: 'yoonthirihlaing01@gmail.com', password: seededStudentPassword, course: defaultCourseTitle, progress: 0, status: 'Active', lastActive: 'Not started', joined: 'Aug 23, 2026', assignments: '0 / 0 submitted', quizScore: 'Not started' },
  { id: 'STU-SEED-028', name: 'K Nyi', email: 'knyi1122001@gmail.com', password: seededStudentPassword, course: defaultCourseTitle, progress: 0, status: 'Active', lastActive: 'Not started', joined: 'Aug 23, 2026', assignments: '0 / 0 submitted', quizScore: 'Not started' },
  { id: 'STU-SEED-029', name: 'Phoo Pyae Sone Han', email: 'phoopyaesonehan881212@gmail.com', password: seededStudentPassword, course: defaultCourseTitle, progress: 0, status: 'Active', lastActive: 'Not started', joined: 'Aug 23, 2026', assignments: '0 / 0 submitted', quizScore: 'Not started' },
  { id: 'STU-SEED-030', name: 'Pyae Phyo Kywe', email: 'pyaephyokywe27@gmail.com', password: seededStudentPassword, course: defaultCourseTitle, progress: 0, status: 'Active', lastActive: 'Not started', joined: 'Aug 23, 2026', assignments: '0 / 0 submitted', quizScore: 'Not started' },
  { id: 'STU-SEED-031', name: 'Blind Frog', email: 'blindfrog84@gmail.com', password: seededStudentPassword, course: defaultCourseTitle, progress: 0, status: 'Active', lastActive: 'Not started', joined: 'Aug 23, 2026', assignments: '0 / 0 submitted', quizScore: 'Not started' },
  { id: 'STU-SEED-032', name: 'Shwe Yee Naing', email: 'shweyeenaing1692025@gmail.com', password: seededStudentPassword, course: defaultCourseTitle, progress: 0, status: 'Active', lastActive: 'Not started', joined: 'Aug 23, 2026', assignments: '0 / 0 submitted', quizScore: 'Not started' },
  { id: 'STU-SEED-033', name: 'Mya Myint Zu Hnin', email: 'myamyintzuhnin214@gmail.com', password: seededStudentPassword, course: defaultCourseTitle, progress: 0, status: 'Active', lastActive: 'Not started', joined: 'Aug 23, 2026', assignments: '0 / 0 submitted', quizScore: 'Not started' },
  { id: 'STU-SEED-034', name: 'Eain Dray Pyae Pyae', email: 'eaindraypyaepyae37@gmail.com', password: seededStudentPassword, course: defaultCourseTitle, progress: 0, status: 'Active', lastActive: 'Not started', joined: 'Aug 29, 2026', assignments: '0 / 0 submitted', quizScore: 'Not started' },
  { id: 'STU-SEED-035', name: 'Zarni Htike', email: 'zarni.htike777@gmail.com', password: seededStudentPassword, course: defaultCourseTitle, progress: 0, status: 'Active', lastActive: 'Not started', joined: 'Sep 2, 2026', assignments: '0 / 0 submitted', quizScore: 'Not started' },
  { id: 'STU-SEED-036', name: 'Pyae Phyo Paing', email: 'pyaephyopaing.ember@gmail.com', password: seededStudentPassword, course: defaultCourseTitle, progress: 0, status: 'Active', lastActive: 'Not started', joined: 'Sep 7, 2026', assignments: '0 / 0 submitted', quizScore: 'Not started' },
  { id: 'STU-SEED-037', name: 'Sai Thet Ng Tun', email: 'saithetngtun@gmail.com', password: seededStudentPassword, course: defaultCourseTitle, progress: 0, status: 'Active', lastActive: 'Not started', joined: 'Sep 13, 2026', assignments: '0 / 0 submitted', quizScore: 'Not started' },
  { id: 'STU-SEED-038', name: 'Thin Myint Myat Htway', email: 'thinmyintmyathtway21696.21@gmail.com', password: seededStudentPassword, course: defaultCourseTitle, progress: 0, status: 'Active', lastActive: 'Not started', joined: 'Sep 13, 2026', assignments: '0 / 0 submitted', quizScore: 'Not started' },
  { id: 'STU-SEED-039', name: 'Nung Yoo', email: 'nungyoo1@gmail.com', password: seededStudentPassword, course: defaultCourseTitle, progress: 0, status: 'Active', lastActive: 'Not started', joined: 'Sep 13, 2026', assignments: '0 / 0 submitted', quizScore: 'Not started' },
  { id: 'STU-SEED-040', name: 'Phyo Thandar Aung', email: 'phyothandaraung141@gmail.com', password: seededStudentPassword, course: defaultCourseTitle, progress: 0, status: 'Active', lastActive: 'Not started', joined: 'Sep 13, 2026', assignments: '0 / 0 submitted', quizScore: 'Not started' },
  { id: 'STU-SEED-041', name: 'Cham Myae Quo', email: 'chammyaequo@gmail.com', password: seededStudentPassword, course: defaultCourseTitle, progress: 0, status: 'Active', lastActive: 'Not started', joined: 'Sep 13, 2026', assignments: '0 / 0 submitted', quizScore: 'Not started' },
  { id: 'STU-SEED-042', name: 'Morgen Dzyna', email: 'morgen.dzyna@gmail.com', password: seededStudentPassword, course: defaultCourseTitle, progress: 0, status: 'Active', lastActive: 'Not started', joined: 'Sep 13, 2026', assignments: '0 / 0 submitted', quizScore: 'Not started' },
  { id: 'STU-SEED-043', name: 'Thin Htoo Htike', email: 'thinhtoo9122005@gmail.com', phone: '09796156976', password: seededStudentPassword, course: mediaPlanningBuyingCourseTitle, progress: 0, status: 'Active', lastActive: 'Not started', joined: 'Sep 14, 2026', assignments: '0 / 0 submitted', quizScore: 'Not started' },
  { id: 'STU-SEED-044', name: 'Htoo Thinzar Kyaw', email: 'htootzkyaw@gmail.com', phone: '+971 509491015', password: seededStudentPassword, course: mediaPlanningBuyingCourseTitle, progress: 0, status: 'Active', lastActive: 'Not started', joined: 'Sep 14, 2026', assignments: '0 / 0 submitted', quizScore: 'Not started' },
  { id: 'STU-SEED-045', name: 'Yin Min Han', email: 'yinminhan777@gmail.com', phone: '095134905', password: seededStudentPassword, course: mediaPlanningBuyingCourseTitle, progress: 0, status: 'Active', lastActive: 'Not started', joined: 'Sep 15, 2026', assignments: '0 / 0 submitted', quizScore: 'Not started' },
  { id: 'STU-SEED-046', name: 'Win Myat Tun', email: 'winmyattun599@gmail.com', phone: '09666276404', password: seededStudentPassword, course: mediaPlanningBuyingCourseTitle, progress: 0, status: 'Active', lastActive: 'Not started', joined: 'Sep 15, 2026', assignments: '0 / 0 submitted', quizScore: 'Not started' },
  { id: 'STU-SEED-047', name: 'Wai Phyo', email: 'waiphyo.mike@outlook.com', phone: '09783624921', password: seededStudentPassword, course: mediaPlanningBuyingCourseTitle, progress: 0, status: 'Active', lastActive: 'Not started', joined: 'Sep 15, 2026', assignments: '0 / 0 submitted', quizScore: 'Not started' },
  { id: 'STU-SEED-048', name: 'Kyaw Min Naing', email: 'davidkyawminnaing.mm@gmail.com', phone: '09254040200', password: seededStudentPassword, course: mediaPlanningBuyingCourseTitle, progress: 0, status: 'Active', lastActive: 'Not started', joined: 'Sep 16, 2026', assignments: '0 / 0 submitted', quizScore: 'Not started' },
  { id: 'STU-SEED-049', name: 'Htun Nandar Aung', email: 'htunnandaraung92@gmail.com', password: seededStudentPassword, course: defaultCourseTitle, progress: 0, status: 'Active', lastActive: 'Not started', joined: 'Oct 7, 2026', assignments: '0 / 0 submitted', quizScore: 'Not started' },
  { id: 'STU-SEED-050', name: 'Thet Htar Aung', email: 'thethtaraung012@gmail.com', password: seededStudentPassword, course: defaultCourseTitle, progress: 0, status: 'Active', lastActive: 'Not started', joined: 'Oct 7, 2026', assignments: '0 / 0 submitted', quizScore: 'Not started' },
];

const tuitionPaymentRecords: TuitionPaymentRecord[] = [
  {
    id: 'PAY-STU-SEED-013-2026-08-02',
    studentId: 'STU-SEED-013',
    studentName: 'Zwe Zarni Hein',
    studentEmail: 'zwezarnihein1@gmail.com',
    course: defaultCourseTitle,
    tuitionFee: 620000,
    paidAmount: 620000,
    paidDate: '15th September 2026',
    note: 'Fully paid - first installment on 2nd August 2026, final payment received',
  },
  {
    id: 'PAY-STU-SEED-020-2026-09-16',
    studentId: 'STU-SEED-020',
    studentName: 'Ye Min Htet',
    studentEmail: 'yeminhtet81023@gmail.com',
    course: mediaPlanningBuyingCourseTitle,
    tuitionFee: 585000,
    paidAmount: 300000,
    paidDate: '16th September 2026',
    note: '10% discount from 650,000 MMK - 285,000 MMK remaining',
  },
  {
    id: 'PAY-STU-SEED-043-2026-09-14',
    studentId: 'STU-SEED-043',
    studentName: 'Thin Htoo Htike',
    studentEmail: 'thinhtoo9122005@gmail.com',
    course: mediaPlanningBuyingCourseTitle,
    tuitionFee: mediaPlanningBuyingTuitionFee,
    paidAmount: 300000,
    paidDate: '14th September 2026',
    note: 'Partial payment - 350,000 MMK remaining',
  },
  {
    id: 'PAY-STU-SEED-044-2026-09-14',
    studentId: 'STU-SEED-044',
    studentName: 'Htoo Thinzar Kyaw',
    studentEmail: 'htootzkyaw@gmail.com',
    course: mediaPlanningBuyingCourseTitle,
    tuitionFee: mediaPlanningBuyingTuitionFee,
    paidAmount: 350000,
    paidDate: '14th September 2026',
    note: 'Partial payment - 300,000 MMK remaining',
  },
  {
    id: 'PAY-STU-SEED-045-2026-09-15',
    studentId: 'STU-SEED-045',
    studentName: 'Yin Min Han',
    studentEmail: 'yinminhan777@gmail.com',
    course: mediaPlanningBuyingCourseTitle,
    tuitionFee: mediaPlanningBuyingTuitionFee,
    paidAmount: 325000,
    paidDate: '15th September 2026',
    note: 'Partial payment - 325,000 MMK remaining',
  },
  {
    id: 'PAY-STU-SEED-046-2026-09-15',
    studentId: 'STU-SEED-046',
    studentName: 'Win Myat Tun',
    studentEmail: 'winmyattun599@gmail.com',
    course: mediaPlanningBuyingCourseTitle,
    tuitionFee: mediaPlanningBuyingTuitionFee,
    paidAmount: 325000,
    paidDate: '15th September 2026',
    note: 'Partial payment - 325,000 MMK remaining',
  },
  {
    id: 'PAY-STU-SEED-047-2026-09-15',
    studentId: 'STU-SEED-047',
    studentName: 'Wai Phyo',
    studentEmail: 'waiphyo.mike@outlook.com',
    course: mediaPlanningBuyingCourseTitle,
    tuitionFee: mediaPlanningBuyingTuitionFee,
    paidAmount: 350000,
    paidDate: '15th September 2026',
    note: 'Partial payment - 300,000 MMK remaining',
  },
  {
    id: 'PAY-STU-SEED-048-2026-09-16',
    studentId: 'STU-SEED-048',
    studentName: 'Kyaw Min Naing',
    studentEmail: 'davidkyawminnaing.mm@gmail.com',
    course: mediaPlanningBuyingCourseTitle,
    tuitionFee: 585000,
    paidAmount: 300000,
    paidDate: '16th September 2026',
    note: '10% discount from 650,000 MMK - 285,000 MMK remaining',
  },
];

const defaultStudents: Student[] = seededStudentAccounts;

function removePlaceholderStudents(students: Student[]) {
  return students.filter((student) => !student.email.toLowerCase().endsWith('@example.com'));
}

function normalizeStoredStudent(student: Partial<Student>, index: number): Student {
  const course = typeof student.course === 'string' && student.course ? student.course : defaultCourseTitle;
  const courses = Array.isArray(student.courses)
    ? Array.from(new Set(student.courses.filter((item): item is string => typeof item === 'string' && Boolean(item))))
    : [course];
  return {
    id: typeof student.id === 'string' && student.id ? student.id : `STU-${String(index + 1).padStart(3, '0')}`,
    name: typeof student.name === 'string' && student.name ? student.name : 'Unnamed Student',
    email: typeof student.email === 'string' ? student.email.toLowerCase() : '',
    phone: typeof student.phone === 'string' ? student.phone : '',
    password: typeof student.password === 'string' ? student.password : '',
    authProvider: student.authProvider === 'supabase' ? 'supabase' : undefined,
    course,
    courses: courses.includes(course) ? courses : [course, ...courses],
    progress: typeof student.progress === 'number' ? student.progress : 0,
    status: student.status === 'Pending' ? 'Pending' : 'Active',
    lastActive: typeof student.lastActive === 'string' ? student.lastActive : 'Not started',
    joined: typeof student.joined === 'string' ? student.joined : new Date().toLocaleDateString(),
    assignments: typeof student.assignments === 'string' ? student.assignments : '0 / 0 submitted',
    quizScore: typeof student.quizScore === 'string' ? student.quizScore : 'Not started',
  };
}

function getStudentCourses(student: Student) {
  const courses = Array.isArray(student.courses) && student.courses.length > 0 ? student.courses : [student.course];
  return Array.from(new Set(courses.filter(Boolean)));
}

function canStudentOpenCourse(student: Student | null, courseTitle: string) {
  return Boolean(student && student.status === 'Active' && getStudentCourses(student).includes(courseTitle));
}

function getClassroomCourses(enrolledCourses: string[]) {
  return courseCards.filter((course) => enrolledCourses.includes(course.title));
}

function getPrimaryStudentCourse(student: Student) {
  return [...getStudentCourses(student)].reverse().find((courseTitle) => courseDetailsByTitle[courseTitle]) || defaultCourseTitle;
}

function mergeSeededStudentAccounts(students: Student[]) {
  const cleanStudents = removePlaceholderStudents(students);
  const seededByEmail = new Map(seededStudentAccounts.map((student) => [student.email.toLowerCase(), student]));
  const existingEmails = new Set<string>();
  const hydratedStudents = cleanStudents.map((student) => {
    const email = student.email.toLowerCase();
    existingEmails.add(email);
    const seededStudent = seededByEmail.get(email);
    if (!seededStudent || student.password || student.authProvider === 'supabase') return student;
    return { ...student, password: seededStudent.password };
  });
  const missingSeededAccounts = seededStudentAccounts.filter((student) => !existingEmails.has(student.email.toLowerCase()));
  return [...missingSeededAccounts, ...hydratedStudents];
}

function normalizeStoredStudents(value: unknown): Student[] {
  if (!Array.isArray(value)) return defaultStudents;
  return mergeSeededStudentAccounts(value.map((student, index) => normalizeStoredStudent(student as Partial<Student>, index)));
}

function readStoredStudents(): Student[] {
  if (typeof window === 'undefined') return defaultStudents;
  try {
    const stored = window.localStorage.getItem(studentStorageKey);
    if (!stored) return defaultStudents;
    return normalizeStoredStudents(JSON.parse(stored));
  } catch {
    return defaultStudents;
  }
}

function normalizeStoredTuitionPayment(payment: Partial<TuitionPaymentRecord>, index: number): TuitionPaymentRecord {
  const fallback = tuitionPaymentRecords[index] || tuitionPaymentRecords[0];
  const tuitionFee = Number(payment.tuitionFee ?? fallback?.tuitionFee ?? 0);
  const paidAmount = Number(payment.paidAmount ?? fallback?.paidAmount ?? 0);
  return {
    id: typeof payment.id === 'string' && payment.id ? payment.id : fallback?.id || `PAY-${String(index + 1).padStart(3, '0')}`,
    studentId: typeof payment.studentId === 'string' ? payment.studentId : fallback?.studentId || '',
    studentName: typeof payment.studentName === 'string' ? payment.studentName : fallback?.studentName || 'Unnamed Student',
    studentEmail: typeof payment.studentEmail === 'string' ? payment.studentEmail.toLowerCase() : fallback?.studentEmail || '',
    course: typeof payment.course === 'string' && payment.course ? payment.course : fallback?.course || defaultCourseTitle,
    tuitionFee: Number.isFinite(tuitionFee) ? Math.max(0, tuitionFee) : 0,
    paidAmount: Number.isFinite(paidAmount) ? Math.max(0, paidAmount) : 0,
    paidDate: typeof payment.paidDate === 'string' && payment.paidDate ? payment.paidDate : fallback?.paidDate || '',
    note: typeof payment.note === 'string' ? payment.note : fallback?.note,
  };
}

function mergeSeededTuitionPayments(payments: TuitionPaymentRecord[]) {
  const existingIds = new Set(payments.map((payment) => payment.id).filter(Boolean));
  const missingSeededPayments = tuitionPaymentRecords.filter((payment) => !existingIds.has(payment.id));
  return [...missingSeededPayments, ...payments];
}

function normalizeStoredTuitionPayments(value: unknown): TuitionPaymentRecord[] {
  if (!Array.isArray(value)) return tuitionPaymentRecords;
  return mergeSeededTuitionPayments(value.map((payment, index) => normalizeStoredTuitionPayment(payment as Partial<TuitionPaymentRecord>, index)));
}

function readStoredTuitionPayments(): TuitionPaymentRecord[] {
  if (typeof window === 'undefined') return tuitionPaymentRecords;
  try {
    const stored = window.localStorage.getItem(tuitionPaymentStorageKey);
    if (!stored) return tuitionPaymentRecords;
    return normalizeStoredTuitionPayments(JSON.parse(stored));
  } catch {
    return tuitionPaymentRecords;
  }
}

function formatMmk(amount: number) {
  return `${new Intl.NumberFormat('en-US').format(amount)} MMK`;
}

function getCourseEnrollmentFee(courseTitle: string) {
  if (courseTitle === fullStackCourse.name) return fullStackCourse.fee;
  if (courseTitle === mediaPlanningBuyingCourseTitle) return mediaPlanningBuyingTuitionFee;
  if (courseTitle === capstoneSupportCourseTitle) return 0;
  return defaultCourseTuitionFee;
}

function getEnrollmentPaymentAccount(paymentAccountKey: string) {
  return enrollmentPaymentAccounts.find((account) => account.key === paymentAccountKey) || enrollmentPaymentAccounts[0];
}

function formatFileSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getTuitionBalance(payment: TuitionPaymentRecord) {
  return Math.max(payment.tuitionFee - payment.paidAmount, 0);
}

function getTuitionPaymentStatus(payment: TuitionPaymentRecord) {
  if (payment.paidAmount >= payment.tuitionFee) return 'Paid';
  if (payment.paidAmount > 0) return 'Partial';
  return 'Unpaid';
}

function getStudentTuitionPayment(student: Student, payments: TuitionPaymentRecord[]) {
  if (student.authProvider === 'supabase') return student.tuitionPayment;
  const studentEmail = student.email.toLowerCase();
  return payments.find((payment) => (
    payment.studentId === student.id
    || payment.studentEmail.toLowerCase() === studentEmail
  ));
}

function readStoredLessonComments(): LessonComment[] {
  if (typeof window === 'undefined') return [];
  try {
    const stored = window.localStorage.getItem(lessonCommentStorageKey);
    if (!stored) return [];
    const parsed = JSON.parse(stored) as Partial<LessonComment>[];
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((comment) => (
        typeof comment.id === 'string'
        && typeof comment.lessonId === 'string'
        && typeof comment.studentId === 'string'
        && typeof comment.studentName === 'string'
        && typeof comment.text === 'string'
        && typeof comment.createdAt === 'number'
      ))
      .map((comment) => ({
        id: comment.id as string,
        lessonId: comment.lessonId as string,
        studentId: comment.studentId as string,
        studentName: comment.studentName as string,
        text: comment.text as string,
        createdAt: comment.createdAt as number,
      }));
  } catch {
    return [];
  }
}

function readStoredDeletedLessonCommentIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const stored = window.localStorage.getItem(deletedLessonCommentStorageKey);
    if (!stored) return [];
    const parsed = JSON.parse(stored) as unknown;
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string' && Boolean(id)) : [];
  } catch {
    return [];
  }
}

// =====================================================================
// Design tokens (dark performance style)
// =====================================================================
//
// One focused system used everywhere:
//   - Deep navy surfaces, glass borders, and a subtle grid background
//   - Bold, consistent type with mint accents
//   - Rounded controls without mixing several visual languages

const ui = {
  page: 'space-y-12 sm:space-y-16',
  card: 'lms-surface-panel rounded-[1.75rem] border p-6 backdrop-blur sm:p-8',
  cardSolid: 'lms-surface-panel-strong rounded-[1.75rem] border p-6 backdrop-blur sm:p-8',
  cardSubtle: 'lms-surface-panel rounded-[1.5rem] border p-5 backdrop-blur sm:p-6',
  eyebrow: 'text-[11px] font-black uppercase tracking-[0.24em] text-emerald-300',
  h1: 'text-4xl font-black leading-[1.02] tracking-normal text-white sm:text-5xl lg:text-6xl',
  h2: 'text-2xl font-black leading-tight tracking-normal text-white sm:text-3xl',
  h3: 'text-lg font-black text-white',
  body: 'text-[15px] leading-7 text-slate-300 sm:text-base',
  bodySm: 'text-sm leading-6 text-slate-300',
  btnPrimary:
    'lms-btn lms-btn-primary group inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-black text-[#03100f] transition duration-200 active:translate-y-0 sm:px-6',
  btnGhost:
    'lms-btn lms-btn-ghost group inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-bold text-slate-200 transition duration-200 active:translate-y-0 sm:px-6',
  btnSubtle:
    'lms-btn lms-btn-subtle group inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold text-slate-300 transition duration-200 active:translate-y-0',
  chip: 'inline-flex items-center gap-2 rounded-full border border-emerald-300/25 bg-emerald-300/[0.08] px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.18em] text-emerald-200 shadow-lg shadow-emerald-950/20 sm:px-4 sm:py-2 sm:text-[11px] sm:tracking-[0.24em]',
  chipMuted: 'inline-flex items-center gap-1.5 rounded-full border border-white/[0.10] bg-white/[0.04] px-3 py-1 text-[11px] font-medium text-slate-300',
  divider: 'border-t border-white/[0.08]',
} as const;

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ');
}

function getNextPage(page: PageName, isLoggedIn: boolean, role: Role, courseTitle?: string): PageName {
  if (page === 'Course Detail' && courseTitle === fullStackCourse.name) page = 'Student Dashboard';
  if (!isLoggedIn && protectedPages.includes(page)) return 'Login';
  if (isLoggedIn && page === 'Login') return role === 'admin' ? 'Admin Panel' : 'Student Dashboard';
  if (isLoggedIn && role === 'student' && adminOnlyPages.includes(page)) return 'Student Dashboard';
  return page;
}

// =====================================================================
// Brand mark
// =====================================================================

function LogoMark({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const boxSize = size === 'lg' ? 'h-16 w-16 rounded-[1.5rem]' : size === 'sm' ? 'h-10 w-10 rounded-xl' : 'h-12 w-12 rounded-2xl';
  const panelSize = size === 'lg' ? 'h-9 w-11 rounded-[1rem]' : size === 'sm' ? 'h-6 w-7 rounded-lg' : 'h-7 w-9 rounded-xl';
  const playSize = size === 'lg' ? 'border-y-[9px] border-l-[14px]' : size === 'sm' ? 'border-y-[6px] border-l-[9px]' : 'border-y-[7px] border-l-[11px]';
  return (
    <div className={cx('relative grid shrink-0 place-items-center overflow-hidden bg-gradient-to-br from-emerald-300 via-teal-300 to-cyan-300 shadow-xl shadow-emerald-500/20 ring-1 ring-emerald-100/50', boxSize)}>
      <div className="absolute inset-px rounded-[inherit] bg-white/10" />
      <div className={cx('relative grid place-items-center bg-[#07111b] shadow-inner shadow-black/30', panelSize)}>
        <span className={cx('ml-0.5 h-0 w-0 border-y-transparent border-l-emerald-200', playSize)} />
        <span className="absolute right-[18%] top-[22%] h-[56%] w-[12%] rounded-full bg-emerald-200/85" />
      </div>
    </div>
  );
}

// =====================================================================
// Shell + Top nav
// =====================================================================

function Shell({
  children,
  active,
  go,
  isLoggedIn,
  role,
  onLogout,
  onEnroll,
}: {
  children: React.ReactNode;
  active: PageName;
  go: (v: PageName) => void;
  isLoggedIn: boolean;
  role: Role;
  onLogout: () => void;
  onEnroll: () => void;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const visibleNav: NavItem[] = !isLoggedIn
    ? publicNavItems
    : role === 'admin'
    ? adminNavItems
    : studentNavItems;

  const handleGo = (page: PageName) => {
    go(page);
    setMobileOpen(false);
  };

  const homeTarget: PageName = isLoggedIn ? (role === 'admin' ? 'Admin Panel' : 'Student Dashboard') : 'Home';
  const roleBadge = isLoggedIn ? (role === 'admin' ? 'Admin' : 'Student') : null;

  return (
    <main className="lms-dark-theme min-h-screen overflow-hidden bg-[#050913] text-white">
      <div className="lms-ambient pointer-events-none fixed inset-0" />
      <div className="relative mx-auto max-w-7xl px-3 sm:px-6 lg:px-8">
        <header className="sticky top-0 z-30 mb-8 pt-3 sm:mb-10 sm:pt-6">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 rounded-[1.35rem] border border-white/[0.08] bg-[#050913]/92 px-3 py-3 shadow-2xl shadow-black/30 backdrop-blur-xl sm:gap-4 sm:rounded-[1.75rem] sm:px-7 sm:py-4">
            <button onClick={() => handleGo(homeTarget)} className="flex min-w-0 items-center gap-3 sm:gap-4">
              <LogoMark size="sm" />
              <div className="min-w-0 text-left">
                <p className="truncate text-base font-black leading-none tracking-normal text-white sm:text-xl">
                  <span className="sm:hidden">Ye Htet</span>
                  <span className="hidden sm:inline">Ye Htet Aung</span>
                </p>
                <p className="mt-1 text-[9px] font-black uppercase tracking-[0.22em] text-emerald-300/65 sm:text-[10px] sm:tracking-[0.28em]">Digital Edu</p>
              </div>
            </button>

            <nav className="hidden items-center gap-2 rounded-full border border-white/[0.05] bg-white/[0.03] p-1 lg:flex">
              {visibleNav.map((item) => (
                <button
                  key={item.label}
                  onClick={() => handleGo(item.target)}
                  className={cx(
                    'rounded-full px-5 py-2.5 text-sm font-bold transition',
                    active === item.target
                      ? 'bg-white/[0.10] text-white shadow-lg shadow-black/10'
                      : 'text-slate-400 hover:bg-white/[0.05] hover:text-white',
                  )}
                >
                  {item.label}
                </button>
              ))}
            </nav>

            <div className="flex items-center gap-3">
              {roleBadge && (
                <span className="hidden rounded-full bg-emerald-300/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-emerald-300 sm:inline-flex">
                  {roleBadge}
                </span>
              )}
              {isLoggedIn ? (
                <button onClick={onLogout} className="rounded-full px-4 py-2 text-sm font-medium text-slate-300 transition hover:bg-white/[0.06] hover:text-white">
                  Logout
                </button>
              ) : (
                <>
                  <button onClick={onEnroll} className={cx(ui.btnPrimary, 'min-h-11 px-4 py-2.5 sm:px-6')}>
                    Enroll
                    <ArrowRight className="hidden h-4 w-4 transition group-hover:translate-x-0.5 sm:block" />
                  </button>
                  <button onClick={() => handleGo('Login')} className={cx(ui.btnGhost, 'hidden min-h-11 px-5 py-2.5 sm:inline-flex')}>
                    Sign in
                  </button>
                </>
              )}
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="grid h-11 w-11 shrink-0 place-items-center rounded-[1rem] border border-white/10 bg-white/[0.04] text-slate-200 shadow-lg shadow-black/15 transition hover:border-emerald-300/30 hover:bg-emerald-300/10 lg:hidden"
                aria-label="Toggle menu"
              >
                <span className="text-lg leading-none">{mobileOpen ? '×' : '☰'}</span>
              </button>
            </div>
          </div>

          {mobileOpen && (
            <motion.nav
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 grid gap-1 rounded-2xl border border-white/[0.06] bg-[#0c1130] p-2 lg:hidden"
            >
              {visibleNav.map((item) => (
                <button
                  key={item.label}
                  onClick={() => handleGo(item.target)}
                  className={cx(
                    'flex items-center justify-between rounded-xl px-4 py-3 text-left text-sm font-medium transition',
                    active === item.target ? 'bg-white/[0.08] text-white' : 'text-slate-300 hover:bg-white/[0.04]',
                  )}
                >
                  {item.label}
                  <ChevronRight className="h-4 w-4 opacity-60" />
                </button>
              ))}
              {!isLoggedIn && (
                <button
                  onClick={() => handleGo('Login')}
                  className="flex items-center justify-between rounded-xl px-4 py-3 text-left text-sm font-medium text-slate-300 transition hover:bg-white/[0.04]"
                >
                  Student sign in
                  <ChevronRight className="h-4 w-4 opacity-60" />
                </button>
              )}
            </motion.nav>
          )}
        </header>

        <div className="pb-16">{children}</div>
      </div>
    </main>
  );
}

// =====================================================================
// Shared building blocks
// =====================================================================

function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="grid gap-6 sm:flex sm:items-end sm:justify-between">
      <div className="max-w-3xl">
        {eyebrow && <p className={ui.eyebrow}>{eyebrow}</p>}
        <h1 className={cx(ui.h1, eyebrow && 'mt-3')}>{title}</h1>
        {description && <p className={cx(ui.body, 'mt-4')}>{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
    </div>
  );
}

function StatRow({ stats }: { stats: Array<{ label: string; value: string; icon: IconType }> }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <div key={stat.label} className="lms-surface-panel flex min-h-[118px] items-center gap-5 rounded-[1.5rem] border px-5 py-4 backdrop-blur transition duration-200 hover:-translate-y-0.5">
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-emerald-300/15 text-emerald-200 ring-1 ring-emerald-200/30">
              <Icon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-2xl font-black leading-tight text-emerald-200">{stat.value}</p>
              <p className="mt-1 text-[11px] font-black uppercase tracking-[0.18em] text-slate-300/90">{stat.label}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function ProgressBar({ value, height = 'sm' }: { value: number; height?: 'sm' | 'md' }) {
  const h = height === 'md' ? 'h-2' : 'h-1.5';
  return (
    <div className={cx('w-full overflow-hidden rounded-full bg-white/[0.06]', h)}>
      <div className="h-full rounded-full bg-emerald-300 transition-[width]" style={{ width: `${value}%` }} />
    </div>
  );
}

function BackLink({ go, to, label }: { go: (v: PageName) => void; to: PageName; label: string }) {
  return (
    <button onClick={() => go(to)} className="inline-flex items-center gap-2 text-sm font-medium text-slate-400 transition hover:text-white">
      <ArrowLeft className="h-4 w-4" /> {label}
    </button>
  );
}

// =====================================================================
// Home page
// =====================================================================

function HomePage({
  go,
  onViewCourse,
  onEnroll,
}: {
  go: (v: PageName) => void;
  onViewCourse: (courseTitle: string) => void;
  onEnroll: (courseTitle?: string) => void;
}) {
  const viewCourse = onViewCourse;

  return (
    <div className={ui.page}>
      {/* Hero — one focused message */}
      <section className="grid gap-8 pt-2 sm:gap-10 sm:pt-4 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:pt-8">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <span className={ui.chip}>
            <LogoMark size="sm" /> Ye Htet · Digital Edu
          </span>
          <h1 className="mt-7 max-w-3xl text-[3rem] font-black leading-[1.03] tracking-normal text-white min-[420px]:text-[3.45rem] sm:text-6xl lg:text-[82px]">
            Learn digital skills with a <span className="text-emerald-300">premium LMS</span>.
          </h1>
          <p className={cx(ui.body, 'mt-5 max-w-2xl text-base sm:mt-6 sm:text-lg')}>
            Study in order, download templates, ask questions under each lesson, and keep every learning activity organized in one clean dashboard.
          </p>
          <div className="mt-7 grid gap-3 min-[430px]:grid-cols-2 sm:mt-8 sm:flex sm:flex-wrap">
            <button onClick={() => onEnroll(defaultCourseTitle)} className={cx(ui.btnPrimary, 'w-full min-[430px]:w-auto')}>
              Enroll now <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </button>
            <button onClick={() => go('Courses')} className={cx(ui.btnGhost, 'w-full min-[430px]:w-auto')}>
              Explore courses
            </button>
            <button onClick={() => go('Learning Path')} className={cx(ui.btnGhost, 'w-full min-[430px]:w-auto')}>
              View roadmap
            </button>
          </div>
        </motion.div>
        <HeroLearningPreview go={go} onViewCourse={viewCourse} />
      </section>

      {/* Stats — clean horizontal row, no decoration */}
      <section>
        <StatRow stats={homeStats} />
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {platformSignals.map((signal) => (
          <div key={signal.label} className="lms-surface-panel-strong group overflow-hidden rounded-[1.75rem] border backdrop-blur transition duration-200 hover:-translate-y-1">
            <div className="h-1 bg-gradient-to-r from-emerald-300 via-teal-300 to-cyan-300" />
            <div className="flex min-h-[148px] flex-col justify-between p-5 sm:p-6">
              <div>
                <p className="text-[11px] font-black uppercase tracking-[0.22em] text-emerald-200">{signal.label}</p>
                <p className="mt-4 text-[2rem] font-black leading-none tracking-normal text-emerald-200">{signal.value}</p>
              </div>
              <p className="mt-4 max-w-[16rem] text-sm leading-6 text-slate-300">{signal.detail}</p>
            </div>
          </div>
        ))}
      </section>

      <section>
        <PageHeader
          eyebrow="Platform experience"
          title="A cleaner learning platform, not just a course page."
          description="Students should feel what they get before they enroll: guided lessons, skill practice, progress tracking, and clear account access."
        />
        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {learningAssuranceCards.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="group relative overflow-hidden rounded-[1.75rem] border border-white/[0.08] bg-[#0b1620]/85 p-5 shadow-2xl shadow-black/20 transition duration-200 hover:-translate-y-1 hover:border-emerald-300/25 sm:p-6">
                <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-300 via-teal-300 to-cyan-300 opacity-80" />
                <div className="mb-5 flex items-center justify-between gap-3">
                  <div className="grid h-12 w-12 place-items-center rounded-2xl bg-emerald-300 text-slate-950 shadow-lg shadow-emerald-950/30">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="rounded-full border border-emerald-300/20 bg-emerald-300/[0.08] px-3 py-1 text-[11px] font-black uppercase tracking-[0.14em] text-emerald-200">
                    {item.tag}
                  </span>
                </div>
                <h3 className={ui.h3}>{item.title}</h3>
                <p className={cx(ui.bodySm, 'mt-2')}>{item.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Courses */}
      <section>
        <PageHeader eyebrow="Course catalog" title="Choose a course with clear outcomes." description="Each course shows the level, path, practical project, and skills students can expect before they enroll." />
        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {courseCards.map((course) => (
            <CourseCard key={course.title} course={course} onViewDetail={viewCourse} onEnroll={onEnroll} />
          ))}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-[0.95fr_1.05fr] lg:items-stretch">
        <div className={cx(ui.cardSolid, 'relative overflow-hidden')}>
          <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-emerald-300/10 blur-3xl" />
          <div className="relative">
            <p className={ui.eyebrow}>Credential preview</p>
            <h2 className={cx(ui.h2, 'mt-3')}>Give students a visible finish line.</h2>
            <p className={cx(ui.body, 'mt-4')}>
              The public page now communicates that the course is structured around skills, assignments, and portfolio-ready outcomes.
            </p>
            <div className="mt-8 rounded-[1.5rem] border border-emerald-300/20 bg-emerald-300/[0.08] p-5 shadow-2xl shadow-emerald-950/20">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[11px] font-black uppercase tracking-[0.24em] text-emerald-200">Certificate-ready learning</p>
                  <h3 className="mt-4 text-2xl font-black leading-tight text-white">Digital Marketing Skill Path</h3>
                </div>
                <div className="grid h-12 w-12 place-items-center rounded-2xl bg-emerald-300 text-slate-950">
                  <GraduationCap className="h-6 w-6" />
                </div>
              </div>
              <div className="mt-6 grid gap-3 text-sm font-semibold text-slate-300 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/[0.08] bg-slate-950/35 p-4">Video lessons</div>
                <div className="rounded-2xl border border-white/[0.08] bg-slate-950/35 p-4">Templates</div>
                <div className="rounded-2xl border border-white/[0.08] bg-slate-950/35 p-4">Assignments</div>
                <div className="rounded-2xl border border-white/[0.08] bg-slate-950/35 p-4">Portfolio project</div>
              </div>
            </div>
          </div>
        </div>

        <div className={ui.card}>
          <p className={ui.eyebrow}>Learning journey</p>
          <h2 className={cx(ui.h2, 'mt-3')}>From course discovery to payment confirmation.</h2>
          <div className="mt-7 grid gap-3">
            {learningJourneyRows.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="flex gap-4 rounded-3xl border border-white/[0.08] bg-white/[0.035] p-4">
                  <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-emerald-300/10 text-emerald-300 ring-1 ring-emerald-300/20">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-500">Step {item.step}</p>
                    <h3 className="mt-1 text-base font-black text-white">{item.title}</h3>
                    <p className={cx(ui.bodySm, 'mt-1')}>{item.text}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section>
        <PageHeader eyebrow="Skills you will build" title="Career-focused skills students can recognize fast." />
        <div className="mt-7 flex flex-wrap gap-3">
          {careerSkillTags.map((skill) => (
            <span key={skill} className="rounded-full border border-emerald-300/20 bg-emerald-300/[0.08] px-4 py-2 text-sm font-bold text-emerald-100 shadow-lg shadow-black/10">
              {skill}
            </span>
          ))}
        </div>
      </section>

      <section>
        <PageHeader
          eyebrow="Explore more"
          title="Related pages for students and search visitors."
          description="These pages explain how the training works and answer common digital marketing questions in a clear, crawlable way."
        />
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {relatedPublicPages.map((page) => (
            <button
              key={page.title}
              onClick={() => go(page.target)}
              className="group overflow-hidden rounded-[1.75rem] border border-white/[0.08] bg-white/[0.04] text-left shadow-2xl shadow-black/20 transition duration-200 hover:-translate-y-1 hover:border-emerald-300/25 hover:bg-white/[0.06]"
            >
              <div className="lms-visual-dark relative aspect-[16/8] overflow-hidden bg-slate-950">
                <img src={page.image} alt={`${page.title} preview`} className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" loading="lazy" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/25 to-transparent" />
                <div className="absolute inset-x-5 bottom-5">
                  <p className="text-[11px] font-black uppercase tracking-[0.2em] text-emerald-200">{page.cta}</p>
                  <h3 className="mt-2 text-2xl font-black text-white">{page.title}</h3>
                </div>
              </div>
              <div className="p-5 sm:p-6">
                <p className={ui.bodySm}>{page.text}</p>
                <span className="mt-5 inline-flex items-center gap-2 text-sm font-black text-emerald-300">
                  Open page <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Benefits */}
      <section>
        <PageHeader eyebrow="Why this platform" title="Everything you need to learn end-to-end." />
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {homeBenefits.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className={ui.card}>
                <div className="mb-4 grid h-10 w-10 place-items-center rounded-xl bg-emerald-300/10 text-emerald-300">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className={ui.h3}>{item.title}</h3>
                <p className={cx(ui.bodySm, 'mt-2')}>{item.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr] lg:items-stretch">
        <div className={cx(ui.cardSolid, 'flex flex-col justify-between overflow-hidden')}>
          <div>
            <p className={ui.eyebrow}>Instructor</p>
            <h2 className={cx(ui.h2, 'mt-3')}>Built around guided learning, not just video storage.</h2>
            <p className={cx(ui.body, 'mt-4')}>
              Students get a clear order to follow. Progress, questions, and completion status stay organized from the first lesson to the final project.
            </p>
          </div>
          <div className="mt-8 grid gap-3">
            {instructorHighlights.map((item) => (
              <div key={item.label} className="flex items-start justify-between gap-4 rounded-2xl border border-white/[0.08] bg-white/[0.04] p-4">
                <p className="text-sm font-semibold text-slate-400">{item.label}</p>
                <p className="max-w-[220px] text-right text-sm font-bold text-white">{item.value}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
          {studentTestimonials.map((item) => (
            <div key={item.name} className={ui.cardSubtle}>
              <p className="text-sm leading-6 text-slate-300">“{item.quote}”</p>
              <div className="mt-4 flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-full bg-emerald-300/10 text-sm font-bold text-emerald-300 ring-1 ring-emerald-300/20">
                  {item.name.slice(0, 1)}
                </div>
                <div>
                  <p className="text-sm font-bold text-white">{item.name}</p>
                  <p className="text-xs text-slate-500">{item.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Study steps */}
      <section>
        <PageHeader eyebrow="How to study" title="Four steps, in order." />
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[
            { n: '01', t: 'Log in', d: 'Use your assigned student account.' },
            { n: '02', t: 'Watch the lesson', d: 'Reach the required progress before moving on.' },
            { n: '03', t: 'Complete the task', d: 'Pass the quiz or submit the assignment.' },
            { n: '04', t: 'Join live class', d: 'Ask questions and review the recording later.' },
          ].map((step) => (
            <div key={step.n} className={ui.card}>
              <p className="text-2xl font-extrabold text-emerald-300">{step.n}</p>
              <h3 className={cx(ui.h3, 'mt-3')}>{step.t}</h3>
              <p className={cx(ui.bodySm, 'mt-2')}>{step.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <PageHeader
          eyebrow="Enrollment"
          title="Simple guided account setup."
          description="Students receive access, follow the assigned course path, and continue learning from the next available lesson."
          actions={
            <button onClick={() => onEnroll(defaultCourseTitle)} className={ui.btnPrimary}>
              Start enrollment <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </button>
          }
        />
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {enrollmentSteps.map((step) => {
            const Icon = step.icon;
            return (
              <div key={step.title} className={ui.card}>
                <div className="mb-4 grid h-10 w-10 place-items-center rounded-xl bg-emerald-300/10 text-emerald-300 ring-1 ring-emerald-300/20">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className={ui.h3}>{step.title}</h3>
                <p className={cx(ui.bodySm, 'mt-2')}>{step.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section>
        <PageHeader eyebrow="FAQ" title="Questions students usually ask." />
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {publicFaqs.map((faq) => (
            <div key={faq.question} className={ui.cardSubtle}>
              <h3 className="text-base font-bold text-white">{faq.question}</h3>
              <p className={cx(ui.bodySm, 'mt-2')}>{faq.answer}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Closing CTA — restrained, single message */}
      <section className="rounded-2xl border border-emerald-300/30 bg-emerald-300/5 p-8 sm:p-10">
        <div className="grid gap-6 lg:flex lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <h2 className={ui.h2}>Ready to start?</h2>
            <p className={cx(ui.body, 'mt-3')}>Open your course, continue the next lesson, and complete today's task.</p>
          </div>
          <button onClick={() => onEnroll(defaultCourseTitle)} className={ui.btnPrimary}>
            Enroll now <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
          </button>
        </div>
      </section>
    </div>
  );
}

function CourseCard({
  course,
  onViewDetail,
  onEnroll,
  enrolled = false,
  onContinue,
}: {
  course: CourseCardRecord;
  onViewDetail: (courseTitle: string) => void;
  onEnroll: (courseTitle?: string) => void;
  enrolled?: boolean;
  onContinue?: (courseTitle: string) => void;
}) {
  const visual = courseVisualsByTitle[course.title] || courseVisualsByTitle[defaultCourseTitle];
  const catalog = courseCatalogDetails[course.title] || courseCatalogDetails[defaultCourseTitle];

  return (
    <div className={cx(ui.card, 'flex h-full flex-col overflow-hidden')}>
      <div className="-m-6 mb-5 sm:-m-8 sm:mb-6">
        <div className="lms-visual-dark relative aspect-[4/3] overflow-hidden bg-slate-950">
          <img src={visual.imageUrl} alt={visual.imageAlt} className={course.title === fullStackCourse.name ? 'full-stack-cover-image' : 'h-full w-full object-cover'} loading="lazy" />
          {course.title !== fullStackCourse.name && <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />}
          <div className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em] text-slate-950">
            {visual.badge}
          </div>
          <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-emerald-300 text-slate-950 shadow-lg shadow-slate-950/30">
              <BookOpen className="h-5 w-5" />
            </div>
            <span className="rounded-full bg-slate-950/75 px-3 py-1 text-xs font-bold text-white ring-1 ring-white/20">
              {course.lessons}
            </span>
          </div>
        </div>
      </div>
      <h3 className={ui.h3}>{course.title}</h3>
      <p className={cx(ui.bodySm, 'mt-2')}>{course.level}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {[catalog.workload, catalog.duration, catalog.credential].map((item) => (
          <span key={item} className="rounded-full border border-white/[0.10] bg-white/[0.04] px-3 py-1 text-[11px] font-bold text-slate-300">
            {item}
          </span>
        ))}
      </div>
      <p className="mt-4 text-sm leading-6 text-slate-300">{catalog.outcome}</p>
      <div className="mt-5 rounded-2xl border border-emerald-300/15 bg-emerald-300/[0.06] p-4">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
          <div>
            <p className="text-[11px] font-black uppercase tracking-[0.18em] text-emerald-200">Practical project</p>
            <p className="mt-1 text-sm font-semibold leading-6 text-white">{catalog.project}</p>
          </div>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        {catalog.skills.slice(0, 4).map((skill) => (
          <span key={skill} className="rounded-full bg-slate-950/45 px-3 py-1 text-xs font-semibold text-slate-300 ring-1 ring-white/[0.08]">
            {skill}
          </span>
        ))}
      </div>
      <p className="mt-5 text-xs font-medium uppercase tracking-[0.14em] text-emerald-300">{course.modules}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <button onClick={() => course.title === fullStackCourse.name ? onViewDetail(course.title) : enrolled && onContinue ? onContinue(course.title) : onEnroll(course.title)} className={cx(ui.btnPrimary, 'px-5 py-2.5')}>
          {enrolled || course.title === fullStackCourse.name ? 'Open class' : 'Enroll'}
        </button>
        {course.title !== fullStackCourse.name && <button onClick={() => onViewDetail(course.title)} className={cx(ui.btnSubtle, 'px-5')}>
          View detail <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
        </button>}
      </div>
    </div>
  );
}

function HeroLearningPreview({ go, onViewCourse }: { go: (v: PageName) => void; onViewCourse: (courseTitle: string) => void }) {
  const miniLessons = [
    { title: 'Marketing Funnel', progress: 82 },
    { title: 'Meta Campaign', progress: 58 },
    { title: 'Media Buying', progress: 24 },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="relative overflow-hidden rounded-[2.25rem] border border-emerald-300/15 bg-[#08111b]/90 p-4 shadow-2xl shadow-emerald-950/30 backdrop-blur"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_0%,rgba(94,234,212,0.22),transparent_34%),radial-gradient(circle_at_88%_12%,rgba(16,185,129,0.18),transparent_32%)]" />
      <div className="relative space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <LogoMark size="md" />
            <div>
              <p className="text-xs font-black uppercase tracking-[0.22em] text-emerald-300">Live LMS Preview</p>
            </div>
          </div>
          <span className="rounded-full bg-emerald-300 px-3 py-1 text-xs font-black text-slate-950 shadow-lg shadow-emerald-500/20">Online</span>
        </div>

        <div className="lms-visual-dark overflow-hidden rounded-3xl border border-white/[0.08] bg-slate-950 shadow-2xl shadow-black/40">
          <div className="relative aspect-video bg-slate-950">
            <img src={heroLearningImageUrl} alt="Digital marketing lesson dashboard preview" className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent" />
            <div className="absolute inset-0 flex flex-col justify-between p-5">
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold text-white ring-1 ring-white/20">Module 01</span>
                <span className="grid h-11 w-11 place-items-center rounded-full bg-white/20 text-white ring-1 ring-white/25 backdrop-blur">
                  <PlayCircle className="h-6 w-6" />
                </span>
              </div>
              <div>
                <p className="max-w-[270px] text-xl font-extrabold leading-tight text-white sm:text-2xl">Digital Marketing Foundation</p>
                <p className="mt-2 text-xs font-medium text-white/75">Video lessons, templates, comments, and progress tracking.</p>
                <div className="mt-4 h-2 rounded-full bg-white/20">
                  <div className="h-full w-[68%] rounded-full bg-emerald-300" />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-[1fr_0.85fr]">
          <div className="rounded-3xl border border-white/[0.08] bg-white/[0.04] p-4 backdrop-blur">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-sm font-bold text-white">Course progress</p>
              <span className="text-xs font-bold text-emerald-300">Today</span>
            </div>
            <div className="space-y-3">
              {miniLessons.map((lesson) => (
                <div key={lesson.title}>
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <p className="truncate text-xs font-semibold text-slate-400">{lesson.title}</p>
                    <p className="text-xs font-bold text-white">{lesson.progress}%</p>
                  </div>
                  <ProgressBar value={lesson.progress} />
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-white/[0.08] bg-white/[0.04] p-4 backdrop-blur">
            <p className="text-sm font-bold text-white">Latest question</p>
            <div className="mt-3 rounded-2xl border border-emerald-300/15 bg-emerald-300/[0.07] p-3 text-sm leading-6 text-slate-300">
              Funnel template ကို ဘယ်လိုသုံးရမလဲ?
            </div>
            <button onClick={() => go('Login')} className={cx(ui.btnPrimary, 'mt-4 w-full')}>
              Student login
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button onClick={() => onViewCourse(defaultCourseTitle)} className={ui.btnGhost}>Course detail</button>
          <button onClick={() => onViewCourse(mediaPlanningBuyingCourseTitle)} className={ui.btnGhost}>Media buying</button>
        </div>
      </div>
    </motion.div>
  );
}

// =====================================================================
// Public teaching and resource pages
// =====================================================================

function TeachingMethodPage({ go, onEnroll }: { go: (v: PageName) => void; onEnroll: (courseTitle?: string) => void }) {
  return (
    <div className={ui.page}>
      <section className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
        <div>
          <span className={ui.chip}>
            <GraduationCap className="h-4 w-4" /> Teaching Method
          </span>
          <h1 className={cx(ui.h1, 'mt-7 max-w-3xl')}>Practical digital marketing training with a clear study system.</h1>
          <p className={cx(ui.body, 'mt-5 max-w-2xl')}>
            Ye Htet Digital Edu is built for students who want more than videos. The course flow combines guided lessons, templates,
            assignments, lesson comments, live support, and portfolio direction.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <button onClick={() => onEnroll(defaultCourseTitle)} className={ui.btnPrimary}>
              Enroll now <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </button>
            <button onClick={() => go('Courses')} className={ui.btnGhost}>
              View courses
            </button>
          </div>
        </div>
        <div className="lms-visual-dark relative overflow-hidden rounded-[2rem] border border-white/[0.08] bg-slate-950 shadow-2xl shadow-black/30">
          <img src={teachingMethodImageUrl} alt="Digital marketing class learning session" className="aspect-[4/3] h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-transparent" />
          <div className="absolute inset-x-6 bottom-6">
            <p className="text-[11px] font-black uppercase tracking-[0.24em] text-emerald-200">Learning with support</p>
            <h2 className="mt-3 max-w-lg text-3xl font-black leading-tight text-white">Concept, practice, feedback, and portfolio.</h2>
          </div>
        </div>
      </section>

      <section>
        <PageHeader eyebrow="How students learn" title="The teaching system is designed for application." />
        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {teachingMethodCards.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className={ui.card}>
                <div className="mb-5 grid h-12 w-12 place-items-center rounded-2xl bg-emerald-300 text-slate-950 shadow-lg shadow-emerald-950/30">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className={ui.h3}>{item.title}</h3>
                <p className={cx(ui.bodySm, 'mt-2')}>{item.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-[1.05fr_0.95fr] lg:items-stretch">
        <div className={cx(ui.cardSolid, 'overflow-hidden')}>
          <p className={ui.eyebrow}>Practical workshop</p>
          <h2 className={cx(ui.h2, 'mt-3')}>Students practice with campaign briefs, funnels, audiences, budgets, and reports.</h2>
          <p className={cx(ui.body, 'mt-4')}>
            The training is arranged so a student can connect strategy to execution: understand the business goal, choose the audience,
            build the campaign, review the data, and explain the result.
          </p>
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            {teachingProofPoints.map((point) => (
              <div key={point} className="flex items-start gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.04] p-4">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
                <p className="text-sm font-semibold leading-6 text-slate-300">{point}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="lms-visual-dark overflow-hidden rounded-[1.75rem] border border-white/[0.08] bg-slate-950 shadow-2xl shadow-black/30">
          <img src={practicalWorkshopImageUrl} alt="Marketing workshop and team strategy session" className="h-full min-h-[360px] w-full object-cover" loading="lazy" />
        </div>
      </section>

      <section className="rounded-[1.75rem] border border-emerald-300/25 bg-emerald-300/[0.07] p-6 sm:p-8">
        <div className="grid gap-6 lg:flex lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <p className={ui.eyebrow}>Start learning</p>
            <h2 className={cx(ui.h2, 'mt-3')}>Choose the course path that matches your current level.</h2>
          </div>
          <button onClick={() => go('Courses')} className={ui.btnPrimary}>
            Compare courses <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
          </button>
        </div>
      </section>
    </div>
  );
}

function GrowthResourcesPage({ go, onEnroll }: { go: (v: PageName) => void; onEnroll: (courseTitle?: string) => void }) {
  return (
    <div className={ui.page}>
      <section className="grid gap-8 lg:grid-cols-[1fr_1fr] lg:items-center">
        <div>
          <span className={ui.chip}>
            <Search className="h-4 w-4" /> SEO · AEO · GEO
          </span>
          <h1 className={cx(ui.h1, 'mt-7 max-w-3xl')}>Digital marketing resources built for search and AI answers.</h1>
          <p className={cx(ui.body, 'mt-5 max-w-2xl')}>
            This resource hub explains the learning topics in a clear Q&A style so students, search engines, and AI answer systems can
            understand what the school teaches.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <button onClick={() => go('Courses')} className={ui.btnPrimary}>
              Explore courses <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
            </button>
            <button onClick={() => onEnroll(defaultCourseTitle)} className={ui.btnGhost}>
              Enroll now
            </button>
          </div>
        </div>
        <div className="lms-visual-dark relative overflow-hidden rounded-[2rem] border border-white/[0.08] bg-slate-950 shadow-2xl shadow-black/30">
          <img src={growthResourcesImageUrl} alt="Digital marketing analytics and strategy planning resources" className="aspect-[4/3] h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent" />
          <div className="absolute inset-x-6 bottom-6">
            <p className="text-[11px] font-black uppercase tracking-[0.24em] text-emerald-200">Answer-ready content</p>
            <h2 className="mt-3 max-w-md text-3xl font-black leading-tight text-white">Clear explanations for learners and crawlers.</h2>
          </div>
        </div>
      </section>

      <section>
        <PageHeader
          eyebrow="Learning guides"
          title="Short explanations students can understand quickly."
          description="These summaries support search intent and help visitors decide which course fits their goal."
        />
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {resourceGuides.map((guide) => (
            <article key={guide.title} className={ui.card}>
              <h2 className={ui.h3}>{guide.title}</h2>
              <p className={cx(ui.bodySm, 'mt-3')}>{guide.summary}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                {guide.keywords.map((keyword) => (
                  <span key={keyword} className="rounded-full border border-emerald-300/20 bg-emerald-300/[0.08] px-3 py-1 text-xs font-bold text-emerald-100">
                    {keyword}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
        <div className={ui.cardSolid}>
          <p className={ui.eyebrow}>AEO / GEO preparation</p>
          <h2 className={cx(ui.h2, 'mt-3')}>Answer the exact questions people ask before they enroll.</h2>
          <p className={cx(ui.body, 'mt-4')}>
            The page uses concise questions, direct answers, descriptive headings, internal links, and structured metadata. These are
            healthier long-term signals than keyword stuffing or thin AI-generated pages.
          </p>
        </div>
        <div className="grid gap-3">
          {answerEngineTopics.map((item) => (
            <article key={item.question} className={ui.cardSubtle}>
              <h3 className="text-base font-black text-white">{item.question}</h3>
              <p className={cx(ui.bodySm, 'mt-2')}>{item.answer}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="rounded-[1.75rem] border border-emerald-300/25 bg-emerald-300/[0.07] p-6 sm:p-8">
        <div className="grid gap-6 lg:flex lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <p className={ui.eyebrow}>Next action</p>
            <h2 className={cx(ui.h2, 'mt-3')}>Turn the resources into a full learning path.</h2>
          </div>
          <button onClick={() => onEnroll(defaultCourseTitle)} className={ui.btnPrimary}>
            Start enrollment <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
          </button>
        </div>
      </section>
    </div>
  );
}

// =====================================================================
// Learning Path
// =====================================================================

function LearningPathPage({ go }: { go: (v: PageName) => void }) {
  const items = [
    'Digital Marketing Beginner to Professional',
    'Digital Marketing Foundation & Ecosystem',
    'Marketing Funnel, Metrics & Customer Psychology',
    'Content Strategy and Social Media in 2025',
    'Meta Ads Campaign Structure, Budget, Bidding & Targeting',
    'TikTok Ads, Google Ads, SEO, GA4 & Tracking',
    'Full-Funnel Budget Allocation and Advanced Optimization',
    'Career Path, Portfolio Building and Capstone Project',
    'Next Class: Digital Media Planning & Buying',
  ];
  return (
    <div className={ui.page}>
      <PageHeader
        eyebrow="Learning path"
        title="A step-by-step roadmap."
        description="Review the course order, start with Module 1, and follow each module step by step."
      />

      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr] lg:gap-10">
        <ol className="space-y-3">
          {items.map((item, index) => (
            <li key={item} className={cx(ui.card, 'flex items-center gap-5')}>
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-emerald-300/10 font-bold text-emerald-300">
                {index + 1}
              </span>
              <p className="text-base font-medium text-slate-200">{item}</p>
            </li>
          ))}
        </ol>

        <aside className="space-y-4">
          <RuleCard title="1. Watch" items={['Open the video lesson', 'Watch progress is saved', 'Do not skip ahead']} />
          <RuleCard title="2. Complete" items={['Watch the required percentage', 'Take the quiz if shown', 'Submit the assignment if shown']} />
          <RuleCard title="3. Unlock" items={['Next lesson becomes available', 'Progress updates automatically', 'Your coach can review your progress']} />
          <button onClick={() => go('Courses')} className={cx(ui.btnPrimary, 'w-full')}>
            View courses <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
          </button>
        </aside>
      </div>
    </div>
  );
}

function RuleCard({ title, items }: { title: string; items: string[] }) {
  return (
    <div className={ui.cardSubtle}>
      <h3 className="text-base font-bold text-white">{title}</h3>
      <ul className="mt-3 space-y-2">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-2 text-sm text-slate-400">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// =====================================================================
// Courses listing
// =====================================================================

function CoursesPage({
  go,
  onViewCourse,
  onEnroll,
  enrolledCourses,
  onOpenCourse,
  isLoggedIn,
}: {
  go: (v: PageName) => void;
  onViewCourse: (courseTitle: string) => void;
  onEnroll: (courseTitle?: string) => void;
  enrolledCourses: string[];
  onOpenCourse: (courseTitle: string) => void;
  isLoggedIn: boolean;
}) {
  const viewCourse = onViewCourse;

  return (
    <div className={ui.page}>
      <PageHeader
        eyebrow="Courses"
        title={isLoggedIn ? 'My courses' : 'Available digital marketing courses.'}
        description={isLoggedIn ? 'Continue the classes assigned to your student account.' : 'Choose a course and review its curriculum. One student account gives access to all your enrolled classes.'}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        {(isLoggedIn ? getClassroomCourses(enrolledCourses) : courseCards).map((course) => (
          <CourseCard key={course.title} course={course} onViewDetail={viewCourse} onEnroll={onEnroll} enrolled={enrolledCourses.includes(course.title)} onContinue={onOpenCourse} />
        ))}
      </div>
    </div>
  );
}

// =====================================================================
// Course detail
// =====================================================================

function CourseDetailPage({
  go,
  courseTitle,
  onEnroll,
  isLoggedIn,
  hasAccess,
  onOpenCourse,
}: {
  go: (v: PageName) => void;
  courseTitle: string;
  onEnroll: (courseTitle?: string) => void;
  isLoggedIn: boolean;
  hasAccess: boolean;
  onOpenCourse: (courseTitle: string) => void;
}) {
  const currentCourseTitle = courseDetailsByTitle[courseTitle] ? courseTitle : defaultCourseTitle;
  const courseDetail = courseDetailsByTitle[currentCourseTitle] || courseDetailsByTitle[defaultCourseTitle];

  return (
    <div className={ui.page}>
      <header className="grid items-center gap-6 border-b border-white/10 pb-7 md:grid-cols-[minmax(0,1fr)_240px]">
        <div className="min-w-0">
          <button type="button" onClick={() => go(isLoggedIn ? 'Student Dashboard' : 'Courses')} className="mb-5 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-slate-300"><ArrowLeft className="h-4 w-4" />{isLoggedIn ? 'My learning' : 'All courses'}</button>
          <p className="text-xs font-semibold text-emerald-300">Course overview</p>
          <h1 className="mt-3 text-2xl font-bold leading-tight text-white sm:text-3xl">{courseDetail.title}</h1>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-300">{courseDetail.description}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button type="button" onClick={() => hasAccess ? onOpenCourse(currentCourseTitle) : onEnroll(currentCourseTitle)} className={ui.btnPrimary}>{hasAccess ? 'Open class' : 'Enroll this course'}<ArrowRight className="h-4 w-4" /></button>
            {!isLoggedIn && <button type="button" onClick={() => onOpenCourse(currentCourseTitle)} className={ui.btnSubtle}>Already enrolled? Sign in</button>}
          </div>
        </div>
        <img src={courseVisualsByTitle[currentCourseTitle]?.imageUrl} alt={courseVisualsByTitle[currentCourseTitle]?.imageAlt} className="hidden aspect-video w-full rounded-lg bg-[#17161d] object-contain md:block" />
      </header>

      <section className="grid grid-cols-3 gap-3 border-b border-white/10 pb-6 sm:gap-6" aria-label="Course facts">
        {courseDetail.metrics.map((metric) => (
          <Metric key={metric.label} icon={metric.icon} label={metric.label} value={metric.value} detail={metric.detail} />
        ))}
      </section>

      <section>
        <h2 className="text-xl font-bold text-white">Course modules and lessons</h2>
        <p className="mt-2 text-sm leading-7 text-slate-300">Explore the curriculum and open your class from your learning dashboard.</p>
        <div className="mt-8 space-y-3">
          {courseDetail.modules.map((module, index) => (
            <ModuleAccordion key={module.title} module={module} index={index} />
          ))}
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <RuleCard title="Access rule" items={['Log in with your student account', 'Use an enrolled course account', 'Make sure your access is still active']} />
        <RuleCard title="Learning rule" items={['Watch the video first', 'Pass the quiz if required', 'Submit the assignment if required']} />
      </section>
    </div>
  );
}

function Metric({ icon: Icon, label, value, detail }: { icon: IconType; label: string; value: string; detail: string }) {
  return (
    <div className="min-w-0">
      <Icon className="mb-3 h-5 w-5 text-emerald-300" aria-hidden="true" />
      <p className="text-xl font-bold leading-7 text-emerald-300">{value}</p>
      <p className="mt-1 text-xs font-semibold leading-6 text-white">{label}</p>
      <p className="mt-1 text-xs leading-6 text-slate-300">{detail}</p>
    </div>
  );
}

function ModuleAccordion({ module, index }: { module: CourseModule; index: number }) {
  const [open, setOpen] = useState(index === 0);
  const isLocked = module.status === 'Locked';
  const statusTone =
    module.status === 'Completed' ? 'bg-emerald-300/15 text-emerald-300' : module.status === 'In progress' ? 'bg-emerald-300 text-slate-950' : 'bg-white/[0.06] text-slate-400';

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.04 }} className="overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.02]">
      <button onClick={() => setOpen(!open)} aria-expanded={open} className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left transition hover:bg-white/[0.03] sm:px-6">
        <div className="flex min-w-0 items-center gap-4">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">{module.title}</span>
          <div className="min-w-0">
            <h3 className="text-base font-bold leading-7 text-white">{module.name}</h3>
            <p className="mt-1 text-xs text-slate-500">{module.progress}% · {module.lessons.length} lessons</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className={cx('hidden rounded-full px-3 py-1 text-[11px] font-semibold sm:inline-flex', statusTone)}>{module.status}</span>
          <ChevronDown className={cx('h-5 w-5 text-slate-500 transition', open && 'rotate-180')} />
        </div>
      </button>

      <div className="px-5 pb-2 sm:px-6">
        <ProgressBar value={module.progress} />
      </div>

      {open && (
        <div className="space-y-1 px-3 pb-4 pt-3 sm:px-4">
          {module.lessons.map((lesson, i) => (
            <div key={lesson} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-300 transition hover:bg-white/[0.03]">
              {isLocked ? <Lock className="h-4 w-4 shrink-0 text-slate-600" /> : <PlayCircle className="h-4 w-4 shrink-0 text-emerald-300" />}
              <span className="text-xs font-semibold text-slate-500">{String(i + 1).padStart(2, '0')}</span>
              <span className="min-w-0 leading-6">{lesson}</span>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
}

// =====================================================================
// Student Dashboard
// =====================================================================

function StudentDashboardPage({
  go,
  courseTitle,
  learningProgress,
  lessons,
  payment,
  enrolledCourses,
  onOpenCourse,
}: {
  go: (v: PageName) => void;
  courseTitle: string;
  learningProgress: LearningProgress;
  lessons: LessonRecord[];
  payment?: TuitionPaymentRecord;
  enrolledCourses: string[];
  onOpenCourse: (title: string) => void;
}) {
  const currentCourse = courseCards.find((course) => course.title === courseTitle) || courseCards[0];
  const courseModules = getCourseModulesByTitle(currentCourse.title);
  const currentLesson = getCurrentLesson(learningProgress, lessons);
  const overallProgress = getCourseProgressPercent(learningProgress, lessons);
  const completedCount = getCompletedLessonCount(learningProgress, lessons);

  const quickActions: Array<{ icon: IconType; label: string; target: PageName }> = [
    { icon: PlayCircle, label: 'Continue learning', target: 'Lesson Player' },
    { icon: ClipboardCheck, label: 'Assignments', target: 'Assignments' },
    { icon: Video, label: 'Live class', target: 'Live Meeting' },
    { icon: Download, label: 'Resources', target: 'Resources' },
  ];

  return (
    <div className={ui.page}>
      <PageHeader
        eyebrow="Student dashboard"
        title="My learning"
        description="Your courses, lessons, and progress in one place."
        actions={
          <button onClick={() => go('Lesson Player')} className={ui.btnPrimary}>
            Continue learning <ArrowRight className="h-4 w-4" />
          </button>
        }
      />

      <StudentCourseShelf courses={getClassroomCourses(enrolledCourses).map((course) => ({ ...course, ...courseVisualsByTitle[course.title], enrolled: true }))} selectedCourse={currentCourse.title} onOpen={onOpenCourse} />

      <section aria-label="Selected class" className="border-t border-white/10 pt-6"><p className="text-xs font-semibold text-emerald-300">Current class</p><h2 className="mt-2 text-xl font-bold leading-8 text-white">{currentCourse.title}</h2></section>

      {payment && payment.course === courseTitle && (
        <section aria-label="Course payment" className="border-y border-emerald-300/20 py-5">
          <dl className="grid grid-cols-2 gap-5 sm:grid-cols-4">
            {[
              ['Payment status', getTuitionPaymentStatus(payment) === 'Paid' ? 'Paid in full' : getTuitionPaymentStatus(payment)],
              ['Course fee', formatMmk(payment.tuitionFee)],
              ['Paid', formatMmk(payment.paidAmount)],
              ['Balance', formatMmk(getTuitionBalance(payment))],
            ].map(([label, value]) => (
              <div key={label} className="min-w-0">
                <dt className="text-xs font-medium text-slate-400">{label}</dt>
                <dd className="mt-2 break-words text-base font-semibold text-emerald-200">{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {currentCourse.title === fullStackCourse.name && <p className="border-l-2 border-emerald-300 pl-4 text-sm leading-7 text-slate-300">Getting Started and Level 1 Strategy videos are available. More course videos will be published as they become available.</p>}

      {/* Hero progress + next lesson */}
      <section className="grid gap-4 md:grid-cols-3">
        <div className={cx(ui.card, 'md:col-span-2')}>
          <p className={ui.eyebrow}>Current lesson</p>
          <h2 className={cx(ui.h2, 'mt-3 text-2xl sm:text-3xl')}>{currentLesson.title}</h2>
          <p className={cx(ui.bodySm, 'mt-3')}>{currentLesson.moduleTitle} · {currentLesson.moduleName} · {currentLesson.duration}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button onClick={() => go('Lesson Player')} className={ui.btnPrimary}>
              <PlayCircle className="h-4 w-4" /> Start lesson
            </button>
            <button onClick={() => go('Course Detail')} className={ui.btnGhost}>
              View curriculum
            </button>
          </div>
        </div>
        <div className={ui.card}>
          <p className={ui.eyebrow}>Course progress</p>
          <p className="mt-3 text-3xl font-black tracking-normal text-emerald-300">{overallProgress}%</p>
          <div className="mt-4">
            <ProgressBar value={overallProgress} height="md" />
          </div>
          <p className={cx(ui.bodySm, 'mt-3')}>{completedCount} / {lessons.length} lessons completed</p>
        </div>
      </section>

      <section className="grid gap-3 md:grid-cols-3">
        <InfoCard icon={BookOpen} title={currentCourse.title} text="Assigned by the admin for this student account." />
        <InfoCard icon={PlayCircle} title="One lesson at a time" text="Complete the current video to unlock the next class." />
        <InfoCard icon={CheckCircle2} title="Saved progress" text="Your current lesson and completed lessons stay saved in this browser." />
      </section>

      {/* Quick actions — single clean row */}
      <section>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.label}
                onClick={() => go(action.target)}
                className={cx(ui.card, 'group flex items-center gap-4 text-left transition hover:border-emerald-300/30 hover:bg-white/[0.05]')}
              >
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-300/10 text-emerald-300">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="flex-1 text-base font-bold text-white">{action.label}</span>
                <ChevronRight className="h-4 w-4 text-slate-500 transition group-hover:translate-x-0.5 group-hover:text-emerald-300" />
              </button>
            );
          })}
        </div>
      </section>

      {/* Modules — restful list */}
      <section>
        <PageHeader eyebrow="Your course" title={currentCourse.title} description={`${currentCourse.modules} · ${currentCourse.lessons}`} actions={
          <button onClick={() => go('Course Detail')} className={ui.btnSubtle}>
            View detail
          </button>
        } />
        <div className="mt-8 space-y-3">
          {courseModules.map((module, moduleIndex) => (
            <ModuleListRow key={module.title} module={module} moduleIndex={moduleIndex} learningProgress={learningProgress} lessons={lessons} onOpen={() => go('Lesson Player')} />
          ))}
        </div>
      </section>

      {/* Info row */}
      {currentCourse.title !== fullStackCourse.name && <>
      <section className="grid gap-3 md:grid-cols-2">
        <InfoCard icon={CalendarDays} title="Upcoming live class" text="Saturday & Sunday · 7:00 PM – 8:30 PM" />
        <InfoCard icon={ClipboardCheck} title="Pending assignment" text="Marketing funnel worksheet — due before the next module." />
      </section>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button onClick={() => go('Live Meeting')} className={ui.btnPrimary}>
          Join meeting now
        </button>
        <p className="text-sm text-slate-400">Camera, mic, screen share, and recording are available inside the meeting room.</p>
      </div>
      </>}
    </div>
  );
}

function ModuleListRow({
  module,
  moduleIndex,
  learningProgress,
  lessons,
  onOpen,
}: {
  module: CourseModule;
  moduleIndex: number;
  learningProgress: LearningProgress;
  lessons: LessonRecord[];
  onOpen: () => void;
}) {
  const moduleState = getModuleLearningState(moduleIndex, learningProgress, lessons);
  const isLocked = moduleState.status === 'Locked';
  const isCurrent = moduleState.status === 'In progress';
  const isDone = moduleState.status === 'Completed';
  const videosPending = !lessons.some((lesson) => lesson.moduleIndex === moduleIndex);
  const Icon = isDone ? CheckCircle2 : isLocked ? Lock : PlayCircle;
  const iconTone = isDone ? 'text-emerald-300' : isLocked ? 'text-slate-600' : 'text-emerald-300';

  return (
    <div className={cx('flex flex-wrap items-center gap-5 rounded-2xl border border-white/[0.06] bg-white/[0.02] px-5 py-5 sm:px-6', isCurrent && 'border-emerald-300/30 bg-emerald-300/[0.04]')}>
      <div className={cx('grid h-10 w-10 shrink-0 place-items-center rounded-xl', isCurrent ? 'bg-emerald-300/15' : 'bg-white/[0.04]')}>
        <Icon className={cx('h-5 w-5', iconTone)} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">{module.title}</p>
        <h3 className="mt-1 text-base font-bold text-white sm:text-lg">{module.name}</h3>
        <div className="mt-3 max-w-md">
          <ProgressBar value={moduleState.progressValue} />
          <p className="mt-2 text-xs text-slate-500">{videosPending ? 'Videos coming soon' : `${moduleState.completedCount} / ${module.lessons.length} lessons · ${moduleState.status}`}</p>
        </div>
      </div>
      <button
        onClick={onOpen}
        disabled={isLocked}
        className={cx(
          isLocked ? 'cursor-not-allowed opacity-50' : '',
          isCurrent ? ui.btnPrimary : ui.btnSubtle,
        )}
      >
        {isLocked ? 'Locked' : isDone ? 'Review' : 'Continue'}
      </button>
    </div>
  );
}

function InfoCard({ icon: Icon, title, text }: { icon: IconType; title: string; text: string }) {
  return (
    <div className={ui.card}>
      <div className="mb-4 grid h-10 w-10 place-items-center rounded-xl bg-emerald-300/10 text-emerald-300">
        <Icon className="h-5 w-5" />
      </div>
      <h3 className={ui.h3}>{title}</h3>
      <p className={cx(ui.bodySm, 'mt-2')}>{text}</p>
    </div>
  );
}

// =====================================================================
// Lesson Player
// =====================================================================

function LessonVideoStage({
  lesson,
  courseProgress,
  watchedPercent,
  isCompleted,
  onProgressChange,
  onComplete,
}: {
  lesson: LessonRecord;
  courseProgress: number;
  watchedPercent: number;
  isCompleted: boolean;
  onProgressChange: (percent: number) => void;
  onComplete: () => void;
}) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const progressHandlerRef = useRef(onProgressChange);
  const videoUrl = getLessonVideoUrl(lesson);
  const playerId = `lesson-player-${lesson.id}`;
  const embeddedUrl = getEmbeddableLessonUrl(videoUrl, playerId);
  const isVimeo = isVimeoLessonUrl(videoUrl);
  const isLoom = Boolean(getLoomEmbedUrl(videoUrl));
  const selfReported = isSelfReportedOrientation(lesson);
  const requiredPercent = lesson.requiredWatchPercentage;
  const canComplete = isCompleted || selfReported || watchedPercent >= requiredPercent;

  useEffect(() => {
    progressHandlerRef.current = onProgressChange;
  }, [onProgressChange]);

  useEffect(() => {
    if (!isVimeo) return;
    const targetOrigin = 'https://player.vimeo.com';
    const sendToPlayer = (method: string, value?: string) => {
      const payload = { method, value };
      iframeRef.current?.contentWindow?.postMessage(JSON.stringify(payload), targetOrigin);
      iframeRef.current?.contentWindow?.postMessage(payload, targetOrigin);
    };
    const registerProgressEvents = () => {
      sendToPlayer('addEventListener', 'timeupdate');
      sendToPlayer('addEventListener', 'playProgress');
      sendToPlayer('addEventListener', 'ended');
      sendToPlayer('addEventListener', 'finish');
    };
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== targetOrigin) return;
      const data = typeof event.data === 'string' ? safeParseEventData(event.data) : event.data;
      if (data?.player_id && data.player_id !== playerId) return;
      if (data?.event === 'ready') registerProgressEvents();
      if (data?.event === 'finish' || data?.event === 'ended') {
        progressHandlerRef.current(100);
        return;
      }
      if ((data?.event === 'timeupdate' || data?.event === 'playProgress' || data?.event === 'progress') && data.data) {
        progressHandlerRef.current(getVimeoWatchPercent(data.data));
      }
    };
    window.addEventListener('message', onMessage);
    const timers = [700, 1600, 3200].map((delay) => window.setTimeout(registerProgressEvents, delay));
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      window.removeEventListener('message', onMessage);
    };
  }, [embeddedUrl, isVimeo, playerId]);

  const trackNativeProgress = (video: HTMLVideoElement) => {
    if (!Number.isFinite(video.duration) || video.duration <= 0) return;
    onProgressChange(Math.min(100, Math.round((video.currentTime / video.duration) * 100)));
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-slate-950">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] px-5 py-3">
        <div className="flex min-w-0 items-center gap-2">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-emerald-300 text-slate-950">
            <PlayCircle className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-white">{lesson.title}</p>
            <p className="text-xs text-slate-500">{lesson.duration} · {lesson.moduleTitle}</p>
          </div>
        </div>
        <span className="rounded-full bg-emerald-300/10 px-3 py-1 text-xs font-semibold text-emerald-300">{courseProgress}% course progress</span>
      </div>

      <div className={isLoom ? 'aspect-video bg-black' : 'grid min-h-[340px] place-items-center bg-black p-3 sm:min-h-[430px]'}>
        {isVimeo || isLoom ? (
          <iframe
            ref={iframeRef}
            key={lesson.id}
            src={embeddedUrl}
            allow="autoplay; fullscreen; picture-in-picture"
            allowFullScreen
            title={`${lesson.title} video`}
            className={isLoom ? 'h-full w-full border-0 bg-black' : 'h-full min-h-[320px] w-full rounded-xl border-0 bg-black sm:min-h-[410px]'}
          />
        ) : (
          <video
            key={lesson.id}
            controls
            controlsList="nodownload"
            className="h-full max-h-[520px] w-full rounded-xl bg-black"
            poster="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.jpg"
            onTimeUpdate={(event) => trackNativeProgress(event.currentTarget)}
            onLoadedMetadata={(event) => trackNativeProgress(event.currentTarget)}
            onEnded={() => onProgressChange(100)}
          >
            <source src={embeddedUrl} type="video/mp4" />
            Your browser does not support the video tag.
          </video>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
        <p className="text-sm text-slate-400">
          {isCompleted
            ? 'Lesson completed. You can review it anytime.'
            : selfReported ? 'After watching, confirm below. Completion is self-reported; watch percentage is not measured.'
            : `Watch ${requiredPercent}% to complete. Current watch progress: ${watchedPercent}%.`}
        </p>
        <button onClick={onComplete} disabled={isCompleted || !canComplete} className={cx(ui.btnPrimary, (isCompleted || !canComplete) && 'cursor-default opacity-70')}>
          <CheckCircle2 className="h-4 w-4" /> {isCompleted ? 'Completed' : selfReported ? 'I have watched this video' : 'Complete lesson'}
        </button>
      </div>
    </div>
  );
}

function safeParseEventData(value: string) {
  try {
    return JSON.parse(value) as { event?: string; player_id?: string; data?: VimeoProgressData };
  } catch {
    return null;
  }
}

type VimeoProgressData = {
  seconds?: number;
  duration?: number;
  percent?: number;
};

function getVimeoWatchPercent(data: VimeoProgressData) {
  const rawPercent = Number(data.percent);
  if (Number.isFinite(rawPercent)) {
    const normalized = rawPercent <= 1 ? rawPercent * 100 : rawPercent;
    return Math.min(100, Math.max(0, Math.round(normalized)));
  }
  const seconds = Number(data.seconds || 0);
  const duration = Number(data.duration || 0);
  if (duration > 0) return Math.min(100, Math.max(0, Math.round((seconds / duration) * 100)));
  return 0;
}

function LessonCommentsPanel({
  lesson,
  currentStudent,
  comments,
  setComments,
  onUpdateComment,
  onDeleteComment,
}: {
  lesson: LessonRecord;
  currentStudent: Student | null;
  comments: LessonComment[];
  setComments: React.Dispatch<React.SetStateAction<LessonComment[]>>;
} & CommentMutationHandlers) {
  const [commentText, setCommentText] = useState('');
  const lessonComments = comments
    .filter((comment) => comment.lessonId === lesson.id)
    .sort((a, b) => b.createdAt - a.createdAt);

  const submitComment = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = sanitizeUserText(commentText);
    if (!text || !currentStudent) return;
    const nextComment: LessonComment = {
      id: `comment-${Date.now()}`,
      lessonId: lesson.id,
      studentId: currentStudent.id,
      studentName: currentStudent.name,
      text,
      createdAt: Date.now(),
    };
    setComments((prev) => [nextComment, ...prev]);
    setCommentText('');
  };

  return (
    <section className={ui.cardSubtle}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className={ui.eyebrow}>Comments</p>
          <h2 className="mt-2 text-lg font-bold text-white">Ask questions under this lesson</h2>
        </div>
        <span className={ui.chipMuted}>
          <MessageCircle className="h-3.5 w-3.5" /> {lessonComments.length} comments
        </span>
      </div>

      <form onSubmit={submitComment} className="mt-5 space-y-3">
        <textarea
          value={commentText}
          onChange={(event) => setCommentText(event.target.value)}
          disabled={!currentStudent}
          rows={4}
          className="w-full resize-none rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-3 text-sm leading-6 text-white outline-none placeholder:text-slate-600 focus:border-emerald-300/40 disabled:cursor-not-allowed disabled:opacity-60"
          placeholder={currentStudent ? 'Write your comment or question...' : 'Sign in as a student to comment.'}
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-500">
            {currentStudent ? `Posting as ${currentStudent.name}` : 'Only student accounts can comment.'}
          </p>
          <button type="submit" disabled={!currentStudent || !sanitizeUserText(commentText)} className={cx(ui.btnPrimary, (!currentStudent || !sanitizeUserText(commentText)) && 'cursor-not-allowed opacity-60')}>
            <Send className="h-4 w-4" /> Post comment
          </button>
        </div>
      </form>

      <div className="mt-6 space-y-3">
        {lessonComments.length > 0 ? (
          lessonComments.map((comment) => (
            <CommentCard
              key={comment.id}
              comment={comment}
              canManage={currentStudent?.id === comment.studentId}
              onUpdateComment={onUpdateComment}
              onDeleteComment={onDeleteComment}
            />
          ))
        ) : (
          <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4 text-sm text-slate-400">
            No comments yet. Be the first student to ask a question.
          </div>
        )}
      </div>
    </section>
  );
}

function formatCommentTime(value: number) {
  return new Date(value).toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function CommentCard({
  comment,
  contextLabel,
  canManage,
  onUpdateComment,
  onDeleteComment,
}: {
  comment: LessonComment;
  contextLabel?: string;
  canManage: boolean;
  onUpdateComment: (commentId: string, text: string) => void;
  onDeleteComment: (commentId: string) => void;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftText, setDraftText] = useState(comment.text);

  useEffect(() => {
    if (!isEditing) setDraftText(comment.text);
  }, [comment.text, isEditing]);

  const saveEdit = () => {
    const text = draftText.trim();
    if (!text) return;
    onUpdateComment(comment.id, text);
    setIsEditing(false);
  };

  const deleteComment = () => {
    const confirmed = window.confirm('Delete this comment?');
    if (!confirmed) return;
    onDeleteComment(comment.id);
  };

  return (
    <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-bold text-white">{comment.studentName}</p>
          {contextLabel && <p className="mt-1 text-xs font-semibold text-emerald-300">{contextLabel}</p>}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <p className="text-[11px] text-slate-500">{formatCommentTime(comment.createdAt)}</p>
          {canManage && !isEditing && (
            <div className="flex items-center gap-1">
              <button type="button" onClick={() => setIsEditing(true)} className="grid h-8 w-8 place-items-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-slate-300 transition hover:border-emerald-300/40 hover:text-emerald-300" title="Edit comment">
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button type="button" onClick={deleteComment} className="grid h-8 w-8 place-items-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-slate-300 transition hover:border-red-300/40 hover:text-red-300" title="Delete comment">
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {isEditing ? (
        <div className="mt-3 space-y-3">
          <textarea
            value={draftText}
            onChange={(event) => setDraftText(event.target.value)}
            rows={3}
            className="w-full resize-none rounded-xl border border-white/[0.08] bg-slate-950/40 px-3 py-2 text-sm leading-6 text-white outline-none placeholder:text-slate-600 focus:border-emerald-300/40"
          />
          <div className="flex flex-wrap justify-end gap-2">
            <button type="button" onClick={() => { setDraftText(comment.text); setIsEditing(false); }} className={ui.btnGhost}>
              <X className="h-4 w-4" /> Cancel
            </button>
            <button type="button" onClick={saveEdit} disabled={!draftText.trim()} className={cx(ui.btnPrimary, !draftText.trim() && 'cursor-not-allowed opacity-60')}>
              <CheckCircle2 className="h-4 w-4" /> Save
            </button>
          </div>
        </div>
      ) : (
        <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-300">{comment.text}</p>
      )}
    </div>
  );
}

function LessonPlayerPage({
  go,
  courseTitle,
  learningProgress,
  setLearningProgress,
  lessons,
  currentStudent,
  lessonComments,
  setLessonComments,
  onUpdateComment,
  onDeleteComment,
}: {
  go: (v: PageName) => void;
  courseTitle: string;
  learningProgress: LearningProgress;
  setLearningProgress: React.Dispatch<React.SetStateAction<LearningProgress>>;
  lessons: LessonRecord[];
  currentStudent: Student | null;
  lessonComments: LessonComment[];
  setLessonComments: React.Dispatch<React.SetStateAction<LessonComment[]>>;
} & CommentMutationHandlers) {
  const currentCourse = courseCards.find((course) => course.title === courseTitle) || courseCards[0];
  const courseModules = getCourseModulesByTitle(currentCourse.title);
  const [activeLessonId, setActiveLessonId] = useState(getCurrentLesson(learningProgress, lessons).id);
  const [savedMessage, setSavedMessage] = useState('');
  const activeLesson = lessons.find((lesson) => lesson.id === activeLessonId) || getCurrentLesson(learningProgress, lessons);
  const completed = getCompletedSet(learningProgress);
  const completedCount = getCompletedLessonCount(learningProgress, lessons);
  const isCompleted = completed.has(activeLesson.id);
  const courseProgress = getCourseProgressPercent(learningProgress, lessons);
  const watchedPercent = Math.max(isCompleted ? 100 : 0, learningProgress.watchProgressByLessonId[activeLesson.id] || 0);
  const previousLesson = lessons[activeLesson.globalIndex - 1];
  const nextLesson = lessons[activeLesson.globalIndex + 1];

  useEffect(() => {
    if (!lessons.some((lesson) => lesson.id === activeLessonId)) {
      setActiveLessonId(getCurrentLesson(learningProgress, lessons).id);
    }
  }, [activeLessonId, learningProgress, lessons]);

  const selectLesson = (lesson: LessonRecord) => {
    if (!isLessonUnlocked(lesson, learningProgress, lessons)) return;
    setActiveLessonId(lesson.id);
    setSavedMessage('');
    setLearningProgress((prev) => (
      prev.completedLessonIds.includes(lesson.id) ? prev : { ...prev, currentLessonId: lesson.id }
    ));
  };

  const saveWatchProgress = (percent: number) => {
    setLearningProgress((prev) => {
      const nextPercent = Math.max(prev.watchProgressByLessonId[activeLesson.id] || 0, Math.min(100, Math.max(0, Math.round(percent))));
      if (nextPercent === prev.watchProgressByLessonId[activeLesson.id]) return prev;
      return {
        ...prev,
        watchProgressByLessonId: {
          ...prev.watchProgressByLessonId,
          [activeLesson.id]: nextPercent,
        },
      };
    });
  };

  const markLessonComplete = (movePlayerToNext: boolean) => {
    const unlocked = lessons[activeLesson.globalIndex + 1];
    const nextLessonId = unlocked?.id || activeLesson.id;
    setLearningProgress((prev) => {
      const completedLessonIds = Array.from(new Set([...prev.completedLessonIds, activeLesson.id]));
      return {
        completedLessonIds,
        currentLessonId: nextLessonId,
        watchProgressByLessonId: {
          ...prev.watchProgressByLessonId,
          ...(!isSelfReportedOrientation(activeLesson) ? { [activeLesson.id]: 100 } : {}),
        },
      };
    });
    if (movePlayerToNext && unlocked) setActiveLessonId(unlocked.id);
    setSavedMessage(unlocked ? 'Lesson completed. Next lesson is unlocked.' : activeLesson.courseTitle === fullStackCourse.name ? 'You have completed all currently published videos. More lessons will appear as their videos are published.' : 'Course completed. Great work.');
  };

  const completeLesson = () => {
    if (!isSelfReportedOrientation(activeLesson) && watchedPercent < activeLesson.requiredWatchPercentage) {
      setSavedMessage(`Please watch at least ${activeLesson.requiredWatchPercentage}% before completing this lesson.`);
      return;
    }
    markLessonComplete(true);
  };

  useEffect(() => {
    if (!isCompleted && watchedPercent >= 100) {
      markLessonComplete(false);
    }
  }, [activeLesson.id, isCompleted, watchedPercent]);

  return (
    <div className={ui.page}>
      <div className="flex items-center justify-between gap-4">
        <BackLink go={go} to="Student Dashboard" label="Back to dashboard" />
        <span className={ui.chipMuted}>
          Lesson {activeLesson.globalIndex + 1} / {lessons.length}
        </span>
      </div>

      <div className="grid gap-8 xl:grid-cols-[1fr_380px] xl:gap-10">
        {/* Main */}
        <div className="space-y-8">
          <div>
            <p className={ui.eyebrow}>{activeLesson.moduleTitle} · {activeLesson.moduleName}</p>
            <h1 className={cx(ui.h2, 'mt-3')}>{activeLesson.title}</h1>
            <p className={cx(ui.bodySm, 'mt-3')}>Complete lessons in order. The next video opens only after this one is marked complete.</p>
          </div>

          <LessonVideoStage
            lesson={activeLesson}
            courseProgress={courseProgress}
            watchedPercent={watchedPercent}
            isCompleted={isCompleted}
            onProgressChange={saveWatchProgress}
            onComplete={completeLesson}
          />

          {activeLesson.resourceUrl && (
            <section className={cx(ui.cardSubtle, 'flex flex-wrap items-center justify-between gap-4')}>
              <div>
                <p className={ui.eyebrow}>Lesson file</p>
                <h2 className="mt-2 text-lg font-bold text-white">{activeLesson.resource}</h2>
              </div>
              <a href={activeLesson.resourceUrl} target="_blank" rel="noopener noreferrer" className={ui.btnPrimary}>
                <Download className="h-4 w-4" /> File ကို Download ရယူရန်
              </a>
            </section>
          )}

          {savedMessage && (
            <div className="rounded-xl border border-emerald-300/30 bg-emerald-300/5 px-4 py-3 text-sm font-medium text-emerald-200">
              {savedMessage}
            </div>
          )}

          <LessonCommentsPanel
            lesson={activeLesson}
            currentStudent={currentStudent}
            comments={lessonComments}
            setComments={setLessonComments}
            onUpdateComment={onUpdateComment}
            onDeleteComment={onDeleteComment}
          />

          <section className="grid gap-4 lg:grid-cols-3">
            <div className={ui.cardSubtle}>
              <p className={ui.eyebrow}>Outcome</p>
              <p className="mt-3 text-sm leading-6 text-slate-300">{activeLesson.outcome}</p>
            </div>
            <div className={ui.cardSubtle}>
              <p className={ui.eyebrow}>Practice</p>
              <p className="mt-3 text-sm leading-6 text-slate-300">{activeLesson.practice}</p>
            </div>
            <div className={ui.cardSubtle}>
              <p className={ui.eyebrow}>Resource</p>
              <p className="mt-3 text-sm leading-6 text-slate-300">{activeLesson.resource}</p>
              {activeLesson.resourceUrl && (
                <a href={activeLesson.resourceUrl} target="_blank" rel="noopener noreferrer" className={cx(ui.btnSubtle, 'mt-4')}>
                  <ExternalLink className="h-4 w-4" /> File ကို Download ရယူရန်
                </a>
              )}
            </div>
          </section>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-3">
              <button onClick={() => previousLesson && selectLesson(previousLesson)} disabled={!previousLesson} className={cx(ui.btnGhost, !previousLesson && 'cursor-not-allowed opacity-50')}>
                <ArrowLeft className="h-4 w-4" /> Previous
              </button>
              <button onClick={() => nextLesson && selectLesson(nextLesson)} disabled={!nextLesson || !isLessonUnlocked(nextLesson, learningProgress, lessons)} className={cx(ui.btnPrimary, (!nextLesson || !isLessonUnlocked(nextLesson, learningProgress, lessons)) && 'cursor-not-allowed opacity-50')}>
                Next lesson <ArrowRight className="h-4 w-4" />
              </button>
            </div>
            <button onClick={() => go('Assignments')} className={ui.btnSubtle}>
              Submit assignment
            </button>
          </div>
        </div>

        {/* Sidebar — Coursera-style curriculum */}
        <aside className="space-y-3">
          <div className={ui.cardSubtle}>
            <p className={ui.eyebrow}>Course</p>
            <h2 className="mt-2 text-lg font-bold text-white">{currentCourse.title}</h2>
            <div className="mt-4">
              <ProgressBar value={courseProgress} height="md" />
            </div>
            <p className="mt-3 text-sm text-slate-400">{completedCount} / {lessons.length} lessons completed</p>
          </div>

          <p className={cx(ui.eyebrow, 'px-1 pt-2')}>Curriculum</p>
          {courseModules.map((module, index) => {
            const moduleState = getModuleLearningState(index, learningProgress, lessons);
            const isCurrent = index === activeLesson.moduleIndex;
            const moduleLessons = lessons.filter((lesson) => lesson.moduleIndex === index);
            return (
              <div
                key={module.title}
                className={cx(
                  'rounded-2xl border p-4',
                  isCurrent ? 'border-emerald-300/30 bg-emerald-300/[0.04]' : 'border-white/[0.06] bg-white/[0.02]',
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">{module.title}</p>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">{moduleState.status}</span>
                </div>
                <h3 className="mt-1.5 text-sm font-bold text-white">{module.name}</h3>
                <div className="mt-3">
                  <ProgressBar value={moduleState.progressValue} />
                </div>
                <div className="mt-3 space-y-1">
                  {moduleLessons.map((lesson) => {
                    const lessonCompleted = completed.has(lesson.id);
                    const lessonUnlocked = isLessonUnlocked(lesson, learningProgress, lessons);
                    const lessonActive = lesson.id === activeLesson.id;
                    return (
                      <button
                        key={lesson.id}
                        onClick={() => selectLesson(lesson)}
                        disabled={!lessonUnlocked}
                        className={cx(
                          'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition',
                          lessonActive
                            ? 'bg-emerald-300 text-slate-950'
                            : lessonUnlocked
                            ? 'text-slate-300 hover:bg-white/[0.05] hover:text-white'
                            : 'cursor-not-allowed text-slate-600',
                        )}
                      >
                        <span className={cx('grid h-6 w-6 shrink-0 place-items-center rounded-full', lessonActive ? 'bg-slate-950/10' : lessonCompleted ? 'bg-emerald-300/10 text-emerald-300' : 'bg-white/[0.04]')}>
                          {lessonCompleted ? <CheckCircle2 className="h-3.5 w-3.5" /> : lessonUnlocked ? <PlayCircle className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
                        </span>
                        <span className="min-w-0 flex-1 truncate">{lesson.title}</span>
                        <span className="shrink-0 text-[10px] opacity-70">{lesson.duration}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </aside>
      </div>
    </div>
  );
}

// =====================================================================
// Simple inner pages (Quiz / Assignments / Resources / Reports)
// =====================================================================

function SimplePage({
  icon: Icon,
  title,
  eyebrow,
  text,
  backTarget,
  go,
}: {
  icon: IconType;
  title: string;
  eyebrow: string;
  text: string;
  backTarget: PageName;
  go: (v: PageName) => void;
}) {
  return (
    <div className={ui.page}>
      <BackLink go={go} to={backTarget} label={`Back to ${backTarget}`} />
      <PageHeader eyebrow={eyebrow} title={title} description={text} />
      <section className="grid gap-3 md:grid-cols-3">
        <InfoCard icon={Icon} title="Open" text="Start the selected item and follow the instructions." />
        <InfoCard icon={CheckCircle2} title="Complete" text="Finish the required step before continuing." />
        <InfoCard icon={ArrowRight} title="Continue" text="Move to the next available lesson or task." />
      </section>
    </div>
  );
}

function QuizPage({ go }: { go: (v: PageName) => void }) {
  return <SimplePage icon={ClipboardCheck} title="Lesson quiz." eyebrow="Quiz" text="Answer each question, submit the quiz, and reach the passing score to unlock the next lesson." backTarget="Lesson Player" go={go} />;
}
function AssignmentsPage({ go }: { go: (v: PageName) => void }) {
  return <SimplePage icon={UploadCloud} title="Submit your assignment." eyebrow="Assignments" text="Upload your file, paste your link, or write your answer, then submit it for review." backTarget="Student Dashboard" go={go} />;
}
function ResourcesPage({ go }: { go: (v: PageName) => void }) {
  return <SimplePage icon={Download} title="Lesson resource files." eyebrow="Resources" text="Download the files you need for the current lesson or assignment." backTarget="Student Dashboard" go={go} />;
}
function ReportsPage({
  go,
  students,
  lessons,
  studentProgressById,
  lessonComments,
  onUpdateComment,
  onDeleteComment,
}: {
  go: (v: PageName) => void;
  students: Student[];
  lessons: LessonRecord[];
  studentProgressById: StudentProgressById;
  lessonComments: LessonComment[];
} & CommentMutationHandlers) {
  return (
    <div className={ui.page}>
      <BackLink go={go} to="Admin Panel" label="Back to admin panel" />
      <PageHeader
        eyebrow="Reports"
        title="Student progress and comments."
        description="Review which lessons students have watched, completion progress, and comments left under videos."
      />
      <StudentActivityReport
        students={students}
        lessons={lessons}
        studentProgressById={studentProgressById}
        lessonComments={lessonComments}
        onUpdateComment={onUpdateComment}
        onDeleteComment={onDeleteComment}
      />
    </div>
  );
}

// =====================================================================
// Live Meeting
// =====================================================================

function LiveMeetingPage({
  go,
  meetings,
  initialMeetingId,
}: {
  go: (v: PageName) => void;
  meetings: LiveClassMeeting[];
  initialMeetingId: string | null;
}) {
  const firstMeeting = meetings.find((meeting) => meeting.isInstant) || meetings[0] || defaultLiveMeetings[0];
  const initialMeeting = meetings.find((meeting) => meeting.id === initialMeetingId) || firstMeeting;
  const [selectedMeetingId, setSelectedMeetingId] = useState(initialMeeting.id);
  const selectedMeeting = meetings.find((meeting) => meeting.id === selectedMeetingId) || firstMeeting;
  const roomName = getJitsiRoomName(selectedMeeting);
  const jitsiURL = getJitsiMeetingUrl(selectedMeeting);

  useEffect(() => {
    if (initialMeetingId && meetings.some((meeting) => meeting.id === initialMeetingId)) {
      setSelectedMeetingId(initialMeetingId);
    }
  }, [initialMeetingId, meetings]);

  useEffect(() => {
    if (!meetings.some((meeting) => meeting.id === selectedMeetingId)) {
      setSelectedMeetingId(firstMeeting.id);
    }
  }, [firstMeeting.id, meetings, selectedMeetingId]);

  return (
    <div className={ui.page}>
      <BackLink go={go} to="Student Dashboard" label="Back to dashboard" />
      <PageHeader
        eyebrow={selectedMeeting.isInstant ? 'Instant live meeting' : 'Weekly live class'}
        title={selectedMeeting.title}
        description={`${formatMeetingWindow(selectedMeeting)} · Host: ${selectedMeeting.host}`}
        actions={
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-300/10 px-3 py-1.5 text-xs font-semibold text-emerald-300">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-300" /> {selectedMeeting.isInstant ? 'Live now' : 'Ready'}
          </span>
        }
      />

      <section className={cx(ui.card, 'overflow-hidden p-0')}>
        <div className="grid gap-0 lg:grid-cols-[1fr_320px]">
          <div className="min-h-[520px] bg-slate-950 p-3 sm:p-4">
            <div className="h-[68vh] min-h-[480px] overflow-hidden rounded-2xl border border-white/10 bg-black">
              <iframe
                key={selectedMeeting.id}
                src={jitsiURL}
                allow="camera; microphone; display-capture; fullscreen; autoplay; clipboard-read; clipboard-write"
                allowFullScreen
                title={`${selectedMeeting.title} Jitsi meeting`}
                className="h-full w-full border-0"
              />
            </div>
          </div>

          <aside className="border-t border-white/[0.08] bg-white/[0.02] p-5 lg:border-l lg:border-t-0">
            <div className="rounded-2xl border border-emerald-300/20 bg-emerald-300/[0.06] p-4">
              <p className={ui.eyebrow}>Jitsi room</p>
              <h2 className="mt-2 break-words text-lg font-bold text-white">{roomName}</h2>
              <p className="mt-2 text-sm text-slate-400">Camera, microphone, screen share, chat, participants, and recording controls run inside Jitsi.</p>
              <a href={jitsiURL} target="_blank" rel="noopener noreferrer" className={cx(ui.btnPrimary, 'mt-4 w-full')}>
                <ExternalLink className="h-4 w-4" /> Open in new tab
              </a>
            </div>

            <div>
              <p className={cx(ui.eyebrow, 'mt-6')}>Live schedule</p>
              <div className="mt-4 space-y-3">
                {meetings.map((meeting) => (
                  <button
                    key={meeting.id}
                    onClick={() => setSelectedMeetingId(meeting.id)}
                    className={cx(
                      'w-full rounded-2xl border p-4 text-left transition',
                      selectedMeeting.id === meeting.id ? 'border-emerald-300/40 bg-emerald-300/[0.08]' : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.06]',
                    )}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-bold text-white">{meeting.title}</p>
                        <p className="mt-1 text-xs text-slate-400">{formatMeetingWindow(meeting)}</p>
                      </div>
                      {meeting.isInstant ? <Radio className="h-4 w-4 text-emerald-300" /> : <CalendarClock className="h-4 w-4 text-slate-500" />}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-6 border-t border-white/[0.06] pt-6">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Recording access</p>
              <p className="mt-2 text-sm font-medium text-slate-200">{selectedMeeting.recordingAccess}</p>
              <p className="mt-2 text-xs leading-5 text-slate-500">Public Jitsi recording availability depends on the Jitsi server. For guaranteed saved recordings, use JaaS or a self-hosted Jibri setup.</p>
            </div>
          </aside>
        </div>
      </section>

      <section className="grid gap-3 md:grid-cols-3">
        <InfoCard icon={Video} title="Multi-user video" text="All students and the admin join the same Jitsi room." />
        <InfoCard icon={Mic} title="Camera & mic" text="Jitsi handles device permissions, mute, and unmute controls." />
        <InfoCard icon={ScreenShare} title="Screen share & record" text="Screen sharing is built in. Recording depends on the Jitsi server plan." />
      </section>
    </div>
  );
}

// =====================================================================
// Admin Panel (kept compact, refreshed styling)
// =====================================================================

const adminContent: Record<string, { title: string; description: string; primaryAction: string; cards: Array<{ title: string; items: string[] }> }> = {
  Dashboard: { title: 'Admin Control Center', description: 'Choose a menu item on the left, then create, edit, review, or export the selected section.', primaryAction: 'Create Student', cards: [{ title: 'Student Management', items: ['Create student account', 'Assign one or multiple courses', 'Set start date and expiry date', 'Activate or suspend account'] }, { title: 'Course Builder', items: ['Create course and modules', 'Add Vimeo video lessons', 'Attach quiz, resource, and assignment', 'Set lesson unlock rules'] }, { title: 'Payments', items: ['Enrollment fee ledger', 'Paid amount and balance', 'Payment date', 'Course payment status'] }, { title: 'Meeting Control', items: ['Create live class', 'Control screen sharing', 'Start or stop recording', 'Check attendance history'] }] },
  Students: { title: 'Student Management', description: 'Create student accounts, assign courses, control access dates, and manage student status.', primaryAction: 'Add Student', cards: [] },
  Payments: { title: 'Enrollment Payment Ledger', description: 'Review student course fees, payment dates, paid amounts, and remaining balances.', primaryAction: 'Record Payment', cards: [] },
  Courses: { title: 'Course Management', description: 'Create and organize courses.', primaryAction: 'Create Course', cards: [{ title: 'Main Course', items: [defaultCourseTitle, `${digitalMarketingLessons.length} lessons`, '8+ modules', 'Capstone project'] }, { title: mediaPlanningBuyingCourseTitle, items: [mediaPlanningBuyingModuleLabel, `${mediaPlanningBuyingLessonCount} topics`, 'Meta, Google & TikTok buying', 'Client-ready media plan'] }] },
  Modules: { title: 'Module Builder', description: 'Organize course lessons into modules.', primaryAction: 'Add Module', cards: [{ title: 'Module Structure', items: ['Module title', 'Lesson order', 'Progress percentage', 'Locked or unlocked'] }, { title: 'Unlock Rules', items: ['Previous lesson required', 'Quiz pass required', 'Assignment required', 'Admin override'] }] },
  Lessons: { title: 'Lesson Manager', description: 'View the full lesson library, replace Vimeo video URLs, and control unlock behavior.', primaryAction: 'Add Lesson', cards: [{ title: 'Video Lesson', items: ['Vimeo embed URL', 'Watch progress rule', 'No skipping', 'Resume playback'] }, { title: 'Tracking', items: ['Watch time', 'Last position', 'Completed date', 'Device history'] }] },
  Quizzes: { title: 'Quiz Builder', description: 'Create lesson quizzes.', primaryAction: 'Create Quiz', cards: [{ title: 'Quiz Settings', items: ['Passing score', 'Max attempts', 'Show answers', 'Randomize questions'] }] },
  Assignments: { title: 'Assignment Review', description: 'Create assignments and review submissions.', primaryAction: 'Create Assignment', cards: [{ title: 'Submission Types', items: ['Text answer', 'File upload', 'External link', 'Google Sheet link'] }] },
  Meetings: { title: 'Live Class Meetings', description: 'Start instant classes or keep weekly Saturday and Sunday rooms ready for students.', primaryAction: 'Schedule Weekly', cards: [{ title: 'Meeting Setup', items: ['Saturday class', 'Sunday class', 'Instant room', 'Recording access'] }] },
  Reports: { title: 'Reports & Analytics', description: 'Review progress and export reports.', primaryAction: 'Export Report', cards: [{ title: 'Progress Report', items: ['Course completion', 'Lesson completion', 'Watch percentage', 'Last activity'] }] },
  Settings: { title: 'Platform Settings', description: 'Configure branding, roles, permissions, and notifications.', primaryAction: 'Save Settings', cards: [{ title: 'Branding', items: ['Ye Htet - Digital Edu', 'Logo', 'Theme color', 'Course display'] }] },
};

function AdminPanelPage({
  go,
  meetings,
  setMeetings,
  onJoinMeeting,
  lessons,
  setLessons,
  students,
  setStudents,
  tuitionPayments,
  studentProgressById,
  lessonComments,
  onUpdateComment,
  onDeleteComment,
}: {
  go: (v: PageName) => void;
  meetings: LiveClassMeeting[];
  setMeetings: React.Dispatch<React.SetStateAction<LiveClassMeeting[]>>;
  onJoinMeeting: (meetingId: string) => void;
  lessons: LessonRecord[];
  setLessons: React.Dispatch<React.SetStateAction<LessonRecord[]>>;
  students: Student[];
  setStudents: React.Dispatch<React.SetStateAction<Student[]>>;
  tuitionPayments: TuitionPaymentRecord[];
  studentProgressById: StudentProgressById;
  lessonComments: LessonComment[];
} & CommentMutationHandlers) {
  const adminMenu = ['Dashboard', 'Students', 'Payments', 'Courses', 'Modules', 'Lessons', 'Quizzes', 'Assignments', 'Meetings', 'Reports', 'Settings'];
  const adminMenuIcons: Record<string, IconType> = { Dashboard: LayoutDashboard, Students: Users, Payments: CreditCard, Courses: BookOpen, Modules: ListFilter, Lessons: PlayCircle, Quizzes: ClipboardCheck, Assignments: GraduationCap, Meetings: Video, Reports: BarChart3, Settings };
  const [adminActive, setAdminActive] = useState('Dashboard');
  const [activeAction, setActiveAction] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState(students[0]?.id || defaultStudents[0].id);
  const [selectedLessonId, setSelectedLessonId] = useState(lessons[0]?.id || '');
  const [lessonActionCourseTitle, setLessonActionCourseTitle] = useState(defaultCourseTitle);
  const [meetingTitle, setMeetingTitle] = useState('Digital Marketing Live Class');
  const [meetingDays, setMeetingDays] = useState<MeetingDay[]>(weeklyMeetingDays);
  const [meetingStartTime, setMeetingStartTime] = useState('19:00');
  const [meetingEndTime, setMeetingEndTime] = useState('20:30');
  const [meetingHost, setMeetingHost] = useState('Ye Htet');
  const [meetingRecordingAccess, setMeetingRecordingAccess] = useState<RecordingAccess>('Students after class');
  const scheduledMeetings = meetings;
  const current = adminContent[adminActive] || adminContent.Dashboard;
  const selectedStudent = students.find((s) => s.id === selectedStudentId) || students[0] || defaultStudents[0];
  const selectedLesson = lessons.find((lesson) => lesson.id === selectedLessonId) || lessons[0];
  const activeStudentCount = students.filter((student) => student.status === 'Active').length;
  const averageStudentProgress = students.length
    ? Math.round(students.reduce((total, student) => (
      total + getCourseProgressPercent(
        getStudentProgress(student.id, studentProgressById, lessons),
        getCourseLessons(getPrimaryStudentCourse(student), lessons),
      )
    ), 0) / students.length)
    : 0;
  const adminOverviewStats: Array<{ label: string; value: string; icon: IconType }> = [
    { label: 'Students', value: `${students.length}`, icon: Users },
    { label: 'Active Accounts', value: `${activeStudentCount}`, icon: ShieldCheck },
    { label: 'Avg Progress', value: `${averageStudentProgress}%`, icon: BarChart3 },
    { label: 'Student Comments', value: `${lessonComments.length}`, icon: MessageCircle },
  ];
  const isMeetingSetupOpen = adminActive === 'Meetings' && activeAction === current.primaryAction;
  const openAction = (name: string) => { setActiveAction(name); setSavedMessage(''); };
  const isEditingAction = Boolean(activeAction?.toLowerCase().startsWith('edit'));
  const actionInitialValues: Record<string, string> | undefined =
    adminActive === 'Students' && isEditingAction
      ? {
          'Student name': selectedStudent.name,
          'Email address': selectedStudent.email,
          'Phone number': selectedStudent.phone || '',
          'Temporary password': '',
          'Assigned course': selectedStudent.course,
        }
      : adminActive === 'Lessons' && isEditingAction && selectedLesson
      ? {
          'Lesson title': selectedLesson.title,
          'Vimeo embed URL': getLessonVideoUrl(selectedLesson),
          'Required watch percentage': String(selectedLesson.requiredWatchPercentage),
          'Attached resource': selectedLesson.resource,
          'Resource file URL': selectedLesson.resourceUrl || '',
        }
      : undefined;
  const actionFieldOptions =
    adminActive === 'Students'
      ? { 'Assigned course': courseCards.map((course) => course.title) }
      : undefined;
  useEffect(() => {
    if (!lessons.some((lesson) => lesson.id === selectedLessonId)) {
      setSelectedLessonId(lessons[0]?.id || '');
    }
  }, [lessons, selectedLessonId]);
  useEffect(() => {
    if (!students.some((student) => student.id === selectedStudentId)) {
      setSelectedStudentId(students[0]?.id || defaultStudents[0].id);
    }
  }, [students, selectedStudentId]);
  const toggleMeetingDay = (day: MeetingDay) => {
    setMeetingDays((prev) => prev.includes(day) ? prev.filter((item) => item !== day) : [...prev, day]);
  };
  const saveLessonAction = (values: Record<string, string>) => {
    const title = values['Lesson title']?.trim() || selectedLesson?.title || 'Untitled lesson';
    const videoUrl = normalizeLessonVideoUrl(values['Vimeo embed URL']);
    const requiredWatchPercentage = normalizeRequiredWatchPercentage(values['Required watch percentage']);
    const actionCourseModules = getCourseModulesByTitle(lessonActionCourseTitle);
    const resource = values['Attached resource']?.trim() || `${actionCourseModules[actionCourseModules.length - 1]?.name || modules[modules.length - 1].name} resource`;
    const resourceUrl = values['Resource file URL']?.trim() || undefined;

    if (isEditingAction && selectedLesson) {
      setLessons((prev) => reindexLessons(prev.map((lesson) => (
        lesson.id === selectedLesson.id
          ? {
              ...lesson,
              title,
              videoUrl,
              requiredWatchPercentage,
              resource,
              resourceUrl,
              outcome: getLessonOutcome(title),
              practice: getLessonPractice(title),
            }
          : lesson
      ))));
      setSavedMessage(`${title} updated successfully.`);
      setActiveAction(null);
      return;
    }

    const moduleIndex = Math.max(0, actionCourseModules.length - 1);
    const module = actionCourseModules[moduleIndex] || modules[modules.length - 1];
    const courseLessons = getCourseLessons(lessonActionCourseTitle, lessons);
    const moduleLessonCount = courseLessons.filter((lesson) => lesson.moduleIndex === moduleIndex).length;
    const newLesson: LessonRecord = {
      id: `custom-${Date.now()}`,
      courseTitle: lessonActionCourseTitle,
      title,
      moduleTitle: module.title,
      moduleName: module.name,
      moduleIndex,
      lessonIndex: moduleLessonCount,
      globalIndex: courseLessons.length,
      duration: '12 min',
      outcome: getLessonOutcome(title),
      practice: getLessonPractice(title),
      resource,
      resourceUrl,
      videoUrl,
      requiredWatchPercentage,
    };
    setLessons((prev) => reindexLessons([...prev, newLesson]));
    setSelectedLessonId(newLesson.id);
    setSavedMessage(`${title} added successfully.`);
    setActiveAction(null);
  };
  const saveStudentAction = (values: Record<string, string>) => {
    const name = values['Student name']?.trim();
    const email = values['Email address']?.trim().toLowerCase();
    const phone = values['Phone number']?.trim();
    const password = values['Temporary password']?.trim();
    const course = values['Assigned course']?.trim() || 'Digital Marketing Beginner to Professional';

    if (!name || !email) {
      setSavedMessage('Please enter student name and email address.');
      return;
    }
    if (!isEditingAction && !password) {
      setSavedMessage('Please enter a temporary password for this student.');
      return;
    }
    const duplicateEmail = students.some((student) => (
      student.email.toLowerCase() === email && (!isEditingAction || student.id !== selectedStudent.id)
    ));
    if (duplicateEmail) {
      setSavedMessage('This email already has a student account.');
      return;
    }

    if (isEditingAction && selectedStudent) {
      setStudents((prev) => prev.map((student) => (
        student.id === selectedStudent.id
          ? { ...student, name, email, phone, password: password || student.password, course }
          : student
      )));
      setSavedMessage(`${name} account updated successfully.`);
      setActiveAction(null);
      return;
    }

    const newStudent: Student = {
      id: `STU-${Date.now().toString().slice(-6)}`,
      name,
      email,
      phone,
      password,
      course,
      progress: 0,
      status: 'Active',
      lastActive: 'Not started',
      joined: new Date().toLocaleDateString(),
      assignments: '0 / 0 submitted',
      quizScore: 'Not started',
    };
    setStudents((prev) => [newStudent, ...prev]);
    setSelectedStudentId(newStudent.id);
    setSavedMessage(`${name} account created successfully.`);
    setActiveAction(null);
  };
  const handleAdminActionSave = (values: Record<string, string>) => {
    if (adminActive === 'Students') {
      saveStudentAction(values);
      return;
    }
    if (adminActive === 'Lessons') {
      saveLessonAction(values);
      return;
    }
    setSavedMessage(`${activeAction} saved successfully.`);
    setActiveAction(null);
  };
  const scheduleMeeting = () => {
    if (!meetingTitle || meetingDays.length === 0 || !meetingStartTime || !meetingEndTime || !meetingHost) {
      setSavedMessage('Please fill all required weekly meeting fields.');
      return;
    }
    const createdAt = Date.now();
    const newMeetings = meetingDays.map((day) => ({
      id: `weekly-${day.toLowerCase()}-${createdAt}`,
      title: meetingTitle,
      day,
      startTime: meetingStartTime,
      endTime: meetingEndTime,
      host: meetingHost,
      recordingAccess: meetingRecordingAccess,
    }));
    setMeetings((prev) => [
      ...prev.filter((meeting) => meeting.isInstant || !meetingDays.includes(meeting.day as MeetingDay)),
      ...newMeetings,
    ]);
    setSavedMessage('Weekly live classes scheduled successfully.');
    setActiveAction(null);
  };
  const startInstantMeeting = () => {
    const now = new Date();
    const instantMeeting: LiveClassMeeting = {
      id: `instant-${Date.now()}`,
      title: 'Instant Live Class',
      day: 'Instant',
      startTime: formatLocalTime(now),
      endTime: 'Open',
      host: meetingHost || 'Ye Htet',
      recordingAccess: meetingRecordingAccess,
      isInstant: true,
    };
    setMeetings((prev) => [instantMeeting, ...prev.filter((meeting) => !meeting.isInstant)]);
    setAdminActive('Meetings');
    setActiveAction(null);
    setSavedMessage('Instant live meeting is ready for students.');
    onJoinMeeting(instantMeeting.id);
    go('Live Meeting');
  };
  const openDashboardArea = (cardTitle: string) => {
    if (adminMenu.includes(cardTitle)) {
      setAdminActive(cardTitle);
      setActiveAction(null);
      return;
    }
    if (cardTitle.includes('Student')) {
      setAdminActive('Students');
      return;
    }
    if (cardTitle.includes('Course')) {
      setAdminActive('Courses');
      return;
    }
    if (cardTitle.includes('Payment')) {
      setAdminActive('Payments');
      return;
    }
    if (cardTitle.includes('Meeting')) {
      setAdminActive('Meetings');
      return;
    }
    setActiveAction(cardTitle);
  };

  return (
    <div className={ui.page}>
      <div className="grid gap-6 xl:grid-cols-[200px_minmax(0,1fr)] xl:gap-7">
        <aside aria-label="Admin navigation" className="min-w-0 self-start rounded-lg border border-white/10 bg-[#09121b] p-2 xl:sticky xl:top-28">
          <div className="mb-3 hidden items-center gap-3 border-b border-white/10 p-3 pb-5 xl:flex">
            <LogoMark size="sm" />
            <div>
              <p className="text-sm font-bold text-white">Administration</p>
              <p className="mt-1 text-xs text-slate-400">Ye Htet Digital Edu</p>
            </div>
          </div>
          <nav className="flex gap-1 overflow-x-auto xl:grid" aria-label="Admin sections">
          {adminMenu.map((item) => {
            const Icon = adminMenuIcons[item];
            return (
            <button
              key={item}
              onClick={() => { setAdminActive(item); setActiveAction(null); setSavedMessage(''); if (item === 'Students') setSelectedStudentId(students[0]?.id || defaultStudents[0].id); }}
              className={cx(
                'flex shrink-0 items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm font-semibold transition xl:w-full',
                adminActive === item ? 'bg-emerald-300/15 text-emerald-200 ring-1 ring-inset ring-emerald-300/25' : 'text-slate-400 hover:bg-white/5 hover:text-white',
              )}
              aria-current={adminActive === item ? 'page' : undefined}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {item}
            </button>
          ); })}
          </nav>
        </aside>

        <div className="min-w-0 space-y-10">
          {adminActive === 'Dashboard' ? (
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
              <div>
                <p className="text-xs font-semibold text-emerald-200">Administration</p>
                <h1 className="mt-1 text-2xl font-bold text-white">Dashboard</h1>
                <p className="mt-2 text-sm text-slate-300">Students, learning progress, and tuition at a glance.</p>
              </div>
              <button className="admin-control admin-control-primary" onClick={() => { setAdminActive('Students'); openAction('Add Student'); }}><Plus className="h-4 w-4" /> Add student</button>
            </div>
          ) : <PageHeader
            eyebrow={`${adminActive}`}
            title={current.title}
            description={current.description}
            actions={
              adminActive === 'Payments' ? undefined : adminActive === 'Meetings' ? (
                <>
                  <button onClick={startInstantMeeting} className={ui.btnPrimary}>
                    <Radio className="h-4 w-4" /> Start instant class
                  </button>
                  <button onClick={() => openAction(current.primaryAction)} className={ui.btnGhost}>
                    <CalendarClock className="h-4 w-4" /> Schedule weekly
                  </button>
                </>
              ) : (
                <button onClick={() => { if (adminActive === 'Lessons') setLessonActionCourseTitle(defaultCourseTitle); openAction(current.primaryAction); }} className={ui.btnPrimary}>
                  <Plus className="h-4 w-4" /> {current.primaryAction}
                </button>
              )
            }
          />}

          {savedMessage && (
            <div className="rounded-xl border border-emerald-300/30 bg-emerald-300/10 px-4 py-3 text-sm font-bold text-teal-700">
              {savedMessage}
            </div>
          )}

          {activeAction && adminActive !== 'Meetings' && (
            <AdminActionPanel
              // Remount the form whenever the section/action/student changes so
              // defaultValue inputs reflect the freshly selected record.
              key={`${adminActive}:${activeAction}:${selectedStudent.id}:${selectedLesson?.id || ''}`}
              section={adminActive}
              actionName={activeAction}
              initialValues={actionInitialValues}
              fieldOptions={actionFieldOptions}
              onCancel={() => setActiveAction(null)}
              onSave={handleAdminActionSave}
            />
          )}

          {adminActive === 'Students' ? (
            <StudentDirectory
              students={students}
              selectedStudent={selectedStudent}
              tuitionPayments={tuitionPayments}
              lessons={lessons}
              studentProgressById={studentProgressById}
              lessonComments={lessonComments}
              onUpdateComment={onUpdateComment}
              onDeleteComment={onDeleteComment}
              onSelectStudent={(id) => { setSelectedStudentId(id); setActiveAction(null); }}
              onCreateStudent={() => openAction('Add Student')}
              onEditStudent={(id) => {
                const studentToEdit = students.find((student) => student.id === id) || selectedStudent;
                setSelectedStudentId(studentToEdit.id);
                openAction(`Edit ${studentToEdit.name}`);
              }}
            />
          ) : adminActive === 'Payments' ? (
            <TuitionPaymentsAdmin students={students} payments={tuitionPayments} />
          ) : adminActive === 'Courses' ? (
            <CourseManagementAdmin
              students={students}
              payments={tuitionPayments}
              lessons={lessons}
            />
          ) : adminActive === 'Lessons' ? (
            <LessonManagerAdmin
              lessons={lessons}
              lessonComments={lessonComments}
              selectedLesson={selectedLesson}
              selectedLessonId={selectedLessonId}
              onSelectLesson={(id) => { setSelectedLessonId(id); setActiveAction(null); setSavedMessage(''); }}
              onCreateLesson={(courseTitle) => { setLessonActionCourseTitle(courseTitle); openAction('Add Lesson'); }}
              onEditLesson={(lesson) => { setLessonActionCourseTitle(lesson.courseTitle); setSelectedLessonId(lesson.id); openAction(`Edit ${lesson.title}`); }}
              onUpdateComment={onUpdateComment}
              onDeleteComment={onDeleteComment}
            />
          ) : adminActive === 'Reports' ? (
            <StudentActivityReport
              students={students}
              lessons={lessons}
              studentProgressById={studentProgressById}
              lessonComments={lessonComments}
              onUpdateComment={onUpdateComment}
              onDeleteComment={onDeleteComment}
            />
          ) : adminActive === 'Dashboard' ? (
            <AdminDashboardOverview
              students={students}
              payments={tuitionPayments}
              lessons={lessons}
              lessonComments={lessonComments}
              studentProgressById={studentProgressById}
              meetings={meetings}
              onOpenCard={openDashboardArea}
              onSelectStudent={(id) => { setSelectedStudentId(id); setAdminActive('Students'); setActiveAction(null); }}
              onSelectLesson={(id) => { setSelectedLessonId(id); setAdminActive('Lessons'); setActiveAction(null); }}
            />
          ) : adminActive === 'Meetings' ? (
            <div className="space-y-6">
              {isMeetingSetupOpen && (
                <div className={ui.card}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className={ui.eyebrow}>Meeting Setup</p>
                      <h2 className={cx(ui.h3, 'mt-2')}>Schedule weekly live classes</h2>
                      <p className="mt-2 text-sm text-slate-400">Saturday and Sunday rooms stay ready for students every week.</p>
                    </div>
                    <button onClick={() => { setActiveAction(null); setSavedMessage(''); }} className={ui.btnSubtle}>Close</button>
                  </div>
                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    <label className="block">
                      <span className="text-xs font-semibold text-slate-400">Meeting title</span>
                      <input value={meetingTitle} onChange={(e) => setMeetingTitle(e.target.value)} placeholder="Enter meeting title" className="mt-2 w-full rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-emerald-300/40" />
                    </label>
                    <div>
                      <span className="text-xs font-semibold text-slate-400">Weekly days</span>
                      <div className="mt-2 grid grid-cols-2 gap-2">
                        {weeklyMeetingDays.map((day) => {
                          const active = meetingDays.includes(day);
                          return (
                            <button
                              key={day}
                              type="button"
                              onClick={() => toggleMeetingDay(day)}
                              className={cx(
                                'rounded-xl border px-4 py-3 text-sm font-bold transition',
                                active ? 'border-emerald-300/50 bg-emerald-300 text-slate-950' : 'border-white/[0.08] bg-white/[0.03] text-slate-300 hover:bg-white/[0.06]',
                              )}
                            >
                              {day}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <label className="block">
                      <span className="text-xs font-semibold text-slate-400">Start time</span>
                      <input value={meetingStartTime} onChange={(e) => setMeetingStartTime(e.target.value)} type="time" className="mt-2 w-full rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-emerald-300/40" />
                    </label>
                    <label className="block">
                      <span className="text-xs font-semibold text-slate-400">End time</span>
                      <input value={meetingEndTime} onChange={(e) => setMeetingEndTime(e.target.value)} type="time" className="mt-2 w-full rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-emerald-300/40" />
                    </label>
                    <label className="block">
                      <span className="text-xs font-semibold text-slate-400">Host</span>
                      <input value={meetingHost} onChange={(e) => setMeetingHost(e.target.value)} placeholder="Enter host name" className="mt-2 w-full rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-emerald-300/40" />
                    </label>
                    <label className="block">
                      <span className="text-xs font-semibold text-slate-400">Recording access</span>
                      <select value={meetingRecordingAccess} onChange={(e) => setMeetingRecordingAccess(e.target.value as RecordingAccess)} className="mt-2 w-full rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-3 text-sm text-white outline-none focus:border-emerald-300/40">
                        <option value="Students after class">Students after class</option>
                        <option value="Admin only">Admin only</option>
                        <option value="Private">Private</option>
                      </select>
                    </label>
                  </div>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <button onClick={scheduleMeeting} className={ui.btnPrimary}>Save weekly schedule</button>
                    <button onClick={() => { setMeetingTitle('Digital Marketing Live Class'); setMeetingDays(weeklyMeetingDays); setMeetingStartTime('19:00'); setMeetingEndTime('20:30'); setMeetingHost('Ye Htet'); setMeetingRecordingAccess('Students after class'); setSavedMessage(''); setActiveAction(null); }} className={ui.btnGhost}>Cancel</button>
                  </div>
                </div>
              )}

              {scheduledMeetings.length > 0 ? (
                <div className={ui.card}>
                  <div className="flex items-center justify-between gap-3">
                    <h3 className={ui.h3}>Scheduled live classes</h3>
                    <span className="rounded-full bg-emerald-300/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-emerald-300">{scheduledMeetings.length} scheduled</span>
                  </div>
                  <div className="mt-5 space-y-4">
                    {scheduledMeetings.map((meeting) => (
                      <div key={meeting.id} className="rounded-3xl border border-white/10 bg-slate-950/40 p-4">
                        <div className="flex flex-wrap items-start justify-between gap-4">
                          <div>
                            <p className="text-sm text-slate-400">{formatMeetingWindow(meeting)}</p>
                            <h3 className="mt-1 text-lg font-black text-white">{meeting.title}</h3>
                          </div>
                          <div className="space-y-2 text-right text-sm text-slate-300">
                            <p>Host: {meeting.host}</p>
                            <p>Recording: {meeting.recordingAccess}</p>
                            {meeting.isInstant && <p className="text-emerald-300">Live now</p>}
                            <button
                              onClick={() => { onJoinMeeting(meeting.id); go('Live Meeting'); }}
                              className={cx(ui.btnSubtle, 'mt-2')}
                            >
                              <Video className="h-4 w-4" /> Join room
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className={ui.card}>
                  <p className="text-slate-400">No live classes scheduled yet. Start an instant class or save the weekly Saturday and Sunday schedule.</p>
                </div>
              )}
            </div>
          ) : (
            <>
              <StatRow stats={adminOverviewStats} />
              <div className="grid gap-4 lg:grid-cols-2">
                {current.cards.map((card) => (
                  <Panel
                    key={card.title}
                    title={card.title}
                    items={card.items}
                    onAction={() => {
                      if (card.title === 'Payments') {
                        setAdminActive('Payments');
                        setActiveAction(null);
                        setSavedMessage('');
                        return;
                      }
                      openAction(card.title);
                    }}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function AdminDashboardOverview({
  students, payments, lessons, lessonComments, studentProgressById, meetings,
  onOpenCard, onSelectStudent, onSelectLesson,
}: {
  students: Student[];
  payments: TuitionPaymentRecord[];
  lessons: LessonRecord[];
  lessonComments: LessonComment[];
  studentProgressById: StudentProgressById;
  meetings: LiveClassMeeting[];
  onOpenCard: (section: string) => void;
  onSelectStudent: (id: string) => void;
  onSelectLesson: (id: string) => void;
}) {
  const [courseFilter, setCourseFilter] = useState('');
  const [search, setSearch] = useState('');
  const [studentView, setStudentView] = useState('recent');
  const directoryRef = useRef<HTMLElement>(null);
  const courseTitles = Array.from(new Set([...courseCards.map((course) => course.title), ...students.flatMap(getStudentCourses)]));
  const scopedStudents = students.filter((student) => !courseFilter || getStudentCourses(student).includes(courseFilter));
  const scopedPayments = payments.filter((payment) => !courseFilter || payment.course === courseFilter);
  const scopedLessons = lessons.filter((lesson) => !courseFilter || lesson.courseTitle === courseFilter);
  const lessonIds = new Set(scopedLessons.map((lesson) => lesson.id));
  const comments = lessonComments.filter((comment) => lessonIds.has(comment.lessonId)).sort((a, b) => b.createdAt - a.createdAt);
  const progressFor = (student: Student) => {
    const titles = courseFilter ? [courseFilter] : getStudentCourses(student);
    return getCourseProgressPercent(getStudentProgress(student.id, studentProgressById, lessons), lessons.filter((lesson) => titles.includes(lesson.courseTitle)));
  };
  const averageProgress = scopedStudents.length ? Math.round(scopedStudents.reduce((total, student) => total + progressFor(student), 0) / scopedStudents.length) : 0;
  const activeCount = scopedStudents.filter((student) => student.status === 'Active').length;
  const balance = scopedPayments.reduce((total, payment) => total + getTuitionBalance(payment), 0);
  const totalFees = scopedPayments.reduce((total, payment) => total + payment.tuitionFee, 0);
  const paid = scopedPayments.reduce((total, payment) => total + payment.paidAmount, 0);
  const collectionRate = totalFees > 0 ? Math.min(100, Math.round((paid / totalFees) * 100)) : 0;
  const missingFees = scopedStudents.filter((student) => {
    const courses = courseFilter ? [courseFilter] : getStudentCourses(student);
    return courses.some((course) => getCourseEnrollmentFee(course) > 0 && !payments.some((payment) => payment.course === course && (payment.studentId === student.id || payment.studentEmail.toLowerCase() === student.email.toLowerCase())));
  });
  const pending = scopedStudents.filter((student) => student.status === 'Pending');
  const outstanding = scopedPayments.filter((payment) => getTuitionBalance(payment) > 0).sort((a, b) => getTuitionBalance(b) - getTuitionBalance(a));
  const visibleStudents = [...scopedStudents]
    .filter((student) => studentView !== 'pending' || student.status === 'Pending')
    .filter((student) => studentView !== 'missing' || missingFees.includes(student))
    .filter((student) => `${student.name} ${student.email} ${student.phone || ''}`.toLowerCase().includes(search.trim().toLowerCase()))
    .sort((a, b) => (Date.parse(b.joined) || 0) - (Date.parse(a.joined) || 0));
  const metrics: Array<{ label: string; value: string; detail: string; icon: IconType; tone: string }> = [
    { label: 'Students', value: String(scopedStudents.length), detail: `${activeCount} active · ${pending.length} pending`, icon: Users, tone: 'text-emerald-200' },
    { label: 'Collected tuition', value: new Intl.NumberFormat('en-US').format(paid), detail: 'MMK · recorded payments', icon: CreditCard, tone: 'text-sky-200' },
    { label: 'Outstanding balance', value: new Intl.NumberFormat('en-US').format(balance), detail: `MMK · ${outstanding.length} course records`, icon: AlertCircle, tone: 'text-amber-200' },
    { label: 'Learning progress', value: `${averageProgress}%`, detail: 'Average across enrolled lessons', icon: BarChart3, tone: 'text-violet-200' },
  ];
  const exportStudents = () => {
    const rows = [['Name', 'Email', 'Phone', 'Courses', 'Status', 'Joined', 'Progress (%)'], ...visibleStudents.map((student) => [student.name, student.email, student.phone || '', getStudentCourses(student).join(' | '), student.status, student.joined, String(progressFor(student))])];
    const csv = rows.map((row) => row.map((value) => {
      const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
      return '"' + safe.replace(/"/g, '""') + '"';
    }).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8;' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'students-overview.csv';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="admin-overview space-y-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs text-slate-400">{new Intl.DateTimeFormat('en-GB', { dateStyle: 'full', timeZone: 'Asia/Bangkok' }).format(new Date())}</span>
        <label className="flex min-w-0 items-center gap-2 text-sm text-slate-300">
          <ListFilter className="h-4 w-4 shrink-0" /><span className="sr-only">Filter dashboard by course</span>
          <select value={courseFilter} onChange={(event) => setCourseFilter(event.target.value)} className="max-w-[min(100%,320px)] rounded-md border border-white/15 px-3 py-2 text-sm">
            <option value="">All courses</option>{courseTitles.map((title) => <option key={title} value={title}>{title}</option>)}
          </select>
        </label>
      </div>

      <section aria-label="Overview metrics" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map(({ label, value, detail, icon: Icon, tone }) => (
          <div key={label} className="admin-metric">
            <div className="flex items-center justify-between gap-3"><p className="text-xs font-medium text-slate-300">{label}</p><Icon className={cx('h-4 w-4 shrink-0', tone)} /></div>
            <p className={cx('mt-4 break-words text-2xl font-bold tabular-nums', tone)}>{value}</p>
            <p className="mt-2 text-xs leading-5 text-slate-400">{detail}</p>
          </div>
        ))}
      </section>

      <section aria-label="Administrative actions" className="flex flex-wrap gap-2 border-y border-white/10 py-4">
        {[{ title: 'Payments', label: 'Review payments', icon: CreditCard }, { title: 'Lessons', label: 'Manage lessons', icon: PlayCircle }, { title: 'Meetings', label: 'Live classes', icon: CalendarDays }, { title: 'Reports', label: 'Student reports', icon: BarChart3 }].map(({title, label, icon: Icon}) => (
          <button key={title} onClick={() => onOpenCard(title)} className="admin-control"><Icon className="h-4 w-4" />{label}<ChevronRight className="h-3.5 w-3.5 text-slate-500" /></button>
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div className="min-w-0">
          <div className="mb-4 flex items-center justify-between gap-3"><h2 className="text-base font-bold text-white">Tuition collection</h2><span className="text-xs text-slate-400">{scopedPayments.length} records</span></div>
          <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs text-slate-400">Collected / total fees</p><p className="mt-2 text-sm font-semibold text-white">{formatMmk(paid)} <span className="font-normal text-slate-400">/ {formatMmk(totalFees)}</span></p></div><span className="text-xl font-bold text-sky-200">{collectionRate}%</span></div>
          <div role="progressbar" aria-label="Tuition collected" aria-valuenow={collectionRate} aria-valuemin={0} aria-valuemax={100} className="mt-4 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full bg-sky-300" style={{ width: `${collectionRate}%` }} /></div>
          <div className="mt-5 divide-y divide-white/10">
            {courseTitles.filter((title) => !courseFilter || title === courseFilter).map((title) => {
              const records = scopedPayments.filter((payment) => payment.course === title);
              const received = records.reduce((total, payment) => total + payment.paidAmount, 0);
              return <div key={title} className="flex flex-wrap items-center justify-between gap-2 py-3"><p className="max-w-[25rem] text-xs leading-5 text-slate-300">{title}</p><span className="text-xs font-semibold tabular-nums text-sky-200">{records.length ? formatMmk(received) : 'No fee records'}</span></div>;
            })}
          </div>
        </div>
        <div className="min-w-0 border-t border-white/10 pt-5 xl:border-l xl:border-t-0 xl:pl-6 xl:pt-0">
          <h2 className="text-base font-bold text-white">Needs attention</h2>
          <div className="mt-3 divide-y divide-white/10">
            {[{ label: 'Pending accounts', count: pending.length, target: 'Students' }, { label: 'Outstanding course balances', count: outstanding.length, target: 'Payments' }, { label: 'Students missing fee records', count: missingFees.length, target: 'Students' }].map((item) => <button key={item.label} onClick={() => { if (item.target === 'Payments') { onOpenCard('Payments'); } else { setStudentView(item.label === 'Pending accounts' ? 'pending' : 'missing'); setSearch(''); directoryRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }} className="flex w-full items-center justify-between gap-3 py-3 text-left text-sm text-slate-300 hover:text-white"><span>{item.label}</span><span className={cx('min-w-7 rounded px-2 py-1 text-center text-xs font-bold', item.count ? 'bg-amber-300/10 text-amber-200' : 'bg-white/5 text-slate-400')}>{item.count}</span></button>)}
          </div>
          {outstanding[0] && <div className="mt-4 flex items-start justify-between gap-3 border-l-2 border-amber-300 pl-3"><div className="min-w-0"><p className="text-xs text-slate-400">Largest outstanding balance</p><p className="mt-1 break-words text-sm font-medium text-white">{outstanding[0].studentName}</p><p className="mt-1 text-xs font-semibold text-amber-200">{formatMmk(getTuitionBalance(outstanding[0]))}</p></div><button className="admin-icon-button" title="Open payment ledger" aria-label="Open payment ledger" onClick={() => onOpenCard('Payments')}><ArrowRight className="h-4 w-4" /></button></div>}
        </div>
      </section>

      <section ref={directoryRef} className="scroll-mt-28 border-t border-white/10 pt-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-bold text-white">Student directory <span className="ml-2 text-xs font-normal text-slate-400">{visibleStudents.length}</span></h2>
          <button onClick={exportStudents} disabled={!visibleStudents.length} className="admin-control"><Download className="h-4 w-4" /> Export CSV</button>
        </div>
        <div className="my-4 flex flex-wrap items-center gap-3">
          <div role="group" aria-label="Student status" className="flex gap-1 rounded-md bg-white/5 p-1">
            {[{value:'recent',label:'All students'}, {value:'pending',label:'Pending'}, {value:'missing',label:'Missing fees'}].map((view) => <button key={view.value} aria-pressed={studentView === view.value} onClick={() => setStudentView(view.value)} className={cx('rounded px-3 py-1.5 text-xs font-semibold', studentView === view.value ? 'bg-white/10 text-white' : 'text-slate-400')}>{view.label}</button>)}
          </div>
          <label className="relative min-w-0 flex-1 sm:max-w-xs"><span className="sr-only">Search students</span><Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Name, email, or phone" className="w-full rounded-md border border-white/15 py-2.5 pl-9 pr-3 text-sm" /></label>
        </div>
        <div className="overflow-x-auto rounded-lg border border-white/10">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-white/5 text-xs text-slate-400"><tr><th className="px-4 py-3 font-medium">Student</th><th className="px-4 py-3 font-medium">Course</th><th className="px-4 py-3 font-medium">Status</th><th className="px-4 py-3 font-medium">Progress</th><th className="px-4 py-3"><span className="sr-only">Open student</span></th></tr></thead>
            <tbody className="divide-y divide-white/10">{visibleStudents.slice(0,6).map((student) => <tr key={student.id} className="hover:bg-white/[0.025]"><td className="max-w-[230px] px-4 py-3"><button onClick={() => onSelectStudent(student.id)} className="text-left font-semibold text-white hover:text-emerald-200">{student.name}</button><p className="mt-1 truncate text-xs text-slate-400" title={student.email}>{student.email}</p></td><td className="max-w-[200px] px-4 py-3 text-xs leading-5 text-slate-300">{getStudentCourses(student).join(' · ')}</td><td className="px-4 py-3"><span className={cx('rounded px-2 py-1 text-xs', student.status === 'Active' ? 'bg-emerald-300/10 text-emerald-200' : 'bg-amber-300/10 text-amber-200')}>{student.status}</span></td><td className="px-4 py-3 text-xs tabular-nums text-slate-300">{progressFor(student)}%</td><td className="px-3 py-3"><button onClick={() => onSelectStudent(student.id)} className="admin-icon-button" title={`View ${student.name}`} aria-label={`View ${student.name}`}><ChevronRight className="h-4 w-4" /></button></td></tr>)}</tbody>
          </table>
          {!visibleStudents.length && <div className="p-8 text-center"><Users className="mx-auto h-6 w-6 text-slate-500" /><p className="mt-3 text-sm text-slate-300">No students found.</p><button className="mt-3 text-xs font-semibold text-emerald-200" onClick={() => { setSearch(''); setStudentView('recent'); setCourseFilter(''); }}>Reset filters</button></div>}
        </div>
        <div className="mt-3 flex items-center justify-between text-xs text-slate-400"><span>Showing {Math.min(6,visibleStudents.length)} of {visibleStudents.length} · newest first</span><button onClick={() => onOpenCard('Students')} className="font-semibold text-emerald-200">View all students <span aria-hidden="true">→</span></button></div>
      </section>

      <section className="grid gap-6 border-t border-white/10 pt-6 lg:grid-cols-2">
        <div><div className="mb-4 flex items-center gap-2"><MessageCircle className="h-4 w-4 text-violet-200" /><h2 className="text-base font-bold text-white">Latest discussions</h2></div>
          <div className="divide-y divide-white/10">{comments.slice(0,3).map((comment) => <button key={comment.id} onClick={() => onSelectLesson(comment.lessonId)} className="block w-full py-3 text-left hover:bg-white/[0.025]"><div className="flex items-center justify-between gap-2"><span className="text-xs font-semibold text-white">{comment.studentName}</span><span className="text-[11px] text-slate-400">{formatCommentTime(comment.createdAt)}</span></div><p className="mt-2 line-clamp-2 break-words text-sm leading-6 text-slate-300">{comment.text}</p><p className="mt-1 truncate text-xs text-emerald-200">{scopedLessons.find((lesson) => lesson.id === comment.lessonId)?.title}</p></button>)}</div>
          {!comments.length && <p className="py-4 text-sm text-slate-400">No discussions for this course yet.</p>}
        </div>
        <div><div className="mb-4 flex items-center justify-between gap-2"><h2 className="text-base font-bold text-white">Class schedule</h2><button className="admin-icon-button" title="Manage class schedule" aria-label="Manage class schedule" onClick={() => onOpenCard('Meetings')}><CalendarDays className="h-4 w-4" /></button></div>
          <div className="divide-y divide-white/10">{meetings.filter((meeting) => !meeting.isInstant).slice(0,3).map((meeting) => <button key={meeting.id} onClick={() => onOpenCard('Meetings')} className="flex w-full items-start gap-3 py-3 text-left"><CalendarClock className="mt-1 h-5 w-5 shrink-0 text-sky-200" /><div><p className="text-sm font-semibold text-white">{meeting.title}</p><p className="mt-1 text-xs text-slate-300">{meeting.day} · {meeting.startTime} – {meeting.endTime}</p><p className="mt-1 text-xs text-slate-400">{meeting.host}</p></div></button>)}</div>
          {!meetings.some((meeting) => !meeting.isInstant) && <p className="py-4 text-sm text-slate-400">No scheduled classes.</p>}
        </div>
      </section>
    </div>
  );
}

function LessonManagerAdmin({
  lessons,
  lessonComments,
  selectedLesson,
  selectedLessonId,
  onSelectLesson,
  onCreateLesson,
  onEditLesson,
  onUpdateComment,
  onDeleteComment,
}: {
  lessons: LessonRecord[];
  lessonComments: LessonComment[];
  selectedLesson?: LessonRecord;
  selectedLessonId: string;
  onSelectLesson: (id: string) => void;
  onCreateLesson: (courseTitle: string) => void;
  onEditLesson: (lesson: LessonRecord) => void;
} & CommentMutationHandlers) {
  const [selectedCourseTitle, setSelectedCourseTitle] = useState(selectedLesson?.courseTitle || defaultCourseTitle);
  const courseModules = getCourseModulesByTitle(selectedCourseTitle);
  const displayedLessons = getCourseLessons(selectedCourseTitle, lessons);
  const activeLesson = displayedLessons.find((lesson) => lesson.id === selectedLessonId) || displayedLessons[0];
  const selectedVideoUrl = activeLesson ? getLessonVideoUrl(activeLesson) : '';
  const selectedPreviewUrl = activeLesson ? getEmbeddableLessonUrl(selectedVideoUrl, `admin-preview-${activeLesson.id}`) : '';
  const selectedPreviewIsVimeo = activeLesson ? isVimeoLessonUrl(selectedVideoUrl) || Boolean(getLoomEmbedUrl(selectedVideoUrl)) : false;
  const selectedLessonComments = activeLesson
    ? lessonComments.filter((comment) => comment.lessonId === activeLesson.id).sort((a, b) => b.createdAt - a.createdAt)
    : [];

  useEffect(() => {
    if (activeLesson && activeLesson.id !== selectedLessonId) {
      onSelectLesson(activeLesson.id);
    }
  }, [activeLesson, onSelectLesson, selectedLessonId]);

  const selectCourse = (courseTitle: string) => {
    setSelectedCourseTitle(courseTitle);
    const firstLesson = getCourseLessons(courseTitle, lessons)[0];
    if (firstLesson) onSelectLesson(firstLesson.id);
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_390px]">
      <section className={ui.card}>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className={ui.eyebrow}>Course lesson library</p>
            <h2 className={cx(ui.h3, 'mt-2')}>{displayedLessons.length} lessons</h2>
          </div>
          <button onClick={() => onCreateLesson(selectedCourseTitle)} className={ui.btnPrimary}>
            <Plus className="h-4 w-4" /> Add lesson
          </button>
        </div>

        <div className="mb-5 grid gap-2 sm:grid-cols-2">
          {courseCards.filter((course) => course.title !== capstoneSupportCourseTitle).map((course) => {
            const isSelected = course.title === selectedCourseTitle;
            return (
              <button
                key={course.title}
                type="button"
                onClick={() => selectCourse(course.title)}
                className={cx(
                  'rounded-2xl border px-4 py-3 text-left transition',
                  isSelected
                    ? 'border-emerald-300/40 bg-emerald-300/[0.07] text-white'
                    : 'border-white/[0.06] bg-white/[0.02] text-slate-400 hover:border-white/15 hover:bg-white/[0.05] hover:text-white',
                )}
              >
                <p className="line-clamp-1 text-sm font-bold">{course.title}</p>
                <p className="mt-1 text-xs text-slate-500">{course.modules} · {course.lessons}</p>
              </button>
            );
          })}
        </div>

        <div className="max-h-[720px] space-y-6 overflow-y-auto pr-1">
          {courseModules.map((module, moduleIndex) => {
            const moduleLessons = displayedLessons.filter((lesson) => lesson.moduleIndex === moduleIndex);
            return (
              <div key={module.title} className="border-t border-white/[0.06] pt-5 first:border-t-0 first:pt-0">
                <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-emerald-300">{module.title}</p>
                    <h3 className="mt-1 text-base font-bold text-white">{module.name}</h3>
                  </div>
                  <span className={ui.chipMuted}>{moduleLessons.length} lessons</span>
                </div>

                <div className="space-y-2">
                  {moduleLessons.map((lesson) => {
                    const isSelected = lesson.id === selectedLessonId;
                    const commentCount = lessonComments.filter((comment) => comment.lessonId === lesson.id).length;
                    return (
                      <button
                        key={lesson.id}
                        type="button"
                        onClick={() => onSelectLesson(lesson.id)}
                        aria-pressed={isSelected}
                        className={cx(
                          'group flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left transition',
                          isSelected
                            ? 'border-emerald-300/40 bg-emerald-300/[0.07]'
                            : 'border-white/[0.06] bg-white/[0.02] hover:border-white/15 hover:bg-white/[0.05]',
                        )}
                      >
                        <span
                          className={cx(
                            'grid h-9 w-9 shrink-0 place-items-center rounded-xl text-sm font-bold',
                            isSelected ? 'bg-emerald-300 text-slate-950' : 'bg-white/[0.04] text-emerald-300',
                          )}
                        >
                          {lesson.globalIndex + 1}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-bold text-white">{lesson.title}</span>
                          <span className="mt-1 block truncate text-xs text-slate-500">{lesson.duration} · {lesson.resource}</span>
                        </span>
                        {commentCount > 0 && (
                          <span className={cx('inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold', isSelected ? 'bg-slate-950/10 text-slate-950' : 'bg-emerald-300/10 text-emerald-300')}>
                            <MessageCircle className="h-3 w-3" /> {commentCount}
                          </span>
                        )}
                        <span className={cx('text-xs font-semibold', isSelected ? 'text-emerald-300' : 'text-slate-500 group-hover:text-slate-300')}>
                          View
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <aside className={cx(ui.card, 'self-start xl:sticky xl:top-28')}>
        {activeLesson ? (
          <>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className={ui.eyebrow}>Lesson preview</p>
                <h2 className={cx(ui.h2, 'mt-2 text-2xl sm:text-2xl')}>{activeLesson.title}</h2>
                <p className={cx(ui.bodySm, 'mt-2')}>
                  Lesson {activeLesson.globalIndex + 1} · {activeLesson.moduleTitle} · {activeLesson.duration}
                </p>
              </div>
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-300/10 text-emerald-300">
                <PlayCircle className="h-5 w-5" />
              </span>
            </div>

            <div className="mt-5 overflow-hidden rounded-2xl border border-white/[0.08] bg-slate-950">
              <div className="aspect-video bg-black p-2">
                {selectedPreviewIsVimeo ? (
                  <iframe
                    src={selectedPreviewUrl}
                    allow="autoplay; fullscreen; picture-in-picture"
                    allowFullScreen
                    title={`${activeLesson.title} admin preview`}
                    className="h-full w-full rounded-xl border-0 bg-black"
                  />
                ) : (
                  <video
                    controls
                    className="h-full w-full rounded-xl bg-black"
                    poster="https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.jpg"
                  >
                    <source src={selectedPreviewUrl} type="video/mp4" />
                    Your browser does not support the video tag.
                  </video>
                )}
              </div>
            </div>

            {activeLesson.resourceUrl && (
              <a href={activeLesson.resourceUrl} target="_blank" rel="noopener noreferrer" className={cx(ui.btnPrimary, 'mt-4')}>
                <Download className="h-4 w-4" /> File ကို Download ရယူရန်
              </a>
            )}

            <div className="mt-5 space-y-2">
              <LessonMetaField label="Course" value={activeLesson.courseTitle} />
              <LessonMetaField label="Module" value={activeLesson.moduleName} />
              <LessonMetaField label="Video URL" value={selectedVideoUrl} mono />
              <LessonMetaField label="Required watch" value={isSelfReportedOrientation(activeLesson) ? 'Self-reported orientation completion' : `${activeLesson.requiredWatchPercentage}%`} />
              <LessonMetaField label="Unlock rule" value="Previous lesson must be completed" />
              <LessonMetaField label="Resource" value={activeLesson.resource} />
              {activeLesson.resourceUrl && <LessonMetaField label="Resource URL" value={activeLesson.resourceUrl} mono />}
            </div>

            <div className="mt-5 space-y-3">
              <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4">
                <p className={ui.eyebrow}>Outcome</p>
                <p className="mt-2 text-sm leading-6 text-slate-300">{activeLesson.outcome}</p>
              </div>
              <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4">
                <p className={ui.eyebrow}>Practice</p>
                <p className="mt-2 text-sm leading-6 text-slate-300">{activeLesson.practice}</p>
              </div>
            </div>

            <div className="mt-6 border-t border-white/[0.06] pt-5">
              <div className="flex items-center justify-between gap-3">
                <p className={ui.eyebrow}>Lesson comments</p>
                <span className={ui.chipMuted}>{selectedLessonComments.length} comments</span>
              </div>
              <div className="mt-4 max-h-[280px] space-y-2 overflow-y-auto pr-1">
                {selectedLessonComments.length > 0 ? (
                  selectedLessonComments.map((comment) => (
                    <CommentCard
                      key={comment.id}
                      comment={comment}
                      canManage
                      onUpdateComment={onUpdateComment}
                      onDeleteComment={onDeleteComment}
                    />
                  ))
                ) : (
                  <p className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-3 text-sm text-slate-400">
                    No comments for this lesson yet.
                  </p>
                )}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button onClick={() => onEditLesson(activeLesson)} className={ui.btnPrimary}>
                <UploadCloud className="h-4 w-4" /> Replace video URL
              </button>
              <button onClick={() => onEditLesson(activeLesson)} className={ui.btnGhost}>
                <BookOpen className="h-4 w-4" /> Edit lesson
              </button>
            </div>
          </>
        ) : (
          <div className="text-sm text-slate-400">No lessons found yet. Add your first lesson to start building the course.</div>
        )}
      </aside>
    </div>
  );
}

function CourseManagementAdmin({
  students,
  payments,
  lessons,
}: {
  students: Student[];
  payments: TuitionPaymentRecord[];
  lessons: LessonRecord[];
}) {
  const [selectedCourseTitle, setSelectedCourseTitle] = useState(courseCards[0]?.title || defaultCourseTitle);
  const selectedCourse = courseDetailsByTitle[selectedCourseTitle] || courseDetailsByTitle[defaultCourseTitle];
  const selectedCourseCard = courseCards.find((course) => course.title === selectedCourseTitle) || courseCards[0];
  const selectedCourseLessons = getCourseLessons(selectedCourseTitle, lessons);
  const selectedModules = getCourseModulesByTitle(selectedCourseTitle).map((module, moduleIndex) => ({
    ...module,
    lessons: selectedCourseLessons.filter((lesson) => lesson.moduleIndex === moduleIndex).map((lesson) => lesson.title),
  }));
  const selectedCoursePayments = payments.filter((payment) => payment.course === selectedCourseTitle);
  const selectedStudents = students.filter((student) => getStudentCourses(student).includes(selectedCourseTitle));
  const totalPaid = selectedCoursePayments.reduce((total, payment) => total + payment.paidAmount, 0);
  const totalBalance = selectedCoursePayments.reduce((total, payment) => total + getTuitionBalance(payment), 0);
  const totalItems = selectedModules.reduce((total, module) => total + module.lessons.length, 0);

  return (
    <div className="grid gap-6 2xl:grid-cols-[420px_minmax(0,1fr)]">
      <section className={ui.card}>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className={ui.eyebrow}>Course library</p>
            <h2 className={cx(ui.h3, 'mt-2')}>{courseCards.length} courses</h2>
          </div>
          <span className={ui.chipMuted}>Admin view</span>
        </div>

        <div className="space-y-3">
          {courseCards.map((course) => {
            const isSelected = course.title === selectedCourseTitle;
            const enrolledCount = students.filter((student) => getStudentCourses(student).includes(course.title)).length;
            return (
              <button
                key={course.title}
                type="button"
                onClick={() => setSelectedCourseTitle(course.title)}
                className={cx(
                  'w-full rounded-2xl border p-4 text-left transition',
                  isSelected ? 'border-emerald-300/40 bg-emerald-300/[0.07]' : 'border-white/[0.06] bg-white/[0.02] hover:border-white/15 hover:bg-white/[0.05]',
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="line-clamp-2 text-base font-bold text-white">{course.title}</h3>
                    <p className="mt-1 text-xs text-slate-500">{course.level}</p>
                  </div>
                  <span className={cx('shrink-0 rounded-full px-3 py-1 text-xs font-bold', isSelected ? 'bg-emerald-300 text-slate-950' : 'border border-white/10 text-slate-300')}>
                    Open
                  </span>
                </div>
                <div className="mt-4 grid grid-cols-3 gap-2 text-xs">
                  <div className="rounded-xl bg-white/[0.03] p-2">
                    <p className="font-bold text-white">{course.modules}</p>
                    <p className="mt-1 text-slate-500">Modules</p>
                  </div>
                  <div className="rounded-xl bg-white/[0.03] p-2">
                    <p className="font-bold text-white">{course.lessons}</p>
                    <p className="mt-1 text-slate-500">Content</p>
                  </div>
                  <div className="rounded-xl bg-white/[0.03] p-2">
                    <p className="font-bold text-white">{enrolledCount}</p>
                    <p className="mt-1 text-slate-500">Students</p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <section className={ui.card}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl">
            <p className={ui.eyebrow}>Course detail</p>
            <h2 className={cx(ui.h2, 'mt-2')}>{selectedCourse.title}</h2>
            <p className={cx(ui.bodySm, 'mt-3')}>{selectedCourse.description}</p>
          </div>
          <span className={ui.chipMuted}>{selectedCourseCard?.level}</span>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <ActivityMetric label="Enrolled students" value={`${selectedStudents.length}`} />
          <ActivityMetric label="Modules" value={`${selectedModules.length}`} />
          <ActivityMetric label="Lessons / topics" value={`${totalItems}`} />
          <ActivityMetric label="Balance left" value={formatMmk(totalBalance)} />
        </div>

        <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className={ui.eyebrow}>Curriculum</p>
                <h3 className={cx(ui.h3, 'mt-2')}>Modules and lessons</h3>
              </div>
              <span className={ui.chipMuted}>{totalItems} items</span>
            </div>

            <div className="max-h-[640px] space-y-3 overflow-y-auto pr-1">
              {selectedModules.map((module, moduleIndex) => (
                <div key={`${module.title}-${module.name}`} className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-emerald-300">{module.title || `Module ${moduleIndex + 1}`}</p>
                      <h4 className="mt-1 text-base font-bold text-white">{module.name}</h4>
                    </div>
                    <span className={ui.chipMuted}>{module.lessons.length} items</span>
                  </div>
                  <div className="mt-4 grid gap-2">
                    {module.lessons.map((lesson, lessonIndex) => (
                      <div key={`${module.title}-${lesson}-${lessonIndex}`} className="flex items-start gap-3 rounded-xl bg-white/[0.025] px-3 py-2.5 text-sm">
                        <span className="mt-0.5 text-xs font-bold text-slate-500">{String(lessonIndex + 1).padStart(2, '0')}</span>
                        <span className="min-w-0 flex-1 text-slate-300">{lesson}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <aside className="space-y-4">
            <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4">
              <p className={ui.eyebrow}>Students</p>
              <div className="mt-4 max-h-[260px] space-y-2 overflow-y-auto pr-1">
                {selectedStudents.length > 0 ? (
                  selectedStudents.map((student) => (
                    <div key={student.id} className="rounded-xl bg-white/[0.03] px-3 py-3">
                      <p className="font-medium text-white">{student.name}</p>
                      <p className="mt-1 break-all text-xs text-slate-500">{student.email}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-slate-400">No students assigned to this course yet.</p>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4">
              <p className={ui.eyebrow}>Payments</p>
              <div className="mt-4 space-y-2">
                <ProfileField label="Records" value={`${selectedCoursePayments.length}`} />
                <ProfileField label="Total paid" value={formatMmk(totalPaid)} />
                <ProfileField label="Balance" value={formatMmk(totalBalance)} />
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}

function LessonMetaField({ label, value, mono = false }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-3">
      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">{label}</p>
      <p className={cx('mt-1 break-words text-sm font-medium text-slate-200', mono && 'font-mono text-xs leading-5')}>{value}</p>
    </div>
  );
}

function TuitionPaymentsAdmin({ students, payments }: { students: Student[]; payments: TuitionPaymentRecord[] }) {
  const enrollmentProjectRef = supabaseConfig.url.match(/^https:\/\/([a-z0-9]+)\.supabase\.co$/)?.[1];
  const enrollmentReviewBase = enrollmentProjectRef ? `https://supabase.com/dashboard/project/${enrollmentProjectRef}` : '';
  const rows = payments.map((payment) => {
    const student = students.find((item) => (
      item.id === payment.studentId
      || item.email.toLowerCase() === payment.studentEmail.toLowerCase()
    ));
    return { payment, student };
  });
  const totalTuition = payments.reduce((total, payment) => total + payment.tuitionFee, 0);
  const totalPaid = payments.reduce((total, payment) => total + payment.paidAmount, 0);
  const totalBalance = payments.reduce((total, payment) => total + getTuitionBalance(payment), 0);

  return (
    <div className="space-y-6">
      {enrollmentReviewBase && (
        <section className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <p className={ui.eyebrow}>Enrollment review</p>
            <h2 className={cx(ui.h3, 'mt-2')}>Applications & payment slips</h2>
            <p className="mt-2 text-sm text-slate-400">Supabase administrator access required.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href={`${enrollmentReviewBase}/editor`} target="_blank" rel="noopener noreferrer" className={ui.btnGhost}>
              <Users className="h-4 w-4" /> Enrollment records <ExternalLink className="h-4 w-4" />
            </a>
            <a href={`${enrollmentReviewBase}/storage/files`} target="_blank" rel="noopener noreferrer" className={ui.btnGhost}>
              <Lock className="h-4 w-4" /> Private slips <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        </section>
      )}
      <section className="grid gap-3 md:grid-cols-4">
        <ActivityMetric label="Payment records" value={`${payments.length}`} />
        <ActivityMetric label="Total tuition" value={formatMmk(totalTuition)} />
        <ActivityMetric label="Total paid" value={formatMmk(totalPaid)} />
        <ActivityMetric label="Balance left" value={formatMmk(totalBalance)} />
      </section>

      <section className={ui.card}>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className={ui.eyebrow}>Enrollment fees</p>
            <h2 className={cx(ui.h3, 'mt-2')}>Student payment records</h2>
          </div>
          <span className={ui.chipMuted}>{formatMmk(totalBalance)} balance</span>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-[1040px] w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-white/[0.06] text-[11px] uppercase tracking-[0.14em] text-slate-500">
                <th className="py-3 pr-4 font-medium">Student</th>
                <th className="py-3 pr-4 font-medium">Course</th>
                <th className="py-3 pr-4 font-medium">Course fee</th>
                <th className="py-3 pr-4 font-medium">Paid</th>
                <th className="py-3 pr-4 font-medium">Balance</th>
                <th className="py-3 pr-4 font-medium">Paid date</th>
                <th className="py-3 pr-4 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ payment, student }) => {
                const balance = getTuitionBalance(payment);
                const status = getTuitionPaymentStatus(payment);
                const paidPercent = payment.tuitionFee > 0 ? Math.round((payment.paidAmount / payment.tuitionFee) * 100) : 0;
                return (
                  <tr key={payment.id} className="border-b border-white/[0.04]">
                    <td className="py-4 pr-4">
                      <p className="font-medium text-white">{student?.name || payment.studentName}</p>
                      <p className="text-xs text-slate-500">{student?.email || payment.studentEmail}</p>
                    </td>
                    <td className="max-w-[260px] py-4 pr-4 text-slate-300">{payment.course}</td>
                    <td className="py-4 pr-4 font-medium text-slate-200">{formatMmk(payment.tuitionFee)}</td>
                    <td className="py-4 pr-4">
                      <div className="space-y-2">
                        <p className="font-medium text-emerald-300">{formatMmk(payment.paidAmount)}</p>
                        <div className="flex items-center gap-2">
                          <div className="w-24"><ProgressBar value={paidPercent} /></div>
                          <span className="text-xs font-medium text-slate-400">{paidPercent}%</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 pr-4 font-medium text-slate-200">{formatMmk(balance)}</td>
                    <td className="py-4 pr-4 text-slate-400">{payment.paidDate}</td>
                    <td className="py-4 pr-4">
                      <span className={cx('rounded-full px-2.5 py-0.5 text-[11px] font-semibold', status === 'Paid' ? 'bg-emerald-300/15 text-emerald-300' : status === 'Partial' ? 'bg-amber-300/15 text-amber-300' : 'bg-slate-300/10 text-slate-300')}>
                        {status}
                      </span>
                      {payment.note && <p className="mt-2 text-xs text-slate-500">{payment.note}</p>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {payments.length === 0 && (
          <p className="mt-4 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4 text-sm text-slate-400">
            No enrollment payments have been recorded yet.
          </p>
        )}
      </section>
    </div>
  );
}

function StudentDirectory({
  students,
  selectedStudent,
  tuitionPayments,
  lessons,
  studentProgressById,
  lessonComments,
  onSelectStudent,
  onCreateStudent,
  onEditStudent,
  onUpdateComment,
  onDeleteComment,
}: {
  students: Student[];
  selectedStudent: Student;
  tuitionPayments: TuitionPaymentRecord[];
  lessons: LessonRecord[];
  studentProgressById: StudentProgressById;
  lessonComments: LessonComment[];
  onSelectStudent: (id: string) => void;
  onCreateStudent: () => void;
  onEditStudent: (id: string) => void;
} & CommentMutationHandlers) {
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | Student['status']>('All');
  const [courseFilter, setCourseFilter] = useState('All');
  const [paymentFilter, setPaymentFilter] = useState('All');

  const studentRows = students.map((student) => {
    const progress = getStudentProgress(student.id, studentProgressById, lessons);
    const payment = getStudentTuitionPayment(student, tuitionPayments);
    const enrolledCourses = getStudentCourses(student);
    const primaryCourse = getPrimaryStudentCourse(student);
    const studentLessons = getCourseLessons(primaryCourse, lessons);
    return {
      student,
      enrolledCourses,
      primaryCourse,
      lessonCount: studentLessons.length,
      progress,
      progressPercent: getCourseProgressPercent(progress, studentLessons),
      completedCount: getCompletedLessonCount(progress, studentLessons),
      commentCount: lessonComments.filter((comment) => comment.studentId === student.id).length,
      payment,
      paymentStatus: payment ? getTuitionPaymentStatus(payment) : 'No record',
      currentLesson: getCurrentLesson(progress, studentLessons),
    };
  });
  const normalizedSearch = searchText.trim().toLowerCase();
  const courseOptions = ['All', ...Array.from(new Set(students.flatMap(getStudentCourses))).sort()];
  const paymentOptions = ['All', 'Paid', 'Partial', 'Unpaid', 'No record'];
  const filteredRows = studentRows.filter(({ student, enrolledCourses, paymentStatus }) => {
    const courseLabel = enrolledCourses.join(' ');
    const matchesSearch = !normalizedSearch || [student.name, student.email, student.phone || '', student.id, courseLabel]
      .some((value) => value.toLowerCase().includes(normalizedSearch));
    const matchesStatus = statusFilter === 'All' || student.status === statusFilter;
    const matchesCourse = courseFilter === 'All' || enrolledCourses.includes(courseFilter);
    const matchesPayment = paymentFilter === 'All' || paymentStatus === paymentFilter;
    return matchesSearch && matchesStatus && matchesCourse && matchesPayment;
  });
  const selectedPrimaryCourse = getPrimaryStudentCourse(selectedStudent);
  const selectedStudentLessons = getCourseLessons(selectedPrimaryCourse, lessons);
  const selectedProgress = getStudentProgress(selectedStudent.id, studentProgressById, lessons);
  const selectedProgressPercent = getCourseProgressPercent(selectedProgress, selectedStudentLessons);
  const selectedCompletedCount = getCompletedLessonCount(selectedProgress, selectedStudentLessons);
  const selectedCurrentLesson = getCurrentLesson(selectedProgress, selectedStudentLessons);
  const selectedComments = lessonComments.filter((comment) => comment.studentId === selectedStudent.id);
  const selectedPayment = getStudentTuitionPayment(selectedStudent, tuitionPayments);
  const selectedPaymentStatus = selectedPayment ? getTuitionPaymentStatus(selectedPayment) : 'No record';
  const activeCount = studentRows.filter(({ student }) => student.status === 'Active').length;
  const averageProgress = studentRows.length
    ? Math.round(studentRows.reduce((total, row) => total + row.progressPercent, 0) / studentRows.length)
    : 0;
  const totalBalance = tuitionPayments.reduce((total, payment) => total + getTuitionBalance(payment), 0);
  const resetFilters = () => {
    setSearchText('');
    setStatusFilter('All');
    setCourseFilter('All');
    setPaymentFilter('All');
  };

  return (
    <div className="space-y-6">
      <section className="grid gap-3 md:grid-cols-4">
        <ActivityMetric label="Total students" value={`${students.length}`} />
        <ActivityMetric label="Active accounts" value={`${activeCount}`} />
        <ActivityMetric label="Average progress" value={`${averageProgress}%`} />
        <ActivityMetric label="Fee balance" value={formatMmk(totalBalance)} />
      </section>

      <div className="grid gap-6 2xl:grid-cols-[minmax(680px,1fr)_440px]">
        <div className={ui.card}>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className={ui.eyebrow}>Student directory</p>
              <h2 className={cx(ui.h3, 'mt-2')}>{filteredRows.length} of {students.length} students</h2>
            </div>
            <button onClick={onCreateStudent} className={ui.btnPrimary}>
              <Plus className="h-4 w-4" /> Add student
            </button>
          </div>

          <div className="mb-5 grid gap-3 sm:grid-cols-2">
            <label className="block sm:col-span-2">
              <span className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-400">
                <Search className="h-3.5 w-3.5" /> Search student
              </span>
              <input
                value={searchText}
                onChange={(event) => setSearchText(event.target.value)}
                placeholder="Name, email, phone, ID, or course"
                className="w-full rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-emerald-300/40"
              />
            </label>
            <label className="block min-w-0">
              <span className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-400">
                <ListFilter className="h-3.5 w-3.5" /> Status
              </span>
              <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as 'All' | Student['status'])} className="w-full rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-3 text-sm text-white outline-none focus:border-emerald-300/40">
                <option value="All">All</option>
                <option value="Active">Active</option>
                <option value="Pending">Pending</option>
              </select>
            </label>
            <label className="block min-w-0">
              <span className="mb-2 block text-xs font-semibold text-slate-400">Course</span>
              <select value={courseFilter} onChange={(event) => setCourseFilter(event.target.value)} className="w-full rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-3 text-sm text-white outline-none focus:border-emerald-300/40">
                {courseOptions.map((course) => (
                  <option key={course} value={course}>{course}</option>
                ))}
              </select>
            </label>
            <label className="block min-w-0">
              <span className="mb-2 block text-xs font-semibold text-slate-400">Payment</span>
              <select value={paymentFilter} onChange={(event) => setPaymentFilter(event.target.value)} className="w-full rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-3 text-sm text-white outline-none focus:border-emerald-300/40">
                {paymentOptions.map((status) => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
            </label>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-[1120px] w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-white/[0.06] text-[11px] uppercase tracking-[0.14em] text-slate-500">
                  <th className="py-3 pr-4 font-medium">Student</th>
                  <th className="py-3 pr-4 font-medium">Course</th>
                  <th className="py-3 pr-4 font-medium">Progress</th>
                  <th className="py-3 pr-4 font-medium">Payment</th>
                  <th className="py-3 pr-4 font-medium">Comments</th>
                  <th className="py-3 pr-4 font-medium">Status</th>
                  <th className="py-3 pr-4 font-medium">Last active</th>
                  <th className="py-3 pr-4 font-medium">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredRows.map(({ student, enrolledCourses, progressPercent, completedCount, commentCount, payment, paymentStatus, currentLesson, lessonCount }) => {
                  const isSelected = student.id === selectedStudent.id;
                  return (
                    <tr
                      key={student.id}
                      onClick={() => onSelectStudent(student.id)}
                      className={cx('cursor-pointer border-b border-white/[0.04] transition hover:bg-white/[0.03]', isSelected && 'bg-emerald-300/[0.04]')}
                    >
                      <td className="py-4 pr-4">
                        <div className="flex items-center gap-3">
                          <div className="grid h-10 w-10 place-items-center rounded-full bg-emerald-300/10 text-sm font-bold text-emerald-300">{student.name.slice(0, 1).toUpperCase()}</div>
                          <div className="min-w-0">
                            <p className="truncate font-medium text-white">{student.name}</p>
                            <p className="truncate text-xs text-slate-500">{student.email}</p>
                            {student.phone && <p className="truncate text-xs text-slate-600">{student.phone}</p>}
                          </div>
                        </div>
                      </td>
                      <td className="max-w-[240px] py-4 pr-4">
                        <p className="line-clamp-2 text-xs font-semibold leading-5 text-slate-300">{enrolledCourses.join(' + ')}</p>
                        <p className="mt-1 text-xs text-slate-500">Joined {student.joined}</p>
                      </td>
                      <td className="py-4 pr-4">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <div className="w-24"><ProgressBar value={progressPercent} /></div>
                            <span className="text-xs font-medium text-slate-400">{progressPercent}%</span>
                          </div>
                          <p className="max-w-[220px] truncate text-xs text-slate-500">
                            {completedCount}/{lessonCount} completed · {currentLesson?.title || 'Not started'}
                          </p>
                        </div>
                      </td>
                      <td className="py-4 pr-4">
                        <div className="space-y-1">
                          <span className={cx('inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold', paymentStatus === 'Paid' ? 'bg-emerald-300/15 text-emerald-300' : paymentStatus === 'Partial' ? 'bg-amber-300/15 text-amber-300' : 'bg-slate-300/10 text-slate-300')}>
                            {paymentStatus}
                          </span>
                          <p className="text-xs text-slate-500">
                            {payment ? `Balance ${formatMmk(getTuitionBalance(payment))}` : 'No fee record'}
                          </p>
                        </div>
                      </td>
                      <td className="py-4 pr-4 text-slate-400">{commentCount}</td>
                      <td className="py-4 pr-4">
                        <span className={cx('rounded-full px-2.5 py-0.5 text-[11px] font-semibold', student.status === 'Active' ? 'bg-emerald-300/15 text-emerald-300' : 'bg-amber-300/15 text-amber-300')}>
                          {student.status}
                        </span>
                      </td>
                      <td className="py-4 pr-4 text-slate-400">{student.lastActive}</td>
                      <td className="py-4 pr-4">
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            onEditStudent(student.id);
                          }}
                          className={ui.btnSubtle}
                        >
                          Edit
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {filteredRows.length === 0 && (
            <div className="mt-5 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5 text-sm text-slate-400">
              <p>No students match the current search or filters.</p>
              <button type="button" onClick={resetFilters} className={cx(ui.btnSubtle, 'mt-4')}>Clear filters</button>
            </div>
          )}
        </div>

        <aside className={cx(ui.card, 'self-start 2xl:sticky 2xl:top-28')}>
          <div className="flex items-start justify-between gap-4">
            <div className="flex min-w-0 items-start gap-3">
              <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-emerald-300/10 text-lg font-black text-emerald-300">
                {selectedStudent.name.slice(0, 1).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className={ui.eyebrow}>Selected student</p>
                <h2 className="mt-2 truncate text-2xl font-bold text-white">{selectedStudent.name}</h2>
                <p className={cx(ui.bodySm, 'mt-1 break-all')}>{selectedStudent.email}</p>
                {selectedStudent.phone && <p className="mt-1 text-sm font-medium text-slate-500">{selectedStudent.phone}</p>}
              </div>
            </div>
            <button onClick={() => onEditStudent(selectedStudent.id)} className={ui.btnSubtle}>Edit</button>
          </div>

          <div className="mt-6 grid gap-3">
            <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4">
              <p className="text-xs font-semibold text-slate-400">Course progress</p>
              <div className="mt-3 flex items-end justify-between gap-3">
                <p className="text-2xl font-black tracking-normal text-emerald-300">{selectedProgressPercent}%</p>
                <span className={ui.chipMuted}>{selectedCompletedCount}/{selectedStudentLessons.length}</span>
              </div>
              <div className="mt-3">
                <ProgressBar value={selectedProgressPercent} height="md" />
              </div>
              <p className="mt-3 truncate text-xs text-slate-500">
                Current: {selectedCurrentLesson?.title || 'Not started'}
              </p>
            </div>

            <div className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-semibold text-slate-400">Payment</p>
                <span className={cx('rounded-full px-2.5 py-0.5 text-[11px] font-semibold', selectedPaymentStatus === 'Paid' ? 'bg-emerald-300/15 text-emerald-300' : selectedPaymentStatus === 'Partial' ? 'bg-amber-300/15 text-amber-300' : 'bg-slate-300/10 text-slate-300')}>
                  {selectedPaymentStatus}
                </span>
              </div>
              {selectedPayment ? (
                <div className="mt-4 space-y-2">
                  <ProfileField label="Course fee" value={formatMmk(selectedPayment.tuitionFee)} />
                  <ProfileField label="Paid" value={formatMmk(selectedPayment.paidAmount)} />
                  <ProfileField label="Balance" value={formatMmk(getTuitionBalance(selectedPayment))} />
                  <ProfileField label="Paid date" value={selectedPayment.paidDate} />
                </div>
              ) : (
                <p className="mt-3 text-sm text-slate-400">No course enrollment payment has been recorded for this student yet.</p>
              )}
            </div>
          </div>

          <div className="mt-6 space-y-2">
            <ProfileField label="Student ID" value={selectedStudent.id} />
            {selectedStudent.phone && <ProfileField label="Phone" value={selectedStudent.phone} />}
            <ProfileField label="Joined" value={selectedStudent.joined} />
            <ProfileField label="Assigned course" value={getStudentCourses(selectedStudent).join(' + ')} />
            <ProfileField label="Status" value={selectedStudent.status} />
            <ProfileField label="Assignments" value={selectedStudent.assignments} />
            <ProfileField label="Quiz score" value={selectedStudent.quizScore} />
            <ProfileField label="Comments" value={`${selectedComments.length}`} />
          </div>

          <StudentActivityDetail
            student={selectedStudent}
            lessons={selectedStudentLessons}
            progress={selectedProgress}
            comments={selectedComments}
            onUpdateComment={onUpdateComment}
            onDeleteComment={onDeleteComment}
          />
        </aside>
      </div>
    </div>
  );
}

function StudentActivityDetail({
  student,
  lessons,
  progress,
  comments,
  onUpdateComment,
  onDeleteComment,
}: {
  student: Student;
  lessons: LessonRecord[];
  progress: LearningProgress;
  comments: LessonComment[];
} & CommentMutationHandlers) {
  const completed = getCompletedSet(progress);
  const lessonTitleById = new Map(lessons.map((lesson) => [lesson.id, lesson.title]));
  const activeLessons = lessons.filter((lesson) => completed.has(lesson.id) || (progress.watchProgressByLessonId[lesson.id] || 0) > 0);
  const recentComments = [...comments].sort((a, b) => b.createdAt - a.createdAt);

  return (
    <div className="mt-6 space-y-6 border-t border-white/[0.06] pt-6">
      <section>
        <div className="flex items-center justify-between gap-3">
          <p className={ui.eyebrow}>Lesson activity</p>
          <span className={ui.chipMuted}>{activeLessons.length} started</span>
        </div>
        <div className="mt-4 max-h-[280px] space-y-2 overflow-y-auto pr-1">
          {activeLessons.length > 0 ? (
            activeLessons.map((lesson) => {
              const watchPercent = completed.has(lesson.id) ? 100 : progress.watchProgressByLessonId[lesson.id] || 0;
              const status = completed.has(lesson.id) ? 'Completed' : 'Watching';
              return (
                <div key={lesson.id} className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-3">
                  <div className="flex items-start justify-between gap-3">
                    <p className="min-w-0 flex-1 text-sm font-medium text-white">{lesson.title}</p>
                    <span className={cx('shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold', status === 'Completed' ? 'bg-emerald-300/15 text-emerald-300' : 'bg-amber-300/15 text-amber-300')}>
                      {status}
                    </span>
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    <div className="flex-1"><ProgressBar value={watchPercent} /></div>
                    <span className="text-xs font-medium text-slate-400">{watchPercent}%</span>
                  </div>
                </div>
              );
            })
          ) : (
            <p className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-3 text-sm text-slate-400">
              {student.name} has not started any lesson yet.
            </p>
          )}
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between gap-3">
          <p className={ui.eyebrow}>Comments</p>
          <span className={ui.chipMuted}>{recentComments.length} total</span>
        </div>
        <div className="mt-4 max-h-[260px] space-y-2 overflow-y-auto pr-1">
          {recentComments.length > 0 ? (
            recentComments.map((comment) => (
              <CommentCard
                key={comment.id}
                comment={comment}
                contextLabel={lessonTitleById.get(comment.lessonId) || 'Unknown lesson'}
                canManage
                onUpdateComment={onUpdateComment}
                onDeleteComment={onDeleteComment}
              />
            ))
          ) : (
            <p className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-3 text-sm text-slate-400">
              No comments from this student yet.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}

function StudentActivityReport({
  students,
  lessons,
  studentProgressById,
  lessonComments,
  onUpdateComment,
  onDeleteComment,
}: {
  students: Student[];
  lessons: LessonRecord[];
  studentProgressById: StudentProgressById;
  lessonComments: LessonComment[];
} & CommentMutationHandlers) {
  const lessonTitleById = new Map(lessons.map((lesson) => [lesson.id, lesson.title]));
  const progressRows = students.map((student) => {
    const progress = getStudentProgress(student.id, studentProgressById, lessons);
    const studentLessons = getCourseLessons(getPrimaryStudentCourse(student), lessons);
    return {
      student,
      progress,
      lessonCount: studentLessons.length,
      progressPercent: getCourseProgressPercent(progress, studentLessons),
      completedCount: getCompletedLessonCount(progress, studentLessons),
      commentCount: lessonComments.filter((comment) => comment.studentId === student.id).length,
      currentLesson: getCurrentLesson(progress, studentLessons),
    };
  });
  const averageProgress = progressRows.length
    ? Math.round(progressRows.reduce((total, row) => total + row.progressPercent, 0) / progressRows.length)
    : 0;
  const latestComments = [...lessonComments].sort((a, b) => b.createdAt - a.createdAt).slice(0, 8);
  const commentsByLesson = lessons
    .map((lesson) => ({
      lesson,
      comments: lessonComments
        .filter((comment) => comment.lessonId === lesson.id)
        .sort((a, b) => b.createdAt - a.createdAt),
    }))
    .filter((item) => item.comments.length > 0);

  return (
    <div className="space-y-6">
      <section className="grid gap-3 md:grid-cols-3">
        <ActivityMetric label="Average progress" value={`${averageProgress}%`} />
        <ActivityMetric label="Completed lessons" value={`${progressRows.reduce((total, row) => total + row.completedCount, 0)}`} />
        <ActivityMetric label="Student comments" value={`${lessonComments.length}`} />
      </section>

      <section className={ui.card}>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className={ui.eyebrow}>Student progress</p>
            <h2 className={cx(ui.h3, 'mt-2')}>Lesson watch report</h2>
          </div>
          <span className={ui.chipMuted}>{lessons.length} lessons</span>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-[820px] w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-white/[0.06] text-[11px] uppercase tracking-[0.14em] text-slate-500">
                <th className="py-3 pr-4 font-medium">Student</th>
                <th className="py-3 pr-4 font-medium">Progress</th>
                <th className="py-3 pr-4 font-medium">Completed</th>
                <th className="py-3 pr-4 font-medium">Current lesson</th>
                <th className="py-3 pr-4 font-medium">Comments</th>
              </tr>
            </thead>
            <tbody>
              {progressRows.map((row) => (
                <tr key={row.student.id} className="border-b border-white/[0.04]">
                  <td className="py-4 pr-4">
                    <p className="font-medium text-white">{row.student.name}</p>
                    <p className="text-xs text-slate-500">{row.student.email}</p>
                  </td>
                  <td className="py-4 pr-4">
                    <div className="flex items-center gap-2">
                      <div className="w-24"><ProgressBar value={row.progressPercent} /></div>
                      <span className="text-xs font-medium text-slate-400">{row.progressPercent}%</span>
                    </div>
                  </td>
                  <td className="py-4 pr-4 text-slate-300">{row.completedCount} / {row.lessonCount}</td>
                  <td className="max-w-[260px] truncate py-4 pr-4 text-slate-400">{row.currentLesson?.title || 'Not started'}</td>
                  <td className="py-4 pr-4 text-slate-300">{row.commentCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className={ui.card}>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className={ui.eyebrow}>Latest comments</p>
            <h2 className={cx(ui.h3, 'mt-2')}>Student questions and notes</h2>
          </div>
          <span className={ui.chipMuted}>{latestComments.length} recent</span>
        </div>
        <div className="space-y-3">
          {latestComments.length > 0 ? (
            latestComments.map((comment) => (
              <CommentCard
                key={comment.id}
                comment={comment}
                contextLabel={lessonTitleById.get(comment.lessonId) || 'Unknown lesson'}
                canManage
                onUpdateComment={onUpdateComment}
                onDeleteComment={onDeleteComment}
              />
            ))
          ) : (
            <p className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4 text-sm text-slate-400">
              No student comments yet.
            </p>
          )}
        </div>
      </section>

      <section className={ui.card}>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className={ui.eyebrow}>Comments by lesson</p>
            <h2 className={cx(ui.h3, 'mt-2')}>Video-specific comments</h2>
          </div>
          <span className={ui.chipMuted}>{commentsByLesson.length} lessons</span>
        </div>
        <div className="space-y-4">
          {commentsByLesson.length > 0 ? (
            commentsByLesson.map(({ lesson, comments }) => (
              <div key={lesson.id} className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-500">Lesson {lesson.globalIndex + 1}</p>
                    <h3 className="mt-1 text-base font-bold text-white">{lesson.title}</h3>
                  </div>
                  <span className={ui.chipMuted}>{comments.length} comments</span>
                </div>
                <div className="mt-4 space-y-2">
                  {comments.map((comment) => (
                    <CommentCard
                      key={comment.id}
                      comment={comment}
                      canManage
                      onUpdateComment={onUpdateComment}
                      onDeleteComment={onDeleteComment}
                    />
                  ))}
                </div>
              </div>
            ))
          ) : (
            <p className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4 text-sm text-slate-400">
              No lesson-specific comments yet.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}

function ActivityMetric({ label, value }: { label: string; value: string }) {
  return (
    <div className={ui.cardSubtle}>
      <p className="break-words text-xl font-black leading-tight tracking-normal text-emerald-300 sm:text-2xl">{value}</p>
      <p className="mt-1 text-sm font-semibold text-slate-400">{label}</p>
    </div>
  );
}

function ProfileField({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.04] py-2.5 last:border-b-0">
      <span className="text-xs font-medium uppercase tracking-[0.14em] text-slate-500">{label}</span>
      <span className="text-right text-sm font-medium text-slate-200">{value}</span>
    </div>
  );
}

function AdminActionPanel({
  section,
  actionName,
  initialValues,
  fieldOptions,
  onCancel,
  onSave,
}: {
  section: string;
  actionName: string;
  initialValues?: Record<string, string>;
  fieldOptions?: Record<string, string[]>;
  onCancel: () => void;
  onSave: (values: Record<string, string>) => void;
}) {
  const fields =
    ({
      Students: ['Student name', 'Email address', 'Phone number', 'Temporary password', 'Assigned course'],
      Courses: ['Course title', 'Level', 'Short description', 'Publish status'],
      Modules: ['Module title', 'Course', 'Sort order', 'Unlock rule'],
      Lessons: ['Lesson title', 'Vimeo embed URL', 'Required watch percentage', 'Attached resource', 'Resource file URL'],
      Quizzes: ['Quiz title', 'Passing score', 'Max attempts', 'Question type'],
      Assignments: ['Assignment title', 'Due date', 'Submission type', 'Unlock behavior'],
      Meetings: ['Meeting title', 'Date and time', 'Host', 'Recording access'],
      Reports: ['Report type', 'Date range', 'Student group', 'Export format'],
      Settings: ['Platform name', 'Theme color', 'Default pass score', 'Default watch percentage'],
      Dashboard: ['Student name', 'Email address', 'Assigned course', 'Access expiry date'],
    } as Record<string, string[]>)[section] || ['Title', 'Description', 'Status', 'Owner'];

  const isEditing = actionName.toLowerCase().startsWith('edit');
  const submitLabel = isEditing ? 'Save changes' : section === 'Students' ? 'Create account' : section === 'Lessons' ? 'Add lesson' : 'Save preview';
  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const values = Object.fromEntries(fields.map((field) => [field, String(data.get(field) || '')]));
    onSave(values);
  };

  return (
    <form onSubmit={handleSubmit} className={cx(ui.card, 'border-emerald-300/20')}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className={ui.eyebrow}>{isEditing ? 'Edit' : 'Create'}</p>
          <h2 className={cx(ui.h3, 'mt-2')}>{actionName}</h2>
        </div>
        <button type="button" onClick={onCancel} className={ui.btnSubtle}>Close</button>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {fields.map((field) => {
          const isPassword = field.toLowerCase().includes('password');
          const preset = initialValues?.[field] ?? '';
          const options = fieldOptions?.[field];
          return (
            <label key={field} className="block">
              <span className="text-xs font-semibold text-slate-400">{field}</span>
              {options ? (
                <select
                  name={field}
                  defaultValue={preset || options[0]}
                  className="mt-2 w-full rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-3 text-sm text-white outline-none focus:border-emerald-300/40"
                >
                  {options.map((option) => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              ) : (
                <input
                  name={field}
                  type={isPassword ? 'password' : 'text'}
                  defaultValue={preset}
                  className="mt-2 w-full rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-emerald-300/40"
                  placeholder={
                    isEditing && isPassword
                      ? 'Leave blank to keep current'
                      : `Enter ${field.toLowerCase()}`
                  }
                />
              )}
            </label>
          );
        })}
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <button type="submit" className={ui.btnPrimary}>
          {submitLabel}
        </button>
        <button type="button" onClick={onCancel} className={ui.btnGhost}>Cancel</button>
      </div>
    </form>
  );
}

function Panel({ title, items, onAction }: { title: string; items: string[]; onAction?: () => void }) {
  return (
    <div className={ui.card}>
      <div className="flex items-start justify-between gap-3">
        <h3 className={ui.h3}>{title}</h3>
        {onAction && (
          <button onClick={onAction} className={ui.btnSubtle}>Open</button>
        )}
      </div>
      <ul className="mt-4 space-y-2">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-2 text-sm text-slate-300">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// =====================================================================
// Login
// =====================================================================

function LoginPage({ login }: { login: (request: LoginRequest) => Promise<LoginResult> }) {
  const [loginRole, setLoginRole] = useState<'student' | 'admin'>('student');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submitLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    setMessage('');
    try {
      const result = await login({ role: loginRole, username, password });
      setMessage(result.message || '');
    } catch {
      setMessage('Unable to connect. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-12rem)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-10 text-center">
          <div className="mb-6 flex justify-center">
            <LogoMark size="md" />
          </div>
          <h1 className="text-2xl font-black leading-tight tracking-normal text-white sm:text-3xl">
            Sign in to your learning space
          </h1>
          <p className="mt-3 text-sm text-slate-400">
            Use the account assigned to you.
          </p>
        </div>

        <form onSubmit={submitLogin} className={cx(ui.card, 'space-y-5')}>
          <div className="grid grid-cols-2 gap-2 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-1">
            {(['student', 'admin'] as const).map((item) => (
              <button
                key={item}
                type="button"
                disabled={isSubmitting}
                onClick={() => { setLoginRole(item); setMessage(''); }}
                className={cx(
                  'inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold capitalize transition',
                  loginRole === item ? 'bg-emerald-300 text-slate-950' : 'text-slate-400 hover:bg-white/[0.05] hover:text-white',
                )}
              >
                {item === 'student' ? <GraduationCap className="h-4 w-4" /> : <ShieldCheck className="h-4 w-4" />}
                {item}
              </button>
            ))}
          </div>

          <label className="block">
            <span className="text-xs font-semibold text-slate-400">Email / Username</span>
            <input
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              type="email"
              autoComplete="username"
              className="mt-2 w-full rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-emerald-300/40"
              placeholder="Enter your email"
            />
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-slate-400">Password</span>
            <input
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              type="password"
              autoComplete="current-password"
              className="mt-2 w-full rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-emerald-300/40"
              placeholder="Enter password"
            />
          </label>

          {message && (
            <div className="rounded-xl border border-amber-300/30 bg-amber-300/5 px-4 py-3 text-sm font-medium text-amber-200">
              {message}
            </div>
          )}

          <button type="submit" disabled={isSubmitting} className={cx(ui.btnPrimary, 'w-full disabled:opacity-60')}>
            {isSubmitting ? 'Signing in…' : 'Sign in'} <ArrowRight className="h-4 w-4" />
          </button>

          <p className="text-center text-xs leading-5 text-slate-500">
            Student access is available only after the admin creates the account.
          </p>
        </form>
      </div>
    </div>
  );
}

function EnrollmentFlowModal({
  isOpen,
  courseTitle,
  onCourseChange,
  onClose,
}: {
  isOpen: boolean;
  courseTitle: string;
  onCourseChange: (courseTitle: string) => void;
  onClose: () => void;
}) {
  const [step, setStep] = useState(0);
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [paymentSlipFile, setPaymentSlipFile] = useState<File | null>(null);
  const submissionInFlight = useRef(false);
  const enrollmentRequestId = useRef('');
  const [enrollmentReceipt, setEnrollmentReceipt] = useState('');
  const [values, setValues] = useState<EnrollmentFormValues>({
    course: courseTitle || defaultCourseTitle,
    name: '',
    email: '',
    phoneCountry: enrollmentPhoneCountries[0].key,
    phone: '',
    contactPreference: enrollmentContactOptions[0],
    paymentStatus: enrollmentPaymentOptions[0].value,
    paymentPlan: enrollmentPaymentPlanOptions[0].value,
    paymentAccount: enrollmentPaymentAccounts[0].key,
    paymentSlipStatus: enrollmentPaymentSlipDefault,
    paymentReference: '',
    note: '',
  });

  useEffect(() => {
    if (!isOpen) return;
    setStep(0);
    setStatus('idle');
    setErrorMessage('');
    setPaymentSlipFile(null);
    enrollmentRequestId.current = crypto.randomUUID();
    setEnrollmentReceipt('');
    setValues({
      course: courseTitle || defaultCourseTitle,
      name: '',
      email: '',
      phoneCountry: enrollmentPhoneCountries[0].key,
      phone: '',
      contactPreference: enrollmentContactOptions[0],
      paymentStatus: enrollmentPaymentOptions[0].value,
      paymentPlan: enrollmentPaymentPlanOptions[0].value,
      paymentAccount: enrollmentPaymentAccounts[0].key,
      paymentSlipStatus: enrollmentPaymentSlipDefault,
      paymentReference: '',
      note: '',
    });
  }, [courseTitle, isOpen]);

  if (!isOpen) return null;

  const selectedCourse = courseCards.find((course) => course.title === values.course) || courseCards[0];
  const selectedDetail = courseDetailsByTitle[values.course] || courseDetailsByTitle[defaultCourseTitle];
  const selectedCourseFee = getCourseEnrollmentFee(values.course);
  const selectedPaymentAccount = getEnrollmentPaymentAccount(values.paymentAccount);
  const selectedPhoneCountry = getEnrollmentPhoneCountry(values.phoneCountry);
  const formattedPhone = formatEnrollmentPhone(values.phone, values.phoneCountry);
  const isValidName = isValidEnrollmentName(values.name);
  const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim());
  const isValidPhone = isValidEnrollmentPhone(values.phone, values.phoneCountry);
  const isPaymentSlipRequired = values.paymentStatus === 'Payment already sent';
  const canContinue = step === 0
    ? Boolean(values.course)
    : step === 1
    ? isValidName && isValidEmail && isValidPhone
    : step === 2
    ? Boolean(values.paymentStatus) && Boolean(values.paymentPlan) && Boolean(values.paymentAccount) && (!isPaymentSlipRequired || Boolean(paymentSlipFile))
    : true;

  const updateValue = (field: keyof EnrollmentFormValues, value: string) => {
    enrollmentRequestId.current = crypto.randomUUID();
    setStatus('idle');
    setErrorMessage('');
    setValues((prev) => ({ ...prev, [field]: value }));
    if (field === 'course') onCourseChange(value);
  };

  const updatePaymentSlipFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    enrollmentRequestId.current = crypto.randomUUID();
    const file = event.target.files?.[0] || null;
    setStatus('idle');
    setErrorMessage('');

    if (!file) {
      setPaymentSlipFile(null);
      setValues((prev) => ({ ...prev, paymentSlipStatus: enrollmentPaymentSlipDefault }));
      return;
    }

    const fileError = getPaymentSlipError(file);
    if (fileError) {
      event.target.value = '';
      setPaymentSlipFile(null);
      setValues((prev) => ({ ...prev, paymentSlipStatus: enrollmentPaymentSlipDefault }));
      setStatus('error');
      setErrorMessage(fileError);
      return;
    }

    setPaymentSlipFile(file);
    setValues((prev) => ({ ...prev, paymentSlipStatus: enrollmentPaymentSlipAttached }));
  };

  const submitEnrollment = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submissionInFlight.current || status === 'submitting' || status === 'success') return;
    if (step < 3) {
      if (!canContinue) {
        setStatus('error');
        setErrorMessage(
          step === 1
            ? 'Please enter a real name, valid email, and country phone number.'
            : step === 2
            ? isPaymentSlipRequired && !paymentSlipFile
              ? 'Please attach the payment slip file before continuing.'
              : 'Please choose payment options before continuing.'
            : 'Please choose a course.',
        );
        return;
      }
      setStatus('idle');
      setStep((current) => current + 1);
      return;
    }

    if (!isValidName || !isValidEmail || !isValidPhone) {
      setStatus('error');
      setErrorMessage('Please check name, email, and country phone number before submitting.');
      setStep(1);
      return;
    }

    if (isPaymentSlipRequired && !paymentSlipFile) {
      setStatus('error');
      setErrorMessage('Please attach the payment slip file before submitting.');
      setStep(2);
      return;
    }

    submissionInFlight.current = true;
    setStatus('submitting');
    setErrorMessage('');

    try {
      const formData = new FormData();
      const appendField = (key: string, value: string) => formData.append(key, value);
      appendField('name', values.name.trim());
      appendField('email', values.email.trim());
      appendField('phone', formattedPhone);
      appendField('phone_country', selectedPhoneCountry.label);
      appendField('phone_dial_code', selectedPhoneCountry.dialCode);
      appendField('phone_local_number', values.phone.trim());
      appendField('course', values.course);
      appendField('tuition_fee', formatMmk(selectedCourseFee));
      appendField('contact_preference', values.contactPreference);
      appendField('payment_status', values.paymentStatus);
      appendField('payment_plan', values.paymentPlan);
      appendField('payment_account', selectedPaymentAccount.key);
      appendField('payment_bank', selectedPaymentAccount.bank);
      appendField('payment_account_name', selectedPaymentAccount.name);
      appendField('payment_account_number', selectedPaymentAccount.accountNumber);
      appendField('payment_slip_status', values.paymentSlipStatus);
      appendField('payment_slip_file_name', paymentSlipFile?.name || '');
      appendField('payment_slip_file_size', paymentSlipFile ? formatFileSize(paymentSlipFile.size) : '');
      appendField('payment_reference', values.paymentReference.trim());
      appendField('note', values.note.trim());
      if (enrollmentTransport.provider === 'formspree') {
        appendField('_subject', `New enrollment request - ${values.course}`);
        appendField('message', `Course: ${values.course}\nName: ${values.name.trim()}\nPayment status: ${values.paymentStatus}\nNote: ${values.note.trim()}`);
      }
      if (paymentSlipFile) formData.append('payment_slip', paymentSlipFile, paymentSlipFile.name);

      const receipt = await submitEnrollmentRequest(enrollmentTransport.endpoint, formData, enrollmentRequestId.current, enrollmentTransport.provider);
      setEnrollmentReceipt(receipt);
      setStatus('success');
      trackCourseEvent('generate_lead', { id: getCourseRouteSlug(values.course), name: values.course, fee: selectedCourseFee });
    } catch (error) {
      setStatus('error');
      setErrorMessage(error instanceof Error ? error.message : 'Enrollment could not be confirmed. Please contact the admin before resubmitting.');
    } finally {
      submissionInFlight.current = false;
    }
  };

  const stepLabels = ['Course', 'Contact', 'Payment', 'Confirm'];

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/75 p-3 backdrop-blur-md sm:items-center sm:p-6">
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-[2rem] border border-emerald-300/20 bg-[#07111b] p-5 shadow-2xl shadow-black/50 sm:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className={ui.eyebrow}>Enrollment</p>
            <h2 className={cx(ui.h2, 'mt-2')}>Start your course application.</h2>
            <p className={cx(ui.bodySm, 'mt-2')}>Fill this once. The admin will contact you to confirm payment and student account access.</p>
          </div>
          <button onClick={onClose} disabled={status === 'submitting'} className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/[0.10] bg-white/[0.04] text-slate-300 transition hover:bg-white/[0.08] hover:text-white disabled:cursor-wait disabled:opacity-50" aria-label="Close enrollment form">
            <X className="h-5 w-5" />
          </button>
        </div>

        {status === 'success' ? (
          <div className="mt-7 rounded-[1.5rem] border border-emerald-300/25 bg-emerald-300/[0.08] p-6">
            <div className="grid h-12 w-12 place-items-center rounded-2xl bg-emerald-300 text-slate-950">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h3 className={cx(ui.h3, 'mt-5')}>Enrollment request sent.</h3>
            <p className={cx(ui.bodySm, 'mt-2')}>Thanks, {values.name.trim() || 'student'}. We received your request for {values.course}. The admin will review the payment level and attached payment slip, then contact you with account access next.</p>
            {enrollmentReceipt && <p className="mt-4 break-all text-xs text-slate-300">Enrollment reference: {enrollmentReceipt}</p>}
            <div className="mt-6 flex flex-wrap gap-3">
              <button onClick={onClose} className={ui.btnPrimary}>Done</button>
              <button onClick={() => { setStatus('idle'); setStep(0); }} className={ui.btnGhost}>Submit another</button>
            </div>
          </div>
        ) : (
          <form onSubmit={submitEnrollment} className="mt-7 space-y-6">
            <div className="grid gap-2 sm:grid-cols-4">
              {stepLabels.map((label, index) => (
                <div key={label} className={cx(
                  'rounded-2xl border px-4 py-3',
                  index === step ? 'border-emerald-300/35 bg-emerald-300/[0.08]' : 'border-white/[0.08] bg-white/[0.03]',
                )}>
                  <p className="text-[11px] font-black uppercase tracking-[0.18em] text-slate-500">Step {index + 1}</p>
                  <p className={cx('mt-1 text-sm font-bold', index === step ? 'text-emerald-200' : 'text-slate-300')}>{label}</p>
                </div>
              ))}
            </div>

            {step === 0 && (
              <div className="grid gap-4 md:grid-cols-[1fr_0.9fr]">
                <div className="space-y-3">
                  {courseCards.filter((course) => course.title !== capstoneSupportCourseTitle).map((course) => {
                    const selected = course.title === values.course;
                    return (
                      <button
                        key={course.title}
                        type="button"
                        onClick={() => updateValue('course', course.title)}
                        className={cx(
                          'w-full rounded-2xl border p-4 text-left transition',
                          selected ? 'border-emerald-300/45 bg-emerald-300/[0.10]' : 'border-white/[0.08] bg-white/[0.03] hover:border-emerald-300/25 hover:bg-white/[0.06]',
                        )}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-base font-black text-white">{course.title}</p>
                            <p className="mt-1 text-sm text-slate-400">{course.level}</p>
                          </div>
                          {selected && <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-300" />}
                        </div>
                        <p className="mt-3 text-xs font-semibold uppercase tracking-[0.14em] text-emerald-300">{course.modules} · {course.lessons}</p>
                      </button>
                    );
                  })}
                </div>
                <div className={ui.cardSubtle}>
                  <p className={ui.eyebrow}>Selected course</p>
                  <h3 className={cx(ui.h3, 'mt-3')}>{selectedCourse.title}</h3>
                  <p className={cx(ui.bodySm, 'mt-2')}>{selectedDetail.description}</p>
                  <div className="mt-5 grid gap-2">
                    {selectedDetail.metrics.slice(0, 3).map((metric) => (
                      <ProfileField key={metric.label} label={metric.label} value={`${metric.value} ${metric.detail}`} />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="text-xs font-semibold text-slate-400">Student name</span>
                  <input value={values.name} onChange={(event) => updateValue('name', event.target.value)} className={cx('mt-2 w-full rounded-xl border bg-white/[0.03] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-emerald-300/40', values.name.trim() && !isValidName ? 'border-amber-300/40' : 'border-white/[0.08]')} placeholder="Your full name" autoComplete="name" />
                  {values.name.trim() && !isValidName && <p className="mt-1 text-xs font-semibold text-amber-200">Please enter the student's real name.</p>}
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-slate-400">Email</span>
                  <input value={values.email} onChange={(event) => updateValue('email', event.target.value)} type="email" className={cx('mt-2 w-full rounded-xl border bg-white/[0.03] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-emerald-300/40', values.email.trim() && !isValidEmail ? 'border-amber-300/40' : 'border-white/[0.08]')} placeholder="name@email.com" autoComplete="email" />
                  {values.email.trim() && !isValidEmail && <p className="mt-1 text-xs font-semibold text-amber-200">Please enter a valid email address.</p>}
                </label>
                <div className="block">
                  <span className="text-xs font-semibold text-slate-400">Country</span>
                  <select value={values.phoneCountry} onChange={(event) => updateValue('phoneCountry', event.target.value)} className="mt-2 w-full rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-3 text-sm text-white outline-none focus:border-emerald-300/40">
                    {enrollmentPhoneCountries.map((country) => (
                      <option key={country.key} value={country.key}>{country.label} ({country.dialCode})</option>
                    ))}
                  </select>
                </div>
                <label className="block">
                  <span className="text-xs font-semibold text-slate-400">Phone / Viber number</span>
                  <div className={cx('mt-2 flex overflow-hidden rounded-xl border bg-white/[0.03] focus-within:border-emerald-300/40', values.phone.trim() && !isValidPhone ? 'border-amber-300/40' : 'border-white/[0.08]')}>
                    <span className="grid min-w-16 place-items-center border-r border-white/[0.08] px-3 text-sm font-black text-emerald-200">{selectedPhoneCountry.dialCode}</span>
                    <input value={values.phone} onChange={(event) => updateValue('phone', event.target.value)} inputMode="tel" autoComplete="tel" className="w-full bg-transparent px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600" placeholder={selectedPhoneCountry.placeholder} />
                  </div>
                  <p className={cx('mt-1 text-xs font-semibold', values.phone.trim() && !isValidPhone ? 'text-amber-200' : 'text-slate-500')}>
                    {selectedPhoneCountry.label} phone number, {selectedPhoneCountry.minDigits}-{selectedPhoneCountry.maxDigits} digits.
                  </p>
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-slate-400">Preferred contact</span>
                  <select value={values.contactPreference} onChange={(event) => updateValue('contactPreference', event.target.value)} className="mt-2 w-full rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-3 text-sm text-white outline-none focus:border-emerald-300/40">
                    {enrollmentContactOptions.map((option) => <option key={option} value={option}>{option}</option>)}
                  </select>
                </label>
              </div>
            )}

            {step === 2 && (
              <div className="grid gap-5 md:grid-cols-[0.8fr_1.2fr] md:items-start">
                <div className="self-start rounded-[1.5rem] border border-emerald-300/25 bg-emerald-300/[0.08] p-5 shadow-2xl shadow-emerald-950/20">
                  <div className="flex items-center gap-3">
                    <div className="grid h-11 w-11 place-items-center rounded-2xl bg-emerald-300 text-slate-950 shadow-lg shadow-emerald-500/20">
                      <CreditCard className="h-5 w-5" />
                    </div>
                    <div>
                      <p className={ui.eyebrow}>Payment level</p>
                      <p className="mt-1 text-xs font-semibold text-slate-400">Course fee confirmation</p>
                    </div>
                  </div>
                  <p className="mt-6 text-3xl font-black tracking-normal text-white">{formatMmk(selectedCourseFee)}</p>
                  <p className={cx(ui.bodySm, 'mt-2')}>Submit this step with an attached slip so the admin can confirm payment, balance, and student account access.</p>
                  <div className="mt-5 rounded-2xl border border-white/[0.08] bg-slate-950/30 p-4">
                    <ProfileField label="Selected course" value={values.course} />
                    <ProfileField label="Payment status" value={values.paymentStatus} />
                    <ProfileField label="Payment account" value={selectedPaymentAccount.key} />
                    <ProfileField label="Payment slip" value={values.paymentSlipStatus} />
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="grid gap-4 lg:grid-cols-2">
                    <div>
                      <span className="text-xs font-semibold text-slate-400">Payment readiness</span>
                      <div className="mt-2 grid gap-2">
                        {enrollmentPaymentOptions.map((option) => {
                          const selected = option.value === values.paymentStatus;
                          return (
                            <button
                              key={option.value}
                              type="button"
                              onClick={() => updateValue('paymentStatus', option.value)}
                              className={cx(
                                'flex min-h-20 items-start gap-3 rounded-2xl border p-3 text-left transition',
                                selected
                                  ? 'border-emerald-300/45 bg-emerald-300/[0.10] shadow-lg shadow-emerald-950/20'
                                  : 'border-white/[0.08] bg-white/[0.03] hover:border-emerald-300/25 hover:bg-white/[0.06]',
                              )}
                            >
                              <span className={cx('mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border', selected ? 'border-emerald-300 bg-emerald-300 text-slate-950' : 'border-white/[0.12] text-slate-500')}>
                                {selected && <CheckCircle2 className="h-4 w-4" />}
                              </span>
                              <span>
                                <span className="block text-sm font-black text-white">{option.title}</span>
                                <span className="mt-1 block text-xs font-semibold leading-5 text-slate-500">{option.detail}</span>
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-slate-400">Payment plan</span>
                      <div className="mt-2 grid gap-2">
                        {enrollmentPaymentPlanOptions.map((option) => {
                          const selected = option.value === values.paymentPlan;
                          return (
                            <button
                              key={option.value}
                              type="button"
                              onClick={() => updateValue('paymentPlan', option.value)}
                              className={cx(
                                'flex min-h-20 items-start gap-3 rounded-2xl border p-3 text-left transition',
                                selected
                                  ? 'border-emerald-300/45 bg-emerald-300/[0.10] shadow-lg shadow-emerald-950/20'
                                  : 'border-white/[0.08] bg-white/[0.03] hover:border-emerald-300/25 hover:bg-white/[0.06]',
                              )}
                            >
                              <span className={cx('mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border', selected ? 'border-emerald-300 bg-emerald-300 text-slate-950' : 'border-white/[0.12] text-slate-500')}>
                                {selected && <CheckCircle2 className="h-4 w-4" />}
                              </span>
                              <span>
                                <span className="block text-sm font-black text-white">{option.title}</span>
                                <span className="mt-1 block text-xs font-semibold leading-5 text-slate-500">{option.detail}</span>
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-slate-400">Payment account</span>
                    <div className="mt-2 grid gap-3">
                      {enrollmentPaymentAccounts.map((account) => {
                        const selected = account.key === values.paymentAccount;
                        const AccountIcon = account.icon;
                        return (
                          <button
                            key={account.key}
                            type="button"
                            onClick={() => updateValue('paymentAccount', account.key)}
                            className={cx(
                              'rounded-2xl border p-4 text-left transition',
                              selected
                                ? 'border-emerald-300/45 bg-emerald-300/[0.10] shadow-lg shadow-emerald-950/20'
                                : 'border-white/[0.08] bg-white/[0.03] hover:border-emerald-300/25 hover:bg-white/[0.06]',
                            )}
                          >
                            <div className="grid gap-4 lg:grid-cols-[1fr_1.25fr] lg:items-center">
                              <div className="flex items-center gap-3">
                                <div className={cx(
                                  'grid h-11 w-11 shrink-0 place-items-center rounded-2xl',
                                  selected ? 'bg-emerald-300 text-slate-950' : 'bg-white/[0.06] text-emerald-200',
                                )}>
                                  <AccountIcon className="h-5 w-5" />
                                </div>
                                <div className="min-w-0">
                                  <p className="text-sm font-black text-white">{account.title}</p>
                                  <p className="mt-0.5 text-xs font-semibold text-slate-500">{account.region} payment</p>
                                </div>
                                {selected && <CheckCircle2 className="ml-auto h-5 w-5 shrink-0 text-emerald-300" />}
                              </div>
                              <div className="rounded-2xl border border-white/[0.08] bg-slate-950/25 p-3">
                                <div className="grid gap-3 sm:grid-cols-[0.9fr_1.1fr]">
                                  <div>
                                    <p className="text-[10px] font-black uppercase tracking-[0.16em] text-slate-500">{account.accountLabel}</p>
                                    <p className="mt-1 whitespace-nowrap font-mono text-base font-black tracking-normal text-emerald-100">{account.accountNumber}</p>
                                  </div>
                                  <div>
                                    <p className="text-[10px] font-black uppercase tracking-[0.16em] text-slate-500">Name</p>
                                    <p className="mt-1 text-sm font-bold text-slate-200">{account.name}</p>
                                  </div>
                                </div>
                                <p className="mt-2 text-[11px] font-semibold text-slate-500">{account.bank}</p>
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-emerald-300/20 bg-emerald-300/[0.06] p-4">
                    <div className="flex gap-3">
                      <div className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-emerald-300 text-slate-950 shadow-lg shadow-emerald-500/20">
                        <UploadCloud className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-black text-white">Attach payment slip</p>
                        <p className="mt-1 text-sm leading-6 text-slate-300">
                          ငွေလွှဲပြီးပါက slip screenshot သို့မဟုတ် PDF ကို ဒီ form ထဲမှာပဲ attached file အနေနဲ့ တွဲတင်ပေးပါ။ Payment already sent ကိုရွေးထားရင် slip file မဖြစ်မနေ attach လုပ်ရပါမယ်။
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <span className="text-xs font-semibold text-slate-400">Payment slip file {isPaymentSlipRequired ? '(required)' : '(optional)'}</span>
                      <label className={cx(
                        'mt-2 flex min-h-24 cursor-pointer items-center gap-3 rounded-2xl border border-dashed p-4 transition',
                        paymentSlipFile
                          ? 'border-emerald-300/45 bg-emerald-300/[0.08]'
                          : 'border-white/[0.14] bg-white/[0.03] hover:border-emerald-300/35 hover:bg-white/[0.06]',
                      )}>
                        <input
                          type="file"
                          name="payment_slip"
                          accept={paymentSlipAccept}
                          aria-label="Payment slip file"
                          onChange={updatePaymentSlipFile}
                          className="sr-only"
                        />
                        <span className={cx(
                          'grid h-12 w-12 shrink-0 place-items-center rounded-2xl',
                          paymentSlipFile ? 'bg-emerald-300 text-slate-950' : 'bg-white/[0.06] text-emerald-200',
                        )}>
                          <UploadCloud className="h-5 w-5" />
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-black text-white">
                            {paymentSlipFile ? paymentSlipFile.name : 'Choose slip file'}
                          </span>
                          <span className="mt-1 block text-xs font-semibold text-slate-500">
                            {paymentSlipFile ? `${formatFileSize(paymentSlipFile.size)} attached` : 'PNG, JPG, WebP, or PDF · max 8 MB'}
                          </span>
                        </span>
                      </label>
                    </div>
                    <label className="block">
                      <span className="text-xs font-semibold text-slate-400">Slip / transaction note (optional)</span>
                      <input value={values.paymentReference} onChange={(event) => updateValue('paymentReference', event.target.value)} className="mt-2 w-full rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-emerald-300/40" placeholder="Transaction ID, slip sent channel, or payment date" />
                    </label>
                  </div>
                  <label className="block">
                    <span className="text-xs font-semibold text-slate-400">Note (optional)</span>
                    <textarea value={values.note} onChange={(event) => updateValue('note', event.target.value)} rows={3} className="mt-2 w-full resize-none rounded-xl border border-white/[0.08] bg-white/[0.03] px-4 py-3 text-sm text-white outline-none placeholder:text-slate-600 focus:border-emerald-300/40" placeholder="Any question, preferred start date, or payment note..." />
                  </label>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="grid gap-4 md:grid-cols-2">
                <div className={ui.cardSubtle}>
                  <p className={ui.eyebrow}>Student detail</p>
                  <div className="mt-4">
                    <ProfileField label="Course" value={values.course} />
                    <ProfileField label="Name" value={values.name.trim() || '-'} />
                    <ProfileField label="Email" value={values.email.trim() || '-'} />
                    <ProfileField label="Phone country" value={`${selectedPhoneCountry.label} (${selectedPhoneCountry.dialCode})`} />
                    <ProfileField label="Phone" value={formattedPhone || '-'} />
                    <ProfileField label="Contact" value={values.contactPreference} />
                  </div>
                </div>
                <div className={ui.cardSubtle}>
                  <p className={ui.eyebrow}>Payment summary</p>
                  <div className="mt-4">
                    <ProfileField label="Course fee" value={formatMmk(selectedCourseFee)} />
                    <ProfileField label="Payment readiness" value={values.paymentStatus} />
                    <ProfileField label="Payment plan" value={values.paymentPlan} />
                    <ProfileField label="Payment account" value={selectedPaymentAccount.key} />
                    <ProfileField label="Account name" value={selectedPaymentAccount.name} />
                    <ProfileField label="Account number" value={selectedPaymentAccount.accountNumber} />
                    <ProfileField label="Payment slip" value={values.paymentSlipStatus} />
                    <ProfileField label="Slip file" value={paymentSlipFile ? `${paymentSlipFile.name} (${formatFileSize(paymentSlipFile.size)})` : '-'} />
                    <ProfileField label="Reference" value={values.paymentReference.trim() || '-'} />
                    <ProfileField label="Note" value={values.note.trim() || '-'} />
                  </div>
                </div>
              </div>
            )}

            {status === 'error' && errorMessage && (
              <div role="alert" className="rounded-xl border border-amber-300/30 bg-amber-300/5 px-4 py-3 text-sm font-medium text-amber-200">
                {errorMessage}
              </div>
            )}

            <div className="flex flex-wrap justify-between gap-3 border-t border-white/[0.08] pt-5">
              <button type="button" disabled={status === 'submitting'} onClick={() => (step === 0 ? onClose() : setStep((current) => current - 1))} className={cx(ui.btnGhost, status === 'submitting' && 'cursor-wait opacity-50')}>
                {step === 0 ? 'Close' : 'Back'}
              </button>
              <button type="submit" disabled={status === 'submitting'} className={cx(ui.btnPrimary, status === 'submitting' && 'cursor-wait opacity-70')}>
                {status === 'submitting' ? 'Sending...' : step === 3 ? 'Submit enrollment' : step === 1 ? 'Continue to payment' : 'Continue'}
                {step < 3 && <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />}
                {step === 3 && <Send className="h-4 w-4" />}
              </button>
            </div>
          </form>
        )}
      </motion.div>
    </div>
  );
}

type LoginAttemptState = {
  count: number;
  lockedUntil: number;
};

function getLoginAttemptKey(role: 'admin' | 'student', username: string) {
  return `${loginAttemptStorageKey}:${role}:${username}`;
}

function readLoginAttemptState(role: 'admin' | 'student', username: string): LoginAttemptState {
  if (typeof window === 'undefined') return { count: 0, lockedUntil: 0 };
  try {
    const stored = window.localStorage.getItem(getLoginAttemptKey(role, username));
    if (!stored) return { count: 0, lockedUntil: 0 };
    const parsed = JSON.parse(stored) as Partial<LoginAttemptState>;
    return {
      count: Number.isFinite(parsed.count) ? Number(parsed.count) : 0,
      lockedUntil: Number.isFinite(parsed.lockedUntil) ? Number(parsed.lockedUntil) : 0,
    };
  } catch {
    return { count: 0, lockedUntil: 0 };
  }
}

function writeLoginAttemptState(role: 'admin' | 'student', username: string, state: LoginAttemptState) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(getLoginAttemptKey(role, username), JSON.stringify(state));
}

function clearLoginAttemptState(role: 'admin' | 'student', username: string) {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(getLoginAttemptKey(role, username));
}

function getLoginLockMessage(state: LoginAttemptState) {
  const remainingMs = state.lockedUntil - Date.now();
  if (remainingMs <= 0) return '';
  const minutes = Math.ceil(remainingMs / 60000);
  return `Too many failed login attempts. Please try again in ${minutes} minute${minutes === 1 ? '' : 's'}.`;
}

function recordFailedLoginAttempt(role: 'admin' | 'student', username: string) {
  const current = readLoginAttemptState(role, username);
  const nextCount = current.lockedUntil > Date.now() ? current.count : current.count + 1;
  const nextState = {
    count: nextCount,
    lockedUntil: nextCount >= maxLoginAttempts ? Date.now() + loginLockMs : 0,
  };
  writeLoginAttemptState(role, username, nextState);
  return getLoginLockMessage(nextState);
}

// =====================================================================
// Root App
// =====================================================================

export default function App() {
  const initialRoute = useRef(readUrlRoute());
  const pendingLearningCourse = useRef<string | null>(initialRoute.current.courseTitle || null);
  const authRevision = useRef(0);
  const authenticatedRole = useRef<Role>(null);
  const authenticatedStudentId = useRef<string | null>(null);
  const signingIn = useRef(false);
  const [active, setActive] = useState<PageName>(() => getNextPage(readUrlRoute().page, false, null));
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isRestoringSession, setIsRestoringSession] = useState(Boolean(studentSession));
  const [sessionRestoreError, setSessionRestoreError] = useState(false);
  const [role, setRole] = useState<Role>(null);
  const [liveMeetings, setLiveMeetings] = useState<LiveClassMeeting[]>(() => readStoredMeetings());
  const [activeMeetingId, setActiveMeetingId] = useState<string | null>(null);
  const [lessons, setLessons] = useState<LessonRecord[]>(() => readStoredLessons());
  const [students, setStudents] = useState<Student[]>(() => readStoredStudents());
  const [currentStudentId, setCurrentStudentId] = useState<string | null>(null);
  const [selectedCourseTitle, setSelectedCourseTitle] = useState(() => readUrlRoute().courseTitle || defaultCourseTitle);
  const [lessonComments, setLessonComments] = useState<LessonComment[]>(() => readStoredLessonComments());
  const [deletedLessonCommentIds, setDeletedLessonCommentIds] = useState<string[]>(() => readStoredDeletedLessonCommentIds());
  const [studentProgressById, setStudentProgressById] = useState<StudentProgressById>(() => readStoredStudentProgress(lessons));
  const [learningProgress, setLearningProgress] = useState<LearningProgress>(() => readStoredLearningProgress(lessons));
  const [tuitionPayments, setTuitionPayments] = useState<TuitionPaymentRecord[]>(() => readStoredTuitionPayments());
  const [hasLoadedCloudAppState, setHasLoadedCloudAppState] = useState(false);
  const [isEnrollmentOpen, setIsEnrollmentOpen] = useState(() => readUrlRoute().enrollmentOpen);
  const [enrollmentCourseTitle, setEnrollmentCourseTitle] = useState(() => readUrlRoute().courseTitle || defaultCourseTitle);
  const currentStudent = students.find((student) => student.id === currentStudentId) || null;
  const enrolledCourses = role === 'admin' ? courseCards.map((course) => course.title) : currentStudent ? getStudentCourses(currentStudent) : [];
  const learningCourseTitle = role === 'student' && currentStudent && !canStudentOpenCourse(currentStudent, selectedCourseTitle) ? getPrimaryStudentCourse(currentStudent) : selectedCourseTitle;
  const selectedCourseLessons = getCourseLessons(learningCourseTitle, lessons);
  const fullStackLessonsPending = learningCourseTitle === fullStackCourse.name && selectedCourseLessons.length === 0;
  const sessionContext = useRef({ lessons, studentProgressById, selectedCourseTitle });
  sessionContext.current = { lessons, studentProgressById, selectedCourseTitle };

  function applyAuthenticatedStudent(student: Student, target?: PageName, requestedCourse?: string | null) {
    const context = sessionContext.current;
    const courses = getStudentCourses(student);
    const preferred = requestedCourse || (target ? '' : context.selectedCourseTitle);
    const course = target === 'Course Detail' && requestedCourse && courseDetailsByTitle[requestedCourse]
      ? requestedCourse : courses.includes(preferred) ? preferred : getPrimaryStudentCourse(student);
    setStudents((prev) => {
      const next = [student, ...prev.filter((item) => item.id !== student.id && item.email.toLowerCase() !== student.email)];
      return isJsonEqual(prev, next) ? prev : next;
    });
    if (authenticatedStudentId.current !== student.id) {
      setLearningProgress(getStudentProgress(student.id, context.studentProgressById, context.lessons));
    }
    authenticatedStudentId.current = student.id;
    authenticatedRole.current = 'student';
    if (target || !courseDetailsByTitle[context.selectedCourseTitle]) setSelectedCourseTitle(course);
    setCurrentStudentId(student.id);
    setRole('student');
    setIsLoggedIn(true);
    if (target) setActive(getNextPage(target, true, 'student', course));
  }

  function clearAuthenticatedView(target: PageName) {
    authRevision.current += 1;
    authenticatedRole.current = null;
    authenticatedStudentId.current = null;
    setIsLoggedIn(false);
    setRole(null);
    setCurrentStudentId(null);
    setSelectedCourseTitle(defaultCourseTitle);
    setActive(target);
  }

  useEffect(() => {
    if (!studentSession || !supabaseStudentClient) return;
    let mounted = true;
    let validating = false;
    const validate = async (initial = false) => {
      if (!mounted || validating || signingIn.current) return;
      validating = true;
      const revision = authRevision.current;
      try {
        const student = await studentSession.restore();
        if (!mounted || revision !== authRevision.current) return;
        if (student) {
          const route = initialRoute.current;
          applyAuthenticatedStudent(student, initial ? (route.page === 'Login' ? 'Student Dashboard' : route.page) : undefined, initial ? route.courseTitle : undefined);
        } else if (authenticatedRole.current === 'student') clearAuthenticatedView('Login');
      } catch {
        if (mounted && initial && revision === authRevision.current) setSessionRestoreError(true);
      } finally {
        validating = false;
        if (mounted && initial) setIsRestoringSession(false);
      }
    };
    void validate(true);
    const { data: { subscription } } = supabaseStudentClient.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT' && !signingIn.current && authenticatedRole.current === 'student') clearAuthenticatedView('Login');
      // Never await another Auth operation inside the SDK's event callback.
      if ((event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') && authenticatedRole.current === 'student') {
        window.setTimeout(() => { if (mounted) void validate(); }, 0);
      }
    });
    const onFocus = () => { if (authenticatedRole.current === 'student') void validate(); };
    window.addEventListener('focus', onFocus);
    return () => { mounted = false; subscription.unsubscribe(); window.removeEventListener('focus', onFocus); };
  }, []);

  useEffect(() => {
    if (isRestoringSession || sessionRestoreError) return;
    if (active === 'Course Detail' && selectedCourseTitle === fullStackCourse.name) {
      setActive(getNextPage(active, isLoggedIn, role, selectedCourseTitle));
      return;
    }
    const desired = buildCurrentPath(active, selectedCourseTitle, isEnrollmentOpen, enrollmentCourseTitle);
    if (window.location.pathname !== desired || window.location.hash) {
      const method = window.location.hash ? 'replaceState' : 'pushState';
      window.history[method](null, '', desired);
    }
    // Scroll to top on page change so users don't land mid-page
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [active, selectedCourseTitle, isEnrollmentOpen, enrollmentCourseTitle, isRestoringSession, sessionRestoreError, isLoggedIn, role]);

  useEffect(() => {
    const sync = () => {
      const nextRoute = readUrlRoute();
      if (isRestoringSession) { initialRoute.current = nextRoute; return; }
      if (nextRoute.courseTitle) {
        setSelectedCourseTitle(nextRoute.courseTitle);
        setEnrollmentCourseTitle(nextRoute.courseTitle);
      }
      setIsEnrollmentOpen(nextRoute.enrollmentOpen);
      const resolved = getNextPage(nextRoute.page, isLoggedIn, role, nextRoute.courseTitle);
      setActive(resolved);
    };
    window.addEventListener('hashchange', sync);
    window.addEventListener('popstate', sync);
    return () => {
      window.removeEventListener('hashchange', sync);
      window.removeEventListener('popstate', sync);
    };
  }, [isLoggedIn, role, isRestoringSession]);

  useEffect(() => {
    if (isRestoringSession || sessionRestoreError) return;
    const routeCourseTitle = isEnrollmentOpen ? enrollmentCourseTitle : selectedCourseTitle;
    const routeCourseDetail = courseDetailsByTitle[routeCourseTitle];
    const publicPageSeo = publicPageSeoDetails[active];
    const pageTitle = isEnrollmentOpen
      ? `Enroll - ${routeCourseTitle} | Ye Htet Digital Edu`
      : active === 'Course Detail' && routeCourseDetail
      ? `${routeCourseTitle} | Ye Htet Digital Edu`
      : publicPageSeo?.title || `${active} | Ye Htet Digital Edu`;
    const description = active === 'Course Detail' || isEnrollmentOpen
      ? routeCourseDetail?.description || 'Study digital marketing, media planning, and buying lessons with Ye Htet Digital Edu.'
      : publicPageSeo?.description || 'Study digital marketing, media planning, and buying lessons with Ye Htet Digital Edu.';
    const currentPath = buildCurrentPath(active, selectedCourseTitle, isEnrollmentOpen, enrollmentCourseTitle);
    const canonicalUrl = `https://www.yehtetedu.com${currentPath}`;
    document.title = pageTitle;
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', pageTitle);
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', description);
    document.querySelector('meta[property="og:url"]')?.setAttribute('content', canonicalUrl);
    document.querySelector('meta[name="twitter:title"]')?.setAttribute('content', pageTitle);
    document.querySelector('meta[name="twitter:description"]')?.setAttribute('content', description);
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', canonicalUrl);
  }, [active, enrollmentCourseTitle, isEnrollmentOpen, selectedCourseTitle, isRestoringSession, sessionRestoreError]);

  useEffect(() => {
    if (isRestoringSession || sessionRestoreError) return;
    const path = buildCurrentPath(active, selectedCourseTitle, isEnrollmentOpen, enrollmentCourseTitle);
    const title = isEnrollmentOpen ? enrollmentCourseTitle : selectedCourseTitle;
    trackPublicPage(isLoggedIn ? '/private' : path, active === 'Full Stack Registration' ? { id: fullStackCourse.id, name: fullStackCourse.name, fee: fullStackCourse.fee } : {
      id: getCourseRouteSlug(title), name: title, fee: getCourseEnrollmentFee(title),
    });
  }, [active, enrollmentCourseTitle, isEnrollmentOpen, isLoggedIn, selectedCourseTitle, isRestoringSession, sessionRestoreError]);

  useEffect(() => {
    window.localStorage.setItem(meetingStorageKey, JSON.stringify(liveMeetings));
  }, [liveMeetings]);

  useEffect(() => {
    window.localStorage.setItem(studentStorageKey, JSON.stringify(students, (key, value) => key === 'tuitionPayment' ? undefined : value));
  }, [students]);

  useEffect(() => {
    window.localStorage.setItem(tuitionPaymentStorageKey, JSON.stringify(tuitionPayments));
  }, [tuitionPayments]);

  useEffect(() => {
    window.localStorage.setItem(deletedLessonCommentStorageKey, JSON.stringify(deletedLessonCommentIds));
  }, [deletedLessonCommentIds]);

  useEffect(() => {
    let mounted = true;
    const syncCloudAppState = async () => {
      const [cloudMeetings, cloudLessons] = await Promise.all([
        fetchSupabaseAppState('meetings', normalizeStoredMeetings),
        fetchSupabaseAppState('lessons', normalizeStoredLessons),
      ]);
      if (!mounted) return;
      if (cloudMeetings) setLiveMeetings((prev) => (isJsonEqual(prev, cloudMeetings) ? prev : cloudMeetings));
      if (cloudLessons) setLessons((prev) => (isJsonEqual(prev, cloudLessons) ? prev : cloudLessons));
      setHasLoadedCloudAppState(true);
    };
    const handleVisibilityChange = () => {
      if (!document.hidden) void syncCloudAppState();
    };
    void syncCloudAppState();
    window.addEventListener('focus', syncCloudAppState);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      mounted = false;
      window.removeEventListener('focus', syncCloudAppState);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  useEffect(() => {
    if (!hasLoadedCloudAppState) return;
    void saveSupabaseAppState('meetings', liveMeetings);
  }, [hasLoadedCloudAppState, liveMeetings]);

  useEffect(() => {
    if (!hasLoadedCloudAppState) return;
    void saveSupabaseAppState('lessons', lessons);
  }, [hasLoadedCloudAppState, lessons]);

  useEffect(() => {
    let mounted = true;
    const syncStoredActivity = async () => {
      const localComments = readStoredLessonComments();
      const localProgressById = readStoredStudentProgress(lessons);
      const [firebaseComments, firebaseProgressById, supabaseComments, supabaseProgressById] = await Promise.all([
        fetchFirebaseLessonComments(),
        fetchFirebaseStudentProgress(lessons),
        fetchSupabaseLessonComments(),
        fetchSupabaseStudentProgress(lessons),
      ]);
      if (!mounted) return;
      const deletedIds = new Set(deletedLessonCommentIds);
      const nextComments = mergeLessonComments(localComments, firebaseComments, supabaseComments)
        .filter((comment) => !deletedIds.has(comment.id));
      const nextProgressById = mergeStudentProgress(
        mergeStudentProgress(localProgressById, firebaseProgressById, lessons),
        supabaseProgressById,
        lessons,
      );
      setLessonComments((prev) => (isJsonEqual(prev, nextComments) ? prev : nextComments));
      setStudentProgressById((prev) => (isJsonEqual(prev, nextProgressById) ? prev : nextProgressById));
    };
    const handleStorage = (event: StorageEvent) => {
      if (
        event.key === lessonCommentStorageKey
        || event.key === deletedLessonCommentStorageKey
        || event.key === studentProgressStorageKey
        || event.key === null
      ) {
        if (event.key === deletedLessonCommentStorageKey || event.key === null) {
          setDeletedLessonCommentIds(readStoredDeletedLessonCommentIds());
        }
        void syncStoredActivity();
      }
    };
    const handleVisibilityChange = () => {
      if (!document.hidden) void syncStoredActivity();
    };
    void syncStoredActivity();
    window.addEventListener('storage', handleStorage);
    window.addEventListener('focus', syncStoredActivity);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    const timer = window.setInterval(syncStoredActivity, 5000);
    return () => {
      mounted = false;
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('focus', syncStoredActivity);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.clearInterval(timer);
    };
  }, [deletedLessonCommentIds, lessons]);

  useEffect(() => {
    window.localStorage.setItem(lessonCommentStorageKey, JSON.stringify(lessonComments));
    lessonComments.forEach((comment) => {
      void saveLessonCommentToFirebase(comment);
      void saveLessonCommentToSupabase(comment);
    });
  }, [lessonComments]);

  useEffect(() => {
    window.localStorage.setItem(studentProgressStorageKey, JSON.stringify(studentProgressById));
    Object.entries(studentProgressById).forEach(([studentId, progress]) => {
      void saveStudentProgressToFirebase(studentId, progress);
      void saveStudentProgressToSupabase(studentId, progress);
    });
  }, [studentProgressById]);

  useEffect(() => {
    window.localStorage.setItem(lessonStorageKey, JSON.stringify(lessons));
    setLearningProgress((prev) => sanitizeLearningProgress(prev, lessons));
    setStudentProgressById((prev) => sanitizeStudentProgressById(prev, lessons));
  }, [lessons]);

  useEffect(() => {
    window.localStorage.setItem(learningStorageKey, JSON.stringify(learningProgress));
    if (!currentStudentId) return;
    const sanitized = sanitizeLearningProgress(learningProgress, lessons);
    setStudentProgressById((prev) => (
      isSameLearningProgress(prev[currentStudentId], sanitized)
        ? prev
        : { ...prev, [currentStudentId]: sanitized }
    ));
  }, [learningProgress, currentStudentId, lessons]);

  const updateLessonComment = (commentId: string, text: string) => {
    const nextText = sanitizeUserText(text);
    if (!nextText) return;
    setLessonComments((prev) => prev.map((comment) => (
      comment.id === commentId ? { ...comment, text: nextText } : comment
    )));
  };

  const deleteLessonComment = (commentId: string) => {
    setDeletedLessonCommentIds((prev) => (prev.includes(commentId) ? prev : [...prev, commentId]));
    setLessonComments((prev) => prev.filter((comment) => comment.id !== commentId));
    void deleteLessonCommentFromFirebase(commentId);
    void deleteLessonCommentFromSupabase(commentId);
  };

  const go = (page: PageName) => {
    if (page === 'Login' && active === 'Course Detail') pendingLearningCourse.current = selectedCourseTitle;
    const next = getNextPage(page, isLoggedIn, role, selectedCourseTitle);
    if (role === 'student' && protectedPages.includes(next) && !adminOnlyPages.includes(next)) setSelectedCourseTitle(learningCourseTitle);
    setIsEnrollmentOpen(false);
    setActive(next);
  };

  const viewCourse = (courseTitle: string) => {
    if (courseTitle === fullStackCourse.name) {
      if (!isLoggedIn) pendingLearningCourse.current = courseTitle;
      const assignedCourse = role === 'student' && currentStudent && !canStudentOpenCourse(currentStudent, courseTitle) ? getPrimaryStudentCourse(currentStudent) : courseTitle;
      setSelectedCourseTitle(assignedCourse);
      setIsEnrollmentOpen(false);
      setActive(getNextPage('Student Dashboard', isLoggedIn, role));
      return;
    }
    setSelectedCourseTitle(courseTitle);
    setIsEnrollmentOpen(false);
    setActive('Course Detail');
  };

  const openClass = (courseTitle: string) => {
    if (!courseDetailsByTitle[courseTitle]) return;
    if (!isLoggedIn) {
      pendingLearningCourse.current = courseTitle;
      setSelectedCourseTitle(courseTitle);
      setActive('Login');
      return;
    }
    if (role !== 'admin' && !canStudentOpenCourse(currentStudent, courseTitle)) {
      viewCourse(courseTitle);
      return;
    }
    const courseLessons = getCourseLessons(courseTitle, lessons);
    setSelectedCourseTitle(courseTitle);
    setLearningProgress((prev) => ({ ...prev, currentLessonId: getCurrentLesson(prev, courseLessons)?.id || prev.currentLessonId }));
    setIsEnrollmentOpen(false);
    setActive('Student Dashboard');
  };

  const openEnrollment = (courseTitle = selectedCourseTitle) => {
    const nextCourseTitle = courseTitle || selectedCourseTitle || defaultCourseTitle;
    if (nextCourseTitle === fullStackCourse.name) { go('Full Stack Registration'); return; }
    setSelectedCourseTitle(nextCourseTitle);
    setEnrollmentCourseTitle(nextCourseTitle);
    setActive('Course Detail');
    setIsEnrollmentOpen(true);
  };

  const closeEnrollment = () => {
    setIsEnrollmentOpen(false);
    setSelectedCourseTitle(enrollmentCourseTitle || defaultCourseTitle);
    setActive('Course Detail');
  };

  const handleEnrollmentCourseChange = (courseTitle: string) => {
    if (courseTitle === fullStackCourse.name) { go('Full Stack Registration'); return; }
    setEnrollmentCourseTitle(courseTitle);
    setSelectedCourseTitle(courseTitle);
  };

  const login = async ({ role: loginRole, username, password }: LoginRequest): Promise<LoginResult> => {
    const normalizedUsername = username.trim().toLowerCase();
    if (!normalizedUsername || !password) {
      return { ok: false, message: 'Please enter username and password.' };
    }

    const loginAttemptState = readLoginAttemptState(loginRole, normalizedUsername);
    const lockMessage = getLoginLockMessage(loginAttemptState);
    if (lockMessage) return { ok: false, message: lockMessage };

    if (loginRole === 'admin' && (!serverAuthCredentials.admin.username || !serverAuthCredentials.admin.password)) {
      return { ok: false, message: 'Admin login is not configured on this deployment.' };
    }

    if (
      loginRole === 'admin'
      && normalizedUsername === serverAuthCredentials.admin.username
      && password === serverAuthCredentials.admin.password
    ) {
      clearLoginAttemptState(loginRole, normalizedUsername);
      authRevision.current += 1;
      authenticatedRole.current = 'admin';
      authenticatedStudentId.current = null;
      void studentSession?.signOut();
      setIsLoggedIn(true);
      setRole('admin');
      setCurrentStudentId(null);
      setActive('Admin Panel');
      return { ok: true };
    }

    if (loginRole === 'student') {
      let student: Student | undefined;
      if (isSupabaseConfigured()) {
        const revision = ++authRevision.current;
        signingIn.current = true;
        authenticatedRole.current = null;
        authenticatedStudentId.current = null;
        setIsLoggedIn(false);
        setRole(null);
        setCurrentStudentId(null);
        try {
          student = await signInSupabaseStudent(normalizedUsername, password) || undefined;
          if (revision !== authRevision.current) return { ok: false, message: 'Sign-in was cancelled. Please try again.' };
        } catch {
          return { ok: false, message: 'Unable to reach student sign-in. Please try again shortly.' };
        } finally { signingIn.current = false; }
      } else student = students.find((item) => item.authProvider !== 'supabase' && item.email.toLowerCase() === normalizedUsername && item.password === password && item.status === 'Active');
      if (student) {
        clearLoginAttemptState(loginRole, normalizedUsername);
        applyAuthenticatedStudent(student, 'Student Dashboard', pendingLearningCourse.current);
        pendingLearningCourse.current = null;
        return { ok: true };
      }
      const failedMessage = recordFailedLoginAttempt(loginRole, normalizedUsername);
      return { ok: false, message: failedMessage || 'Student account not found. Please ask admin to create or activate your account.' };
    }

    const failedMessage = recordFailedLoginAttempt(loginRole, normalizedUsername);
    return { ok: false, message: failedMessage || 'Invalid admin username or password.' };
  };

  const logout = () => {
    clearAuthenticatedView('Home');
    void studentSession?.signOut();
  };

  useEffect(() => {
    if (!isLoggedIn) return undefined;
    let lastActivityAt = Date.now();
    const refreshActivity = () => {
      lastActivityAt = Date.now();
      if (authenticatedRole.current === 'student') studentSession?.touch();
    };
    const checkSession = () => {
      const expired = authenticatedRole.current === 'student' && studentSession
        ? studentSession.isExpired()
        : Date.now() - lastActivityAt >= sessionTimeoutMs;
      if (expired) logout();
    };
    const activityEvents: Array<keyof WindowEventMap> = ['mousemove', 'keydown', 'click', 'touchstart'];
    activityEvents.forEach((eventName) => window.addEventListener(eventName, refreshActivity, { passive: true }));
    const timer = window.setInterval(checkSession, 60000);
    return () => {
      activityEvents.forEach((eventName) => window.removeEventListener(eventName, refreshActivity));
      window.clearInterval(timer);
    };
  }, [isLoggedIn]);

  if (isRestoringSession || sessionRestoreError) return (
    <main className="grid min-h-screen place-items-center bg-[#07111b] px-6 text-slate-100">
      <div role={sessionRestoreError ? 'alert' : 'status'} className="space-y-4 text-center">
        <Lock className="mx-auto h-6 w-6 text-emerald-300" />
        <p>{sessionRestoreError ? 'Unable to verify your session. Please check your connection.' : 'Signing you in...'}</p>
        {sessionRestoreError && <button className={ui.btnPrimary} onClick={() => window.location.reload()}>Try again <ArrowRight className="h-4 w-4" /></button>}
      </div>
    </main>
  );

  return (
    <Shell active={active} go={go} isLoggedIn={isLoggedIn} role={role} onLogout={logout} onEnroll={active === 'Full Stack Registration' ? () => document.getElementById('full-stack-registration')?.scrollIntoView({ behavior: 'smooth', block: 'start' }) : () => openEnrollment()}>
      {active === 'Home' && <HomePage go={go} onViewCourse={viewCourse} onEnroll={openEnrollment} />}
      {active === 'Courses' && <CoursesPage go={go} onViewCourse={viewCourse} onEnroll={openEnrollment} enrolledCourses={enrolledCourses} onOpenCourse={openClass} isLoggedIn={isLoggedIn} />}
      {active === 'Teaching Method' && <TeachingMethodPage go={go} onEnroll={openEnrollment} />}
      {active === 'Growth Resources' && <GrowthResourcesPage go={go} onEnroll={openEnrollment} />}
      {active === 'Learning Path' && <LearningPathPage go={go} />}
      {active === 'Course Detail' && selectedCourseTitle !== fullStackCourse.name && <CourseDetailPage go={go} courseTitle={selectedCourseTitle} onEnroll={openEnrollment} isLoggedIn={isLoggedIn} hasAccess={role === 'admin' || canStudentOpenCourse(currentStudent, selectedCourseTitle)} onOpenCourse={openClass} />}
      {active === 'Full Stack Registration' && <FullStackRegistrationPage endpoint={registrationFormEndpoint} onBack={() => go('Courses')} />}
      {active === 'Admin Panel' && <AdminPanelPage go={go} meetings={liveMeetings} setMeetings={setLiveMeetings} onJoinMeeting={setActiveMeetingId} lessons={lessons} setLessons={setLessons} students={students} setStudents={setStudents} tuitionPayments={tuitionPayments} studentProgressById={studentProgressById} lessonComments={lessonComments} onUpdateComment={updateLessonComment} onDeleteComment={deleteLessonComment} />}
      {fullStackLessonsPending && (active === 'Student Dashboard' || active === 'Lesson Player') && <section className={ui.page}><PageHeader eyebrow="Full Stack Digital Marketer" title="Video lessons are being prepared." description="The complete course curriculum is available. Video lessons will appear here when published." /><button onClick={() => go('Course Detail')} className={ui.btnGhost}>Course overview <ArrowRight className="h-4 w-4" /></button></section>}
      {active === 'Student Dashboard' && !fullStackLessonsPending && <StudentDashboardPage go={go} courseTitle={learningCourseTitle} learningProgress={learningProgress} lessons={selectedCourseLessons} payment={currentStudent ? getStudentTuitionPayment(currentStudent, tuitionPayments) : undefined} enrolledCourses={enrolledCourses} onOpenCourse={openClass} />}
      {active === 'Lesson Player' && !fullStackLessonsPending && <LessonPlayerPage go={go} courseTitle={learningCourseTitle} learningProgress={learningProgress} setLearningProgress={setLearningProgress} lessons={selectedCourseLessons} currentStudent={currentStudent} lessonComments={lessonComments} setLessonComments={setLessonComments} onUpdateComment={updateLessonComment} onDeleteComment={deleteLessonComment} />}
      {active === 'Quiz' && <QuizPage go={go} />}
      {active === 'Assignments' && <AssignmentsPage go={go} />}
      {active === 'Resources' && <ResourcesPage go={go} />}
      {active === 'Reports' && <ReportsPage go={go} students={students} lessons={lessons} studentProgressById={studentProgressById} lessonComments={lessonComments} onUpdateComment={updateLessonComment} onDeleteComment={deleteLessonComment} />}
      {active === 'Live Meeting' && <LiveMeetingPage go={go} meetings={liveMeetings} initialMeetingId={activeMeetingId} />}
      {active === 'Login' && <LoginPage login={login} />}
      <EnrollmentFlowModal
        isOpen={isEnrollmentOpen}
        courseTitle={enrollmentCourseTitle}
        onCourseChange={handleEnrollmentCourseChange}
        onClose={closeEnrollment}
      />
    </Shell>
  );
}
