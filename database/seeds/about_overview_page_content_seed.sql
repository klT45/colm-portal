-- ===============================================
-- About / Overview page content seed
-- Uses shared page_contents storage and generic page content APIs.
-- Page key:
--   - about-overview
-- ===============================================

INSERT INTO `page_contents` (`page_key`, `draft_content_json`, `published_content_json`, `published`)
VALUES
(
  'about-overview',
  '{
    "version": 1,
    "intro": {
      "cn": {
        "paragraphs": [
          "戴永久陆面模式研发团队由中山大学戴永久教授领衔。",
          "团队专注于从局部、中尺度、区域乃至全球不同尺度，科学认知陆气相互作用的机制与规律，并延伸至相关前沿问题。这些相互作用涉及生物物理、生物地球化学及生物地理等多重效应。我们综合运用陆面过程模拟、全球与区域大气模式、统计方法、机器学习等技术手段，并结合野外观测与卫星遥感数据开展研究。核心研究工具包括通用陆面模式、全球/区域多尺度先进预报系统以及气候版天气研究与预报模式等。",
          "团队现由科研教师、博士后、研究生及访问学者组成，围绕一系列前沿科学问题展开探索。我们与中国气象局、中国科学院所属多家科研机构，以及国际多个天气与气候模拟团队保持着长期密切的合作关系。"
        ]
      },
      "en": {
        "paragraphs": [
          "The Land-Atmosphere Interaction Research Team is led by Professor Dai Yongjiu at Sun Yat-sen University.",
          "Our team focuses on scientifically understanding the mechanisms and patterns of land-atmosphere interactions across different scales - local, mesoscale, regional, and global. These interactions involve biophysical, biogeochemical, and biogeographic effects. We employ land surface process simulation, global and regional atmospheric modeling, statistical methods, and machine learning techniques, combined with field observations and satellite remote sensing data. Our core research tools include the Common Land Model, global/regional multi-scale advanced forecasting systems, and the climate version of the Weather Research and Forecasting model.",
          "Our team consists of faculty, postdoctoral researchers, graduate students, and visiting scholars, exploring a series of frontier scientific issues. We maintain long-term close collaborations with the China Meteorological Administration, multiple research institutes of the Chinese Academy of Sciences, and international weather and climate modeling teams."
        ]
      }
    },
    "visual": {
      "cn": {
        "imageUrl": "/images/guanyu.png",
        "alt": "团队照片"
      },
      "en": {
        "imageUrl": "/images/guanyu.png",
        "alt": "Team Photo"
      }
    }
  }',
  '{
    "version": 1,
    "intro": {
      "cn": {
        "paragraphs": [
          "戴永久陆面模式研发团队由中山大学戴永久教授领衔。",
          "团队专注于从局部、中尺度、区域乃至全球不同尺度，科学认知陆气相互作用的机制与规律，并延伸至相关前沿问题。这些相互作用涉及生物物理、生物地球化学及生物地理等多重效应。我们综合运用陆面过程模拟、全球与区域大气模式、统计方法、机器学习等技术手段，并结合野外观测与卫星遥感数据开展研究。核心研究工具包括通用陆面模式、全球/区域多尺度先进预报系统以及气候版天气研究与预报模式等。",
          "团队现由科研教师、博士后、研究生及访问学者组成，围绕一系列前沿科学问题展开探索。我们与中国气象局、中国科学院所属多家科研机构，以及国际多个天气与气候模拟团队保持着长期密切的合作关系。"
        ]
      },
      "en": {
        "paragraphs": [
          "The Land-Atmosphere Interaction Research Team is led by Professor Dai Yongjiu at Sun Yat-sen University.",
          "Our team focuses on scientifically understanding the mechanisms and patterns of land-atmosphere interactions across different scales - local, mesoscale, regional, and global. These interactions involve biophysical, biogeochemical, and biogeographic effects. We employ land surface process simulation, global and regional atmospheric modeling, statistical methods, and machine learning techniques, combined with field observations and satellite remote sensing data. Our core research tools include the Common Land Model, global/regional multi-scale advanced forecasting systems, and the climate version of the Weather Research and Forecasting model.",
          "Our team consists of faculty, postdoctoral researchers, graduate students, and visiting scholars, exploring a series of frontier scientific issues. We maintain long-term close collaborations with the China Meteorological Administration, multiple research institutes of the Chinese Academy of Sciences, and international weather and climate modeling teams."
        ]
      }
    },
    "visual": {
      "cn": {
        "imageUrl": "/images/guanyu.png",
        "alt": "团队照片"
      },
      "en": {
        "imageUrl": "/images/guanyu.png",
        "alt": "Team Photo"
      }
    }
  }',
  1
)
ON DUPLICATE KEY UPDATE
  `draft_content_json` = VALUES(`draft_content_json`),
  `published_content_json` = VALUES(`published_content_json`),
  `published` = VALUES(`published`);
