-- ===============================================
-- About / Careers page content seed
-- Uses shared page_contents storage and generic page content APIs.
-- Page key:
--   - about-careers
-- ===============================================

INSERT INTO `page_contents` (`page_key`, `draft_content_json`, `published_content_json`, `published`)
VALUES
(
  'about-careers',
  '{
    "version": 1,
    "intro": {
      "cn": {
        "paragraphs": [
          "陆地-大气相互作用研究组为气象学及全球/区域环境科学的研究生涯做好准备。陆地-大气相互作用研究组的研究生来自物理学、数学、化学、气象学、地理学和生态学等多个学科。机会广泛，使得这些背景对陆地-大气相互作用的特定子领域具有价值。陆地-大气相互作用研究组的研究项目和研究生课程密切相关，准备充分的研究生通常会很快开始研究工作。",
          "陆地-大气相互作用研究组提供研究生课程，授予理学硕士（M.S.）和哲学博士（Ph.D.）学位。"
        ]
      },
      "en": {
        "paragraphs": [
          "The Land-Atmosphere Interaction Research Group prepares students for graduate study in meteorology and global or regional environmental science. Our graduate researchers come from physics, mathematics, chemistry, meteorology, geography, ecology, and other disciplines, and those varied backgrounds are valuable for specific subfields of land-atmosphere interaction research.",
          "Research projects are closely integrated with graduate coursework, so well-prepared students usually transition into research work quickly. The group offers graduate-level training leading to M.S. and Ph.D. degrees."
        ]
      }
    },
    "master": {
      "cn": {
        "requirementsTitle": "（一）学业水平条件（满足其一即可）",
        "requirements": [
          "国家承认学历的应届本科毕业生（含普通高校、成人高校、普通高校举办的成人高等学历教育应届本科毕业生），及自学考试、网络教育届时可毕业本科生（录取当年入学前须取得本科毕业证书或教育部留学服务中心《国（境）外学历学位认证书》）。",
          "具有国家承认的本科毕业学历的人员。",
          "获得国家承认的高职（专科）毕业学历后满2年及以上人员，或国家承认学历的本科结业生，按本科毕业同等学力身份报考。",
          "已获硕士、博士研究生学历或学位的人员。"
        ],
        "recommendationTitle": "（二）推免生申请条件",
        "recommendations": [
          "中华人民共和国公民；拥护中国共产党的领导，品德良好，遵纪守法；",
          "在目前就读学校取得教育部推荐免试研究生资格的优秀应届本科毕业生；",
          "学术研究兴趣浓厚，具有较强的创新意识、创新能力和作为博士、硕士研究生培养的潜质；",
          "诚实守信，学风端正，未受过任何处分；",
          "身体健康状况符合国家和中山大学规定的体检要求；",
          "入学前须本科毕业并获得学士学位。"
        ]
      },
      "en": {
        "requirementsTitle": "(1) Academic qualification requirements",
        "requirements": [
          "Applicants may be graduating bachelor students from accredited institutions, including regular higher-education programs, adult higher education, self-study examinations, and online education programs, provided that a bachelor degree certificate or an officially recognized overseas degree certification is obtained before enrollment.",
          "Applicants who already hold an accredited bachelor degree are eligible to apply.",
          "Applicants with an accredited higher-vocational or associate degree obtained at least two years earlier, or bachelor-level students who completed their studies without receiving the degree, may apply under equivalent academic qualification rules.",
          "Applicants who already hold a master or doctoral degree may also apply."
        ],
        "recommendationTitle": "(2) Recommended-admission application requirements",
        "recommendations": [
          "Applicants must be citizens of the People''s Republic of China, support the leadership of the Communist Party of China, have good moral character, and abide by laws and regulations.",
          "Applicants must be outstanding graduating undergraduates who have obtained eligibility for postgraduate recommendation without examination from their current university.",
          "Applicants should demonstrate strong research interest, innovation awareness, innovation capability, and the potential for graduate-level training.",
          "Applicants must be honest, trustworthy, academically well-disciplined, and free of any formal disciplinary record.",
          "Applicants must satisfy the health examination requirements of both national regulations and Sun Yat-sen University.",
          "Applicants must complete their bachelor degree and obtain the corresponding bachelor diploma before enrollment."
        ]
      }
    },
    "phd": {
      "cn": {
        "requirementsTitle": "（一）报考基本条件",
        "requirements": [
          "中华人民共和国公民，拥护中国共产党领导，遵纪守法，品德良好，身体健康符合国家及中山大学体检要求。",
          "已获得硕士学位的人员，或应届硕士毕业生（入学前须取得硕士学位，否则录取资格无效）。",
          "提供至少两名所报考学科专业领域内、具有副高级及以上专业技术职称专家的书面推荐意见。",
          "持境外学历证书报考者，须通过教育部留学服务中心认证。",
          "英语水平满足以下条件之一：发表过英文专业性学术论文；大学英语四级≥550分，或六级≥426分，或托福≥90分，或雅思≥6.0分。"
        ]
      },
      "en": {
        "requirementsTitle": "(1) Basic application requirements",
        "requirements": [
          "Applicants must be citizens of the People''s Republic of China, support the leadership of the Communist Party of China, abide by laws and regulations, demonstrate good moral character, and satisfy the health requirements of both national regulations and Sun Yat-sen University.",
          "Applicants must have already obtained a master degree, or be graduating master students who will obtain the degree before enrollment; otherwise the admission offer will be invalid.",
          "Applicants must provide written recommendation letters from at least two experts in the relevant discipline who hold associate-senior or higher professional titles.",
          "Applicants holding overseas academic credentials must complete degree certification through the Chinese Service Center for Scholarly Exchange under the Ministry of Education.",
          "English proficiency should satisfy at least one of the following: publication of an English academic paper, CET-4 score of 550 or above, CET-6 score of 426 or above, TOEFL score of 90 or above, or IELTS score of 6.0 or above."
        ]
      }
    },
    "postdoc": {
      "cn": {
        "positionsTitle": "（一）岗位要求",
        "tableHeaders": ["岗位类型", "年龄要求", "工作经历要求", "成果/能力要求"],
        "positions": [
          {
            "role": "博士后研究员",
            "age": "≤35周岁",
            "experience": "获得博士学位不超过3年",
            "requirement": "较高学术水平和较强科研能力；结合研究组新增需求，优先考虑具备 Python 技能、神经网络应用于物理系统经验的候选人"
          },
          {
            "role": "特聘研究员",
            "age": "≤38周岁",
            "experience": "国内外高校、研究机构具有博士后、讲师或助理教授工作经历",
            "requirement": "较大学术潜力；不少于3项代表性成果"
          },
          {
            "role": "特聘副研究员",
            "age": "≤38周岁",
            "experience": "国内外高校、研究机构具有博士后、讲师或助理教授工作经历",
            "requirement": "较大学术潜力；不少于2项代表性成果，或1项特别突出的代表性成果"
          }
        ],
        "researchDirectionsTitle": "（二）招聘学科方向",
        "researchDirections": [
          {
            "label": "气候与模式类",
            "items": ["气候变化经济学", "气候模式研发与应用", "陆面过程模式研发与数据同化"]
          },
          {
            "label": "相互作用研究类",
            "items": ["海洋-陆地-大气相互作用", "区域气候变化与全球气候变化联系", "极地大气-海洋-海冰-冰盖相互作用和气候变化", "亚洲季风系统多尺度变化与中国天气气候预测"]
          },
          {
            "label": "气象学分支类",
            "items": ["大气动力学", "大气物理与化学", "海洋气象学", "水文气象学", "中小尺度气象学", "数值模拟与预报", "卫星雷达气象", "资料同化", "极端天气气候事件"]
          },
          {
            "label": "交叉领域类",
            "items": ["泛南海/粤港澳大湾区天气气候灾害机理与预测", "全球变化与环境生态学", "空间物理学", "比较行星学", "环境与健康", "空气污染与区域空气质量", "微尺度城市气象学"]
          }
        ],
        "benefitsTitle": "（三）福利待遇",
        "benefits": [
          {
            "label": "人才支持",
            "items": ["有竞争力的校内科研资助", "绩效奖励", "城市红利", "校区补贴"]
          },
          {
            "label": "生活保障",
            "items": ["整洁舒适的居住条件", "实力雄厚的医疗资源", "优质子女教育资源"]
          },
          {
            "label": "员工关怀",
            "items": ["深圳、珠海校区提供就餐补贴", "校内运动设施免费使用"]
          }
        ]
      },
      "en": {
        "positionsTitle": "(1) Position requirements",
        "tableHeaders": ["Position", "Age", "Experience", "Achievement / Capability"],
        "positions": [
          {
            "role": "Postdoctoral Researcher",
            "age": "<= 35",
            "experience": "Ph.D. obtained within the past three years",
            "requirement": "Strong academic background and research capability; candidates with Python skills and experience applying neural networks to physical systems are especially welcomed based on current group needs."
          },
          {
            "role": "Distinguished Research Fellow",
            "age": "<= 38",
            "experience": "Postdoctoral, lecturer, or assistant professor experience at domestic or international universities or research institutes",
            "requirement": "Strong academic potential with no fewer than three representative achievements."
          },
          {
            "role": "Distinguished Associate Research Fellow",
            "age": "<= 38",
            "experience": "Postdoctoral, lecturer, or assistant professor experience at domestic or international universities or research institutes",
            "requirement": "Strong academic potential with no fewer than two representative achievements, or one especially outstanding representative achievement."
          }
        ],
        "researchDirectionsTitle": "(2) Recruitment directions",
        "researchDirections": [
          {
            "label": "Climate and modeling",
            "items": ["Economics of climate change", "Climate model development and application", "Land process model development and data assimilation"]
          },
          {
            "label": "Interaction studies",
            "items": ["Ocean-land-atmosphere interaction", "Connections between regional and global climate change", "Polar atmosphere-ocean-sea ice-ice sheet interactions and climate change", "Multi-scale Asian monsoon variability and weather-climate prediction for China"]
          },
          {
            "label": "Meteorological branches",
            "items": ["Atmospheric dynamics", "Atmospheric physics and chemistry", "Marine meteorology", "Hydrometeorology", "Mesoscale and microscale meteorology", "Numerical simulation and forecasting", "Satellite and radar meteorology", "Data assimilation", "Extreme weather and climate events"]
          },
          {
            "label": "Interdisciplinary fields",
            "items": ["Weather and climate hazard mechanisms and prediction in the South China Sea and Guangdong-Hong Kong-Macao Greater Bay Area", "Global change and environmental ecology", "Space physics", "Comparative planetology", "Environment and health", "Air pollution and regional air quality", "Urban microscale meteorology"]
          }
        ],
        "benefitsTitle": "(3) Benefits and support",
        "benefits": [
          {
            "label": "Talent support",
            "items": ["Competitive internal research funding", "Performance incentives", "City-level talent benefits", "Campus subsidies"]
          },
          {
            "label": "Living support",
            "items": ["Comfortable housing conditions", "High-quality medical resources", "Excellent education resources for children"]
          },
          {
            "label": "Staff care",
            "items": ["Meal subsidies at the Shenzhen and Zhuhai campuses", "Free access to on-campus sports facilities"]
          }
        ]
      }
    },
    "faculty": {
      "cn": {
        "items": [
          { "name": "戴永久", "requirement": "每年计划招收4名博士研究生、4名以上硕士研究生。招生学院：大气科学学院（珠海）（气象学），数学学院（珠海）（应用数学）、生命科学学院（广州）（生态学）。" },
          { "name": "魏忠旺", "requirement": "无" },
          { "name": "袁华", "requirement": "欢迎对陆面植被、城市及气候感兴趣的同学报考！" },
          { "name": "上官伟", "requirement": "常年招聘对陆面数据开发、陆面过程和陆气相互作用研究感兴趣的博士后，待遇从优。同时，热烈欢迎大气科学、（地理）信息科学、地理学、数学、物理学等专业的同学报考硕士/博士研究生。" },
          { "name": "李璐", "requirement": "研究方向是：用人工智能发展陆面过程模式。" },
          { "name": "张树鹏", "requirement": "研究方向：陆面水文过程，数据同化，偏微分方程数值解法，并行计算。" },
          { "name": "魏楠", "requirement": "无" },
          { "name": "张树磊", "requirement": "欢迎大气、水文、遥感、数学、物理、计算机等方向的学生加入团队！欢迎有相关研究兴趣的大三学生参与研究性学习！" },
          { "name": "刘少峰", "requirement": "只有求真务实、寻根溯源，才能不断突破、自主创新。欢迎有志青年加入！" },
          { "name": "李显祥", "requirement": "现招收2025年入学硕士生以及博士后各一名，请有意者及时联系。有兴趣参与研究工作的本科生也欢迎直接联系本人。" },
          { "name": "杨晨", "requirement": "研究方向：ParFlow 集成水文模型研发；地下水与陆气交互作用。" },
          { "name": "王天", "requirement": "" },
          { "name": "董文宗", "requirement": "" },
          { "name": "陆星劼", "requirement": "" }
        ]
      },
      "en": {
        "items": [
          { "name": "Yongjiu Dai", "requirement": "Plans to recruit 4 Ph.D. students and at least 4 master students each year. Enrollment programs include Meteorology at the School of Atmospheric Sciences (Zhuhai), Applied Mathematics at the School of Mathematics (Zhuhai), and Ecology at the School of Life Sciences (Guangzhou)." },
          { "name": "Zhongwang Wei", "requirement": "No additional requirement at present." },
          { "name": "Hua Yuan", "requirement": "Students interested in land vegetation, urban systems, and climate are warmly welcomed to apply." },
          { "name": "Wei Shangguan", "requirement": "Postdoctoral applicants interested in land data development, land processes, and land-atmosphere interaction research are welcome year-round. Excellent candidates will receive competitive support. Master and doctoral applicants from atmospheric science, GIS, geography, mathematics, physics, and related disciplines are also encouraged to apply." },
          { "name": "Lu Li", "requirement": "Research focus: advancing land surface process modeling with artificial intelligence." },
          { "name": "Shupeng Zhang", "requirement": "Research focus: land hydrological processes, data assimilation, numerical methods for partial differential equations, and parallel computing." },
          { "name": "Nan Wei", "requirement": "No additional requirement at present." },
          { "name": "Shulei Zhang", "requirement": "Students from atmospheric science, hydrology, remote sensing, mathematics, physics, computer science, and related areas are welcome to join the team. Third-year undergraduates with strong research interest are also encouraged to participate in research-based learning." },
          { "name": "Shaofeng Liu", "requirement": "Only through truth-seeking, pragmatism, and tracing problems back to their roots can we keep making breakthroughs and pursuing independent innovation. Motivated young scholars are welcome to join." },
          { "name": "Xianxiang Li", "requirement": "Currently recruiting one master student and one postdoctoral researcher for 2025 intake. Interested applicants should get in touch promptly. Undergraduate students interested in research are also welcome to contact directly." },
          { "name": "Chen Yang", "requirement": "Research focus: ParFlow-based integrated hydrological model development and groundwater-land-atmosphere interaction." },
          { "name": "Tian Wang", "requirement": "" },
          { "name": "Wenzong Dong", "requirement": "" },
          { "name": "Xingjie Lu", "requirement": "" }
        ]
      }
    }
  }',
  '{
    "version": 1,
    "intro": {
      "cn": {
        "paragraphs": [
          "陆地-大气相互作用研究组为气象学及全球/区域环境科学的研究生涯做好准备。陆地-大气相互作用研究组的研究生来自物理学、数学、化学、气象学、地理学和生态学等多个学科。机会广泛，使得这些背景对陆地-大气相互作用的特定子领域具有价值。陆地-大气相互作用研究组的研究项目和研究生课程密切相关，准备充分的研究生通常会很快开始研究工作。",
          "陆地-大气相互作用研究组提供研究生课程，授予理学硕士（M.S.）和哲学博士（Ph.D.）学位。"
        ]
      },
      "en": {
        "paragraphs": [
          "The Land-Atmosphere Interaction Research Group prepares students for graduate study in meteorology and global or regional environmental science. Our graduate researchers come from physics, mathematics, chemistry, meteorology, geography, ecology, and other disciplines, and those varied backgrounds are valuable for specific subfields of land-atmosphere interaction research.",
          "Research projects are closely integrated with graduate coursework, so well-prepared students usually transition into research work quickly. The group offers graduate-level training leading to M.S. and Ph.D. degrees."
        ]
      }
    },
    "master": {
      "cn": {
        "requirementsTitle": "（一）学业水平条件（满足其一即可）",
        "requirements": [
          "国家承认学历的应届本科毕业生（含普通高校、成人高校、普通高校举办的成人高等学历教育应届本科毕业生），及自学考试、网络教育届时可毕业本科生（录取当年入学前须取得本科毕业证书或教育部留学服务中心《国（境）外学历学位认证书》）。",
          "具有国家承认的本科毕业学历的人员。",
          "获得国家承认的高职（专科）毕业学历后满2年及以上人员，或国家承认学历的本科结业生，按本科毕业同等学力身份报考。",
          "已获硕士、博士研究生学历或学位的人员。"
        ],
        "recommendationTitle": "（二）推免生申请条件",
        "recommendations": [
          "中华人民共和国公民；拥护中国共产党的领导，品德良好，遵纪守法；",
          "在目前就读学校取得教育部推荐免试研究生资格的优秀应届本科毕业生；",
          "学术研究兴趣浓厚，具有较强的创新意识、创新能力和作为博士、硕士研究生培养的潜质；",
          "诚实守信，学风端正，未受过任何处分；",
          "身体健康状况符合国家和中山大学规定的体检要求；",
          "入学前须本科毕业并获得学士学位。"
        ]
      },
      "en": {
        "requirementsTitle": "(1) Academic qualification requirements",
        "requirements": [
          "Applicants may be graduating bachelor students from accredited institutions, including regular higher-education programs, adult higher education, self-study examinations, and online education programs, provided that a bachelor degree certificate or an officially recognized overseas degree certification is obtained before enrollment.",
          "Applicants who already hold an accredited bachelor degree are eligible to apply.",
          "Applicants with an accredited higher-vocational or associate degree obtained at least two years earlier, or bachelor-level students who completed their studies without receiving the degree, may apply under equivalent academic qualification rules.",
          "Applicants who already hold a master or doctoral degree may also apply."
        ],
        "recommendationTitle": "(2) Recommended-admission application requirements",
        "recommendations": [
          "Applicants must be citizens of the People''s Republic of China, support the leadership of the Communist Party of China, have good moral character, and abide by laws and regulations.",
          "Applicants must be outstanding graduating undergraduates who have obtained eligibility for postgraduate recommendation without examination from their current university.",
          "Applicants should demonstrate strong research interest, innovation awareness, innovation capability, and the potential for graduate-level training.",
          "Applicants must be honest, trustworthy, academically well-disciplined, and free of any formal disciplinary record.",
          "Applicants must satisfy the health examination requirements of both national regulations and Sun Yat-sen University.",
          "Applicants must complete their bachelor degree and obtain the corresponding bachelor diploma before enrollment."
        ]
      }
    },
    "phd": {
      "cn": {
        "requirementsTitle": "（一）报考基本条件",
        "requirements": [
          "中华人民共和国公民，拥护中国共产党领导，遵纪守法，品德良好，身体健康符合国家及中山大学体检要求。",
          "已获得硕士学位的人员，或应届硕士毕业生（入学前须取得硕士学位，否则录取资格无效）。",
          "提供至少两名所报考学科专业领域内、具有副高级及以上专业技术职称专家的书面推荐意见。",
          "持境外学历证书报考者，须通过教育部留学服务中心认证。",
          "英语水平满足以下条件之一：发表过英文专业性学术论文；大学英语四级≥550分，或六级≥426分，或托福≥90分，或雅思≥6.0分。"
        ]
      },
      "en": {
        "requirementsTitle": "(1) Basic application requirements",
        "requirements": [
          "Applicants must be citizens of the People''s Republic of China, support the leadership of the Communist Party of China, abide by laws and regulations, demonstrate good moral character, and satisfy the health requirements of both national regulations and Sun Yat-sen University.",
          "Applicants must have already obtained a master degree, or be graduating master students who will obtain the degree before enrollment; otherwise the admission offer will be invalid.",
          "Applicants must provide written recommendation letters from at least two experts in the relevant discipline who hold associate-senior or higher professional titles.",
          "Applicants holding overseas academic credentials must complete degree certification through the Chinese Service Center for Scholarly Exchange under the Ministry of Education.",
          "English proficiency should satisfy at least one of the following: publication of an English academic paper, CET-4 score of 550 or above, CET-6 score of 426 or above, TOEFL score of 90 or above, or IELTS score of 6.0 or above."
        ]
      }
    },
    "postdoc": {
      "cn": {
        "positionsTitle": "（一）岗位要求",
        "tableHeaders": ["岗位类型", "年龄要求", "工作经历要求", "成果/能力要求"],
        "positions": [
          {
            "role": "博士后研究员",
            "age": "≤35周岁",
            "experience": "获得博士学位不超过3年",
            "requirement": "较高学术水平和较强科研能力；结合研究组新增需求，优先考虑具备 Python 技能、神经网络应用于物理系统经验的候选人"
          },
          {
            "role": "特聘研究员",
            "age": "≤38周岁",
            "experience": "国内外高校、研究机构具有博士后、讲师或助理教授工作经历",
            "requirement": "较大学术潜力；不少于3项代表性成果"
          },
          {
            "role": "特聘副研究员",
            "age": "≤38周岁",
            "experience": "国内外高校、研究机构具有博士后、讲师或助理教授工作经历",
            "requirement": "较大学术潜力；不少于2项代表性成果，或1项特别突出的代表性成果"
          }
        ],
        "researchDirectionsTitle": "（二）招聘学科方向",
        "researchDirections": [
          {
            "label": "气候与模式类",
            "items": ["气候变化经济学", "气候模式研发与应用", "陆面过程模式研发与数据同化"]
          },
          {
            "label": "相互作用研究类",
            "items": ["海洋-陆地-大气相互作用", "区域气候变化与全球气候变化联系", "极地大气-海洋-海冰-冰盖相互作用和气候变化", "亚洲季风系统多尺度变化与中国天气气候预测"]
          },
          {
            "label": "气象学分支类",
            "items": ["大气动力学", "大气物理与化学", "海洋气象学", "水文气象学", "中小尺度气象学", "数值模拟与预报", "卫星雷达气象", "资料同化", "极端天气气候事件"]
          },
          {
            "label": "交叉领域类",
            "items": ["泛南海/粤港澳大湾区天气气候灾害机理与预测", "全球变化与环境生态学", "空间物理学", "比较行星学", "环境与健康", "空气污染与区域空气质量", "微尺度城市气象学"]
          }
        ],
        "benefitsTitle": "（三）福利待遇",
        "benefits": [
          {
            "label": "人才支持",
            "items": ["有竞争力的校内科研资助", "绩效奖励", "城市红利", "校区补贴"]
          },
          {
            "label": "生活保障",
            "items": ["整洁舒适的居住条件", "实力雄厚的医疗资源", "优质子女教育资源"]
          },
          {
            "label": "员工关怀",
            "items": ["深圳、珠海校区提供就餐补贴", "校内运动设施免费使用"]
          }
        ]
      },
      "en": {
        "positionsTitle": "(1) Position requirements",
        "tableHeaders": ["Position", "Age", "Experience", "Achievement / Capability"],
        "positions": [
          {
            "role": "Postdoctoral Researcher",
            "age": "<= 35",
            "experience": "Ph.D. obtained within the past three years",
            "requirement": "Strong academic background and research capability; candidates with Python skills and experience applying neural networks to physical systems are especially welcomed based on current group needs."
          },
          {
            "role": "Distinguished Research Fellow",
            "age": "<= 38",
            "experience": "Postdoctoral, lecturer, or assistant professor experience at domestic or international universities or research institutes",
            "requirement": "Strong academic potential with no fewer than three representative achievements."
          },
          {
            "role": "Distinguished Associate Research Fellow",
            "age": "<= 38",
            "experience": "Postdoctoral, lecturer, or assistant professor experience at domestic or international universities or research institutes",
            "requirement": "Strong academic potential with no fewer than two representative achievements, or one especially outstanding representative achievement."
          }
        ],
        "researchDirectionsTitle": "(2) Recruitment directions",
        "researchDirections": [
          {
            "label": "Climate and modeling",
            "items": ["Economics of climate change", "Climate model development and application", "Land process model development and data assimilation"]
          },
          {
            "label": "Interaction studies",
            "items": ["Ocean-land-atmosphere interaction", "Connections between regional and global climate change", "Polar atmosphere-ocean-sea ice-ice sheet interactions and climate change", "Multi-scale Asian monsoon variability and weather-climate prediction for China"]
          },
          {
            "label": "Meteorological branches",
            "items": ["Atmospheric dynamics", "Atmospheric physics and chemistry", "Marine meteorology", "Hydrometeorology", "Mesoscale and microscale meteorology", "Numerical simulation and forecasting", "Satellite and radar meteorology", "Data assimilation", "Extreme weather and climate events"]
          },
          {
            "label": "Interdisciplinary fields",
            "items": ["Weather and climate hazard mechanisms and prediction in the South China Sea and Guangdong-Hong Kong-Macao Greater Bay Area", "Global change and environmental ecology", "Space physics", "Comparative planetology", "Environment and health", "Air pollution and regional air quality", "Urban microscale meteorology"]
          }
        ],
        "benefitsTitle": "(3) Benefits and support",
        "benefits": [
          {
            "label": "Talent support",
            "items": ["Competitive internal research funding", "Performance incentives", "City-level talent benefits", "Campus subsidies"]
          },
          {
            "label": "Living support",
            "items": ["Comfortable housing conditions", "High-quality medical resources", "Excellent education resources for children"]
          },
          {
            "label": "Staff care",
            "items": ["Meal subsidies at the Shenzhen and Zhuhai campuses", "Free access to on-campus sports facilities"]
          }
        ]
      }
    },
    "faculty": {
      "cn": {
        "items": [
          { "name": "戴永久", "requirement": "每年计划招收4名博士研究生、4名以上硕士研究生。招生学院：大气科学学院（珠海）（气象学），数学学院（珠海）（应用数学）、生命科学学院（广州）（生态学）。" },
          { "name": "魏忠旺", "requirement": "无" },
          { "name": "袁华", "requirement": "欢迎对陆面植被、城市及气候感兴趣的同学报考！" },
          { "name": "上官伟", "requirement": "常年招聘对陆面数据开发、陆面过程和陆气相互作用研究感兴趣的博士后，待遇从优。同时，热烈欢迎大气科学、（地理）信息科学、地理学、数学、物理学等专业的同学报考硕士/博士研究生。" },
          { "name": "李璐", "requirement": "研究方向是：用人工智能发展陆面过程模式。" },
          { "name": "张树鹏", "requirement": "研究方向：陆面水文过程，数据同化，偏微分方程数值解法，并行计算。" },
          { "name": "魏楠", "requirement": "无" },
          { "name": "张树磊", "requirement": "欢迎大气、水文、遥感、数学、物理、计算机等方向的学生加入团队！欢迎有相关研究兴趣的大三学生参与研究性学习！" },
          { "name": "刘少峰", "requirement": "只有求真务实、寻根溯源，才能不断突破、自主创新。欢迎有志青年加入！" },
          { "name": "李显祥", "requirement": "现招收2025年入学硕士生以及博士后各一名，请有意者及时联系。有兴趣参与研究工作的本科生也欢迎直接联系本人。" },
          { "name": "杨晨", "requirement": "研究方向：ParFlow 集成水文模型研发；地下水与陆气交互作用。" },
          { "name": "王天", "requirement": "" },
          { "name": "董文宗", "requirement": "" },
          { "name": "陆星劼", "requirement": "" }
        ]
      },
      "en": {
        "items": [
          { "name": "Yongjiu Dai", "requirement": "Plans to recruit 4 Ph.D. students and at least 4 master students each year. Enrollment programs include Meteorology at the School of Atmospheric Sciences (Zhuhai), Applied Mathematics at the School of Mathematics (Zhuhai), and Ecology at the School of Life Sciences (Guangzhou)." },
          { "name": "Zhongwang Wei", "requirement": "No additional requirement at present." },
          { "name": "Hua Yuan", "requirement": "Students interested in land vegetation, urban systems, and climate are warmly welcomed to apply." },
          { "name": "Wei Shangguan", "requirement": "Postdoctoral applicants interested in land data development, land processes, and land-atmosphere interaction research are welcome year-round. Excellent candidates will receive competitive support. Master and doctoral applicants from atmospheric science, GIS, geography, mathematics, physics, and related disciplines are also encouraged to apply." },
          { "name": "Lu Li", "requirement": "Research focus: advancing land surface process modeling with artificial intelligence." },
          { "name": "Shupeng Zhang", "requirement": "Research focus: land hydrological processes, data assimilation, numerical methods for partial differential equations, and parallel computing." },
          { "name": "Nan Wei", "requirement": "No additional requirement at present." },
          { "name": "Shulei Zhang", "requirement": "Students from atmospheric science, hydrology, remote sensing, mathematics, physics, computer science, and related areas are welcome to join the team. Third-year undergraduates with strong research interest are also encouraged to participate in research-based learning." },
          { "name": "Shaofeng Liu", "requirement": "Only through truth-seeking, pragmatism, and tracing problems back to their roots can we keep making breakthroughs and pursuing independent innovation. Motivated young scholars are welcome to join." },
          { "name": "Xianxiang Li", "requirement": "Currently recruiting one master student and one postdoctoral researcher for 2025 intake. Interested applicants should get in touch promptly. Undergraduate students interested in research are also welcome to contact directly." },
          { "name": "Chen Yang", "requirement": "Research focus: ParFlow-based integrated hydrological model development and groundwater-land-atmosphere interaction." },
          { "name": "Tian Wang", "requirement": "" },
          { "name": "Wenzong Dong", "requirement": "" },
          { "name": "Xingjie Lu", "requirement": "" }
        ]
      }
    }
  }',
  1
)
ON DUPLICATE KEY UPDATE
  `draft_content_json` = VALUES(`draft_content_json`),
  `published_content_json` = VALUES(`published_content_json`),
  `published` = VALUES(`published`);
