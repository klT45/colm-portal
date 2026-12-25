-- ===============================================
-- Training page content seed
-- Uses shared page_contents storage and generic page content APIs.
-- Page key:
--   - training
-- ===============================================

INSERT INTO `page_contents` (`page_key`, `draft_content_json`, `published_content_json`, `published`)
VALUES
(
  'training',
  '{
    "version": 1,
    "intro": {
      "cn": {
        "courses": [
          {
            "id": "course1",
            "title": "陆面模式培训",
            "description": "系统介绍通用陆面模式（CoLM）的理论基础、运行流程与科研应用，帮助学员建立完整的模式使用认知。",
            "duration": "5 天",
            "level": "进阶",
            "iconKey": "book-open",
            "color": "blue"
          },
          {
            "id": "course2",
            "title": "数据同化专题工作坊",
            "description": "围绕大气与陆面数据同化方法开展上机训练，覆盖资料预处理、方案配置与结果分析。",
            "duration": "3 天",
            "level": "高级",
            "iconKey": "graduation-cap",
            "color": "emerald"
          },
          {
            "id": "course3",
            "title": "气候数据分析实践",
            "description": "结合 Python 与科研工具链进行气候数据处理、可视化与分析，适合入门与跨学科研究者。",
            "duration": "4 天",
            "level": "初级",
            "iconKey": "users",
            "color": "purple"
          }
        ],
        "featureCards": [
          {
            "title": "资深导师授课",
            "description": "由长期从事陆气相互作用与陆面模式研究的一线科研人员带领学习。",
            "iconKey": "graduation-cap",
            "color": "blue"
          },
          {
            "title": "真实数据实训",
            "description": "围绕真实科研数据集与模式环境开展案例实践，强化动手能力。",
            "iconKey": "book-open",
            "color": "emerald"
          }
        ]
      },
      "en": {
        "courses": [
          {
            "id": "course1",
            "title": "Land Surface Model Training",
            "description": "Comprehensive course on the Common Land Model (CoLM) covering theory, implementation, and practical applications.",
            "duration": "5 days",
            "level": "Intermediate",
            "iconKey": "book-open",
            "color": "blue"
          },
          {
            "id": "course2",
            "title": "Data Assimilation Workshop",
            "description": "Hands-on workshop covering data assimilation techniques for atmospheric and land surface data.",
            "duration": "3 days",
            "level": "Advanced",
            "iconKey": "graduation-cap",
            "color": "emerald"
          },
          {
            "id": "course3",
            "title": "Climate Data Analysis",
            "description": "Learn to analyze and visualize climate datasets using Python and specialized tools.",
            "duration": "4 days",
            "level": "Beginner",
            "iconKey": "users",
            "color": "purple"
          }
        ],
        "featureCards": [
          {
            "title": "Expert Instructors",
            "description": "Learn from leading researchers in land-atmosphere interaction modeling.",
            "iconKey": "graduation-cap",
            "color": "blue"
          },
          {
            "title": "Hands-on Practice",
            "description": "Work with real datasets and models in practical sessions.",
            "iconKey": "book-open",
            "color": "emerald"
          }
        ]
      }
    },
    "download": {
      "cn": {
        "categories": [
          {
            "id": "materials",
            "title": "课程资料",
            "iconKey": "file-text",
            "color": "blue",
            "items": [
              { "name": "CoLM 用户手册", "size": "5.2 MB", "format": "PDF" },
              { "name": "数据同化手册", "size": "3.8 MB", "format": "PDF" },
              { "name": "气候分析教程", "size": "2.1 MB", "format": "PDF" },
              { "name": "模式参数参考", "size": "1.5 MB", "format": "PDF" }
            ]
          },
          {
            "id": "software",
            "title": "软件工具",
            "iconKey": "monitor",
            "color": "emerald",
            "items": [
              { "name": "CoLM 模式包", "size": "120 MB", "format": "ZIP" },
              { "name": "可视化工具集", "size": "45 MB", "format": "ZIP" },
              { "name": "分析脚本", "size": "15 MB", "format": "ZIP" }
            ]
          },
          {
            "id": "data",
            "title": "示例数据",
            "iconKey": "database",
            "color": "purple",
            "items": [
              { "name": "示例数据集 1", "size": "250 MB", "format": "NC" },
              { "name": "示例数据集 2", "size": "180 MB", "format": "NC" },
              { "name": "气候指数", "size": "45 MB", "format": "CSV" }
            ]
          }
        ],
        "note": {
          "title": "说明",
          "description": "部分资料下载前需要认证。如遇到问题，请联系团队获取协助。"
        }
      },
      "en": {
        "categories": [
          {
            "id": "materials",
            "title": "Course Materials",
            "iconKey": "file-text",
            "color": "blue",
            "items": [
              { "name": "CoLM User Guide", "size": "5.2 MB", "format": "PDF" },
              { "name": "Data Assimilation Handbook", "size": "3.8 MB", "format": "PDF" },
              { "name": "Climate Analysis Tutorial", "size": "2.1 MB", "format": "PDF" },
              { "name": "Model Parameters Reference", "size": "1.5 MB", "format": "PDF" }
            ]
          },
          {
            "id": "software",
            "title": "Software Tools",
            "iconKey": "monitor",
            "color": "emerald",
            "items": [
              { "name": "CoLM Model Package", "size": "120 MB", "format": "ZIP" },
              { "name": "Visualization Toolkit", "size": "45 MB", "format": "ZIP" },
              { "name": "Analysis Scripts", "size": "15 MB", "format": "ZIP" }
            ]
          },
          {
            "id": "data",
            "title": "Sample Data",
            "iconKey": "database",
            "color": "purple",
            "items": [
              { "name": "Sample Dataset 1", "size": "250 MB", "format": "NC" },
              { "name": "Sample Dataset 2", "size": "180 MB", "format": "NC" },
              { "name": "Climate Indices", "size": "45 MB", "format": "CSV" }
            ]
          }
        ],
        "note": {
          "title": "Note",
          "description": "Some materials may require authentication to download. If you encounter any issues, please contact us for assistance."
        }
      }
    }
  }',
  '{
    "version": 1,
    "intro": {
      "cn": {
        "courses": [
          {
            "id": "course1",
            "title": "陆面模式培训",
            "description": "系统介绍通用陆面模式（CoLM）的理论基础、运行流程与科研应用，帮助学员建立完整的模式使用认知。",
            "duration": "5 天",
            "level": "进阶",
            "iconKey": "book-open",
            "color": "blue"
          },
          {
            "id": "course2",
            "title": "数据同化专题工作坊",
            "description": "围绕大气与陆面数据同化方法开展上机训练，覆盖资料预处理、方案配置与结果分析。",
            "duration": "3 天",
            "level": "高级",
            "iconKey": "graduation-cap",
            "color": "emerald"
          },
          {
            "id": "course3",
            "title": "气候数据分析实践",
            "description": "结合 Python 与科研工具链进行气候数据处理、可视化与分析，适合入门与跨学科研究者。",
            "duration": "4 天",
            "level": "初级",
            "iconKey": "users",
            "color": "purple"
          }
        ],
        "featureCards": [
          {
            "title": "资深导师授课",
            "description": "由长期从事陆气相互作用与陆面模式研究的一线科研人员带领学习。",
            "iconKey": "graduation-cap",
            "color": "blue"
          },
          {
            "title": "真实数据实训",
            "description": "围绕真实科研数据集与模式环境开展案例实践，强化动手能力。",
            "iconKey": "book-open",
            "color": "emerald"
          }
        ]
      },
      "en": {
        "courses": [
          {
            "id": "course1",
            "title": "Land Surface Model Training",
            "description": "Comprehensive course on the Common Land Model (CoLM) covering theory, implementation, and practical applications.",
            "duration": "5 days",
            "level": "Intermediate",
            "iconKey": "book-open",
            "color": "blue"
          },
          {
            "id": "course2",
            "title": "Data Assimilation Workshop",
            "description": "Hands-on workshop covering data assimilation techniques for atmospheric and land surface data.",
            "duration": "3 days",
            "level": "Advanced",
            "iconKey": "graduation-cap",
            "color": "emerald"
          },
          {
            "id": "course3",
            "title": "Climate Data Analysis",
            "description": "Learn to analyze and visualize climate datasets using Python and specialized tools.",
            "duration": "4 days",
            "level": "Beginner",
            "iconKey": "users",
            "color": "purple"
          }
        ],
        "featureCards": [
          {
            "title": "Expert Instructors",
            "description": "Learn from leading researchers in land-atmosphere interaction modeling.",
            "iconKey": "graduation-cap",
            "color": "blue"
          },
          {
            "title": "Hands-on Practice",
            "description": "Work with real datasets and models in practical sessions.",
            "iconKey": "book-open",
            "color": "emerald"
          }
        ]
      }
    },
    "download": {
      "cn": {
        "categories": [
          {
            "id": "materials",
            "title": "课程资料",
            "iconKey": "file-text",
            "color": "blue",
            "items": [
              { "name": "CoLM 用户手册", "size": "5.2 MB", "format": "PDF" },
              { "name": "数据同化手册", "size": "3.8 MB", "format": "PDF" },
              { "name": "气候分析教程", "size": "2.1 MB", "format": "PDF" },
              { "name": "模式参数参考", "size": "1.5 MB", "format": "PDF" }
            ]
          },
          {
            "id": "software",
            "title": "软件工具",
            "iconKey": "monitor",
            "color": "emerald",
            "items": [
              { "name": "CoLM 模式包", "size": "120 MB", "format": "ZIP" },
              { "name": "可视化工具集", "size": "45 MB", "format": "ZIP" },
              { "name": "分析脚本", "size": "15 MB", "format": "ZIP" }
            ]
          },
          {
            "id": "data",
            "title": "示例数据",
            "iconKey": "database",
            "color": "purple",
            "items": [
              { "name": "示例数据集 1", "size": "250 MB", "format": "NC" },
              { "name": "示例数据集 2", "size": "180 MB", "format": "NC" },
              { "name": "气候指数", "size": "45 MB", "format": "CSV" }
            ]
          }
        ],
        "note": {
          "title": "说明",
          "description": "部分资料下载前需要认证。如遇到问题，请联系团队获取协助。"
        }
      },
      "en": {
        "categories": [
          {
            "id": "materials",
            "title": "Course Materials",
            "iconKey": "file-text",
            "color": "blue",
            "items": [
              { "name": "CoLM User Guide", "size": "5.2 MB", "format": "PDF" },
              { "name": "Data Assimilation Handbook", "size": "3.8 MB", "format": "PDF" },
              { "name": "Climate Analysis Tutorial", "size": "2.1 MB", "format": "PDF" },
              { "name": "Model Parameters Reference", "size": "1.5 MB", "format": "PDF" }
            ]
          },
          {
            "id": "software",
            "title": "Software Tools",
            "iconKey": "monitor",
            "color": "emerald",
            "items": [
              { "name": "CoLM Model Package", "size": "120 MB", "format": "ZIP" },
              { "name": "Visualization Toolkit", "size": "45 MB", "format": "ZIP" },
              { "name": "Analysis Scripts", "size": "15 MB", "format": "ZIP" }
            ]
          },
          {
            "id": "data",
            "title": "Sample Data",
            "iconKey": "database",
            "color": "purple",
            "items": [
              { "name": "Sample Dataset 1", "size": "250 MB", "format": "NC" },
              { "name": "Sample Dataset 2", "size": "180 MB", "format": "NC" },
              { "name": "Climate Indices", "size": "45 MB", "format": "CSV" }
            ]
          }
        ],
        "note": {
          "title": "Note",
          "description": "Some materials may require authentication to download. If you encounter any issues, please contact us for assistance."
        }
      }
    }
  }',
  1
)
ON DUPLICATE KEY UPDATE
  `draft_content_json` = VALUES(`draft_content_json`),
  `published_content_json` = VALUES(`published_content_json`),
  `published` = VALUES(`published`);
