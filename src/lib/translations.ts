export type Language = 'en' | 'km';

export interface Translations {
  // Navbar
  navHome: string;
  navMenu: string;
  navContact: string;
  navAdmin: string;

  // Storefront
  amazingDelicious: string;
  categoryAll: string;
  sectionCoffeeDrink: string;
  sectionFood: string;
  defaultProductDesc: string;
  noItemsInCategory: string;
  showAllItems: string;
  defaultHeroSubtitle: string;

  // Product Modal & Quick Order
  sugarLevel: string;
  addOn: string;
  optionalNotePlaceholder: string;
  quantity: string;
  quickOrder: string;
  hideOrderForm: string;
  telegram: string;
  messenger: string;
  contact: string;
  yourNamePlaceholder: string;
  phonePlaceholder: string;
  addressPlaceholder: string;
  total: string;
  submitOrder: string;
  submitting: string;
  orderReceivedTitle: string;
  orderReceivedBody: string;
  orderIdLabel: string;
  itemLabel: string;
  sugarLabel: string;
  backToMenu: string;
  errorNameRequired: string;
  errorPhoneInvalid: string;
  errorSubmitOrder: string;
  closeDialog: string;

  // Footer
  footerOverview: string;
  footerContactInfo: string;
  footerLocation: string;

  // Admin Sidebar & Common
  adminBrand: string;
  adminViewStorefront: string;
  adminSignOut: string;
  adminLoading: string;
  adminCancel: string;
  adminSaveChanges: string;
  adminSaving: string;
  adminSaved: string;
  adminDelete: string;
  adminEdit: string;

  // Admin Tabs
  tabOverview: string;
  tabProducts: string;
  tabCategories: string;
  tabAddOns: string;
  tabOrders: string;
  tabReports: string;
  tabBanners: string;
  tabGetInTouch: string;
  tabMessages: string;
  tabSettings: string;
  tabMigration: string;

  // Admin Page Subtitles
  subOverview: string;
  subProducts: string;
  subCategories: string;
  subAddOns: string;
  subOrders: string;
  subReports: string;
  subBanners: string;
  subGetInTouch: string;
  subMessages: string;
  subSettings: string;
  subMigration: string;

  // Overview KPIs
  kpiTotalOrders: string;
  kpiRevenue: string;
  kpiTotalProducts: string;
  kpiPendingOrders: string;
  recentOrders: string;
  viewAllOrders: string;
  noOrdersYet: string;

  // Products
  addProduct: string;
  editProduct: string;
  searchProductsPlaceholder: string;
  allCategories: string;
  statusAll: string;
  statusPublished: string;
  statusUnpublished: string;
  colProduct: string;
  colCategory: string;
  colStock: string;
  colPrice: string;
  colVisibility: string;
  colActions: string;
  noMatchingProducts: string;
  optSugarLevel: string;
  optFoodAddOns: string;
  labelEnglishName: string;
  labelKhmerName: string;
  labelDescription: string;
  labelCategory: string;
  labelOptionsType: string;
  labelPrice: string;
  labelPromoPrice: string;
  labelStock: string;
  labelProductImage: string;
  labelPublishedToggle: string;
  createProduct: string;
  productModalSub: string;

  // Categories
  addCategory: string;
  editCategory: string;
  saveCategory: string;
  colName: string;
  colSlug: string;
  colIcon: string;
  colOrder: string;
  statusPublic: string;
  statusPrivate: string;
  catIconPresetTab: string;
  catIconCustomTab: string;
  catUploadIconLabel: string;
  catUploadIconHint: string;
  catUploadingIcon: string;
  catRemoveCustomIcon: string;
  catStatusHint: string;
  catPresetGrid: string;
  catPresetCup: string;
  catPresetCoffee: string;
  catPresetUtensils: string;

  // Add-Ons
  addAddOn: string;
  editAddOn: string;
  saveAddOn: string;
  colExtraPrice: string;
  labelExtraPrice: string;
  labelActiveToggle: string;
  statusActive: string;
  statusInactive: string;
  noAddOnsYet: string;
  labelProductAddOns: string;
  hintProductAddOns: string;
  noAddOnsForDish: string;
  addOnsSelectedCount: string;

  // Customize Section (Storefront + Admin)
  customizeSubtitle: string;
  customizeHeading: string;
  customizeCupSizesTitle: string;
  customizeSugarLevelsTitle: string;
  customizeToppingsTitle: string;
  customizeFreeLabel: string;
  customizeCupSizeLabel: string;
  customizeTabSizes: string;
  customizeTabSugar: string;
  customizeTabToppings: string;
  customizeShowOnHome: string;
  customizeHideOnHome: string;
  customizeHomeVisibilityTitle: string;
  customizeHomeVisibilityDesc: string;
  customizeAddSize: string;
  customizeEditSize: string;
  customizeSaveSize: string;
  customizeShortCode: string;
  customizeNoSizes: string;
  customizeAddSugar: string;
  customizeEditSugar: string;
  customizeSaveSugar: string;
  customizeLabelEn: string;
  customizeLabelKh: string;
  customizePercentage: string;
  customizeNoSugar: string;
  customizeTablesMissing: string;

  // Orders
  colCustomer: string;
  colOrderDetails: string;
  colNoteAddress: string;
  colStatus: string;
  orderPending: string;
  orderPreparing: string;
  orderCompleted: string;
  orderCancelled: string;

  // Banners
  addBanner: string;
  editBanner: string;
  saveBanner: string;
  createBanner: string;
  bannerSubtitleEn: string;
  bannerSubtitleKh: string;
  bannerTitleEn: string;
  bannerTitleKh: string;
  bannerActiveLabel: string;
  bannerSetActive: string;
  bannerSetActiveCheck: string;
  seasonalTitle: string;
  seasonalDesc: string;
  seasonalSteamLabel: string;
  seasonalSteamDesc: string;
  seasonalSteamOn: string;
  seasonalSteamOff: string;
  seasonalSaved: string;
  seasonalEffectNone: string;
  seasonalEffectGoldSparkles: string;
  seasonalEffectSnow: string;
  seasonalEffectRain: string;
  seasonalEffectPetals: string;
  seasonalEffectHearts: string;
  seasonalEffectFestive: string;

  // Settings
  shopNameLabel: string;
  copyrightLabel: string;
  logoLabel: string;
  navLinksLabel: string;
  addLink: string;
  footerContentHeading: string;
  overviewEnLabel: string;
  overviewKhLabel: string;
  locationEnLabel: string;
  locationKhLabel: string;
  contactEmailLabel: string;
  contactPhonesLabel: string;
  openingHoursLabel: string;
  telegramLinkLabel: string;
  messengerLinkLabel: string;
  saveSettings: string;

  // Migration
  migrationTitle: string;
  copySql: string;
  copied: string;
  downloadSql: string;

  // Auth Gate
  authSignInPrompt: string;
  authLoginDesc: string;
  authEmail: string;
  authEmailPlaceholder: string;
  authPassword: string;
  authPasswordPlaceholder: string;
  authShowPassword: string;
  authHidePassword: string;
  authSignInBtn: string;
  authSigningIn: string;
  authInvalidCredentials: string;
  authNotConfigured: string;
  authSignedInAs: string;
  authBackToStore: string;

  // A6 Invoice / Receipt
  invoiceTitle: string;
  invoicePreviewLabel: string;
  invoicePrintBtn: string;
  invoiceDownloadPdfBtn: string;
  invoiceGeneratingPdf: string;
  invoiceViewReceiptBtn: string;
  invoiceOpenTooltip: string;
  invoiceIdLabel: string;
  invoiceDateLabel: string;
  invoiceCustomerLabel: string;
  invoicePhoneLabel: string;
  invoiceAddressLabel: string;
  invoiceStatusLabel: string;
  invoiceColItem: string;
  invoiceColQty: string;
  invoiceColPrice: string;
  invoiceColSubtotal: string;
  invoiceNoteLabel: string;
  invoiceGrandTotal: string;
  invoiceKhrApprox: string;
  invoicePdfError: string;

  // Sales Reports
  reportPresetToday: string;
  reportPresetLast7: string;
  reportPresetThisMonth: string;
  reportPresetLastMonth: string;
  reportCustomRange: string;
  reportFromDate: string;
  reportToDate: string;
  reportExportExcel: string;
  reportTotalRevenue: string;
  reportTotalOrders: string;
  reportCompletedOrders: string;
  reportCancelledOrders: string;
  reportDailyBreakdownTitle: string;
  reportColDate: string;
  reportColTotalOrders: string;
  reportColValidOrders: string;
  reportColCancelledOrders: string;
  reportColItemsSold: string;
  reportColRevenue: string;
  reportGrandTotal: string;
  reportNoData: string;

  // Contact Page & Hero CTAs
  heroDefaultSubHeadline: string;
  heroDefaultDescription: string;
  heroDefaultPrimaryBtn: string;
  heroDefaultSecondaryBtn: string;
  contactHeroScript: string;
  contactHeroTitle: string;
  contactSectionTitle: string;
  openHoursTitle: string;
  monFriLabel: string;
  satSunLabel: string;
  viewMenuBtn: string;
  openInGoogleMaps: string;
  mapNotConfigured: string;
  getInTouchScript: string;
  getInTouchTitle: string;
  formNameLabel: string;
  formNamePlaceholder: string;
  formPhoneLabel: string;
  formPhonePlaceholder: string;
  formMessageLabel: string;
  formMessagePlaceholder: string;
  sendMessageBtn: string;
  sendingMessageBtn: string;
  messageSentSuccess: string;
  messageSentError: string;

  // Admin Get In Touch & Banner Extras
  gitTabSettings: string;
  gitTabMessages: string;
  gitBannerSection: string;
  gitBannerSectionDesc: string;
  gitContactSection: string;
  gitHoursSection: string;
  gitMapsSection: string;
  gitBannerSubHeadlineEn: string;
  gitBannerSubHeadlineKh: string;
  gitBannerDescEn: string;
  gitBannerDescKh: string;
  gitPrimaryBtnEn: string;
  gitPrimaryBtnKh: string;
  gitPrimaryBtnLink: string;
  gitSecondaryBtnEn: string;
  gitSecondaryBtnKh: string;
  gitSecondaryBtnLink: string;
  gitContactIntroEn: string;
  gitContactIntroKh: string;
  gitAddressEn: string;
  gitAddressKh: string;
  gitPaymentTitleEn: string;
  gitPaymentTitleKh: string;
  gitPaymentDescEn: string;
  gitPaymentDescKh: string;
  gitHoursMonFri: string;
  gitHoursSatSun: string;
  gitMapsUrlLabel: string;
  gitMapsEmbedUrlLabel: string;
  gitMapsEmbedHint: string;
  gitFormSubtitleEn: string;
  gitFormSubtitleKh: string;
  gitSavedSuccess: string;
  gitNoBannerHint: string;
  msgMarkRead: string;
  msgMarkUnread: string;
  msgUnread: string;
  msgRead: string;
  msgEmptyTitle: string;
  msgEmptyDesc: string;
  msgTableMissingWarning: string;

  // Real-Time Order Alerts
  alertSoundOn: string;
  alertSoundMuted: string;
  alertTestBtn: string;
  alertNewOrderReceived: string;
  alertTestToastLabel: string;
  alertViewOrdersBtn: string;
  alertNewMessageReceived: string;
  alertViewMessagesBtn: string;

  // Dedicated Messages Inbox
  msgFilterAll: string;
  msgFilterUnread: string;
  msgFilterRead: string;
  msgSearchPlaceholder: string;
  msgMarkAllRead: string;
  msgSelectPrompt: string;
  msgCallAction: string;
  msgTelegramAction: string;
  msgCopyPhone: string;
  msgCopied: string;
  msgDeleteBtn: string;
  msgDeleteConfirm: string;
  msgDeleteCancel: string;
  msgNoMatches: string;
}

export const translations: Record<Language, Translations> = {
  en: {
    navHome: 'HOME',
    navMenu: 'MENU',
    navContact: 'CONTACT',
    navAdmin: 'ADMIN',

    amazingDelicious: 'Amazing Delicious',
    categoryAll: 'ALL',
    sectionCoffeeDrink: 'COFFEE & DRINK',
    sectionFood: 'FOOD',
    defaultProductDesc: 'Crafted fresh daily at our coffee bar',
    noItemsInCategory: 'No menu items found in this category yet.',
    showAllItems: 'Show All Items',
    defaultHeroSubtitle: 'Welcome to',

    sugarLevel: 'SUGAR LEVEL',
    addOn: 'Add On',
    optionalNotePlaceholder: 'Optional note (e.g., less ice, no chili)',
    quantity: 'Quantity',
    quickOrder: 'QUICK ORDER',
    hideOrderForm: 'Hide Order Form',
    telegram: 'TELEGRAM',
    messenger: 'MESSENGER',
    contact: 'CONTACT',
    yourNamePlaceholder: 'Your Name or Your Table Number',
    phonePlaceholder: 'Phone Number',
    addressPlaceholder: 'Delivery Address (Optional)',
    total: 'Total',
    submitOrder: 'Submit Order',
    submitting: 'Submitting...',
    orderReceivedTitle: 'Order Received!',
    orderReceivedBody: 'Thank you, {name}. Our baristas are preparing your order.',
    orderIdLabel: 'Order ID',
    itemLabel: 'Item',
    sugarLabel: 'Sugar',
    backToMenu: 'Back to Menu',
    errorNameRequired: 'Please enter your name.',
    errorPhoneInvalid: 'Please enter a valid phone number.',
    errorSubmitOrder: 'Unable to submit order.',
    closeDialog: 'Close product dialog',

    footerOverview: 'OVERVIEW',
    footerContactInfo: 'CONTACT INFO',
    footerLocation: 'LOCATION',

    adminBrand: 'Crossing Coffee Admin',
    adminViewStorefront: 'View Storefront',
    adminSignOut: 'Sign Out',
    adminLoading: 'Loading admin console...',
    adminCancel: 'Cancel',
    adminSaveChanges: 'Save Changes',
    adminSaving: 'Saving...',
    adminSaved: 'Settings saved',
    adminDelete: 'Delete',
    adminEdit: 'Edit',

    tabOverview: 'Overview',
    tabProducts: 'Products',
    tabCategories: 'Categories',
    tabAddOns: 'Customize & Add-Ons',
    tabOrders: 'Orders',
    tabReports: 'Reports',
    tabBanners: 'Banners',
    tabGetInTouch: 'Get In Touch',
    tabMessages: 'Messages',
    tabSettings: 'Store Settings',
    tabMigration: 'Migration',

    subOverview: 'Monitor incoming quick orders, revenue, and menu catalog health.',
    subProducts: 'Manage coffee, drinks, food items, stock quantities, pricing, and options.',
    subCategories: 'Organize menu categories with English & Khmer names and display order.',
    subAddOns: 'Manage cup sizes, sugar levels, toppings/add-ons, and Home page visibility.',
    subOrders: 'Track customer orders, sugar levels, food add-ons, and fulfillment status.',
    subReports: 'Analyze daily sales, completed vs cancelled orders, and export Excel reports.',
    subBanners: 'Customize the storefront hero subtitle, title, description, buttons, and imagery.',
    subGetInTouch: 'Manage Contact page details, open hours, Google Maps, and banner CTAs.',
    subMessages: 'Read, search, and respond to customer inquiries from the Contact form.',
    subSettings: 'Edit shop name, logo, navbar links, footer content, and contact channels.',
    subMigration: 'Supabase SQL schema, RLS policies, and coffee-assets storage setup script.',

    kpiTotalOrders: 'Total Orders',
    kpiRevenue: 'Revenue',
    kpiTotalProducts: 'Total Products',
    kpiPendingOrders: 'Pending Orders',
    recentOrders: 'Recent Orders',
    viewAllOrders: 'View all orders',
    noOrdersYet: 'No orders yet.',

    addProduct: 'Add Product',
    editProduct: 'Edit Product',
    searchProductsPlaceholder: 'Search products by English or Khmer name...',
    allCategories: 'All Categories',
    statusAll: 'All',
    statusPublished: 'Published',
    statusUnpublished: 'Unpublished',
    colProduct: 'Product',
    colCategory: 'Category',
    colStock: 'Stock',
    colPrice: 'Price',
    colVisibility: 'Visibility',
    colActions: 'Actions',
    noMatchingProducts: 'No matching products found.',
    optSugarLevel: 'Sugar Level',
    optFoodAddOns: 'Food Add-ons',
    labelEnglishName: 'English Name',
    labelKhmerName: 'Khmer Name',
    labelDescription: 'Description',
    labelCategory: 'Category',
    labelOptionsType: 'Options Type',
    labelPrice: 'Price ($)',
    labelPromoPrice: 'Promotion Price ($)',
    labelStock: 'Stock Quantity',
    labelProductImage: 'Product Image',
    labelPublishedToggle: 'Published on Storefront',
    createProduct: 'Create Product',
    productModalSub: 'Configure English & Khmer names, category, pricing, and options.',

    addCategory: 'Add Category',
    editCategory: 'Edit Category',
    saveCategory: 'Save Category',
    colName: 'Name',
    colSlug: 'Slug',
    colIcon: 'Icon',
    colOrder: 'Order',
    statusPublic: 'Public',
    statusPrivate: 'Private',
    catIconPresetTab: 'Preset Icon',
    catIconCustomTab: 'Upload Custom Icon',
    catUploadIconLabel: 'Choose icon image',
    catUploadIconHint: 'PNG, SVG, WEBP, or JPG (max 2MB)',
    catUploadingIcon: 'Uploading icon...',
    catRemoveCustomIcon: 'Remove / Use Preset Icon',
    catStatusHint: 'Private categories are hidden from the storefront menu.',
    catPresetGrid: 'All Grid',
    catPresetCup: 'Iced Drink Cup',
    catPresetCoffee: 'Hot Coffee Cup',
    catPresetUtensils: 'Food Plate',

    addAddOn: 'Add Add-On',
    editAddOn: 'Edit Add-On',
    saveAddOn: 'Save Add-On',
    colExtraPrice: 'Extra Price',
    labelExtraPrice: 'Extra Price ($)',
    labelActiveToggle: 'Active on Storefront',
    statusActive: 'Active',
    statusInactive: 'Inactive',
    noAddOnsYet: 'No add-ons created yet.',
    labelProductAddOns: 'Available Add-Ons for this Dish',
    hintProductAddOns: 'Leave all unchecked to show every active add-on automatically.',
    noAddOnsForDish: 'No add-ons available right now.',
    addOnsSelectedCount: '{count} selected',

    customizeSubtitle: 'Customize',
    customizeHeading: 'Sizes, Sweetness & Add-Ons',
    customizeCupSizesTitle: 'Cup Sizes',
    customizeSugarLevelsTitle: 'SUGAR LEVELS',
    customizeToppingsTitle: 'TOPPINGS EXTRAS',
    customizeFreeLabel: 'Included',
    customizeCupSizeLabel: 'CUP SIZE',
    customizeTabSizes: 'Cup Sizes',
    customizeTabSugar: 'Sugar Levels',
    customizeTabToppings: 'Toppings / Add-Ons',
    customizeShowOnHome: 'Visible on Home',
    customizeHideOnHome: 'Hidden on Home',
    customizeHomeVisibilityTitle: 'Home Page Section Visibility',
    customizeHomeVisibilityDesc: 'Show or hide the "Customize: Sizes, Sweetness & Add-Ons" section above the footer.',
    customizeAddSize: 'Add Cup Size',
    customizeEditSize: 'Edit Cup Size',
    customizeSaveSize: 'Save Cup Size',
    customizeShortCode: 'Short Code',
    customizeNoSizes: 'No cup sizes created yet.',
    customizeAddSugar: 'Add Sugar Level',
    customizeEditSugar: 'Edit Sugar Level',
    customizeSaveSugar: 'Save Sugar Level',
    customizeLabelEn: 'Label (EN)',
    customizeLabelKh: 'Label (KM)',
    customizePercentage: 'Percentage',
    customizeNoSugar: 'No sugar levels created yet.',
    customizeTablesMissing: 'The cup_sizes / sugar_levels tables have not been created in Supabase yet. Showing default options until you run the SQL migration script from the Migration tab.',

    colCustomer: 'Customer',
    colOrderDetails: 'Order Details',
    colNoteAddress: 'Note / Address',
    colStatus: 'Status',
    orderPending: 'Pending',
    orderPreparing: 'Preparing',
    orderCompleted: 'Completed',
    orderCancelled: 'Cancelled',

    addBanner: 'Add Banner',
    editBanner: 'Edit Banner',
    saveBanner: 'Save Banner',
    createBanner: 'Create Banner',
    bannerSubtitleEn: 'Subtitle (EN)',
    bannerSubtitleKh: 'Subtitle (KM)',
    bannerTitleEn: 'Title (EN)',
    bannerTitleKh: 'Title (KM)',
    bannerActiveLabel: 'Active on Storefront',
    bannerSetActive: 'Set as Active Banner',
    bannerSetActiveCheck: 'Set as active hero banner',
    seasonalTitle: 'Seasonal Banner Effect',
    seasonalDesc: 'Choose a lightweight ambient particle effect for the live Hero Banner.',
    seasonalSteamLabel: 'Coffee Steam Loop',
    seasonalSteamDesc: 'Toggle warm rising steam wisps behind the headline.',
    seasonalSteamOn: 'Steam ON',
    seasonalSteamOff: 'Steam OFF',
    seasonalSaved: 'Saved to storefront',
    seasonalEffectNone: 'None (Clean)',
    seasonalEffectGoldSparkles: 'Gold Sparkles',
    seasonalEffectSnow: 'Snowfall',
    seasonalEffectRain: 'Gentle Rain',
    seasonalEffectPetals: 'Soft Petals',
    seasonalEffectHearts: 'Floating Hearts',
    seasonalEffectFestive: 'Festive Sparks',

    shopNameLabel: 'Shop Name',
    copyrightLabel: 'Copyright Text',
    logoLabel: 'Shop Circular Logo',
    navLinksLabel: 'Navbar Links',
    addLink: 'Add Link',
    footerContentHeading: 'Footer Content',
    overviewEnLabel: 'OVERVIEW Column (EN)',
    overviewKhLabel: 'OVERVIEW Column (KM)',
    locationEnLabel: 'LOCATION Column (EN)',
    locationKhLabel: 'LOCATION Column (KM)',
    contactEmailLabel: 'Contact Email',
    contactPhonesLabel: 'Contact Phones',
    openingHoursLabel: 'Opening Hours',
    telegramLinkLabel: 'Telegram Link',
    messengerLinkLabel: 'Messenger Link',
    saveSettings: 'Save Settings',

    migrationTitle: 'Supabase PostgreSQL & Storage Migration',
    copySql: 'Copy SQL',
    copied: 'Copied',
    downloadSql: 'Download .sql',

    authSignInPrompt: 'Sign in to manage your store',
    authLoginDesc: 'Sign in with your Supabase admin email and password to access the dashboard.',
    authEmail: 'Email',
    authEmailPlaceholder: 'admin@crossingcoffee.com',
    authPassword: 'Password',
    authPasswordPlaceholder: 'Enter your password',
    authShowPassword: 'Show password',
    authHidePassword: 'Hide password',
    authSignInBtn: 'Sign In',
    authSigningIn: 'Signing in...',
    authInvalidCredentials: 'Invalid email or password. Please try again.',
    authNotConfigured:
      'Supabase Authentication is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your project Secrets to sign in.',
    authSignedInAs: 'Signed in as',
    authBackToStore: 'Back to Storefront',

    invoiceTitle: 'RECEIPT / INVOICE',
    invoicePreviewLabel: 'A6 Receipt Preview (105 × 148 mm)',
    invoicePrintBtn: 'Print',
    invoiceDownloadPdfBtn: 'Download PDF',
    invoiceGeneratingPdf: 'Generating...',
    invoiceViewReceiptBtn: 'View / Download Receipt (A6)',
    invoiceOpenTooltip: 'View A6 Invoice / Receipt',
    invoiceIdLabel: 'Invoice',
    invoiceDateLabel: 'Date',
    invoiceCustomerLabel: 'Customer',
    invoicePhoneLabel: 'Phone',
    invoiceAddressLabel: 'Address',
    invoiceStatusLabel: 'Status',
    invoiceColItem: 'Item',
    invoiceColQty: 'Qty',
    invoiceColPrice: 'Price',
    invoiceColSubtotal: 'Total',
    invoiceNoteLabel: 'Note',
    invoiceGrandTotal: 'GRAND TOTAL',
    invoiceKhrApprox: 'Approx. KHR',
    invoicePdfError: 'Could not generate PDF. Please try Print instead.',

    reportPresetToday: 'Today',
    reportPresetLast7: 'Last 7 Days',
    reportPresetThisMonth: 'This Month',
    reportPresetLastMonth: 'Last Month',
    reportCustomRange: 'Custom Date Range',
    reportFromDate: 'From Date',
    reportToDate: 'To Date',
    reportExportExcel: 'Export Excel (.xlsx)',
    reportTotalRevenue: 'Total Revenue',
    reportTotalOrders: 'Total Orders',
    reportCompletedOrders: 'Completed Orders',
    reportCancelledOrders: 'Cancelled Orders',
    reportDailyBreakdownTitle: 'Daily Sales Breakdown',
    reportColDate: 'Date',
    reportColTotalOrders: 'Total Orders',
    reportColValidOrders: 'Completed / Valid',
    reportColCancelledOrders: 'Cancelled',
    reportColItemsSold: 'Items Sold',
    reportColRevenue: 'Daily Revenue ($)',
    reportGrandTotal: 'GRAND TOTAL',
    reportNoData: 'No orders found for the selected date range.',

    heroDefaultSubHeadline: 'Speciality Fine Coffee',
    heroDefaultDescription:
      'Sip into bliss with our handcrafted specialty brews. Check our live café menu, sizes, and toppings before you visit Crossing Coffee in Phnom Penh, Cambodia.',
    heroDefaultPrimaryBtn: 'EXPLORE OUR MENU',
    heroDefaultSecondaryBtn: 'HOURS & LOCATION',
    contactHeroScript: 'Get In',
    contactHeroTitle: 'CONTACT',
    contactSectionTitle: 'CONTACT',
    openHoursTitle: 'OPEN HOURS',
    monFriLabel: 'MON - FRI',
    satSunLabel: 'SAT - SUN',
    viewMenuBtn: 'VIEW MENU',
    openInGoogleMaps: 'OPEN IN GOOGLE MAPS',
    mapNotConfigured: 'Google Maps embed URL is not configured yet.',
    getInTouchScript: 'Get',
    getInTouchTitle: 'IN TOUCH',
    formNameLabel: 'YOUR NAME',
    formNamePlaceholder: 'John Smith',
    formPhoneLabel: 'YOUR PHONE NUMBER',
    formPhonePlaceholder: '+855 (0) 12 345 678',
    formMessageLabel: 'MESSAGE',
    formMessagePlaceholder: "Tell us what you're looking for...",
    sendMessageBtn: 'SEND MESSAGE',
    sendingMessageBtn: 'SENDING...',
    messageSentSuccess: 'Thank you! Your message has been sent. We will get back to you soon.',
    messageSentError: 'Unable to send message. Please try again.',

    gitTabSettings: 'Page & Location Settings',
    gitTabMessages: 'Customer Messages',
    gitBannerSection: 'Hero Banner Description & Action Buttons',
    gitBannerSectionDesc: 'Edit the sub-headline, short paragraph, and two CTA buttons shown on the home page hero banner.',
    gitContactSection: 'Contact & In-Store Payment Info',
    gitHoursSection: 'Open Hours',
    gitMapsSection: 'Google Maps & Form Subtitle',
    gitBannerSubHeadlineEn: 'Sub-Headline (EN)',
    gitBannerSubHeadlineKh: 'Sub-Headline (KM)',
    gitBannerDescEn: 'Short Description (EN)',
    gitBannerDescKh: 'Short Description (KM)',
    gitPrimaryBtnEn: 'Primary Gold Button Label (EN)',
    gitPrimaryBtnKh: 'Primary Gold Button Label (KM)',
    gitPrimaryBtnLink: 'Primary Button Link / Anchor',
    gitSecondaryBtnEn: 'Secondary Outline Button Label (EN)',
    gitSecondaryBtnKh: 'Secondary Outline Button Label (KM)',
    gitSecondaryBtnLink: 'Secondary Button Link / Route',
    gitContactIntroEn: 'Contact Intro Paragraph (EN)',
    gitContactIntroKh: 'Contact Intro Paragraph (KM)',
    gitAddressEn: 'Shop Address (EN)',
    gitAddressKh: 'Shop Address (KM)',
    gitPaymentTitleEn: 'Payment Option Title (EN)',
    gitPaymentTitleKh: 'Payment Option Title (KM)',
    gitPaymentDescEn: 'Payment Option Description (EN)',
    gitPaymentDescKh: 'Payment Option Description (KM)',
    gitHoursMonFri: 'MON - FRI Hours',
    gitHoursSatSun: 'SAT - SUN Hours',
    gitMapsUrlLabel: 'Google Maps Direct Link URL',
    gitMapsEmbedUrlLabel: 'Google Maps Embed iframe URL',
    gitMapsEmbedHint: 'Paste the src URL from Google Maps → Share → Embed a map.',
    gitFormSubtitleEn: 'Inquiry Form Subtitle (EN)',
    gitFormSubtitleKh: 'Inquiry Form Subtitle (KM)',
    gitSavedSuccess: 'Page & location settings saved successfully.',
    gitNoBannerHint: 'No active banner found yet. Saving will create a default active banner.',
    msgMarkRead: 'Mark as Read',
    msgMarkUnread: 'Mark Unread',
    msgUnread: 'New',
    msgRead: 'Read',
    msgEmptyTitle: 'No customer messages yet',
    msgEmptyDesc: 'Messages submitted from the Contact / Get In Touch form will appear here.',
    msgTableMissingWarning:
      'The contact_messages table has not been created in Supabase yet. Run the SQL migration script from the Migration tab to enable saving and viewing customer messages.',

    alertSoundOn: 'Sound ON',
    alertSoundMuted: 'Muted',
    alertTestBtn: 'Test Alert',
    alertNewOrderReceived: 'New Order Received',
    alertTestToastLabel: 'Test Alert Preview',
    alertViewOrdersBtn: 'View Orders',
    alertNewMessageReceived: 'New Customer Message',
    alertViewMessagesBtn: 'View Messages',

    msgFilterAll: 'All',
    msgFilterUnread: 'Unread',
    msgFilterRead: 'Read',
    msgSearchPlaceholder: 'Search by name, phone, or message...',
    msgMarkAllRead: 'Mark All as Read',
    msgSelectPrompt: 'Select a message to view full details.',
    msgCallAction: 'Call',
    msgTelegramAction: 'Telegram',
    msgCopyPhone: 'Copy Phone',
    msgCopied: 'Copied!',
    msgDeleteBtn: 'Delete Message',
    msgDeleteConfirm: 'Confirm Delete',
    msgDeleteCancel: 'Cancel',
    msgNoMatches: 'No messages match your search or filter.',
  },
  km: {
    navHome: 'ទំព័រដើម',
    navMenu: 'ម៉ឺនុយ',
    navContact: 'ទំនាក់ទំនង',
    navAdmin: 'គ្រប់គ្រង',

    amazingDelicious: 'រសជាតិឈ្ងុយឆ្ងាញ់ពិសេស',
    categoryAll: 'ទាំងអស់',
    sectionCoffeeDrink: 'កាហ្វេ និងភេសជ្ជៈ',
    sectionFood: 'អាហារ',
    defaultProductDesc: 'ផលិតស្រស់ៗរៀងរាល់ថ្ងៃនៅបារកាហ្វេរបស់យើង',
    noItemsInCategory: 'មិនទាន់មានមុខទំនិញក្នុងប្រភេទនេះនៅឡើយទេ។',
    showAllItems: 'បង្ហាញទាំងអស់',
    defaultHeroSubtitle: 'សូមស្វាគមន៍មកកាន់',

    sugarLevel: 'កម្រិតជាតិស្ករ',
    addOn: 'បន្ថែម',
    optionalNotePlaceholder: 'ចំណាំ (ឧ. ទឹកកកតិច មិនហឹរ)',
    quantity: 'ចំនួន',
    quickOrder: 'កម្ម៉ង់រហ័ស',
    hideOrderForm: 'លាក់ទម្រង់កម្ម៉ង់',
    telegram: 'តេឡេក្រាម',
    messenger: 'មេសេនជ័រ',
    contact: 'ទំនាក់ទំនង',
    yourNamePlaceholder: 'ឈ្មោះរបស់អ្នក ឬ លេខតុ',
    phonePlaceholder: 'លេខទូរស័ព្ទ',
    addressPlaceholder: 'អាសយដ្ឋាន',
    total: 'សរុប',
    submitOrder: 'បញ្ជាក់ការកម្ម៉ង់',
    submitting: 'កំពុងបញ្ជូន...',
    orderReceivedTitle: 'ទទួលបានការកម្ម៉ង់!',
    orderReceivedBody: 'សូមអរគុណ {name}។ ក្រុមការងារកំពុងរៀបចំការកម្ម៉ង់របស់អ្នក។',
    orderIdLabel: 'លេខកម្ម៉ង់',
    itemLabel: 'មុខទំនិញ',
    sugarLabel: 'កម្រិតស្ករ',
    backToMenu: 'ត្រឡប់ទៅម៉ឺនុយ',
    errorNameRequired: 'សូមបញ្ចូលឈ្មោះរបស់អ្នក។',
    errorPhoneInvalid: 'សូមបញ្ចូលលេខទូរស័ព្ទឱ្យបានត្រឹមត្រូវ។',
    errorSubmitOrder: 'មិនអាចបញ្ជូនការកម្ម៉ង់បានទេ។',
    closeDialog: 'បិទផ្ទាំង',

    footerOverview: 'អំពីហាង',
    footerContactInfo: 'ព័ត៌មានទំនាក់ទំនង',
    footerLocation: 'ទីតាំង',

    adminBrand: 'គ្រប់គ្រង Crossing Coffee',
    adminViewStorefront: 'មើលគេហទំព័រហាង',
    adminSignOut: 'ចាកចេញ',
    adminLoading: 'កំពុងផ្ទុកផ្ទាំងគ្រប់គ្រង...',
    adminCancel: 'បោះបង់',
    adminSaveChanges: 'រក្សាទុកការផ្លាស់ប្តូរ',
    adminSaving: 'កំពុងរក្សាទុក...',
    adminSaved: 'បានរក្សាទុកការកំណត់',
    adminDelete: 'លុប',
    adminEdit: 'កែប្រែ',

    tabOverview: 'ទិដ្ឋភាពទូទៅ',
    tabProducts: 'ផលិតផល',
    tabCategories: 'ប្រភេទទំនិញ',
    tabAddOns: 'ទំហំ ស្ករ និងគ្រឿងបន្ថែម',
    tabOrders: 'ការកម្ម៉ង់',
    tabReports: 'របាយការណ៍លក់',
    tabBanners: 'បដាផ្សព្វផ្សាយ',
    tabGetInTouch: 'ទំនាក់ទំនង',
    tabMessages: 'សារអតិថិជន',
    tabSettings: 'ការកំណត់ហាង',
    tabMigration: 'មូលដ្ឋានទិន្នន័យ',

    subOverview: 'តាមដានការកម្ម៉ង់រហ័ស ចំណូល និងស្ថានភាពម៉ឺនុយទំនិញ។',
    subProducts: 'គ្រប់គ្រងកាហ្វេ ភេសជ្ជៈ អាហារ ស្តុក តម្លៃ និងជម្រើសបន្ថែម។',
    subCategories: 'រៀបចំប្រភេទទំនិញជាភាសាអង់គ្លេស និងភាសាខ្មែរ។',
    subAddOns: 'គ្រប់គ្រងទំហំកែវ កម្រិតស្ករ គ្រឿងបន្ថែម និងការបង្ហាញលើទំព័រដើម។',
    subOrders: 'តាមដានការកម្ម៉ង់អតិថិជន កម្រិតស្ករ គ្រឿងបន្ថែម និងស្ថានភាព។',
    subReports: 'វិភាគការលក់ប្រចាំថ្ងៃ ការកម្ម៉ង់ជោគជ័យ ឬបោះបង់ និងទាញយក Excel។',
    subBanners: 'កែសម្រួលចំណងជើង ការពិពណ៌នា ប៊ូតុង និងរូបភាពផ្ទៃខាងក្រោយ។',
    subGetInTouch: 'គ្រប់គ្រងទំព័រទំនាក់ទំនង ម៉ោងបើក Google Maps និងប៊ូតុងបដា។',
    subMessages: 'អាន ស្វែងរក និងឆ្លើយតបសារអតិថិជនពីទម្រង់ទំនាក់ទំនង។',
    subSettings: 'កែប្រែឈ្មោះហាង ឡូហ្គោ តំណភ្ជាប់ និងព័ត៌មានទំនាក់ទំនង។',
    subMigration: 'ស្គ្រីប Supabase SQL និងការកំណត់កន្លែងផ្ទុករូបភាព។',

    kpiTotalOrders: 'ការកម្ម៉ង់សរុប',
    kpiRevenue: 'ចំណូលសរុប',
    kpiTotalProducts: 'ផលិតផលសរុប',
    kpiPendingOrders: 'កំពុងរង់ចាំ',
    recentOrders: 'ការកម្ម៉ង់ថ្មីៗ',
    viewAllOrders: 'មើលការកម្ម៉ង់ទាំងអស់',
    noOrdersYet: 'មិនទាន់មានការកម្ម៉ង់នៅឡើយទេ។',

    addProduct: 'បន្ថែមផលិតផល',
    editProduct: 'កែប្រែផលិតផល',
    searchProductsPlaceholder: 'ស្វែងរកតាមឈ្មោះអង់គ្លេស ឬខ្មែរ...',
    allCategories: 'គ្រប់ប្រភេទ',
    statusAll: 'ទាំងអស់',
    statusPublished: 'បានបង្ហាញ',
    statusUnpublished: 'បានលាក់',
    colProduct: 'ផលិតផល',
    colCategory: 'ប្រភេទ',
    colStock: 'ស្តុក',
    colPrice: 'តម្លៃ',
    colVisibility: 'ស្ថានភាព',
    colActions: 'សកម្មភាព',
    noMatchingProducts: 'រកមិនឃើញផលិតផលដែលត្រូវគ្នាទេ។',
    optSugarLevel: 'កម្រិតជាតិស្ករ',
    optFoodAddOns: 'គ្រឿងបន្ថែមអាហារ',
    labelEnglishName: 'ឈ្មោះអង់គ្លេស',
    labelKhmerName: 'ឈ្មោះខ្មែរ',
    labelDescription: 'ការពិពណ៌នា',
    labelCategory: 'ប្រភេទ',
    labelOptionsType: 'ប្រភេទជម្រើស',
    labelPrice: 'តម្លៃ ($)',
    labelPromoPrice: 'តម្លៃប្រូម៉ូសិន ($)',
    labelStock: 'ចំនួនស្តុក',
    labelProductImage: 'រូបភាពផលិតផល',
    labelPublishedToggle: 'បង្ហាញនៅលើគេហទំព័រហាង',
    createProduct: 'បង្កើតផលិតផល',
    productModalSub: 'កំណត់ឈ្មោះអង់គ្លេស និងខ្មែរ ប្រភេទ តម្លៃ និងជម្រើស។',

    addCategory: 'បន្ថែមប្រភេទ',
    editCategory: 'កែប្រែប្រភេទ',
    saveCategory: 'រក្សាទុកប្រភេទ',
    colName: 'ឈ្មោះ',
    colSlug: 'Slug',
    colIcon: 'រូបតំណាង',
    colOrder: 'លំដាប់',
    statusPublic: 'សាធារណៈ',
    statusPrivate: 'ឯកជន / លាក់',
    catIconPresetTab: 'រូបតំណាងស្រាប់',
    catIconCustomTab: 'បង្ហោះរូបតំណាងផ្ទាល់ខ្លួន',
    catUploadIconLabel: 'ជ្រើសរើសរូបតំណាង',
    catUploadIconHint: 'PNG, SVG, WEBP ឬ JPG (អតិបរមា 2MB)',
    catUploadingIcon: 'កំពុងបង្ហោះរូបតំណាង...',
    catRemoveCustomIcon: 'លុប / ប្រើរូបតំណាងស្រាប់',
    catStatusHint: 'ប្រភេទឯកជននឹងត្រូវលាក់ពីគេហទំព័រហាង។',
    catPresetGrid: 'ក្រឡាទាំងអស់',
    catPresetCup: 'កែវភេសជ្ជៈត្រជាក់',
    catPresetCoffee: 'កែវកាហ្វេក្តៅ',
    catPresetUtensils: 'ចានអាហារ',

    addAddOn: 'បន្ថែមគ្រឿងបន្ថែម',
    editAddOn: 'កែប្រែគ្រឿងបន្ថែម',
    saveAddOn: 'រក្សាទុកគ្រឿងបន្ថែម',
    colExtraPrice: 'តម្លៃបន្ថែម',
    labelExtraPrice: 'តម្លៃបន្ថែម ($)',
    labelActiveToggle: 'បង្ហាញលើគេហទំព័រហាង',
    statusActive: 'សកម្ម',
    statusInactive: 'អសកម្ម',
    noAddOnsYet: 'មិនទាន់មានគ្រឿងបន្ថែមនៅឡើយទេ។',
    labelProductAddOns: 'គ្រឿងបន្ថែមសម្រាប់ម្ហូបនេះ',
    hintProductAddOns: 'ទុកទទេទាំងអស់ ដើម្បីបង្ហាញគ្រឿងបន្ថែមសកម្មទាំងអស់ដោយស្វ័យប្រវត្តិ។',
    noAddOnsForDish: 'មិនមានគ្រឿងបន្ថែមសម្រាប់ជ្រើសរើសទេ។',
    addOnsSelectedCount: 'បានជ្រើស {count}',

    customizeSubtitle: 'ប្ដូរតាមចំណូលចិត្ត',
    customizeHeading: 'ទំហំ កម្រិតស្ករ និងគ្រឿងបន្ថែម',
    customizeCupSizesTitle: 'ទំហំកែវ',
    customizeSugarLevelsTitle: 'កម្រិតស្ករ',
    customizeToppingsTitle: 'គ្រឿងបន្ថែម',
    customizeFreeLabel: 'រួមបញ្ចូល',
    customizeCupSizeLabel: 'ទំហំកែវ',
    customizeTabSizes: 'ទំហំកែវ',
    customizeTabSugar: 'កម្រិតស្ករ',
    customizeTabToppings: 'គ្រឿងបន្ថែម',
    customizeShowOnHome: 'បង្ហាញលើទំព័រដើម',
    customizeHideOnHome: 'លាក់ពីទំព័រដើម',
    customizeHomeVisibilityTitle: 'ការបង្ហាញលើទំព័រដើម',
    customizeHomeVisibilityDesc: 'បង្ហាញ ឬលាក់ផ្នែក "ទំហំ កម្រិតស្ករ និងគ្រឿងបន្ថែម" នៅខាងលើផ្នែកខាងក្រោម។',
    customizeAddSize: 'បន្ថែមទំហំកែវ',
    customizeEditSize: 'កែប្រែទំហំកែវ',
    customizeSaveSize: 'រក្សាទុកទំហំកែវ',
    customizeShortCode: 'អក្សរកាត់',
    customizeNoSizes: 'មិនទាន់មានទំហំកែវនៅឡើយទេ។',
    customizeAddSugar: 'បន្ថែមកម្រិតស្ករ',
    customizeEditSugar: 'កែប្រែកម្រិតស្ករ',
    customizeSaveSugar: 'រក្សាទុកកម្រិតស្ករ',
    customizeLabelEn: 'ឈ្មោះ (EN)',
    customizeLabelKh: 'ឈ្មោះ (KM)',
    customizePercentage: 'ភាគរយ',
    customizeNoSugar: 'មិនទាន់មានកម្រិតស្ករនៅឡើយទេ។',
    customizeTablesMissing: 'តារាង cup_sizes / sugar_levels មិនទាន់ត្រូវបានបង្កើតនៅក្នុង Supabase ទេ។ កំពុងបង្ហាញជម្រើសលំនាំដើម រហូតដល់អ្នកដំណើរការស្គ្រីប SQL ពីផ្ទាំងមូលដ្ឋានទិន្នន័យ។',

    colCustomer: 'អតិថិជន',
    colOrderDetails: 'ព័ត៌មានកម្ម៉ង់',
    colNoteAddress: 'ចំណាំ / អាសយដ្ឋាន',
    colStatus: 'ស្ថានភាព',
    orderPending: 'កំពុងរង់ចាំ',
    orderPreparing: 'កំពុងរៀបចំ',
    orderCompleted: 'រួចរាល់',
    orderCancelled: 'បានបោះបង់',

    addBanner: 'បន្ថែមបដា',
    editBanner: 'កែប្រែបដា',
    saveBanner: 'រក្សាទុកបដា',
    createBanner: 'បង្កើតបដា',
    bannerSubtitleEn: 'ចំណងជើងរង (EN)',
    bannerSubtitleKh: 'ចំណងជើងរង (KM)',
    bannerTitleEn: 'ចំណងជើង (EN)',
    bannerTitleKh: 'ចំណងជើង (KM)',
    bannerActiveLabel: 'កំពុងបង្ហាញលើគេហទំព័រ',
    bannerSetActive: 'កំណត់ជាបដាសកម្ម',
    bannerSetActiveCheck: 'កំណត់ជាបដាធំលើទំព័រដើម',
    seasonalTitle: 'Effect តាមរដូវកាល',
    seasonalDesc: 'ជ្រើសរើស Effect ស្រាលៗសម្រាប់ផ្ទៃបដាទំព័រដើម។',
    seasonalSteamLabel: 'ផ្សែងកាហ្វេ',
    seasonalSteamDesc: 'បើក ឬបិទផ្សែងកាហ្វេក្តៅហុយឡើងនៅខាងក្រោយអត្ថបទ។',
    seasonalSteamOn: 'បើកផ្សែង',
    seasonalSteamOff: 'បិទផ្សែង',
    seasonalSaved: 'បានរក្សាទុក',
    seasonalEffectNone: 'គ្មាន (ស្អាត)',
    seasonalEffectGoldSparkles: 'ពន្លឺមាស',
    seasonalEffectSnow: 'ព្រិលធ្លាក់',
    seasonalEffectRain: 'ភ្លៀងធ្លាក់ស្រាល',
    seasonalEffectPetals: 'ផ្កាធ្លាក់',
    seasonalEffectHearts: 'បេះដូង',
    seasonalEffectFestive: 'ពិធីបុណ្យ',

    shopNameLabel: 'ឈ្មោះហាង',
    copyrightLabel: 'អត្ថបទរក្សាសិទ្ធិ',
    logoLabel: 'ឡូហ្គោហាង',
    navLinksLabel: 'តំណភ្ជាប់របារខាងលើ',
    addLink: 'បន្ថែមតំណ',
    footerContentHeading: 'ព័ត៌មានផ្នែកខាងក្រោម',
    overviewEnLabel: 'អំពីហាង (EN)',
    overviewKhLabel: 'អំពីហាង (KM)',
    locationEnLabel: 'ទីតាំង (EN)',
    locationKhLabel: 'ទីតាំង (KM)',
    contactEmailLabel: 'អ៊ីមែលទំនាក់ទំនង',
    contactPhonesLabel: 'លេខទូរស័ព្ទទំនាក់ទំនង',
    openingHoursLabel: 'ម៉ោងបើកហាង',
    telegramLinkLabel: 'តំណ Telegram',
    messengerLinkLabel: 'តំណ Messenger',
    saveSettings: 'រក្សាទុកការកំណត់',

    migrationTitle: 'Supabase PostgreSQL & Storage Migration',
    copySql: 'ចម្លង SQL',
    copied: 'បានចម្លង',
    downloadSql: 'ទាញយក .sql',

    authSignInPrompt: 'ចូលប្រើដើម្បីគ្រប់គ្រងហាងរបស់អ្នក',
    authLoginDesc: 'ចូលប្រើដោយប្រើអ៊ីមែល និងពាក្យសម្ងាត់អ្នកគ្រប់គ្រង Supabase របស់អ្នក។',
    authEmail: 'អ៊ីមែល',
    authEmailPlaceholder: 'admin@crossingcoffee.com',
    authPassword: 'ពាក្យសម្ងាត់',
    authPasswordPlaceholder: 'បញ្ចូលពាក្យសម្ងាត់របស់អ្នក',
    authShowPassword: 'បង្ហាញពាក្យសម្ងាត់',
    authHidePassword: 'លាក់ពាក្យសម្ងាត់',
    authSignInBtn: 'ចូលប្រើ',
    authSigningIn: 'កំពុងចូលប្រើ...',
    authInvalidCredentials: 'អ៊ីមែល ឬពាក្យសម្ងាត់មិនត្រឹមត្រូវទេ។ សូមព្យាយាមម្តងទៀត។',
    authNotConfigured:
      'មិនទាន់បានកំណត់ Supabase Authentication នៅឡើយទេ។ សូមបន្ថែម VITE_SUPABASE_URL និង VITE_SUPABASE_ANON_KEY នៅក្នុង Secrets ដើម្បីចូលប្រើ។',
    authSignedInAs: 'បានចូលជា',
    authBackToStore: 'ត្រឡប់ទៅហាង',

    invoiceTitle: 'វិក្កយបត្រ / RECEIPT',
    invoicePreviewLabel: 'មើលវិក្កយបត្រ A6 (105 × 148 mm)',
    invoicePrintBtn: 'បោះពុម្ព',
    invoiceDownloadPdfBtn: 'ទាញយក PDF',
    invoiceGeneratingPdf: 'កំពុងបង្កើត...',
    invoiceViewReceiptBtn: 'មើល / ទាញយកវិក្កយបត្រ (A6)',
    invoiceOpenTooltip: 'មើលវិក្កយបត្រ A6',
    invoiceIdLabel: 'លេខវិក្កយបត្រ',
    invoiceDateLabel: 'កាលបរិច្ឆេទ',
    invoiceCustomerLabel: 'អតិថិជន',
    invoicePhoneLabel: 'ទូរស័ព្ទ',
    invoiceAddressLabel: 'អាសយដ្ឋាន',
    invoiceStatusLabel: 'ស្ថានភាព',
    invoiceColItem: 'មុខទំនិញ',
    invoiceColQty: 'ចំនួន',
    invoiceColPrice: 'តម្លៃ',
    invoiceColSubtotal: 'សរុប',
    invoiceNoteLabel: 'ចំណាំ',
    invoiceGrandTotal: 'សរុបរួម',
    invoiceKhrApprox: 'ប្រហែលជាប្រាក់រៀល',
    invoicePdfError: 'មិនអាចបង្កើតឯកសារ PDF បានទេ។ សូមសាកល្បងបោះពុម្ព។',

    reportPresetToday: 'ថ្ងៃនេះ',
    reportPresetLast7: '៧ ថ្ងៃចុងក្រោយ',
    reportPresetThisMonth: 'ខែនេះ',
    reportPresetLastMonth: 'ខែមុន',
    reportCustomRange: 'ជ្រើសរើសកាលបរិច្ឆេទ',
    reportFromDate: 'ចាប់ពីថ្ងៃទី',
    reportToDate: 'ដល់ថ្ងៃទី',
    reportExportExcel: 'ទាញយក Excel',
    reportTotalRevenue: 'ចំណូលសរុប',
    reportTotalOrders: 'ការកម្ម៉ង់សរុប',
    reportCompletedOrders: 'ការកម្ម៉ង់ជោគជ័យ',
    reportCancelledOrders: 'ការកម្ម៉ង់ដែលបានបោះបង់',
    reportDailyBreakdownTitle: 'តារាងសរុបប្រចាំថ្ងៃ',
    reportColDate: 'កាលបរិច្ឆេទ',
    reportColTotalOrders: 'ចំនួនភ្ញៀវកម្ម៉ង់សរុប',
    reportColValidOrders: 'កម្ម៉ង់ជោគជ័យ',
    reportColCancelledOrders: 'បោះបង់ការកម្ម៉ង់',
    reportColItemsSold: 'ចំនួនមុខទំនិញលក់បាន',
    reportColRevenue: 'ចំណូលសរុបប្រចាំថ្ងៃ ($)',
    reportGrandTotal: 'សរុបរួម',
    reportNoData: 'មិនមានការកម្ម៉ង់នៅក្នុងចន្លោះកាលបរិច្ឆេទនេះទេ។',

    heroDefaultSubHeadline: 'កាហ្វេពិសេសគុណភាពខ្ពស់',
    heroDefaultDescription:
      'រីករាយជាមួយកាហ្វេឆុងដោយដៃដ៏ឈ្ងុយឆ្ងាញ់របស់យើង។ ពិនិត្យមើលម៉ឺនុយ ទំហំ និងគ្រឿងបន្ថែមផ្ទាល់មុនពេលអញ្ជើញមកកាន់ Crossing Coffee នៅភ្នំពេញ។',
    heroDefaultPrimaryBtn: 'មើលម៉ឺនុយរបស់យើង',
    heroDefaultSecondaryBtn: 'ម៉ោងបើក និងទីតាំង',
    contactHeroScript: 'Get In',
    contactHeroTitle: 'ទំនាក់ទំនង',
    contactSectionTitle: 'ទំនាក់ទំនង',
    openHoursTitle: 'ម៉ោងបើកហាង',
    monFriLabel: 'ច័ន្ទ - សុក្រ',
    satSunLabel: 'សៅរ៍ - អាទិត្យ',
    viewMenuBtn: 'មើលម៉ឺនុយ',
    openInGoogleMaps: 'បើកក្នុង GOOGLE MAPS',
    mapNotConfigured: 'មិនទាន់បានកំណត់តំណផែនទី Google Maps នៅឡើយទេ។',
    getInTouchScript: 'Get',
    getInTouchTitle: 'IN TOUCH',
    formNameLabel: 'ឈ្មោះរបស់អ្នក',
    formNamePlaceholder: 'ឈ្មោះពេញ',
    formPhoneLabel: 'លេខទូរស័ព្ទរបស់អ្នក',
    formPhonePlaceholder: '+855 (0) 12 345 678',
    formMessageLabel: 'សារ',
    formMessagePlaceholder: 'សូមសរសេរសំណួរ ឬសំណូមពររបស់អ្នក...',
    sendMessageBtn: 'ផ្ញើសារ',
    sendingMessageBtn: 'កំពុងផ្ញើ...',
    messageSentSuccess: 'សូមអរគុណ! សាររបស់អ្នកត្រូវបានផ្ញើដោយជោគជ័យ។',
    messageSentError: 'មិនអាចផ្ញើសារបានទេ។ សូមព្យាយាមម្តងទៀត។',

    gitTabSettings: 'ការកំណត់ទំព័រ និងទីតាំង',
    gitTabMessages: 'សារអតិថិជន',
    gitBannerSection: 'ការពិពណ៌នាបដា និងប៊ូតុងសកម្មភាព',
    gitBannerSectionDesc: 'កែសម្រួលចំណងជើងរង ការពិពណ៌នាខ្លី និងប៊ូតុងទាំងពីរនៅលើបដាទំព័រដើម។',
    gitContactSection: 'ព័ត៌មានទំនាក់ទំនង និងការទូទាត់',
    gitHoursSection: 'ម៉ោងបើកហាង',
    gitMapsSection: 'ផែនទី Google Maps និងអត្ថបទទម្រង់សារ',
    gitBannerSubHeadlineEn: 'ចំណងជើងរងបដា (EN)',
    gitBannerSubHeadlineKh: 'ចំណងជើងរងបដា (KM)',
    gitBannerDescEn: 'ការពិពណ៌នាខ្លី (EN)',
    gitBannerDescKh: 'ការពិពណ៌នាខ្លី (KM)',
    gitPrimaryBtnEn: 'អត្ថបទប៊ូតុងមាសទី១ (EN)',
    gitPrimaryBtnKh: 'អត្ថបទប៊ូតុងមាសទី១ (KM)',
    gitPrimaryBtnLink: 'តំណភ្ជាប់ប៊ូតុងទី១',
    gitSecondaryBtnEn: 'អត្ថបទប៊ូតុងទី២ (EN)',
    gitSecondaryBtnKh: 'អត្ថបទប៊ូតុងទី២ (KM)',
    gitSecondaryBtnLink: 'តំណភ្ជាប់ប៊ូតុងទី២',
    gitContactIntroEn: 'អត្ថបទណែនាំទំនាក់ទំនង (EN)',
    gitContactIntroKh: 'អត្ថបទណែនាំទំនាក់ទំនង (KM)',
    gitAddressEn: 'អាសយដ្ឋានហាង (EN)',
    gitAddressKh: 'អាសយដ្ឋានហាង (KM)',
    gitPaymentTitleEn: 'ចំណងជើងការទូទាត់ (EN)',
    gitPaymentTitleKh: 'ចំណងជើងការទូទាត់ (KM)',
    gitPaymentDescEn: 'ការពិពណ៌នាការទូទាត់ (EN)',
    gitPaymentDescKh: 'ការពិពណ៌នាការទូទាត់ (KM)',
    gitHoursMonFri: 'ម៉ោង ច័ន្ទ - សុក្រ',
    gitHoursSatSun: 'ម៉ោង សៅរ៍ - អាទិត្យ',
    gitMapsUrlLabel: 'តំណភ្ជាប់ Google Maps ផ្ទាល់',
    gitMapsEmbedUrlLabel: 'តំណ Embed iframe របស់ Google Maps',
    gitMapsEmbedHint: 'ចម្លង src URL ពី Google Maps → Share → Embed a map។',
    gitFormSubtitleEn: 'ចំណងជើងរងទម្រង់សារ (EN)',
    gitFormSubtitleKh: 'ចំណងជើងរងទម្រង់សារ (KM)',
    gitSavedSuccess: 'បានរក្សាទុកការកំណត់ទំព័រ និងទីតាំងដោយជោគជ័យ។',
    gitNoBannerHint: 'មិនទាន់មានបដាសកម្មទេ។ ការរក្សាទុកនឹងបង្កើតបដាថ្មីមួយ។',
    msgMarkRead: 'សម្គាល់ថាបានអាន',
    msgMarkUnread: 'សម្គាល់ថាមិនទាន់អាន',
    msgUnread: 'ថ្មី',
    msgRead: 'បានអាន',
    msgEmptyTitle: 'មិនទាន់មានសារអតិថិជនទេ',
    msgEmptyDesc: 'សារដែលផ្ញើតាមទម្រង់ Contact / Get In Touch នឹងបង្ហាញនៅទីនេះ។',
    msgTableMissingWarning:
      'តារាង contact_messages មិនទាន់ត្រូវបានបង្កើតនៅក្នុង Supabase ទេ។ សូមដំណើរការស្គ្រីប SQL ពីផ្ទាំងមូលដ្ឋានទិន្នន័យ។',

    alertSoundOn: 'បើកសំឡេង',
    alertSoundMuted: 'បិទសំឡេង',
    alertTestBtn: 'សាកល្បងសំឡេង',
    alertNewOrderReceived: 'បានទទួលការកម្ម៉ង់ថ្មី',
    alertTestToastLabel: 'ការសាកល្បងសំឡេងជូនដំណឹង',
    alertViewOrdersBtn: 'មើលការកម្ម៉ង់',
    alertNewMessageReceived: 'មានសារថ្មីពីអតិថិជន',
    alertViewMessagesBtn: 'មើលសារអតិថិជន',

    msgFilterAll: 'ទាំងអស់',
    msgFilterUnread: 'មិនទាន់អាន',
    msgFilterRead: 'អានរួច',
    msgSearchPlaceholder: 'ស្វែងរកតាមឈ្មោះ លេខទូរស័ព្ទ ឬសារ...',
    msgMarkAllRead: 'សម្គាល់ថាបានអានទាំងអស់',
    msgSelectPrompt: 'សូមជ្រើសរើសសារដើម្បីមើលព័ត៌មានលម្អិត។',
    msgCallAction: 'ហៅទូរស័ព្ទ',
    msgTelegramAction: 'Telegram',
    msgCopyPhone: 'ចម្លងលេខ',
    msgCopied: 'បានចម្លង!',
    msgDeleteBtn: 'លុបសារ',
    msgDeleteConfirm: 'បញ្ជាក់ការលុប',
    msgDeleteCancel: 'បោះបង់',
    msgNoMatches: 'មិនមានសារត្រូវនឹងការស្វែងរករបស់អ្នកទេ។',
  },
};

export function localizedName(
  item: { name_en: string; name_kh?: string | null },
  lang: Language
): string {
  if (lang === 'km' && item.name_kh && item.name_kh.trim().length > 0) {
    return item.name_kh;
  }
  return item.name_en;
}

export function translateNavLabel(label: string, t: Translations): string {
  const upper = label.trim().toUpperCase();
  if (upper === 'HOME') return t.navHome;
  if (upper === 'MENU') return t.navMenu;
  if (upper === 'CONTACT') return t.navContact;
  return label;
}
