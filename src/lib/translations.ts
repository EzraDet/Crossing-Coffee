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
    tabAddOns: 'Add-Ons',
    tabOrders: 'Orders',
    tabReports: 'Reports',
    tabBanners: 'Banners',
    tabSettings: 'Store Settings',
    tabMigration: 'Migration',

    subOverview: 'Monitor incoming quick orders, revenue, and menu catalog health.',
    subProducts: 'Manage coffee, drinks, food items, stock quantities, pricing, and options.',
    subCategories: 'Organize menu categories with English & Khmer names and display order.',
    subAddOns: 'Manage dynamic food add-ons, optional extra pricing, and active visibility.',
    subOrders: 'Track customer orders, sugar levels, food add-ons, and fulfillment status.',
    subReports: 'Analyze daily sales, completed vs cancelled orders, and export Excel reports.',
    subBanners: 'Customize the storefront hero subtitle, title, and background imagery.',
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
    tabAddOns: 'គ្រឿងបន្ថែម',
    tabOrders: 'ការកម្ម៉ង់',
    tabReports: 'របាយការណ៍លក់',
    tabBanners: 'បដាផ្សព្វផ្សាយ',
    tabSettings: 'ការកំណត់ហាង',
    tabMigration: 'មូលដ្ឋានទិន្នន័យ',

    subOverview: 'តាមដានការកម្ម៉ង់រហ័ស ចំណូល និងស្ថានភាពម៉ឺនុយទំនិញ។',
    subProducts: 'គ្រប់គ្រងកាហ្វេ ភេសជ្ជៈ អាហារ ស្តុក តម្លៃ និងជម្រើសបន្ថែម។',
    subCategories: 'រៀបចំប្រភេទទំនិញជាភាសាអង់គ្លេស និងភាសាខ្មែរ។',
    subAddOns: 'គ្រប់គ្រងគ្រឿងបន្ថែមអាហារ តម្លៃបន្ថែម និងស្ថានភាពបង្ហាញ។',
    subOrders: 'តាមដានការកម្ម៉ង់អតិថិជន កម្រិតស្ករ គ្រឿងបន្ថែម និងស្ថានភាព។',
    subReports: 'វិភាគការលក់ប្រចាំថ្ងៃ ការកម្ម៉ង់ជោគជ័យ ឬបោះបង់ និងទាញយក Excel។',
    subBanners: 'កែសម្រួលចំណងជើង រូបភាពផ្ទៃខាងក្រោយ និងពាក្យស្វាគមន៍។',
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
