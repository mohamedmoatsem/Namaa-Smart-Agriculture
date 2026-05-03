/**
 * i18n — Namaa (نماء) translation dictionary
 *
 * HOW IT WORKS
 * ─────────────
 * Every piece of UI text is stored here under an English key.
 * The `t(key)` function in LanguageContext returns the string for the
 * active language. The server and codebase stay in English; only this
 * file and the UI layer use localised strings.
 *
 * ADDING A NEW LANGUAGE
 * ──────────────────────
 * 1. Add `xx: { ...all keys... }` below following the same shape as `en`.
 * 2. Add `"xx"` to the `Language` union type.
 * 3. Register it in `LANGUAGES` inside `context/LanguageContext.tsx`.
 * 4. Done — the language switcher picks it up automatically.
 *
 * ARABIC DIALECT NOTE
 * ────────────────────
 * Translations use Sudanese Arabic where natural phrasing differs from
 * Modern Standard Arabic. Technical terms (NDVI, ha, etc.) are kept as-is.
 */

// ─── English ──────────────────────────────────────────────────────────────────

const en = {
  // App identity
  appName: "Namaa",
  taglineFarming: "Smart farming for Sudan",
  taglineJoin: "Join thousands of Sudanese farmers",

  // Auth — login
  welcomeBack: "Welcome back",
  signInAccount: "Sign in to your account",
  email: "Email",
  emailPlaceholder: "you@example.com",
  password: "Password",
  passwordPlaceholder: "Min 6 characters",
  signIn: "Sign In",
  noAccount: "Don't have an account?",
  createAccountLink: "Create account",
  loginFailed: "Login Failed",

  // Auth — register
  createAccount: "Create Account",
  createYourAccount: "Create account",
  startFarming: "Start managing your farm today",
  fullName: "Full Name",
  fullNamePlaceholder: "Ahmed Mohamed",
  locationOptional: "Location (optional)",
  locationPlaceholder: "e.g. Khartoum, Gezira",
  alreadyAccount: "Already have an account?",
  signInLink: "Sign in",
  registrationFailed: "Registration Failed",
  allFieldsRequired: "Name, email and password are required",
  passwordMinLength: "Password must be at least 6 characters",
  emailPasswordRequired: "Please enter email and password",

  // Common
  errorTitle: "Error",
  errorMsg: "Could not complete the request",
  cancel: "Cancel",
  save: "Save",
  edit: "Edit",
  delete: "Delete",

  // Dashboard
  greeting: "Hello",
  totalFarms: "Total Farms",
  areaHa: "Area (ha)",
  healthChecks: "Health Checks",
  irrigations: "Irrigations",
  recent: "Recent",
  quickActions: "Quick Actions",
  analyzeCrop: "Analyze Crop",
  irrigate: "Irrigate",
  addFarm: "Add Farm",
  recentActivity: "Recent Activity",
  noActivityYet: "No activity yet",
  noActivitySubtext: "Start by analyzing a crop or adding a farm",
  plantHealthy: "Plant is Healthy",
  diseaseDetected: "Disease Detected",
  irrigationNeededNow: "Irrigation Needed Now",
  irrigationUpdated: "Irrigation Schedule Updated",
  farmAdded: "Farm Added",
  newFarmRegistered: "New farm registered",
  cropAnalysis: "crop analysis",
  criticalSeverity: "severity",

  // Farms list
  myFarms: "My Farms",
  noFarmsYet: "No farms yet",
  noFarmsSubtext: "Add your first farm to start monitoring",

  // Farm form
  farmName: "Farm Name",
  farmNamePlaceholder: "e.g. North Gezira Farm",
  location: "Location",
  locationFarmPlaceholder: "e.g. Gezira State, Sudan",
  cropType: "Crop Type",
  cropTypePlaceholder: "e.g. Wheat, Sorghum, Cotton",
  areaHectares: "Area (hectares)",
  areaPlaceholder: "e.g. 5.5",
  soilType: "Soil Type",
  notes: "Notes",
  notesOptional: "Notes (optional)",
  notesPlaceholder: "Any additional notes about this farm...",
  missingFields: "Missing Fields",
  missingFieldsMsg: "Please fill in name, location and crop type",

  // Farm detail
  editFarm: "Edit Farm",
  satellite: "Satellite",
  deleteFarmTitle: "Delete Farm",
  deleteFarmMsg: "This cannot be undone.",
  recentHealthChecks: "Recent Health Checks",
  recentIrrigationLogs: "Recent Irrigation Logs",
  irrigationNeeded: "Irrigation needed",
  noIrrigationNeeded: "No irrigation needed",
  premiumBannerText: "Upgrade to Premium for satellite NDVI monitoring of this farm",
  farmNotFound: "Farm not found",

  // Crop health clinic
  cropHealthClinic: "Crop Health Clinic",
  clinicSubtitle: "Upload a leaf image for AI disease detection",
  changeImage: "Change",
  tapToUpload: "Tap to upload leaf photo",
  jpgPngLimit: "JPG, PNG up to 10MB",
  gallery: "Gallery",
  camera: "Camera",
  analyzePlant: "Analyze Plant",
  analyzeAnother: "Analyze Another",
  permissionRequired: "Permission Required",
  galleryPermission: "Please allow access to your photo library",
  cameraPermission: "Please allow camera access",
  noImage: "No Image",
  noImageMsg: "Please select or take a photo first",
  selectCropType: "Select Crop",
  selectCropMsg: "Please select your crop type",
  analysisFailedTitle: "Analysis Failed",
  recommendedTreatments: "Recommended Treatments",
  preventionTips: "Prevention Tips",
  confidence: "confidence",

  // Severity labels
  healthy: "Healthy",
  mildIssue: "Mild Issue",
  moderate: "Moderate",
  severe: "Severe",

  // Irrigation
  smartIrrigation: "Smart Irrigation",
  environmentalConditions: "Environmental Conditions",
  irrigationSubtitle: "Get AI-powered watering recommendations",
  temperature: "Temperature",
  humidity: "Humidity",
  growthStageLabel: "Growth Stage",
  getRecommendation: "Get Recommendation",
  irrigateNow: "Irrigate Now",
  nextIrrigationIn: "Next irrigation in",
  sevenDaySchedule: "7-Day Schedule",
  tips: "Tips",
  noIrrigationWeek: "No irrigation needed this week",
  litersPerHectare: "L/hectare",

  // Soil types
  clay: "Clay",
  sandy: "Sandy",
  loamy: "Loamy",
  silty: "Silty",
  peaty: "Peaty",
  chalky: "Chalky",

  // Crop types
  wheat: "Wheat",
  sorghum: "Sorghum",
  sesame: "Sesame",
  cotton: "Cotton",
  maize: "Maize",
  millet: "Millet",
  groundnut: "Groundnut",
  other: "Other",

  // Growth stages
  seedling: "Seedling",
  vegetative: "Vegetative",
  flowering: "Flowering",
  fruiting: "Fruiting",
  harvest: "Harvest",

  // Profile
  profile: "Profile",
  premiumPlan: "Premium Plan",
  freePlan: "Free Plan",
  upgrade: "Upgrade",
  downgrade: "Downgrade",
  accountDetails: "Account Details",
  memberSince: "Member since",
  phone: "Phone",
  notSet: "Not set",
  signOut: "Sign Out",
  signOutTitle: "Sign Out",
  signOutMsg: "Are you sure you want to sign out?",
  upgradePremiumTitle: "Upgrade to Premium",
  upgradePremiumMsg:
    "Premium includes satellite NDVI monitoring, advanced analytics and priority support.\n\nActivate premium for free in this demo?",
  activatePremium: "Activate Premium",
  downgradeFreeTitle: "Downgrade to Free",
  downgradeFreeMsg: "You will lose access to satellite monitoring.",
  premiumDesc:
    "You have access to satellite monitoring, advanced analytics and all premium features.",
  freeDesc:
    "Upgrade to unlock satellite NDVI monitoring, advanced crop analytics, and priority support.",
  premiumFeature1: "Satellite NDVI monitoring",
  premiumFeature2: "Advanced crop analytics",
  premiumFeature3: "Priority support",

  // Admin panel
  adminPanel: "Admin Panel",
  adminPanelSub: "Manage subscriptions",
  totalUsers: "Total",
  premiumUsers: "Premium",
  bypassUsers: "Bypass",
  loadingUsers: "Loading users...",
  allUsers: "All Users",
  bypassActive: "Auto Access",
  premiumOn: "Premium",
  premiumOff: "Free",
  confirmAction: "Confirm",
  you: "you",
  retry: "Retry",

  // Activation code
  activationCodeSection: "ACTIVATION CODE",
  activationCodeDesc: "Enter a code to unlock full premium access instantly.",
  activationCodePlaceholder: "e.g. NAMAA2026",
  activateCode: "Activate",
  codeActivated: "Premium unlocked! Enjoy all features.",
  invalidCode: "Invalid or expired code. Please try again.",
  activating: "Activating...",

  // Tab labels (short names for the bottom bar)
  tabDashboard: "Dashboard",
  tabFarms: "Farms",
  tabClinic: "Clinic",
  tabIrrigation: "Irrigate",
  tabProfile: "Profile",

  // Language switcher
  language: "Language",
  languageSection: "LANGUAGE",
  english: "English",
  arabic: "Arabic",

  // Satellite monitoring
  satelliteMonitoring: "Satellite Monitoring",
  fetchingSatellite: "Fetching satellite data...",
  satelliteUnavailable: "Satellite data unavailable",
  lastUpdated: "Last updated",
  analysis: "Analysis",
  cloudCoverage: "Cloud coverage",
  ndviHistory: "NDVI History",

  // NDVI vegetation categories
  bare_soil: "Bare Soil",
  sparse_vegetation: "Sparse Vegetation",
  moderate_vegetation: "Moderate Vegetation",
  dense_vegetation: "Healthy Vegetation",

  // Misc
  today: "Today",
  tomorrow: "Tomorrow",
  premiumOnly: "Premium Only",
} as const;

// ─── Arabic (Sudanese dialect) ────────────────────────────────────────────────

const ar: Record<keyof typeof en, string> = {
  // App identity
  appName: "نماء",
  taglineFarming: "الزراعة الذكية للسودان",
  taglineJoin: "انضم لآلاف المزارعين السودانيين",

  // Auth — login
  welcomeBack: "أهلاً وسهلاً",
  signInAccount: "سجّل دخولك لحسابك",
  email: "البريد الإلكتروني",
  emailPlaceholder: "example@mail.com",
  password: "كلمة المرور",
  passwordPlaceholder: "٦ أحرف على الأقل",
  signIn: "دخول",
  noAccount: "ما عندك حساب؟",
  createAccountLink: "إنشاء حساب",
  loginFailed: "فشل تسجيل الدخول",

  // Auth — register
  createAccount: "إنشاء حساب",
  createYourAccount: "إنشاء حساب جديد",
  startFarming: "ابدأ إدارة مزرعتك النهارده",
  fullName: "الاسم الكامل",
  fullNamePlaceholder: "أحمد محمد",
  locationOptional: "المنطقة (اختياري)",
  locationPlaceholder: "مثل: الخرطوم، الجزيرة",
  alreadyAccount: "عندك حساب بالفعل؟",
  signInLink: "سجّل دخول",
  registrationFailed: "فشل التسجيل",
  allFieldsRequired: "الاسم والإيميل وكلمة المرور مطلوبة",
  passwordMinLength: "كلمة المرور لازم تكون ٦ أحرف على الأقل",
  emailPasswordRequired: "أدخل الإيميل وكلمة المرور",

  // Common
  errorTitle: "خطأ",
  errorMsg: "ما قدرنا نكمّل الطلب",
  cancel: "إلغاء",
  save: "حفظ",
  edit: "تعديل",
  delete: "حذف",

  // Dashboard
  greeting: "أهلاً",
  totalFarms: "إجمالي المزارع",
  areaHa: "المساحة (هكتار)",
  healthChecks: "فحوصات الصحة",
  irrigations: "عمليات الري",
  recent: "الأخير",
  quickActions: "إجراءات سريعة",
  analyzeCrop: "تحليل المحصول",
  irrigate: "الري",
  addFarm: "إضافة مزرعة",
  recentActivity: "آخر النشاطات",
  noActivityYet: "ما في نشاط بعد",
  noActivitySubtext: "ابدأ بتحليل محصول أو إضافة مزرعة",
  plantHealthy: "النبات بصحة كويسة",
  diseaseDetected: "مرض محتمل",
  irrigationNeededNow: "الري مطلوب الحين",
  irrigationUpdated: "تم تحديث جدول الري",
  farmAdded: "تمت إضافة المزرعة",
  newFarmRegistered: "تم تسجيل مزرعة جديدة",
  cropAnalysis: "تحليل المحصول",
  criticalSeverity: "شدة",

  // Farms list
  myFarms: "مزارعي",
  noFarmsYet: "ما عندك مزارع بعد",
  noFarmsSubtext: "أضف أول مزرعة عشان تبدأ المراقبة",

  // Farm form
  farmName: "اسم المزرعة",
  farmNamePlaceholder: "مثل: مزرعة الجزيرة الشمالية",
  location: "المنطقة",
  locationFarmPlaceholder: "مثل: ولاية الجزيرة، السودان",
  cropType: "نوع المحصول",
  cropTypePlaceholder: "مثل: قمح، ذرة، قطن",
  areaHectares: "المساحة (هكتار)",
  areaPlaceholder: "مثل: ٥٫٥",
  soilType: "نوع التربة",
  notes: "ملاحظات",
  notesOptional: "ملاحظات (اختياري)",
  notesPlaceholder: "أي ملاحظات إضافية عن المزرعة دي...",
  missingFields: "بيانات ناقصة",
  missingFieldsMsg: "أدخل الاسم والمنطقة ونوع المحصول",

  // Farm detail
  editFarm: "تعديل المزرعة",
  satellite: "الأقمار الصناعية",
  deleteFarmTitle: "حذف المزرعة",
  deleteFarmMsg: "ما ينفع تتراجع عن العملية دي.",
  recentHealthChecks: "آخر فحوصات الصحة",
  recentIrrigationLogs: "سجلات الري الأخيرة",
  irrigationNeeded: "الري مطلوب",
  noIrrigationNeeded: "ما في حاجة للري",
  premiumBannerText: "اترقّى للمميز عشان تراقب مؤشر NDVI للمزرعة دي",
  farmNotFound: "المزرعة ما لقيناها",

  // Crop health clinic
  cropHealthClinic: "عيادة صحة المحاصيل",
  clinicSubtitle: "ارفع صورة ورقة للكشف عن الأمراض بالذكاء الاصطناعي",
  changeImage: "تغيير",
  tapToUpload: "اضغط لرفع صورة الورقة",
  jpgPngLimit: "JPG أو PNG بحد أقصى ١٠ ميجابايت",
  gallery: "المعرض",
  camera: "الكاميرا",
  analyzePlant: "حلّل النبات",
  analyzeAnother: "تحليل تاني",
  permissionRequired: "الإذن مطلوب",
  galleryPermission: "اسمح بالوصول لمكتبة الصور",
  cameraPermission: "اسمح باستخدام الكاميرا",
  noImage: "ما في صورة",
  noImageMsg: "اختار أو التقط صورة الأول",
  selectCropType: "اختار المحصول",
  selectCropMsg: "اختار نوع المحصول",
  analysisFailedTitle: "فشل التحليل",
  recommendedTreatments: "العلاجات الموصى بيها",
  preventionTips: "نصائح الوقاية",
  confidence: "دقة التشخيص",

  // Severity labels
  healthy: "صحي",
  mildIssue: "مشكلة بسيطة",
  moderate: "معتدل",
  severe: "حاد",

  // Irrigation
  smartIrrigation: "الري الذكي",
  environmentalConditions: "الظروف البيئية",
  irrigationSubtitle: "احصل على توصيات ري بالذكاء الاصطناعي",
  temperature: "درجة الحرارة",
  humidity: "الرطوبة",
  growthStageLabel: "مرحلة النمو",
  getRecommendation: "احصل على توصية",
  irrigateNow: "اِرْوِ الحين",
  nextIrrigationIn: "الري الجاي خلال",
  sevenDaySchedule: "جدول ٧ أيام",
  tips: "نصائح",
  noIrrigationWeek: "ما في حاجة للري الأسبوع ده",
  litersPerHectare: "لتر/هكتار",

  // Soil types
  clay: "طيني",
  sandy: "رملي",
  loamy: "طميي",
  silty: "غريني",
  peaty: "خثي",
  chalky: "جيري",

  // Crop types
  wheat: "قمح",
  sorghum: "ذرة رفيعة",
  sesame: "سمسم",
  cotton: "قطن",
  maize: "ذرة شامية",
  millet: "دخن",
  groundnut: "فول سوداني",
  other: "أخرى",

  // Growth stages
  seedling: "بادرة",
  vegetative: "نمو خضري",
  flowering: "تزهير",
  fruiting: "إثمار",
  harvest: "حصاد",

  // Profile
  profile: "الملف الشخصي",
  premiumPlan: "الخطة المميزة",
  freePlan: "الخطة المجانية",
  upgrade: "ترقية",
  downgrade: "تخفيض",
  accountDetails: "تفاصيل الحساب",
  memberSince: "عضو من",
  phone: "التليفون",
  notSet: "ما محدد",
  signOut: "تسجيل خروج",
  signOutTitle: "تسجيل الخروج",
  signOutMsg: "متأكد إنك تخرج؟",
  upgradePremiumTitle: "الترقية للمميز",
  upgradePremiumMsg:
    "المميز يشمل مراقبة NDVI بالأقمار الصناعية وتحليلات متقدمة ودعم أولوي.\n\nتفعّل المميز مجاناً في النسخة التجريبية؟",
  activatePremium: "فعّل المميز",
  downgradeFreeTitle: "التحويل للمجاني",
  downgradeFreeMsg: "راح تفقد إمكانية الوصول لمراقبة الأقمار الصناعية.",
  premiumDesc:
    "عندك وصول لمراقبة الأقمار الصناعية والتحليلات المتقدمة وكل الميزات المميزة.",
  freeDesc:
    "اترقّى عشان تفتح مراقبة NDVI وتحليلات المحاصيل المتقدمة والدعم الأولوي.",
  premiumFeature1: "مراقبة NDVI بالأقمار الصناعية",
  premiumFeature2: "تحليلات المحاصيل المتقدمة",
  premiumFeature3: "الدعم الأولوي",

  // Admin panel
  adminPanel: "لوحة التحكم",
  adminPanelSub: "إدارة الاشتراكات",
  totalUsers: "الإجمالي",
  premiumUsers: "المميزون",
  bypassUsers: "التخطي",
  loadingUsers: "جارٍ تحميل المستخدمين...",
  allUsers: "جميع المستخدمين",
  bypassActive: "وصول تلقائي",
  premiumOn: "مميز",
  premiumOff: "مجاني",
  confirmAction: "تأكيد",
  you: "أنت",
  retry: "إعادة المحاولة",

  // Activation code
  activationCodeSection: "كود التفعيل",
  activationCodeDesc: "أدخل الكود للحصول على وصول مميز فوري بدون دفع.",
  activationCodePlaceholder: "مثال: NAMAA2026",
  activateCode: "تفعيل",
  codeActivated: "تم تفعيل المميز! استمتع بجميع الميزات.",
  invalidCode: "الكود غير صحيح أو منتهي الصلاحية. حاول مرة أخرى.",
  activating: "جارٍ التفعيل...",

  // Tab labels (short names for the bottom bar)
  tabDashboard: "الرئيسية",
  tabFarms: "مزارعي",
  tabClinic: "العيادة",
  tabIrrigation: "الري",
  tabProfile: "حسابي",

  // Language switcher
  language: "اللغة",
  languageSection: "اللغة",
  english: "English",
  arabic: "العربية",

  // Satellite monitoring
  satelliteMonitoring: "مراقبة الأقمار الصناعية",
  fetchingSatellite: "جارٍ جلب بيانات الأقمار الصناعية...",
  satelliteUnavailable: "بيانات الأقمار الصناعية ما متاحة",
  lastUpdated: "آخر تحديث",
  analysis: "التحليل",
  cloudCoverage: "تغطية السحب",
  ndviHistory: "سجل مؤشر NDVI",

  // NDVI vegetation categories
  bare_soil: "تربة جرداء",
  sparse_vegetation: "غطاء نباتي خفيف",
  moderate_vegetation: "غطاء نباتي معتدل",
  dense_vegetation: "غطاء نباتي كثيف",

  // Misc
  today: "اليوم",
  tomorrow: "بكرة",
  premiumOnly: "للمشتركين المميزين بس",
};

// ─── Exports ──────────────────────────────────────────────────────────────────

export const translations = { en, ar } as const;

/** Union of all supported language codes */
export type Language = keyof typeof translations;

/** Union of all translation key names — used to type-check every `t()` call */
export type TranslationKey = keyof typeof en;
