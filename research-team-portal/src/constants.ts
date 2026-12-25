import { NavItem, RoutePath, NewsItem, TeamMember, ProductItem, ResearchArea, Facility, DatasetDetail } from './types';

 type NcSampleDatasetSeed = {
   id: string;
   fileName: string;
   nameEn: string;
   nameCn: string;
   descriptionEn: string;
   descriptionCn: string;
   variables: string[];
   imageUrl: string;
 };

 export const NC_SAMPLE_DATASETS: NcSampleDatasetSeed[] = [
   {
     id: 'nc_u10',
     fileName: '全球 10 米高度风场 U 分量的空间分布.nc',
     nameEn: 'Global 10 m Wind U Component',
     nameCn: '全球 10 米高度风场 U 分量的空间分布',
     descriptionEn: 'NetCDF sample of the global spatial distribution of the 10 m wind U component.',
     descriptionCn: '全球 10 米高度风场 U 分量空间分布 NetCDF 样本数据。',
     variables: ['u10'],
     imageUrl: '/images/dataset-1.jpg',
   },
   {
     id: 'nc_t2m',
     fileName: '全球 2 米气温的空间分布.nc',
     nameEn: 'Global 2 m Air Temperature',
     nameCn: '全球 2 米气温的空间分布',
     descriptionEn: 'NetCDF sample of the global spatial distribution of 2 m air temperature.',
     descriptionCn: '全球 2 米气温空间分布 NetCDF 样本数据。',
     variables: ['t2m'],
     imageUrl: '/images/dataset-4.jpg',
   },
   {
     id: 'nc_lulc',
     fileName: '全球土地利用  土地覆盖类型的空间分布.nc',
     nameEn: 'Global Land Use / Land Cover Type',
     nameCn: '全球土地利用/土地覆盖类型的空间分布',
     descriptionEn: 'NetCDF sample of the global spatial distribution of land use / land cover classes.',
     descriptionCn: '全球土地利用/土地覆盖类型空间分布 NetCDF 样本数据。',
     variables: ['lulc_class'],
     imageUrl: '/images/dataset-5.jpg',
   },
   {
     id: 'nc_soil_prop',
     fileName: '全球土壤属性（0-5cm)的空间分布.nc',
     nameEn: 'Global Soil Properties (0–5 cm)',
     nameCn: '全球土壤属性（0-5cm)的空间分布',
     descriptionEn: 'NetCDF sample of the global spatial distribution of soil properties for the 0–5 cm layer.',
     descriptionCn: '全球土壤属性（0-5cm）空间分布 NetCDF 样本数据。',
     variables: ['soil_property_0_5cm'],
     imageUrl: '/images/dataset-6.jpg',
   },
   {
     id: 'nc_swvl1',
     fileName: '全球土壤表层含水量.nc',
     nameEn: 'Global Surface Soil Moisture',
     nameCn: '全球土壤表层含水量',
     descriptionEn: 'NetCDF sample of global surface volumetric soil water content (top layer).',
     descriptionCn: '全球土壤表层体积含水量 NetCDF 样本数据。',
     variables: ['swvl1'],
     imageUrl: '/images/dataset-6.jpg',
   },
   {
     id: 'nc_tp',
     fileName: '全球总降水量的空间分布.nc',
     nameEn: 'Global Total Precipitation',
     nameCn: '全球总降水量的空间分布',
     descriptionEn: 'NetCDF sample of the global spatial distribution of total precipitation.',
     descriptionCn: '全球总降水量空间分布 NetCDF 样本数据。',
     variables: ['tp'],
     imageUrl: '/images/dataset-1.jpg',
   },
   {
     id: 'nc_dem',
     fileName: '全球数字高程模型（DEM）的空间分布.nc',
     nameEn: 'Global Digital Elevation Model (DEM)',
     nameCn: '全球数字高程模型（DEM）的空间分布',
     descriptionEn: 'NetCDF sample of the global Digital Elevation Model (DEM) spatial distribution.',
     descriptionCn: '全球数字高程模型（DEM）空间分布 NetCDF 样本数据。',
     variables: ['elevation'],
     imageUrl: '/images/dataset-4.jpg',
   },
   {
     id: 'nc_climate_idx',
     fileName: '全球气候相关指标的空间分布.nc',
     nameEn: 'Global Climate Indices',
     nameCn: '全球气候相关指标的空间分布',
     descriptionEn: 'NetCDF sample of the global spatial distribution of climate-related indices.',
     descriptionCn: '全球气候相关指标空间分布 NetCDF 样本数据。',
     variables: ['climate_index'],
     imageUrl: '/images/dataset-5.jpg',
   },
   {
     id: 'nc_clay_0_5',
     fileName: '全球表层土壤（0-5cm）黏土含量的空间分布.nc',
     nameEn: 'Global Topsoil Clay Content (0–5 cm)',
     nameCn: '全球表层土壤（0-5cm）黏土含量的空间分布',
     descriptionEn: 'NetCDF sample of the global spatial distribution of topsoil (0–5 cm) clay content.',
     descriptionCn: '全球表层土壤（0-5cm）黏土含量空间分布 NetCDF 样本数据。',
     variables: ['clay_0_5cm'],
     imageUrl: '/images/dataset-6.jpg',
   },
   {
     id: 'nc_q',
     fileName: '全球近地面比湿的空间分布.nc',
     nameEn: 'Global Near-surface Specific Humidity',
     nameCn: '全球近地面比湿的空间分布',
     descriptionEn: 'NetCDF sample of the global spatial distribution of near-surface specific humidity.',
     descriptionCn: '全球近地面比湿空间分布 NetCDF 样本数据。',
     variables: ['q'],
     imageUrl: '/images/dataset-1.jpg',
   },
 ];

export const NAV_ITEMS: NavItem[] = [
  { label: 'nav.home', path: RoutePath.HOME },
  { label: 'nav.about', path: RoutePath.ABOUT },
  { label: 'nav.products', path: RoutePath.PRODUCTS },
  { label: 'nav.infrastructure', path: RoutePath.INFRASTRUCTURE },
  { label: 'nav.training', path: RoutePath.TRAINING_CLASS },
  { label: 'nav.learning', path: RoutePath.LEARNING },
  { label: 'nav.publications', path: RoutePath.PUBLICATIONS },
  { label: 'nav.forum', path: RoutePath.FORUM },
];

// --- MOCK DATA EN ---

export const MOCK_NEWS_EN: NewsItem[] = [
  {
    id: '1',
    title: 'Breakthrough in Global Climate Modeling',
    date: '2023-10-15',
    summary: 'Our team has successfully integrated the new hydrological module into the global prediction system.',
    category: 'Research',
    imageUrl: './images/news-1.jpg',
  },
  {
    id: '2',
    title: 'Version 2.0 of Atmospheric Dataset Released',
    date: '2023-10-01',
    summary: 'Higher resolution data covering the last decade is now available for public download.',
    category: 'Product',
    imageUrl: './images/news-2.jpg',
  },
  {
    id: '3',
    title: 'Annual Earth Systems Workshop',
    date: '2023-09-20',
    summary: 'Join us for a 3-day deep dive into the latest methodologies in earth system science.',
    category: 'Event',
    imageUrl: './images/news-3.jpg',
  },
];

export const MOCK_TEAM_EN: TeamMember[] = [
  {
    id: 't1',
    name: ' Yongjiu Dai',
    role: 'Member of the Chinese Academy of Sciences',
    bio: 'Research Interests: Land Surface Modeling, Land-Atmopshere Interactions, Climate Dynamics',
    avatarUrl: './dai1.jpg',
    profileUrl: 'https://atmos.sysu.edu.cn/teacher/343',
  },
  {
    id: 't2',
    name: 'Dr. Wei Shangguan',
    role: 'Professor',
    bio: 'Research Interests: Digital soil mapping and Soil geography, Land surface modeling, GIS applications in atmospheric sciences',
    avatarUrl: './02.jpg',
    profileUrl: 'https://atmos.sysu.edu.cn/teacher/372',
  },
  {
    id: 't3',
    name: 'Hua Yuan',
    role: 'Associate Professor',
    bio: 'Research Interests: Land surface modeling, Vegetation canopy modeling',
    avatarUrl: './03.jpg',
    profileUrl: 'https://atmos.sysu.edu.cn/teacher/377',
  },
  {
    id: 't4',
    name: 'Zhongwang Wei',
    role: 'Professor',
    bio: 'Research Interests: Integrating multidisciplinary techniques and models to investigate land–atmosphere–water interactions, coastal zone dynamics, isotope hydrologic tracing, and fine-scale heat and water transport, as well as exploring AI applications to improve the accuracy and efficiency of land process modeling.',
    avatarUrl: './wei.jpg',
    profileUrl: 'https://atmos.sysu.edu.cn/teacher/2147',
  },
  {
    id: 't5',
    name: 'Lu Li',
    role: 'Associate Professor',
    bio: 'Research Interests: Advancing land surface process models with AI; developing physics-informed machine learning; improving land–atmosphere scale transformation, land surface process modeling, and land data assimilation.',
    avatarUrl: './li.jpg',
    profileUrl: 'https://atmos.sysu.edu.cn/teacher/3398',
  },
  {
    id: 't6',
    name: 'Shupeng Zhang',
    role: 'Associate Professor',
    bio: 'Research Interests: Land surface hydrological processes, data assimilation, numerical solutions of partial differential equations, and parallel computing.',
    avatarUrl: './zhang.jpg',
    profileUrl: 'https://atmos.sysu.edu.cn/teacher/378',
  },
  {
    id: 't7',
    name: 'Nan Wei',
    role: 'Associate Professor',
    bio: 'Research Interests: (1) Land surface process simulation, including energy and water cycle simulations for major surface types (soil, wetlands, lakes, etc.) and building land surface hydro-thermal characteristic datasets; (2) Land–atmosphere interactions, including coupling development between land surface models and weather/climate/earth system models, and analyses of land–atmosphere feedbacks under global change and their underlying causes.',
    avatarUrl: './nan.jpg',
    profileUrl: 'https://atmos.sysu.edu.cn/teacher/2810',
  },
  {
    id: 't8',
    name: 'Xingjie Lu',
    role: 'Associate Professor',
    bio: 'Research Interests: Land surface modeling; global change and terrestrial ecosystems; biogeochemical cycles; plant physiology; plant traits.',
    avatarUrl: './lu.jpg',
    profileUrl: 'https://atmos.sysu.edu.cn/teacher/1928',
  },
  {
    id: 't9',
    name: 'Shulei Zhang',
    role: 'Associate Professor',
    bio: 'Research Interests: Land surface hydrological process simulation, assessment of extreme hydro-meteorological events, and ecohydrological responses to climate change.',
    avatarUrl: './lei.jpg',
    profileUrl: 'https://atmos.sysu.edu.cn/teacher/2822',
  },
  {
    id: 't10',
    name: 'Shaofeng Liu',
    role: 'Associate Professor',
    bio: 'Research Interests: Land surface processes, land–atmosphere interactions, urban/natural environment simulation, and turbulent boundary layers.',
    avatarUrl: './shao.jpg',
    profileUrl: 'https://atmos.sysu.edu.cn/teacher/1094',
  },
  {
    id: 't11',
    name: 'Xianxiang Li',
    role: 'Associate Professor',
    bio: 'Research Interests: Urban meteorology and climate, boundary-layer meteorology, environmental fluid mechanics, air pollution and dispersion, numerical weather prediction models, and land surface models.',
    avatarUrl: './xian.png',
    profileUrl: 'https://atmos.sysu.edu.cn/teacher/2288',
  },
  {
    id: 't12',
    name: 'Chen Yang',
    role: 'Associate Professor',
    bio: 'Research Interests: Terrestrial water cycle with emphasis on groundwater interactions with the land–atmosphere system; surface water–variably saturated 3D groundwater integrated hydrologic modeling; coupling integrated hydrologic models with land surface models; and massively parallel computing on hybrid architectures (OpenMP, MPI, CUDA).',
    avatarUrl: './yang.jpg',
    profileUrl: 'https://atmos.sysu.edu.cn/teacher/4048',
  },
];

export const MOCK_PRODUCTS_EN: ProductItem[] = [
  ...NC_SAMPLE_DATASETS.map(
    (d): ProductItem => ({
      id: d.id,
      name: d.nameEn,
      type: 'Dataset',
      description: d.descriptionEn,
      version: '1.0.0',
      accessLevel: 'Public',
      previewImageUrl: d.imageUrl,
      datasetMeta: {
        startYear: 2024,
        endYear: 2024,
        minLat: -90,
        maxLat: 90,
        minLon: -180,
        maxLon: 180,
        regions: ['Global'],
      },
    })
  ),
  {
    id: 'p2',
    name: 'Common Land Model (CoLM)',
    type: 'Model',
    description: 'A widely used land surface model for Earth system modeling, weather forecasting, and climate research.',
    version: '2024',
    accessLevel: 'Public',
    previewImageUrl: '/模式.png',
  },
  {
    id: 'p3',
    name: 'Real-time Alert System',
    type: 'System',
    description: 'Operational dashboard for extreme weather event monitoring.',
    version: 'Live',
    accessLevel: 'Restricted',
  },
];

export const MOCK_RESEARCH_EN: ResearchArea[] = [
  {
    id: 'r1',
    title: 'Atmospheric Physics',
    description: 'Investigating cloud microphysics and radiative transfer processes.',
    iconName: 'CloudRain',
  },
  {
    id: 'r2',
    title: 'Data Assimilation',
    description: 'Advanced methods to combine observations with numerical models.',
    iconName: 'Database',
  },
  {
    id: 'r3',
    title: 'High-Performance Computing',
    description: 'Optimizing code for next-generation exascale supercomputers.',
    iconName: 'Cpu',
  },
];

export const MOCK_FACILITIES_EN: Facility[] = [
  {
    id: 'f1',
    name: 'HPC Cluster "Gaia"',
    specs: '5,000 Nodes, 20PB Storage, 100Gbps Interconnect',
    accessInfo: 'Available to internal staff and partner institutions via SSH.',
  },
  {
    id: 'f2',
    name: 'Visualization Lab',
    specs: '8K Wall Display, VR Headsets',
    accessInfo: 'Booking required via internal portal.',
  },
];


// --- MOCK DATA CN ---

export const MOCK_NEWS_CN: NewsItem[] = [
  {
    id: '1',
    title: '全球气候模拟取得突破',
    date: '2023-10-15',
    summary: '我们的团队已成功将新的水文模块集成到全球预测系统中。',
    category: 'Research',
    imageUrl: '/images/news-1.jpg',
  },
  {
    id: '2',
    title: '大气数据集 2.0 版发布',
    date: '2023-10-01',
    summary: '涵盖过去十年的更高分辨率数据现已开放下载。',
    category: 'Product',
    imageUrl: '/images/news-2.jpg',
  },
  {
    id: '3',
    title: '年度地球系统研讨会',
    date: '2023-09-20',
    summary: '加入我们为期 3 天的深度研讨，探讨地球系统科学的最新方法。',
    category: 'Event',
    imageUrl: '/images/news-3.jpg',
  },
];

export const MOCK_TEAM_CN: TeamMember[] = [
  {
    id: 't1',
    name: '戴永久',
    role: '中国科学院院士',
    bio: '研究方向 地表建模、陆地-大气切面相互作用、气候动力学',
    avatarUrl: '/dai1.jpg',
    profileUrl: 'https://atmos.sysu.edu.cn/teacher/343',
  },
  {
    id: 't2',
    name: '上官微',
    role: '教授',
    bio: '研究方向 数字土壤测绘与土壤地理学，地表建模， GIS在大气科学中的应用',
    avatarUrl: '/02.jpg',
    profileUrl: 'https://atmos.sysu.edu.cn/teacher/372',
  },
  {
    id: 't3',
    name: '袁华',
    role: '副教授',
    bio: '研究方向 地表建模、植被树冠建模',
    avatarUrl: '/03.jpg',
    profileUrl: 'https://atmos.sysu.edu.cn/teacher/377',
  },
  {
    id: 't4',
    name: '魏忠旺',
    role: '教授',
    bio: '研究方向 整合多学科技术与模型，研究陆面 - 大气 - 水的相互作用、海岸带动力过程、同位素水文示踪规律及精细尺度水热传输，同时探索 AI 在提升陆面过程模拟精度与效率中的应用。',
    avatarUrl: '/wei.jpg',
    profileUrl: 'https://atmos.sysu.edu.cn/teacher/2147',
  },
  {
    id: 't5',
    name: '李璐',
    role: '副教授',
    bio: '研究方向 用人工智能发展陆面过程模式 研发融合物理信息的机器学习；改进陆气尺度转换、陆面过程建模、陆面同化；',
    avatarUrl: '/li.jpg',
    profileUrl: 'https://atmos.sysu.edu.cn/teacher/3398',
  },
  {
    id: 't6',
    name: '张树鹏',
    role: '副教授',
    bio: '研究方向 陆面水文过程，数据同化，偏微分方程数值解法，并行计算。',
    avatarUrl: '/zhang.jpg',
    profileUrl: 'https://atmos.sysu.edu.cn/teacher/378',
  },
  {
    id: 't7',
    name: '魏楠',
    role: '副教授',
    bio: '研究方向 (1)陆面过程模拟，包括陆面主要下垫面类型（土壤、湿地、湖泊等）的能量和水分循环过程模拟、陆面水热特征数据集的建立；(2)陆气相互作用，包括陆面模式与天气/气候/地球系统模式的耦合研发，以及陆气系统在全球变化背景下的相互反馈过程及其成因分析。',
    avatarUrl: '/nan.jpg',
    profileUrl: 'https://atmos.sysu.edu.cn/teacher/2810',
  },
  {
    id: 't8',
    name: '陆星劼',
    role: '副教授',
    bio: '研究方向 陆面模型 (Land Surface Modeling) 全球变化与陆地生态系统 (Global change and terrestrial ecosystem) 生物地球化学循环 (Biogeochemical cycle) 植物生理 (Plant physiology) 植物性状 (Plant traits)',
    avatarUrl: '/lu.jpg',
    profileUrl: 'https://atmos.sysu.edu.cn/teacher/1928',
  },
  {
    id: 't9',
    name: '张树磊',
    role: '副教授',
    bio: '研究方向 陆面水文过程模拟，极端水文气象事件评估，气候变化的生态水文响应',
    avatarUrl: '/lei.jpg',
    profileUrl: 'https://atmos.sysu.edu.cn/teacher/2822',
  },
  {
    id: 't10',
    name: '刘少峰',
    role: '副教授',
    bio: '研究方向 陆面过程、陆面-大气相互作用、城市/自然环境模拟、湍流边界层',
    avatarUrl: '/shao.jpg',
    profileUrl: 'https://atmos.sysu.edu.cn/teacher/1094',
  },
  {
    id: 't11',
    name: '李显祥',
    role: '副教授',
    bio: '研究方向 城市气象和气候，边界层气象，环境流体力学，空气污染及其扩散，数值天气预报模型，陆面模式',
    avatarUrl: '/xian.png',
    profileUrl: 'https://atmos.sysu.edu.cn/teacher/2288',
  },
  {
    id: 't12',
    name: '杨晨',
    role: '副教授',
    bio: '研究方向 地表水 - 非饱和带三维地下水耦合水文模拟 耦合集成水文模型与陆面过程模型 基于异构架构（OpenMP、MPI、CUDA）的大规模并行计算',
    avatarUrl: '/yang.jpg',
    profileUrl: 'https://atmos.sysu.edu.cn/teacher/4048',
  },
];

export const MOCK_PRODUCTS_CN: ProductItem[] = [
  ...NC_SAMPLE_DATASETS.map(
    (d): ProductItem => ({
      id: d.id,
      name: d.nameCn,
      type: 'Dataset',
      description: d.descriptionCn,
      version: '1.0.0',
      accessLevel: 'Public',
      previewImageUrl: d.imageUrl,
      datasetMeta: {
        startYear: 2024,
        endYear: 2024,
        minLat: -90,
        maxLat: 90,
        minLon: -180,
        maxLon: 180,
        regions: ['全球'],
      },
    })
  ),
  {
    id: 'p2',
    name: '通用陆面模式（CoLM）',
    type: 'Model',
    description: '全球主流陆面模式之一，用于天气预报和气候研究，可供科研社区使用与进一步开发。',
    version: '2024',
    accessLevel: 'Public',
    previewImageUrl: '/模式.png',
  },
  {
    id: 'p3',
    name: '实时警报系统',
    type: 'System',
    description: '用于极端天气事件监测的业务仪表板。',
    version: 'Live',
    accessLevel: 'Restricted',
  },
];

export const MOCK_RESEARCH_CN: ResearchArea[] = [
  {
    id: 'r1',
    title: '大气物理',
    description: '研究云微物理和辐射传输过程。',
    iconName: 'CloudRain',
  },
  {
    id: 'r2',
    title: '数据同化',
    description: '结合观测数据与数值模型的先进方法。',
    iconName: 'Database',
  },
  {
    id: 'r3',
    title: '高性能计算',
    description: '为下一代百亿亿次级超级计算机优化代码。',
    iconName: 'Cpu',
  },
];

export const MOCK_FACILITIES_CN: Facility[] = [
  {
    id: 'f1',
    name: 'HPC 集群 "Gaia"',
    specs: '5,000 节点, 20PB 存储, 100Gbps 互连',
    accessInfo: '可通过 SSH 供内部员工和合作机构使用。',
  },
  {
    id: 'f2',
    name: '可视化实验室',
    specs: '8K 墙面显示器, VR 头显',
    accessInfo: '需通过内部门户预约。',
  },
];


// --- DATASET DETAILS EN ---

export const MOCK_DATASET_DETAILS_EN: DatasetDetail[] = [
  ...NC_SAMPLE_DATASETS.map(
    (d): DatasetDetail => ({
      id: d.id,
      name: d.nameEn,
      description: d.descriptionEn,
      version: '1.0.0',
      accessLevel: 'Public',
      imageUrl: d.imageUrl,
      meta: {
        startYear: 2024,
        endYear: 2024,
        minLat: -90,
        maxLat: 90,
        minLon: -180,
        maxLon: 180,
        regions: ['Global'],
      },
      longDescription: `This dataset provides a NetCDF sample file for ${d.nameEn}. It is packaged as a ready-to-download file for quick validation of the data access workflow and exploratory analysis.`,
      features: [
        'Global coverage',
        'NetCDF format (.nc)',
        'Suitable for quick visualization and pipeline testing',
        'Consistent naming and metadata for catalog browsing',
      ],
      variables: d.variables,
      resolution: 'Sample file',
      format: 'NetCDF (.nc)',
      updateFrequency: 'Static sample',
      citation: `Research Team (2026). ${d.nameEn}.`,
      downloadUrl: `/nc_file/${d.fileName}`,
    })
  ),
  {
    id: 'p2',
    name: 'Common Land Model (CoLM)',
    description: 'A widely used land surface model for Earth system modeling, weather forecasting, and climate research.',
    version: '2024',
    accessLevel: 'Public',
    imageUrl: '/模式.png',
    introImageUrl: '/模式.png',
    meta: {
      startYear: 2024,
      endYear: 2024,
      minLat: -90,
      maxLat: 90,
      minLon: -180,
      maxLon: 180,
      regions: ['Global']
    },
    longDescription: 'CoLM is a widely used land surface model. This page provides a Chinese introduction and an example downloadable file to validate the download workflow.',
    features: [
      'Land surface energy / water / carbon balance representation',
      'Supports weather forecasting and climate research applications',
      'Open for scientific use and further development'
    ],
    variables: ['Surface Energy Balance', 'Water Balance', 'Carbon Balance'],
    resolution: 'Model-dependent',
    format: 'Source code / configuration',
    updateFrequency: 'Versioned releases',
    citation: 'CoLM (2024). Common Land Model (CoLM).',
    downloadUrl: '/models/LSM04-陆面模式运行基本概念及CoLM介绍.pdf'
  }
];

// --- DATASET DETAILS CN ---

export const MOCK_DATASET_DETAILS_CN: DatasetDetail[] = [
  ...NC_SAMPLE_DATASETS.map(
    (d): DatasetDetail => ({
      id: d.id,
      name: d.nameCn,
      description: d.descriptionCn,
      version: '1.0.0',
      accessLevel: 'Public',
      imageUrl: d.imageUrl,
      meta: {
        startYear: 2024,
        endYear: 2024,
        minLat: -90,
        maxLat: 90,
        minLon: -180,
        maxLon: 180,
        regions: ['全球'],
      },
      longDescription: `本数据集提供“${d.nameCn}”的 NetCDF 样本文件，用于快速验证数据访问/下载流程，并支持科研用户开展探索性分析。`,
      features: [
        '全球覆盖',
        'NetCDF 格式（.nc）',
        '适用于快速可视化与流程测试',
        '统一的命名与元数据，便于目录检索',
      ],
      variables: d.variables,
      resolution: '示例文件',
      format: 'NetCDF（.nc）',
      updateFrequency: '静态示例',
      citation: `Research Team (2026). ${d.nameCn}。`,
      downloadUrl: `/nc_file/${d.fileName}`,
    })
  ),
  {
    id: 'p2',
    name: '通用陆面模式（CoLM）',
    description: '全球主流陆面模式之一，用于天气预报和气候研究，可供科研社区使用与进一步开发。',
    version: '2024',
    accessLevel: 'Public',
    imageUrl: '/模式.png',
    introImageUrl: '/模式.png',
    meta: {
      startYear: 2024,
      endYear: 2024,
      minLat: -90,
      maxLat: 90,
      minLon: -180,
      maxLon: 180,
      regions: ['全球']
    },
    longDescription: `一、陆面模式运行核心基础
核心系统与平衡方程：地球气候系统是包含大气、陆地、海洋、冰雪、地下圈层的动态系统，陆面模式的核心是通过数学方程描述关键平衡过程，包括地表能量平衡（涉及长短波辐射、潜热、感热、地面积热交换）、水分平衡（含蒸发、蒸腾、冠层蒸发、地表与地下径流、土壤湿度变化）、碳平衡（涉及总初级生产力、净初级生产力、动植物呼吸、碳库变化等）。
运行关键要素：
基础数据：需明确地表覆盖类型、属性数据等陆面自身特征信息；
输入（驱动）数据：包括风、压、温、湿、降水、辐射等传统大气变量，以及 CO₂浓度、气溶胶沉降速率、氮沉降速率等，需给定参考高度数值；
模型构成：将物理、化学、生态等过程的理论或统计关系转化为计算机代码，包含数值求解方案；
运行相关概念：涉及网格划分（含次网格）、垂直分层（土壤、积雪、植被等）、时空离散化、积分步长、差分格式、初值（冷启动 / 热启动）、初始积分自旋 - up、状态变量 / 预报量 / 诊断量等；
参数化：作为陆面模式的关键环节，是用数学公式和算法近似描述复杂陆面过程，通过实验观测或理论估算引入参数，陆面模式常被称为陆面过程参数化方案。

二、通用陆面模式（CoLM）发展与关联
起源与早期发展：CoLM 的前身是 1996 年 NCAR CSM 陆地工作组提出的社区陆面模式（CLM）框架，整合了 NCAR LSM、中科院大气所 IAP94、BATS 三款现有模型的优势；1999 年由戴永久博士开发初始代码，2003 年正式向建模社区推出。
分支与更名发展：2002 年后分为两支发展，NCAR 团队的版本逐步更新为 CLM2.0 至 CLM5.0；另一支在佐治亚理工学院和北京师范大学持续优化，2004 年根据 Robert Dickinson 建议更名为 CoLM，后续迭代至 CoLM2014、CoLM2024 版本。
当前定位：CoLM 是全球主流陆面模式之一，被纳入中国 CAS-ESM 等地球系统模型，用于天气预报和气候研究，可公开供科研社区使用与进一步开发。`,
    features: [
      '地表能量/水分/碳平衡过程描述',
      '适用于天气预报与气候研究',
      '面向科研社区开放与可扩展'
    ],
    variables: ['能量平衡', '水分平衡', '碳平衡'],
    resolution: '依赖配置与网格',
    format: '源码 / 配置',
    updateFrequency: '版本迭代发布',
    citation: 'CoLM (2024). 通用陆面模式（CoLM）。',
    downloadUrl: '/models/LSM04-陆面模式运行基本概念及CoLM介绍.pdf'
  }
];
