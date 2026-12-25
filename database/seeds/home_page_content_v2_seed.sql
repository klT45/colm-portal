-- ===============================================
-- Homepage page_contents v2 seed / upgrade script
-- Purpose:
-- 1. Preserve homepage business content during Phase 2 migration
-- 2. Fill newly migrated fields used by the frontend:
--    - highlightSection
--    - productSection
--    - quickStats
-- 3. Upsert both draft and published snapshots in one shot
-- ===============================================

INSERT INTO `page_contents` (`page_key`, `draft_content_json`, `published_content_json`, `published`)
VALUES (
  'home',
  '{
    "version": 1,
    "hero": {
      "cn": {
        "title": "聚焦陆气相互作用 助力气候与环境研究",
        "description": "中山大学戴永久教授领衔陆地 - 大气相互作用研究组，立足多尺度开展陆气生物物理、生化等效应研究，融合模型模拟、机器学习及卫星观测，依托专业科研模型，汇聚多元科研人才并与国内外气象科研机构深度合作。"
      },
      "en": {
        "title": "Advancing Climate and Environmental Research Through Land-Atmosphere Interaction",
        "description": "Led by Professor Yongjiu Dai at Sun Yat-sen University, the Land-Atmosphere Interaction Research Group conducts multi-scale studies of land-atmosphere biophysical and biochemical effects, integrating model simulation, machine learning, and satellite observations."
      }
    },
    "highlightSection": {
      "cn": {
        "eyebrow": "平台聚合",
        "title": "近期重点内容",
        "description": "从研究成果、团队动态到核心资源入口，帮助访问者快速定位近期值得查看的内容。"
      },
      "en": {
        "eyebrow": "Platform highlights",
        "title": "Recent featured content",
        "description": "From research outputs and team updates to core resource entry points, this area helps visitors quickly find what matters now."
      }
    },
    "productSection": {
      "cn": {
        "eyebrow": "产品信息",
        "title": "核心产品入口",
        "description": "本站集中提供陆面模式相关产品、重点科研数据集、模式开发资源与平台运行支撑信息，方便访问者快速了解平台能够提供的核心内容。"
      },
      "en": {
        "eyebrow": "Product information",
        "title": "Core product entry points",
        "description": "This section outlines the platform core offerings, including land-surface model products, featured datasets, development resources, and operational support content."
      }
    },
    "quickStats": {
      "cn": [
        { "label": "重点数据入口", "value": "Datasets" },
        { "label": "模式与系统", "value": "Models" },
        { "label": "研究成果", "value": "Papers" }
      ],
      "en": [
        { "label": "Featured data entry", "value": "Datasets" },
        { "label": "Models and systems", "value": "Models" },
        { "label": "Research outputs", "value": "Papers" }
      ]
    },
    "heroSlides": {
      "cn": [
        {
          "image": "/swvl1_in_1_volumetric_soil_water_layer_1.png",
          "title": "全球表层土壤湿度数据集",
          "timeResolution": "逐日 / 0.1°",
          "dataTime": "1981-2020",
          "description": "用于陆气相互作用研究、时空分析与教学展示的重点数据产品。",
          "tags": ["Soil Moisture", "Land Surface", "Reanalysis"],
          "route": "/datasets"
        },
        {
          "image": "/妯″紡.png",
          "title": "CoLM 模式开发与评估流程",
          "timeResolution": "版本化产出",
          "dataTime": "持续更新",
          "description": "围绕陆面模式、参数化方案与评估流程组织资源，支撑模型复现、对比实验与持续迭代。",
          "tags": ["CoLM", "Modeling", "Evaluation"],
          "route": "/products"
        },
        {
          "image": "/123.png",
          "title": "近期论文与研究成果专题",
          "timeResolution": "专题聚合",
          "dataTime": "2025-2026",
          "description": "集中展示团队近期论文、实事通讯和代表性研究输出，便于访问者快速进入成果阅读入口。",
          "tags": ["Publication", "Newsletter", "Research"],
          "route": "/publications"
        }
      ],
      "en": [
        {
          "image": "/swvl1_in_1_volumetric_soil_water_layer_1.png",
          "title": "Global Surface Soil Moisture Dataset",
          "timeResolution": "Daily / 0.1°",
          "dataTime": "1981-2020",
          "description": "A featured dataset for land-atmosphere studies, spatiotemporal analysis, and research communication.",
          "tags": ["Soil Moisture", "Land Surface", "Reanalysis"],
          "route": "/datasets"
        },
        {
          "image": "/妯″紡.png",
          "title": "CoLM Development and Evaluation Workflow",
          "timeResolution": "Versioned outputs",
          "dataTime": "Continuously updated",
          "description": "Resources organized around land-surface modeling, parameterization, and reproducible evaluation for iterative research work.",
          "tags": ["CoLM", "Modeling", "Evaluation"],
          "route": "/products"
        },
        {
          "image": "/123.png",
          "title": "Recent Publications and Research Outputs",
          "timeResolution": "Curated collection",
          "dataTime": "2025-2026",
          "description": "A direct entry to recent papers, newsletters, and representative outputs from the research team.",
          "tags": ["Publication", "Newsletter", "Research"],
          "route": "/publications"
        }
      ]
    },
    "highlightCards": {
      "cn": [
        {
          "title": "最新研究成果",
          "description": "查看出版物模块中的实事通讯、代表论文与阶段性研究输出。",
          "image": "/123.png",
          "tag": "实事通讯",
          "route": "/publications"
        },
        {
          "title": "团队新闻",
          "description": "浏览近期团队活动、合作交流与实验室动态。",
          "image": "/group_photo_2016a.jpg",
          "tag": "News",
          "route": "/about"
        },
        {
          "title": "重点数据集",
          "description": "进入产品信息中的数据集模块，查看平台核心数据资源与说明。",
          "image": "/swvl1_in_1_volumetric_soil_water_layer_1.png",
          "tag": "Dataset",
          "route": "/datasets"
        },
        {
          "title": "模式资源",
          "description": "进入产品信息中的模式相关页面，获取开发、评估与模拟资源。",
          "image": "/妯″紡.png",
          "tag": "Model",
          "route": "/products"
        }
      ],
      "en": [
        {
          "title": "Latest research output",
          "description": "Open newsletters, representative papers, and recent outputs in Publications.",
          "image": "/123.png",
          "tag": "Newsletter",
          "route": "/publications"
        },
        {
          "title": "Team news",
          "description": "Browse recent team activity, collaborations, and lab updates.",
          "image": "/group_photo_2016a.jpg",
          "tag": "News",
          "route": "/about"
        },
        {
          "title": "Featured datasets",
          "description": "Go to the dataset area to view core platform data resources and notes.",
          "image": "/swvl1_in_1_volumetric_soil_water_layer_1.png",
          "tag": "Dataset",
          "route": "/datasets"
        },
        {
          "title": "Model resources",
          "description": "Open model-related pages for development, evaluation, and simulation resources.",
          "image": "/妯″紡.png",
          "tag": "Model",
          "route": "/products"
        }
      ]
    },
    "productEntries": {
      "cn": [
        {
          "title": "数据集",
          "description": "查看重点数据产品、变量说明、时间分辨率和访问入口。",
          "image": "/swvl1_in_1_volumetric_soil_water_layer_1.png",
          "route": "/datasets"
        },
        {
          "title": "模式开发",
          "description": "进入 CoLM 模式资源、评估流程和相关开发说明页面。",
          "image": "/妯″紡.png",
          "route": "/products"
        },
        {
          "title": "实时预测",
          "description": "查看平台运行支撑、系统能力和预测服务相关入口。",
          "image": "/1_92.jpg",
          "route": "/infrastructure"
        }
      ],
      "en": [
        {
          "title": "Datasets",
          "description": "View featured data products, variable notes, time resolution, and access entries.",
          "image": "/swvl1_in_1_volumetric_soil_water_layer_1.png",
          "route": "/datasets"
        },
        {
          "title": "Model development",
          "description": "Open CoLM resources, evaluation workflows, and development-oriented content.",
          "image": "/妯″紡.png",
          "route": "/products"
        },
        {
          "title": "Real-time forecasting",
          "description": "Review platform support, system capability, and forecasting-related service entries.",
          "image": "/1_92.jpg",
          "route": "/infrastructure"
        }
      ]
    }
  }',
  '{
    "version": 1,
    "hero": {
      "cn": {
        "title": "聚焦陆气相互作用 助力气候与环境研究",
        "description": "中山大学戴永久教授领衔陆地 - 大气相互作用研究组，立足多尺度开展陆气生物物理、生化等效应研究，融合模型模拟、机器学习及卫星观测，依托专业科研模型，汇聚多元科研人才并与国内外气象科研机构深度合作。"
      },
      "en": {
        "title": "Advancing Climate and Environmental Research Through Land-Atmosphere Interaction",
        "description": "Led by Professor Yongjiu Dai at Sun Yat-sen University, the Land-Atmosphere Interaction Research Group conducts multi-scale studies of land-atmosphere biophysical and biochemical effects, integrating model simulation, machine learning, and satellite observations."
      }
    },
    "highlightSection": {
      "cn": {
        "eyebrow": "平台聚合",
        "title": "近期重点内容",
        "description": "从研究成果、团队动态到核心资源入口，帮助访问者快速定位近期值得查看的内容。"
      },
      "en": {
        "eyebrow": "Platform highlights",
        "title": "Recent featured content",
        "description": "From research outputs and team updates to core resource entry points, this area helps visitors quickly find what matters now."
      }
    },
    "productSection": {
      "cn": {
        "eyebrow": "产品信息",
        "title": "核心产品入口",
        "description": "本站集中提供陆面模式相关产品、重点科研数据集、模式开发资源与平台运行支撑信息，方便访问者快速了解平台能够提供的核心内容。"
      },
      "en": {
        "eyebrow": "Product information",
        "title": "Core product entry points",
        "description": "This section outlines the platform core offerings, including land-surface model products, featured datasets, development resources, and operational support content."
      }
    },
    "quickStats": {
      "cn": [
        { "label": "重点数据入口", "value": "Datasets" },
        { "label": "模式与系统", "value": "Models" },
        { "label": "研究成果", "value": "Papers" }
      ],
      "en": [
        { "label": "Featured data entry", "value": "Datasets" },
        { "label": "Models and systems", "value": "Models" },
        { "label": "Research outputs", "value": "Papers" }
      ]
    },
    "heroSlides": {
      "cn": [
        {
          "image": "/swvl1_in_1_volumetric_soil_water_layer_1.png",
          "title": "全球表层土壤湿度数据集",
          "timeResolution": "逐日 / 0.1°",
          "dataTime": "1981-2020",
          "description": "用于陆气相互作用研究、时空分析与教学展示的重点数据产品。",
          "tags": ["Soil Moisture", "Land Surface", "Reanalysis"],
          "route": "/datasets"
        },
        {
          "image": "/妯″紡.png",
          "title": "CoLM 模式开发与评估流程",
          "timeResolution": "版本化产出",
          "dataTime": "持续更新",
          "description": "围绕陆面模式、参数化方案与评估流程组织资源，支撑模型复现、对比实验与持续迭代。",
          "tags": ["CoLM", "Modeling", "Evaluation"],
          "route": "/products"
        },
        {
          "image": "/123.png",
          "title": "近期论文与研究成果专题",
          "timeResolution": "专题聚合",
          "dataTime": "2025-2026",
          "description": "集中展示团队近期论文、实事通讯和代表性研究输出，便于访问者快速进入成果阅读入口。",
          "tags": ["Publication", "Newsletter", "Research"],
          "route": "/publications"
        }
      ],
      "en": [
        {
          "image": "/swvl1_in_1_volumetric_soil_water_layer_1.png",
          "title": "Global Surface Soil Moisture Dataset",
          "timeResolution": "Daily / 0.1°",
          "dataTime": "1981-2020",
          "description": "A featured dataset for land-atmosphere studies, spatiotemporal analysis, and research communication.",
          "tags": ["Soil Moisture", "Land Surface", "Reanalysis"],
          "route": "/datasets"
        },
        {
          "image": "/妯″紡.png",
          "title": "CoLM Development and Evaluation Workflow",
          "timeResolution": "Versioned outputs",
          "dataTime": "Continuously updated",
          "description": "Resources organized around land-surface modeling, parameterization, and reproducible evaluation for iterative research work.",
          "tags": ["CoLM", "Modeling", "Evaluation"],
          "route": "/products"
        },
        {
          "image": "/123.png",
          "title": "Recent Publications and Research Outputs",
          "timeResolution": "Curated collection",
          "dataTime": "2025-2026",
          "description": "A direct entry to recent papers, newsletters, and representative outputs from the research team.",
          "tags": ["Publication", "Newsletter", "Research"],
          "route": "/publications"
        }
      ]
    },
    "highlightCards": {
      "cn": [
        {
          "title": "最新研究成果",
          "description": "查看出版物模块中的实事通讯、代表论文与阶段性研究输出。",
          "image": "/123.png",
          "tag": "实事通讯",
          "route": "/publications"
        },
        {
          "title": "团队新闻",
          "description": "浏览近期团队活动、合作交流与实验室动态。",
          "image": "/group_photo_2016a.jpg",
          "tag": "News",
          "route": "/about"
        },
        {
          "title": "重点数据集",
          "description": "进入产品信息中的数据集模块，查看平台核心数据资源与说明。",
          "image": "/swvl1_in_1_volumetric_soil_water_layer_1.png",
          "tag": "Dataset",
          "route": "/datasets"
        },
        {
          "title": "模式资源",
          "description": "进入产品信息中的模式相关页面，获取开发、评估与模拟资源。",
          "image": "/妯″紡.png",
          "tag": "Model",
          "route": "/products"
        }
      ],
      "en": [
        {
          "title": "Latest research output",
          "description": "Open newsletters, representative papers, and recent outputs in Publications.",
          "image": "/123.png",
          "tag": "Newsletter",
          "route": "/publications"
        },
        {
          "title": "Team news",
          "description": "Browse recent team activity, collaborations, and lab updates.",
          "image": "/group_photo_2016a.jpg",
          "tag": "News",
          "route": "/about"
        },
        {
          "title": "Featured datasets",
          "description": "Go to the dataset area to view core platform data resources and notes.",
          "image": "/swvl1_in_1_volumetric_soil_water_layer_1.png",
          "tag": "Dataset",
          "route": "/datasets"
        },
        {
          "title": "Model resources",
          "description": "Open model-related pages for development, evaluation, and simulation resources.",
          "image": "/妯″紡.png",
          "tag": "Model",
          "route": "/products"
        }
      ]
    },
    "productEntries": {
      "cn": [
        {
          "title": "数据集",
          "description": "查看重点数据产品、变量说明、时间分辨率和访问入口。",
          "image": "/swvl1_in_1_volumetric_soil_water_layer_1.png",
          "route": "/datasets"
        },
        {
          "title": "模式开发",
          "description": "进入 CoLM 模式资源、评估流程和相关开发说明页面。",
          "image": "/妯″紡.png",
          "route": "/products"
        },
        {
          "title": "实时预测",
          "description": "查看平台运行支撑、系统能力和预测服务相关入口。",
          "image": "/1_92.jpg",
          "route": "/infrastructure"
        }
      ],
      "en": [
        {
          "title": "Datasets",
          "description": "View featured data products, variable notes, time resolution, and access entries.",
          "image": "/swvl1_in_1_volumetric_soil_water_layer_1.png",
          "route": "/datasets"
        },
        {
          "title": "Model development",
          "description": "Open CoLM resources, evaluation workflows, and development-oriented content.",
          "image": "/妯″紡.png",
          "route": "/products"
        },
        {
          "title": "Real-time forecasting",
          "description": "Review platform support, system capability, and forecasting-related service entries.",
          "image": "/1_92.jpg",
          "route": "/infrastructure"
        }
      ]
    }
  }',
  1
)
ON DUPLICATE KEY UPDATE
  `draft_content_json` = VALUES(`draft_content_json`),
  `published_content_json` = VALUES(`published_content_json`),
  `published` = VALUES(`published`);
