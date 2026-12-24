// Static research content layer for the About / Research page.
// This content is intentionally kept in the frontend for now because:
// 1. it is relatively stable reference material,
// 2. there is no editor workflow for it yet,
// 3. Phase 3 requires a clearly named static content layer when backend migration is deferred.

export interface ResearchSection {
  id: string;
  title: string;
  content: string[];
}

export interface ResearchItem {
  id: string;
  title: string;
  items: string[];
}

export const researchContent = {
  intro: {
    en: `Currently, our main activities include: a) land process research and land model development, b) coupling land schemes with mesoscale atmospheric models, c) land data development. We aim to provide community modeling tools and data for multidisciplinary climate and Earth system research, including atmospheric science, hydrology, geography, ecology, soil science, remote sensing, etc.`,
    cn: `目前，我们的主要活动包括：a）陆地过程研究和土地模型开发，b）将土地方案与中尺度大气模型耦合，c）土地数据开发。希望为涉及多学科的气候和地球系统研究提供社区建模工具和数据，包括大气科学、水文学、地理学、生态学、土壤科学、遥感等。`,
  },

  sections: {
    en: {
      landModel: {
        title: 'Land Model Development',
        subtitle: '1. Land Surface Process Parameterization',
        focusText: 'Focusing on improving the following components of the Common Land Model:',
        components: [
          'Hydrological module',
          'Glacier module',
          'Wetland module',
          'Lake module',
          'River routing module',
          '3D canopy radiation transfer module',
          '3D canopy turbulence transfer module',
          'Slope radiation transfer module',
          'Dynamic vegetation module',
          'Biogeochemical process module',
          'Plant physiology module',
          'Plant phenology module',
          'Crop module',
          'Urban canopy module',
        ],
        phenologyText: `Focus on developing robust models for leaf bud burst and leaf falling time. The project will be based on experimental methods, direct phenological observations and remote sensing technology. China has a very complete phenological observation network, but the use of data for modeling is relatively limited.`,
      },
      landProcess: {
        subtitle: '2. Land Surface Process Research',
        content: `We develop and apply novel methods to understand land surface processes through analyzing field observations and remote sensing data, as well as modeling using land surface models, Earth system models, statistical methods, machine learning and big data technologies.`,
      },
      coupling: {
        title: 'Land-Atmosphere Coupling',
        content: 'Integrating the Common Land Model with regional/global atmospheric and Earth system models:',
        models: [
          'GRAPES - Global and Regional Multiscale Advanced Prediction Model System',
          'RSM - Regional Spectral Model',
          'RegCM3 - Regional Climate Model Version 3',
          'CWRF - Climate Version of the Weather and Research Forecasting Modeling System',
          'FGOALS - Flexible Global Ocean-Atmosphere-Land System Model',
          'BNU-ESM - Beijing Normal University Earth System Model',
          'CAS-ESM - Chinese Academy of Sciences Earth System Model',
          'BCC-ESM - Beijing Climate Center Earth System Model',
          'SYCIM - Sun Yat-sen University Community Integrated Model',
        ],
      },
      landData: {
        title: 'Land Data Development',
        content: 'We have developed multiple high-resolution land surface datasets as follows:',
        datasets: [
          'Global deep-to-bedrock dataset for Earth system modeling',
          'Global dataset of soil, hydraulic and thermal energy parameters for Earth system modeling',
          'Global soil dataset for Earth system modeling',
          'China soil hydraulic parameter dataset modeled using surface moving functions',
          'China soil characteristic dataset for regional land surface process modeling',
          'China land cover and land use dataset',
          'LAI dataset for land surface and climate modeling',
          'Plant phenology (time-invariant vegetation parameters - morphological and physiological characteristics, time-varying vegetation parameters)',
          'High-resolution regional meteorological forcing dataset for land surface modeling',
        ],
      },
    },
    cn: {
      landModel: {
        title: '土地模型开发',
        subtitle: '1. 地表过程参数化',
        focusText: '重点改进共同土地模型的以下部分：',
        components: [
          '水文模块',
          '冰川模块',
          '湿地模块',
          '湖泊模块',
          '河流路由模块',
          '三维冠层辐射传输模块',
          '三维冠层湍流传输模块',
          '山坡辐射传输模块',
          '动态植被模块',
          '生物地球化学过程模块',
          '植物生理学模块',
          '植物物候模块',
          '作物模块',
          '城市冠层模块',
        ],
        phenologyText: `重点探索叶芽萌发和落叶时间的稳健模型。该项目将基于实验方法、直接物候观测和遥感技术。中国拥有非常完善的物候观测网络，但数据用于建模的使用较为有限。`,
      },
      landProcess: {
        subtitle: '2. 地表过程研究',
        content: '我们通过分析实地观测和遥感数据，以及利用地表模型和地球系统模型、统计方法、机器学习和大数据技术等技术进行建模，开发并应用新颖的方法来理解地表过程。',
      },
      coupling: {
        title: '陆地-大气耦合',
        content: '将共同土地模型与区域/全球大气及地球系统模型结合：',
        models: [
          'GRAPES - 全球及区域多尺度高级预报模型系统',
          'RSM - 区域谱模型',
          'RegCM3 - 区域气候模型版本3',
          'CWRF - 天气与研究预报建模系统的气候版本',
          'FGOALS - 灵活全球海洋-大气-陆地系统模型',
          'BNU-ESM - 北京师范大学地球系统模型',
          'CAS-ESM - 中国科学院地球系统模型',
          'BCC-ESM - 北京气候中心地球系统模型',
          'SYCIM - 中山大学社区综合模型',
        ],
      },
      landData: {
        title: '土地数据开发',
        content: '我们开发了多个高分辨率地表数据集，具体如下：',
        datasets: [
          '地球系统建模的全球深度至基岩数据集',
          '用于地球系统建模的土壤、水力和热能参数的全球数据集',
          '用于地球系统建模的全球土壤数据集',
          '中国土壤水力参数数据集，采用地表移动函数建模',
          '中国土壤特征数据集用于区域地表过程建模',
          '中国土地覆盖与土地利用数据集',
          'LAI用于陆地表面和气候建模的数据集',
          '植物物候学（时间不变植被参数——形态和生理特性，时间变化植被参数）',
          '用于地表建模的高分辨率区域气象强迫数据集',
        ],
      },
    },
  },
};

export const getResearchContent = (lang: 'en' | 'cn') => {
  return {
    intro: researchContent.intro[lang],
    sections: researchContent.sections[lang],
  };
};
