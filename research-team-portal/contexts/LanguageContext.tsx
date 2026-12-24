import React, { createContext, useContext, useState, ReactNode, useCallback, useRef } from 'react';

type Language = 'en' | 'cn';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (text: string) => string;
  translateAsync: (text: string) => Promise<string>;
}

const translations = {
  en: {
    // Nav
    'nav.home': 'Home',
    'nav.about': 'About',
    'nav.products': 'Products',
    'nav.datasets': 'Datasets',
    'nav.infrastructure': 'Computing',
    'nav.training': 'Training',
    'nav.learning': 'Learning',
    'nav.publications': 'Publications',
    'nav.management': 'Management',
    'nav.forum': 'Forum',
    
    // Header
    'header.search': 'Search site...',
    'header.help': 'Help',
    'header.login': 'Log in',
    'header.brandTitle': 'Land-Atmosphere Interaction Research Group at Sun Yat-sen University',
    'header.brandSubtitle': 'Official Portal',
    'header.tagline': 'Land-Atmosphere Interaction Research Group at Sun Yat-sen University',

    // Footer
    'footer.about': 'Scientific Research Team',
    'footer.aboutDesc': 'Advancing the frontiers of science through rigorous research, cutting-edge engineering, and open data collaboration.',
    'footer.quickLinks': 'Quick Links',
    'footer.contact': 'Contact',
    'footer.email': 'Email: daiyj6@mail.sysu.edu.cn',
    'footer.address': 'School of Atmospheric Sciences, Sun Yat-sen University, No. 135 Xingang Xi Road, Guangzhou 510275, China',
    'footer.rights': 'Copyright © 2007-2023 Land-Atmosphere Interaction Research Group, Sun Yat-sen University. All rights reserved.',

    // Models
    'models.documents': 'Documents',
    'models.sourceCode': 'Source Code',
    'models.dataFiles': 'Data Files',
    'models.download': 'Download',
    'models.restricted': 'Restricted',
    'models.expand': 'View Files',
    'models.collapse': 'Hide Files',
    'models.viewDetails': 'View Details',
    'models.empty': 'No models available',
    'models.restrictedNote': 'Some files (CaMa-Flood related) require direct contact with the developer for authorization. Please contact Dai Yamazaki (JAMSTEC) at d-yamazaki@jamstec.go.jp.',

    // Home
    'home.heroTitle': 'Advancing Climate & Environmental Research Through Land–Atmosphere Interaction',
    'home.heroDesc': 'We focus on observing, modeling, and understanding land–atmosphere processes, and provide high-precision land–atmosphere interaction datasets, modeling tools, and scholarly outputs to support research and decision-making in climate prediction, eco-environmental assessment, and related fields.',
    'home.explore': 'Explore Data',
    'home.aboutTeam': 'About the Team',
    'home.stats.datasets': 'Open Datasets',
    'home.stats.datasetsDesc': 'Petabytes of historical and real-time data.',
    'home.stats.models': 'Real-time Models',
    'home.stats.modelsDesc': 'Operational forecasting systems running 24/7.',
    'home.stats.pubs': 'Publications',
    'home.stats.pubsDesc': 'Hundreds of peer-reviewed papers and reports.',
    'home.latest': 'Latest Highlights',
    'home.latestDesc': 'Recent breakthroughs, updates, and events from our team.',
    'home.readMore': 'Read more',

    // About
    'about.title': 'About Us',
    'about.desc': 'Advancing land surface and land–atmosphere research through observations, modeling, and AI.',
    'about.tab.history': 'History',
    'about.tab.team': 'Team',
    'about.tab.research': 'Research Areas',
    'about.tab.careers': 'Join Us',
    'about.overview.historyDesc': 'Learn about our journey and milestones over the years.',
    'about.overview.teamDesc': 'Meet our researchers, engineers, and support staff.',
    'about.overview.researchDesc': 'Explore our key research areas and ongoing projects.',
    'about.overview.careersDesc': 'View current openings and join our team.',
    'about.jobs.title': 'Current Openings',
    'about.jobs.contact': "Don't see a fit? Send your CV to",

    // About Overview
    'about.overview.intro1': 'The Land-Atmosphere Interaction Research Team is led by Professor Dai Yongjiu at Sun Yat-sen University.',
    'about.overview.intro2': 'Our team focuses on scientifically understanding the mechanisms and patterns of land-atmosphere interactions across different scales - local, mesoscale, regional, and global. These interactions involve biophysical, biogeochemical, and biogeographic effects. We employ land surface process simulation, global and regional atmospheric modeling, statistical methods, and machine learning techniques, combined with field observations and satellite remote sensing data. Our core research tools include the Common Land Model, global/regional multi-scale advanced forecasting systems, and the climate version of the Weather Research and Forecasting model.',
    'about.overview.intro3': 'Our team consists of faculty, postdoctoral researchers, graduate students, and visiting scholars, exploring a series of frontier scientific issues. We maintain long-term close collaborations with the China Meteorological Administration, multiple research institutes of the Chinese Academy of Sciences, and international weather and climate modeling teams.',
    'about.overview.explore': 'Explore More',
    'about.overview.teamPhoto': 'Team Photo',

    // About Careers
    'about.careers.title': 'Join Us',
    'about.careers.subtitle': 'Sun Yat-sen University School of Atmospheric Sciences (Land-Atmosphere Interaction Research Group) Recruitment',
    'about.careers.masterTitle': 'I. Master Student Requirements',
    'about.careers.phdTitle': 'II. Doctoral Student Requirements (Application-Assessment System from 2026)',
    'about.careers.postdocTitle': 'III. Postdoctoral and Research Staff Recruitment',
    'about.careers.contactName': 'Contact: Ms. Fan',
    'about.careers.contactEmail': 'Email: fanzhx7@mail.sysu.edu.cn',
    'about.careers.contactNote': '(Please indicate: Position - Your Name in the email subject)',
    'about.careers.contactPhone': 'Tel: 86-756-3668166',
    'about.careers.contactAddress': 'Address: Building 6, Haikou Campus, Sun Yat-sen University, Zhuhai',
    'about.careers.facultyRequirements': 'Faculty Requirements',
    'about.careers.viewDetails': 'For details:',

    // Products
    'products.title': 'Products & Data',
    'products.desc': 'Access our operational models, historical datasets, and real-time forecasting systems.',
    'products.filter.all': 'All',
    'products.tab.all': 'All',
    'products.tab.dataset': 'Datasets',
    'products.tab.model': 'Models',
    'products.tab.system': 'Software',
    'products.software.download': 'Download',
    'products.software.empty': 'No software available',
    'products.overview.allDesc': 'Browse all available products including datasets, models, and systems.',
    'products.overview.datasetDesc': 'Access historical and real-time observational datasets.',
    'products.overview.modelDesc': 'Explore our numerical and AI-based prediction models.',
    'products.overview.systemDesc': 'View operational monitoring and forecasting systems.',
    'products.filters.title': 'Dataset filters',
    'products.filters.year': 'Year',
    'products.filters.region': 'Region',
    'products.filters.lat': 'Latitude',
    'products.filters.lon': 'Longitude',
    'products.filters.any': 'Any',
    'products.filters.clear': 'Clear',
    'products.filters.apply': 'Apply',
    'products.updated': 'Last updated',
    'products.download': 'Download',
    'products.previewDownload': 'Preview Download',
    'products.visualize': 'View Dataset',
    'products.request': 'Request Access',
    'products.public': 'Public',
    'products.restricted': 'Restricted',

    'products.select.hint': 'Select variables and time dimensions for scientific data exploration.',
    'products.select.confirm': 'Selection',
    'products.select.selected': 'Selected',
    'products.select.variables': 'Variables',
    'products.select.years': 'Years',
    'products.select.months': 'Months',
    'products.select.hours': 'Hours',
    'products.select.selectAll': 'Select All',
    'products.select.invert': 'Invert',

    // Dataset Detail
    'dataset.back': 'Back to Datasets',
    'dataset.notFound': 'Dataset not found',
    'dataset.overview': 'Overview',
    'dataset.features': 'Key Features',
    'dataset.variables': 'Variables',
    'dataset.citation': 'Citation',
    'dataset.quickInfo': 'Quick Info',
    'dataset.timePeriod': 'Time Period',
    'dataset.coverage': 'Coverage',
    'dataset.resolution': 'Resolution',
    'dataset.format': 'Format',
    'dataset.updateFreq': 'Update Frequency',
    'dataset.documentation': 'Documentation',
    'dataset.public': 'Public',
    'dataset.restricted': 'Restricted',

    // Infrastructure
    'infra.title': 'Computing Facilities',
    'infra.desc': 'Powering science with peta-scale computing and enterprise-grade storage solutions.',
    'infra.section.hardware': 'Hardware & Facilities',
    'infra.spec': 'Specifications',
    'infra.access': 'Access',
    'infra.tech.title': 'Technical Capabilities',
    'infra.tech.hpc': 'High Performance Computing',
    'infra.tech.hpcDesc': 'Dedicated clusters for MPI-based parallel simulations.',
    'infra.tech.storage': 'Distributed Storage',
    'infra.tech.storageDesc': 'Multi-tier storage architecture ensuring high IOPS.',
    'infra.tech.net': 'High Bandwidth Network',
    'infra.tech.netDesc': '100Gbps internal backbone for rapid data transfer.',

    // Learning
    'learn.title': 'Learning & Access',
    'learn.desc': 'Resources to help you understand our models and methodologies.',
    'learn.docs': 'Documentation',
    'learn.videos': 'Seminars & Webinars',
    'learn.events': 'Upcoming Seminars',
    'learn.docs.empty': 'No documents available',

    // Publications
    'pub.title': 'Publications',
    'pub.desc': 'Disseminating our findings through academic journals and technical reports.',
    'pub.publications': 'Publications',
    'pub.researchProjects': 'Research Projects',
    'pub.projects': 'projects',
    'pub.newsletter': 'Latest Newsletter',
    'pub.download': 'Download PDF',
    'pub.posters': 'Recent Conference Posters',

    // Training
    'training.title': 'Training Programs',
    'training.desc': 'Join our training programs to learn about land-atmosphere interaction modeling and data analysis.',
    'training.tab.intro': 'Introduction',
    'training.tab.download': 'Downloads',
    'training.intro.title': 'Training Program Introduction',
    'training.intro.desc': 'Learn about our comprehensive training courses.',
    'training.intro.course1.title': 'Land Surface Model Training',
    'training.intro.course1.desc': 'Comprehensive course on the Common Land Model (CoLM) covering theory, implementation, and practical applications.',
    'training.intro.course1.duration': '5 days',
    'training.intro.course1.level': 'Intermediate',
    'training.intro.course2.title': 'Data Assimilation Workshop',
    'training.intro.course2.desc': 'Hands-on workshop covering data assimilation techniques for atmospheric and land surface data.',
    'training.intro.course2.duration': '3 days',
    'training.intro.course2.level': 'Advanced',
    'training.intro.course3.title': 'Climate Data Analysis',
    'training.intro.course3.desc': 'Learn to analyze and visualize climate datasets using Python and specialized tools.',
    'training.intro.course3.duration': '4 days',
    'training.intro.course3.level': 'Beginner',
    'training.download.title': 'Download Materials',
    'training.download.desc': 'Access training materials and resources.',
    'training.download.category1': 'Course Materials',
    'training.download.category2': 'Software Tools',
    'training.download.category3': 'Sample Data',

    'internal.title': 'Internal',
    'internal.onlyInternal': 'Only internal staff can access.',
    'internal.currentUser': 'Current user',
    'management.title': 'Page Manager',
    'management.noLayoutTip': 'No layout exists yet. Click Save Draft to create one.',
    'management.loadFailed': 'Failed to load layout.',
    'management.draftSaved': 'Draft saved.',
    'management.saveDraftFailed': 'Save draft failed.',
    'management.published': 'Published.',
    'management.publishFailed': 'Publish failed.',
    'management.drag': 'drag',
    'management.edit': 'Edit Page',
    'management.exitEdit': 'Exit Edit',
    'management.sectionOrder': 'Section Order',
    'management.hero': 'Hero',
    'management.heroTitle': 'Hero Title',
    'management.heroDesc': 'Hero Description',
    'management.heroBgImage': 'Hero Background Image',
    'management.imageUrl': 'Image URL',
    'management.uploadImage': 'Upload Image',
    'management.clearImage': 'Clear Image',
    'management.imagePreview': 'Preview',
    'management.stats': 'Stats Cards',
    'management.statsCard': 'Card',
    'management.news': 'Latest News',
    'management.newsTitle': 'Section Title',
    'management.newsDesc': 'Section Description',
    'management.page': 'Page',
    'management.page.home': 'Home',
    'management.actions': 'Actions',
    'management.currentLang': 'Current language',
    'management.loading': 'Loading...',
    'management.copyPublishedToDraft': 'Copy Published to Draft',
    'management.saveDraft': 'Save Draft',
    'management.publish': 'Publish',
    'management.howto.1': '1) Drag the items below to reorder the Home page sections.',
    'management.howto.2': '2) Click Save Draft to save the order (creates the layout on first use).',
    'management.howto.3': '3) Click Publish to make it effective for visitors.',
    'management.howto.4': '4) Go back to Home to verify the section order has changed.',
    'management.home.section.hero': 'Home - Hero',
    'management.home.section.stats': 'Home - Stats',
    'management.home.section.news': 'Home - Latest News',

    // Login
    'login.title': 'Welcome Back',
    'login.subtitle': 'Sign in to access all features',
    'login.username': 'Username or Email',
    'login.usernamePlaceholder': 'Enter your username or email',
    'login.password': 'Password',
    'login.passwordPlaceholder': 'Enter your password',
    'login.rememberMe': 'Remember me',
    'login.forgotPassword': 'Forgot password?',
    'login.submit': 'Sign In',
    'login.loggingIn': 'Signing in...',
    'login.or': 'or',
    'login.guestInfo': 'You can browse public content without signing in.',
    'login.continueAsGuest': 'Continue as Guest',
    'login.helpText': 'Need help? Contact us at',
    'login.error.required': 'Please enter username and password',
    'login.error.invalid': 'Invalid username or password',
    'Go to Register': 'Go to Register',

    // User Menu
    'user.profile': 'Profile',
    'user.mail': 'Inbox',
    'user.settings': 'Settings',
    'user.logout': 'Sign Out',
    'user.role.guest': 'Guest',
    'user.role.user': 'Registered User',
    'user.role.internal': 'Internal Staff',
    'user.role.admin': 'Administrator',

    'profile.title': 'Profile',
    'profile.subtitle': 'View and edit your personal information.',
    'profile.username': 'Username',
    'profile.role': 'Role',
    'profile.realName': 'Real Name',
    'profile.email': 'Email',
    'profile.phone': 'Phone',
    'profile.avatarUrl': 'Avatar URL',
    'profile.avatarUrlPlaceholder': 'Paste image URL (optional)',
    'profile.country': 'Country',
    'profile.countryIso': 'Country ISO',
    'profile.city': 'City',
    'profile.postalCode': 'Postal Code',
    'profile.organization': 'Organization',
    'profile.organizationType': 'Organization Type',
    'profile.identity': 'Identity',
    'profile.researchDirection': 'Research Direction',
    'profile.save': 'Save',
    'profile.saving': 'Saving...',
    'profile.saved': 'Saved.',
    'profile.saveFailed': 'Save failed.',

    'mail.title': 'Inbox',
    'mail.subtitle': 'In-site messages from administrators, such as training review results.',
    'mail.empty': 'No messages yet',
    'mail.loading': 'Loading...',
    'mail.loadFailed': 'Failed to load messages',
    'mail.markAllRead': 'Mark all as read',
    'mail.unread': 'unread',

    // Forum
    'forum.title': 'Forum & Feedback',
    'forum.desc': 'Submit feedback to admins, track status and replies.',
    'forum.loading': 'Loading...',
    'forum.newFeedback': 'New Feedback',
    'forum.cancel': 'Cancel',
    'forum.adminMode': 'Admin mode',
    'forum.myFeedbacks': 'My Feedbacks',
    'forum.allFeedbacks': 'All Feedbacks',

    // Register
    'Register': 'Register',
    'Already have an account? Sign in': 'Already have an account? Sign in',
    'Username': 'Username',
    'Email': 'Email',
    'Phone (Optional)': 'Phone (Optional)',
    'Country': 'Country',
    'State/Province (Optional)': 'State/Province (Optional)',
    'City (Optional)': 'City (Optional)',
    'Organization': 'Organization',
    'Organization Type': 'Organization Type',
    'Identity': 'Identity',
    'Research Direction': 'Research Direction',
    'Password': 'Password',
    'Confirm Password': 'Confirm Password',
    'Required': 'Required',
    'Please select country': 'Please select country',
    'Please select state': 'Please select state/province',
    'Please select city': 'Please select city',
    'Please select organization type': 'Please select organization type',
    'Please select identity': 'Please select identity',
    'Submitting...': 'Submitting...',
    'Register and Sign In': 'Register and Sign In',
    'Please enter username': 'Please enter username',
    'Please enter email': 'Please enter email',
    'Please enter organization': 'Please enter organization',
    'Please enter research direction': 'Please enter research direction',
    'Please enter password': 'Please enter password',
    'Please enter password again': 'Please enter password again',
    'Passwords do not match': 'Passwords do not match',
    'Registration failed': 'Registration failed',
    'forum.feedbackTitle': 'Title',
    'forum.feedbackContent': 'Content',
    'forum.submit': 'Submit',
    'forum.noFeedbacks': 'No feedbacks yet',
    'forum.noFeedbacksTip': 'Click “New Feedback” to submit your question or suggestion.',
    'forum.submittedBy': 'Submitted by',
    'forum.adminReply': 'Admin Reply',
    'forum.replyPlaceholder': 'Enter your reply...',
    'forum.reply': 'Reply',
    'forum.status.pending': 'Pending',
    'forum.status.reviewed': 'Reviewed',
    'forum.status.resolved': 'Resolved',
  },
  cn: {
    // Nav
    'nav.home': '首页',
    'nav.about': '关于我们',
    'nav.products': '产品数据',
    'nav.datasets': '数据集',
    'nav.infrastructure': '计算设施',
    'nav.training': '培训班',
    'nav.learning': '访问学习',
    'nav.publications': '学术出版',
    'nav.management': '管理',
    'nav.forum': '论坛',

    // Header
    'header.search': '搜索站点...',
    'header.help': '帮助',
    'header.login': '登录',
    'header.brandTitle': '中山大学陆气相互作用研究组',
    'header.brandSubtitle': '官方网站',
    'header.tagline': '中山大学陆气相互作用研究组',

    // Footer
    'footer.about': '科研团队',
    'footer.aboutDesc': '通过严谨的研究、尖端的工程技术和开放的数据合作，推动科学前沿发展。',
    'footer.quickLinks': '快速链接',
    'footer.contact': '联系方式',
    'footer.email': '电子邮件：daiyj6@mail.sysu.edu.cn',
    'footer.address': '地址：中山大学大气科学学院，广州510275新港习路135号。中国',
    'footer.rights': '版权©所有 2007-2023 中山大学陆-大气相互作用研究组',

    // Models
    'models.documents': '文档与指南',
    'models.sourceCode': '源代码',
    'models.dataFiles': '模型数据',
    'models.download': '下载',
    'models.restricted': '受限',
    'models.expand': '查看文件',
    'models.collapse': '收起',
    'models.viewDetails': '查看详情',
    'models.empty': '暂无模式数据',
    'models.restrictedNote': '部分文件（CaMa-Flood 相关）需联系开发者获取授权。请联系 Dai Yamazaki（JAMSTEC）：d-yamazaki@jamstec.go.jp。',

    // Home
    'home.heroTitle': '聚焦陆气相互作用 助力气候与环境研究',
    'home.heroDesc': '我们专注于陆面 - 大气过程的观测、模拟与机制研究，提供高精度的陆气相互作用数据、模型工具与学术成果，为气候预测、生态环境评估等领域的科研与决策提供支撑。',
    'home.explore': '探索数据',
    'home.aboutTeam': '了解团队',
    'home.stats.datasets': '开放数据集',
    'home.stats.datasetsDesc': 'PB 级的历史和实时数据。',
    'home.stats.models': '实时模式',
    'home.stats.modelsDesc': '全天候运行的业务化预报系统。',
    'home.stats.pubs': '学术出版',
    'home.stats.pubsDesc': '数百篇同行评审论文和报告。',
    'home.latest': '最新动态',
    'home.latestDesc': '团队的最新突破、更新和活动。',
    'home.readMore': '阅读更多',

    // About
    'about.title': '关于我们',
    'about.desc': '聚焦陆面过程与陆气相互作用，融合观测、模型与 AI 研究。',
    'about.tab.history': '发展历史',
    'about.tab.team': '团队成员',
    'about.tab.research': '研究方向',
    'about.tab.careers': '加入我们',
    'about.overview.historyDesc': '了解我们多年来的发展历程和重要里程碑。',
    'about.overview.teamDesc': '认识我们的研究人员、工程师和支持团队。',
    'about.overview.researchDesc': '探索我们的主要研究方向和正在进行的项目。',
    'about.overview.careersDesc': '查看当前职位空缺，加入我们的团队。',
    'about.jobs.title': '当前职位',
    'about.jobs.contact': '没有合适的职位？发送简历至',

    // About Overview
    'about.overview.intro1': '戴永久陆面模式研发团队由中山大学戴永久教授领衔。',
    'about.overview.intro2': '团队专注于从局部、中尺度、区域乃至全球不同尺度，科学认知陆气相互作用的机制与规律，并延伸至相关前沿问题。这些相互作用涉及生物物理、生物地球化学及生物地理等多重效应。我们综合运用陆面过程模拟、全球与区域大气模式、统计方法、机器学习等技术手段，并结合野外观测与卫星遥感数据开展研究。核心研究工具包括通用陆面模式、全球/区域多尺度先进预报系统以及气候版天气研究与预报模式等。',
    'about.overview.intro3': '团队现由科研教师、博士后、研究生及访问学者组成，围绕一系列前沿科学问题展开探索。我们与中国气象局、中国科学院所属多家科研机构，以及国际多个天气与气候模拟团队保持着长期密切的合作关系。',
    'about.overview.explore': '探索更多',
    'about.overview.teamPhoto': '团队照片',

    // About Careers
    'about.careers.title': '加入我们',
    'about.careers.subtitle': '中山大学大气科学学院（陆地 - 大气相互作用研究组关联）招生 / 招聘信息汇总',
    'about.careers.masterTitle': '一、硕士研究生招生要求',
    'about.careers.phdTitle': '二、博士研究生招生（2026 年实行"申请-考核"制）',
    'about.careers.postdocTitle': '三、博士后及专职科研人员招聘',
    'about.careers.contactName': '联系人：范老师',
    'about.careers.contactEmail': '邮箱：fanzhx7@mail.sysu.edu.cn',
    'about.careers.contactNote': '（邮件标题请注明：应聘中大大气（岗位名称）— 姓名）',
    'about.careers.contactPhone': '电话：86-756-3668166',
    'about.careers.contactAddress': '地址：广东省珠海市香洲区唐家湾中山大学珠海校区海琴6号楼',
    'about.careers.facultyRequirements': '导师招生要求',
    'about.careers.viewDetails': '具体详情请查看官网：',

    // Products
    'products.title': '产品与数据',
    'products.desc': '访问我们的业务模式、历史数据集和实时预报系统。',
    'products.filter.all': '全部',
    'products.tab.all': '全部',
    'products.tab.dataset': '数据集',
    'products.tab.model': '模式',
    'products.tab.system': '软件',
    'products.software.download': '下载',
    'products.software.empty': '暂无软件',
    'products.overview.allDesc': '浏览所有可用产品，包括数据集、模式和软件。',
    'products.overview.datasetDesc': '访问历史和实时观测数据集。',
    'products.overview.modelDesc': '探索我们的数值和人工智能预测模式。',
    'products.overview.systemDesc': '查看业务化监测和预报软件。',
    'products.filters.title': '数据集筛选',
    'products.filters.year': '年份',
    'products.filters.region': '地区',
    'products.filters.lat': '纬度',
    'products.filters.lon': '经度',
    'products.filters.any': '不限',
    'products.filters.clear': '清除筛选',
    'products.filters.apply': '应用筛选',
    'products.updated': '最后更新',
    'products.download': '下载',
    'products.previewDownload': '预览下载',
    'products.visualize': '数据集展示',
    'products.request': '申请访问',
    'products.public': '公开',
    'products.restricted': '受限',

    'products.select.hint': '用于科研数据选择：可按变量与时间维度进行筛选。',
    'products.select.confirm': '选择确认',
    'products.select.selected': '已选数量',
    'products.select.variables': '变量（Variables）',
    'products.select.years': '年份（Years）',
    'products.select.months': '月份（Months）',
    'products.select.hours': '小时（Hours）',
    'products.select.selectAll': '全选',
    'products.select.invert': '反选',

    // Dataset Detail
    'dataset.back': '返回数据集列表',
    'dataset.notFound': '未找到该数据集',
    'dataset.overview': '概述',
    'dataset.features': '主要特点',
    'dataset.variables': '变量',
    'dataset.citation': '引用',
    'dataset.quickInfo': '快速信息',
    'dataset.timePeriod': '时间范围',
    'dataset.coverage': '覆盖区域',
    'dataset.resolution': '分辨率',
    'dataset.format': '格式',
    'dataset.updateFreq': '更新频率',
    'dataset.documentation': '文档',
    'dataset.public': '公开',
    'dataset.restricted': '受限制',

    // Infrastructure
    'infra.title': '计算设施',
    'infra.desc': '以千万亿次计算能力和企业级存储解决方案为科学赋能。',
    'infra.section.hardware': '硬件与设施',
    'infra.spec': '规格',
    'infra.access': '访问权限',
    'infra.tech.title': '技术能力',
    'infra.tech.hpc': '高性能计算',
    'infra.tech.hpcDesc': '用于 MPI 并行模拟的专用集群。',
    'infra.tech.storage': '分布式存储',
    'infra.tech.storageDesc': '确保模型输出高 IOPS 的多层存储架构。',
    'infra.tech.net': '高带宽网络',
    'infra.tech.netDesc': '用于快速数据传输的 100Gbps 内部骨干网。',

    // Learning
    'learn.title': '访问学习',
    'learn.desc': '帮助您了解我们模型和方法的资源。',
    'learn.docs': '文档资料',
    'learn.videos': '研讨会与网络讲座',
    'learn.events': '近期讲座',
    'learn.docs.empty': '暂无文档资料',

    // Publications
    'pub.title': '出版物',
    'pub.desc': '通过学术期刊和技术报告传播我们的发现。',
    'pub.publications': '学术论文',
    'pub.researchProjects': '科研项目',
    'pub.projects': '个项目',
    'pub.newsletter': '最新通讯',
    'pub.download': '下载 PDF',
    'pub.posters': '近期会议海报',

    // Training
    'training.title': '培训班',
    'training.desc': '加入我们的培训班，学习陆气相互作用模式与数据分析。',
    'training.tab.intro': '培训班简介',
    'training.tab.download': '资料下载',
    'training.intro.title': '培训班简介',
    'training.intro.desc': '了解我们的综合课程。',
    'training.intro.course1.title': '陆面模式培训班',
    'training.intro.course1.desc': '全面介绍通用陆面模式（CoLM），涵盖理论、实现与应用。',
    'training.intro.course1.duration': '5天',
    'training.intro.course1.level': '中级',
    'training.intro.course2.title': '数据同化工作坊',
    'training.intro.course2.desc': '实践工作坊，涵盖大气与陆面数据的数据同化技术。',
    'training.intro.course2.duration': '3天',
    'training.intro.course2.level': '高级',
    'training.intro.course3.title': '气候数据分析',
    'training.intro.course3.desc': '学习使用Python和专用工具分析和可视化气候数据集。',
    'training.intro.course3.duration': '4天',
    'training.intro.course3.level': '初级',
    'training.download.title': '资料下载',
    'training.download.desc': '获取培训资料和资源。',
    'training.download.category1': '课程资料',
    'training.download.category2': '软件工具',
    'training.download.category3': '示例数据',

    'internal.title': '内部',
    'internal.onlyInternal': '仅内部人员可访问。',
    'internal.currentUser': '当前用户',
    'management.title': '页面管理',
    'management.noLayoutTip': '当前还没有布局记录。点击“保存草稿”会自动创建。',
    'management.loadFailed': '加载布局失败。',
    'management.draftSaved': '草稿已保存。',
    'management.saveDraftFailed': '保存草稿失败。',
    'management.published': '已发布。',
    'management.publishFailed': '发布失败。',
    'management.drag': '拖拽',
    'management.edit': '编辑页面',
    'management.exitEdit': '退出编辑',
    'management.sectionOrder': '模块顺序',
    'management.hero': '头图',
    'management.heroTitle': '头图标题',
    'management.heroDesc': '头图描述',
    'management.heroBgImage': '头图背景图',
    'management.imageUrl': '图片链接',
    'management.uploadImage': '上传图片',
    'management.clearImage': '清除图片',
    'management.imagePreview': '预览',
    'management.stats': '统计卡片',
    'management.statsCard': '卡片',
    'management.news': '最新动态',
    'management.newsTitle': '模块标题',
    'management.newsDesc': '模块描述',
    'management.page': '页面',
    'management.page.home': '首页',
    'management.actions': '操作',
    'management.currentLang': '当前语言',
    'management.loading': '加载中…',
    'management.copyPublishedToDraft': '从已发布复制到草稿',
    'management.saveDraft': '保存草稿',
    'management.publish': '发布',
    'management.howto.1': '1）拖拽下方条目，调整首页各模块显示顺序。',
    'management.howto.2': '2）点击“保存草稿”保存当前顺序（首次使用会自动创建记录）。',
    'management.howto.3': '3）点击“发布”让顺序对所有访客生效。',
    'management.howto.4': '4）返回首页查看模块顺序是否已变化。',
    'management.home.section.hero': '首页 - 头图',
    'management.home.section.stats': '首页 - 统计卡片',
    'management.home.section.news': '首页 - 最新动态',

    // Login
    'login.title': '欢迎回来',
    'login.subtitle': '登录以访问所有功能',
    'login.username': '用户名或邮箱',
    'login.usernamePlaceholder': '请输入用户名或邮箱',
    'login.password': '密码',
    'login.passwordPlaceholder': '请输入密码',
    'login.rememberMe': '记住我',
    'login.forgotPassword': '忘记密码？',
    'login.submit': '登录',
    'login.loggingIn': '登录中...',
    'login.or': '或',
    'login.guestInfo': '您可以在不登录的情况下浏览公开内容。',
    'login.continueAsGuest': '以游客身份继续',
    'login.helpText': '需要帮助？请联系',
    'login.error.required': '请输入用户名和密码',
    'login.error.invalid': '用户名或密码错误',
    'Go to Register': '去注册',

    // User Menu
    'user.profile': '个人资料',
    'user.mail': '站内信',
    'user.settings': '设置',
    'user.logout': '退出登录',
    'user.role.guest': '游客',
    'user.role.user': '注册用户',
    'user.role.internal': '内部人员',
    'user.role.admin': '管理员',

    'profile.title': '个人资料',
    'profile.subtitle': '查看并编辑你的个人信息。',
    'profile.username': '用户名',
    'profile.role': '角色',
    'profile.realName': '姓名',
    'profile.email': '邮箱',
    'profile.phone': '手机号',
    'profile.avatarUrl': '头像链接',
    'profile.avatarUrlPlaceholder': '粘贴图片链接（可选）',
    'profile.country': '国家',
    'profile.countryIso': '国家代码',
    'profile.city': '城市',
    'profile.postalCode': '邮编',
    'profile.organization': '单位/机构',
    'profile.organizationType': '机构类型',
    'profile.identity': '身份',
    'profile.researchDirection': '研究方向',
    'profile.save': '保存',
    'profile.saving': '保存中…',
    'profile.saved': '已保存。',
    'profile.saveFailed': '保存失败。',

    'mail.title': '站内信',
    'mail.subtitle': '管理员发送的站内邮件，例如培训报名审核结果。',
    'mail.empty': '暂无站内信',
    'mail.loading': '加载中...',
    'mail.loadFailed': '加载站内信失败',
    'mail.markAllRead': '全部标为已读',
    'mail.unread': '未读',

    // Forum
    'forum.title': '论坛反馈',
    'forum.desc': '向管理员提交反馈，跟踪处理状态与回复。',
    'forum.loading': '加载中…',
    'forum.newFeedback': '新建反馈',
    'forum.cancel': '取消',
    'forum.adminMode': '管理员模式',
    'forum.myFeedbacks': '我的反馈',
    'forum.allFeedbacks': '所有反馈',

    // Register
    'Register': '注册',
    'Already have an account? Sign in': '已有账号？去登录',
    'Username': '用户名',
    'Email': '电子邮箱',
    'Phone (Optional)': '手机号（可选）',
    'Country': '国家',
    'State/Province (Optional)': '州/省（可选）',
    'City (Optional)': '城市（可选）',
    'Organization': '机构组织',
    'Organization Type': '组织类型',
    'Identity': '身份',
    'Research Direction': '研究方向',
    'Password': '密码',
    'Confirm Password': '确认密码',
    'Required': '必选项',
    'Please select country': '请选择国家',
    'Please select state': '请选择州/省',
    'Please select city': '请选择城市',
    'Please select organization type': '请选择组织类型',
    'Please select identity': '请选择身份',
    'Submitting...': '提交中...',
    'Register and Sign In': '注册并登录',
    'Please enter username': '请输入用户名',
    'Please enter email': '请输入电子邮箱',
    'Please enter organization': '请输入机构组织',
    'Please enter research direction': '请输入研究方向',
    'Please enter password': '请输入密码',
    'Please enter password again': '请再次输入密码',
    'Passwords do not match': '两次输入的密码不一致',
    'Registration failed': '注册失败',
    'forum.feedbackTitle': '标题',
    'forum.feedbackContent': '内容',
    'forum.submit': '提交',
    'forum.noFeedbacks': '暂无反馈',
    'forum.noFeedbacksTip': '点击“新建反馈”提交你的问题或建议。',
    'forum.submittedBy': '提交者',
    'forum.adminReply': '管理员回复',
    'forum.replyPlaceholder': '输入回复...',
    'forum.reply': '回复',
    'forum.status.pending': '待处理',
    'forum.status.reviewed': '已查看',
    'forum.status.resolved': '已解决',
  }
};

// 翻译缓存（用于同步访问）

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);
const syncTranslationCache = new Map<string, string>();

export const LanguageProvider = ({ children }: { children?: ReactNode }) => {
  const [language, setLanguage] = useState<Language>('en');
  const [, forceUpdate] = useState({});
  const translatingTexts = useRef<Set<string>>(new Set());

  // 同步翻译函数 - 优先使用缓存
  const t = useCallback((text: string): string => {
    // 空文本直接返回
    if (!text || text.trim() === '') {
      return text;
    }

    // 检查是否有旧的翻译key（向后兼容）- 对所有语言都检查
    const oldTranslation = (translations[language] as any)[text];
    if (oldTranslation) {
      return oldTranslation;
    }

    // 如果是英文环境，直接返回原文
    if (language === 'en') {
      return text;
    }

    // 检查同步缓存
    const cacheKey = `${text}_${language}`;
    if (syncTranslationCache.has(cacheKey)) {
      return syncTranslationCache.get(cacheKey)!;
    }

    // 如果没有缓存且未在翻译中，触发异步翻译
    if (!translatingTexts.current.has(cacheKey)) {
      translatingTexts.current.add(cacheKey);
      
      Promise.resolve(text).then(translated => {
        syncTranslationCache.set(cacheKey, translated);
        translatingTexts.current.delete(cacheKey);
        // 触发重新渲染
        forceUpdate({});
      }).catch(error => {
        console.error('Translation error:', error);
        translatingTexts.current.delete(cacheKey);
      });
    }

    // 返回原文（首次渲染时）
    return text;
  }, [language]);

  // 异步翻译函数
  const translateAsync = useCallback(async (text: string): Promise<string> => {
    if (!text || text.trim() === '') {
      return text;
    }

    // 检查旧翻译 - 对所有语言都检查
    const oldTranslation = (translations[language] as any)[text];
    if (oldTranslation) {
      return oldTranslation;
    }

    // 如果是英文环境，直接返回原文
    if (language === 'en') {
      return text;
    }

    // 检查缓存
    const cacheKey = `${text}_${language}`;
    if (syncTranslationCache.has(cacheKey)) {
      return syncTranslationCache.get(cacheKey)!;
    }

    // 执行翻译
    const translated = text;
    syncTranslationCache.set(cacheKey, translated);
    return translated;
  }, [language]);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, translateAsync }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
