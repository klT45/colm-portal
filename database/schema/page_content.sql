-- ===============================================
-- Page Content Table
-- Stores business content snapshots for editable pages.
-- UI labels and small interface copy should remain in frontend i18n.
-- ===============================================

CREATE TABLE IF NOT EXISTS `page_contents` (
    `id` BIGINT NOT NULL AUTO_INCREMENT COMMENT 'Primary key',
    `page_key` VARCHAR(128) NOT NULL COMMENT 'Page identifier, e.g. home',
    `draft_content_json` LONGTEXT NOT NULL COMMENT 'Draft business content JSON',
    `published_content_json` LONGTEXT DEFAULT NULL COMMENT 'Published business content JSON',
    `published` TINYINT(1) NOT NULL DEFAULT 0 COMMENT 'Whether published snapshot exists',
    `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'Created time',
    `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Updated time',
    PRIMARY KEY (`id`),
    UNIQUE KEY `uk_page_contents_page_key` (`page_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='Editable page business content snapshots';

-- ===============================================
-- Initial homepage content seed
-- Migration scope for Phase 2:
-- 1. hero title and description
-- 2. hero slides
-- 3. highlight cards
-- 4. product entries
-- Not migrated here:
-- - UI labels
-- - button wording
-- - layout order/schema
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
          "title": "Advancing Climate & Environmental Research Through Land-Atmosphere Interaction",
          "description": "Led by Professor Yongjiu Dai at Sun Yat-sen University, the Land-Atmosphere Interaction Research Group conducts multi-scale studies of land-atmosphere biophysical and biochemical effects, integrating model simulation, machine learning, and satellite observations while working closely with domestic and international meteorological research institutions."
        }
      },
      "heroSlides": {
        "cn": [
          {
            "image": "/swvl1_in_1_volumetric_soil_water_layer_1.png",
            "title": "全球表层土壤湿度数据集",
            "timeResolution": "逐日 / 0.1°",
            "dataTime": "1981-2020",
            "description": "面向陆气相互作用研究的核心数据产品，适用于时空变化分析、区域对比和科研教学展示。",
            "tags": ["Soil Moisture", "Land Surface", "Reanalysis"],
            "route": "/datasets"
          },
          {
            "image": "/模式.png",
            "title": "CoLM 模式开发与评估流程",
            "timeResolution": "版本化产出",
            "dataTime": "持续更新",
            "description": "围绕陆面模式、参数化方案和评估流程组织资源，支持模型复现、对比实验与持续迭代。",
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
            "description": "A core data product for land-atmosphere studies, suited to spatiotemporal analysis, regional comparison, and research communication.",
            "tags": ["Soil Moisture", "Land Surface", "Reanalysis"],
            "route": "/datasets"
          },
          {
            "image": "/模式.png",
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
            "description": "查看出版物模块中的最新通讯、代表论文与阶段性研究输出。",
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
            "image": "/模式.png",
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
            "image": "/模式.png",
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
            "image": "/模式.png",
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
            "image": "/模式.png",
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
          "title": "Advancing Climate & Environmental Research Through Land-Atmosphere Interaction",
          "description": "Led by Professor Yongjiu Dai at Sun Yat-sen University, the Land-Atmosphere Interaction Research Group conducts multi-scale studies of land-atmosphere biophysical and biochemical effects, integrating model simulation, machine learning, and satellite observations while working closely with domestic and international meteorological research institutions."
        }
      },
      "heroSlides": {
        "cn": [
          {
            "image": "/swvl1_in_1_volumetric_soil_water_layer_1.png",
            "title": "全球表层土壤湿度数据集",
            "timeResolution": "逐日 / 0.1°",
            "dataTime": "1981-2020",
            "description": "面向陆气相互作用研究的核心数据产品，适用于时空变化分析、区域对比和科研教学展示。",
            "tags": ["Soil Moisture", "Land Surface", "Reanalysis"],
            "route": "/datasets"
          },
          {
            "image": "/模式.png",
            "title": "CoLM 模式开发与评估流程",
            "timeResolution": "版本化产出",
            "dataTime": "持续更新",
            "description": "围绕陆面模式、参数化方案和评估流程组织资源，支持模型复现、对比实验与持续迭代。",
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
            "description": "A core data product for land-atmosphere studies, suited to spatiotemporal analysis, regional comparison, and research communication.",
            "tags": ["Soil Moisture", "Land Surface", "Reanalysis"],
            "route": "/datasets"
          },
          {
            "image": "/模式.png",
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
            "description": "查看出版物模块中的最新通讯、代表论文与阶段性研究输出。",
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
            "image": "/模式.png",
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
            "image": "/模式.png",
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
            "image": "/模式.png",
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
            "image": "/模式.png",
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
