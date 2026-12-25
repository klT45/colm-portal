-- ===============================================
-- About / Research + Infrastructure page content seed
-- Uses the shared page_contents table and generic page content APIs.
-- Page keys:
--   - about-research
--   - infrastructure
-- ===============================================

INSERT INTO `page_contents` (`page_key`, `draft_content_json`, `published_content_json`, `published`)
VALUES
(
  'about-research',
  '{
    "version": 1,
    "intro": {
      "en": "Currently, our main activities include: a) land process research and land model development, b) coupling land schemes with mesoscale atmospheric models, c) land data development. We aim to provide community modeling tools and data for multidisciplinary climate and Earth system research, including atmospheric science, hydrology, geography, ecology, soil science, remote sensing, etc.",
      "cn": "目前，我们的主要活动包括：a）陆地过程研究和土地模型开发，b）将土地方案与中尺度大气模型耦合，c）土地数据开发。希望为涉及多学科的气候和地球系统研究提供社区建模工具和数据，包括大气科学、水文学、地理学、生态学、土壤科学、遥感等。"
    },
    "sections": {
      "en": {
        "landModel": {
          "title": "Land Model Development",
          "subtitle": "1. Land Surface Process Parameterization",
          "focusText": "Focusing on improving the following components of the Common Land Model:",
          "components": [
            "Hydrological module",
            "Glacier module",
            "Wetland module",
            "Lake module",
            "River routing module",
            "3D canopy radiation transfer module",
            "3D canopy turbulence transfer module",
            "Slope radiation transfer module",
            "Dynamic vegetation module",
            "Biogeochemical process module",
            "Plant physiology module",
            "Plant phenology module",
            "Crop module",
            "Urban canopy module"
          ],
          "phenologyText": "Focus on developing robust models for leaf bud burst and leaf falling time. The project will be based on experimental methods, direct phenological observations and remote sensing technology. China has a very complete phenological observation network, but the use of data for modeling is relatively limited."
        },
        "landProcess": {
          "subtitle": "2. Land Surface Process Research",
          "content": "We develop and apply novel methods to understand land surface processes through analyzing field observations and remote sensing data, as well as modeling using land surface models, Earth system models, statistical methods, machine learning and big data technologies."
        },
        "coupling": {
          "title": "Land-Atmosphere Coupling",
          "content": "Integrating the Common Land Model with regional/global atmospheric and Earth system models:",
          "models": [
            "GRAPES - Global and Regional Multiscale Advanced Prediction Model System",
            "RSM - Regional Spectral Model",
            "RegCM3 - Regional Climate Model Version 3",
            "CWRF - Climate Version of the Weather and Research Forecasting Modeling System",
            "FGOALS - Flexible Global Ocean-Atmosphere-Land System Model",
            "BNU-ESM - Beijing Normal University Earth System Model",
            "CAS-ESM - Chinese Academy of Sciences Earth System Model",
            "BCC-ESM - Beijing Climate Center Earth System Model",
            "SYCIM - Sun Yat-sen University Community Integrated Model"
          ]
        },
        "landData": {
          "title": "Land Data Development",
          "content": "We have developed multiple high-resolution land surface datasets as follows:",
          "datasets": [
            "Global deep-to-bedrock dataset for Earth system modeling",
            "Global dataset of soil, hydraulic and thermal energy parameters for Earth system modeling",
            "Global soil dataset for Earth system modeling",
            "China soil hydraulic parameter dataset modeled using surface moving functions",
            "China soil characteristic dataset for regional land surface process modeling",
            "China land cover and land use dataset",
            "LAI dataset for land surface and climate modeling",
            "Plant phenology (time-invariant vegetation parameters - morphological and physiological characteristics, time-varying vegetation parameters)",
            "High-resolution regional meteorological forcing dataset for land surface modeling"
          ]
        }
      },
      "cn": {
        "landModel": {
          "title": "土地模型开发",
          "subtitle": "1. 地表过程参数化",
          "focusText": "重点改进共同土地模型的以下部分：",
          "components": [
            "水文模块",
            "冰川模块",
            "湿地模块",
            "湖泊模块",
            "河流路由模块",
            "三维冠层辐射传输模块",
            "三维冠层湍流传输模块",
            "山坡辐射传输模块",
            "动态植被模块",
            "生物地球化学过程模块",
            "植物生理学模块",
            "植物物候模块",
            "作物模块",
            "城市冠层模块"
          ],
          "phenologyText": "重点探索叶芽萌发和落叶时间的稳健模型。该项目将基于实验方法、直接物候观测和遥感技术。中国拥有非常完善的物候观测网络，但数据用于建模的使用较为有限。"
        },
        "landProcess": {
          "subtitle": "2. 地表过程研究",
          "content": "我们通过分析实地观测和遥感数据，以及利用地表模型和地球系统模型、统计方法、机器学习和大数据技术等技术进行建模，开发并应用新颖的方法来理解地表过程。"
        },
        "coupling": {
          "title": "陆地-大气耦合",
          "content": "将共同土地模型与区域/全球大气及地球系统模型结合：",
          "models": [
            "GRAPES - 全球及区域多尺度高级预报模型系统",
            "RSM - 区域谱模型",
            "RegCM3 - 区域气候模型版本3",
            "CWRF - 天气与研究预报建模系统的气候版本",
            "FGOALS - 灵活全球海洋-大气-陆地系统模型",
            "BNU-ESM - 北京师范大学地球系统模型",
            "CAS-ESM - 中国科学院地球系统模型",
            "BCC-ESM - 北京气候中心地球系统模型",
            "SYCIM - 中山大学社区综合模型"
          ]
        },
        "landData": {
          "title": "土地数据开发",
          "content": "我们开发了多个高分辨率地表数据集，具体如下：",
          "datasets": [
            "地球系统建模的全球深度至基岩数据集",
            "用于地球系统建模的土壤、水力和热能参数的全球数据集",
            "用于地球系统建模的全球土壤数据集",
            "中国土壤水力参数数据集，采用地表移动函数建模",
            "中国土壤特征数据集用于区域地表过程建模",
            "中国土地覆盖与土地利用数据集",
            "LAI用于陆地表面和气候建模的数据集",
            "植物物候学（时间不变植被参数——形态和生理特性，时间变化植被参数）",
            "用于地表建模的高分辨率区域气象强迫数据集"
          ]
        }
      }
    }
  }',
  '{
    "version": 1,
    "intro": {
      "en": "Currently, our main activities include: a) land process research and land model development, b) coupling land schemes with mesoscale atmospheric models, c) land data development. We aim to provide community modeling tools and data for multidisciplinary climate and Earth system research, including atmospheric science, hydrology, geography, ecology, soil science, remote sensing, etc.",
      "cn": "目前，我们的主要活动包括：a）陆地过程研究和土地模型开发，b）将土地方案与中尺度大气模型耦合，c）土地数据开发。希望为涉及多学科的气候和地球系统研究提供社区建模工具和数据，包括大气科学、水文学、地理学、生态学、土壤科学、遥感等。"
    },
    "sections": {
      "en": {
        "landModel": {
          "title": "Land Model Development",
          "subtitle": "1. Land Surface Process Parameterization",
          "focusText": "Focusing on improving the following components of the Common Land Model:",
          "components": [
            "Hydrological module",
            "Glacier module",
            "Wetland module",
            "Lake module",
            "River routing module",
            "3D canopy radiation transfer module",
            "3D canopy turbulence transfer module",
            "Slope radiation transfer module",
            "Dynamic vegetation module",
            "Biogeochemical process module",
            "Plant physiology module",
            "Plant phenology module",
            "Crop module",
            "Urban canopy module"
          ],
          "phenologyText": "Focus on developing robust models for leaf bud burst and leaf falling time. The project will be based on experimental methods, direct phenological observations and remote sensing technology. China has a very complete phenological observation network, but the use of data for modeling is relatively limited."
        },
        "landProcess": {
          "subtitle": "2. Land Surface Process Research",
          "content": "We develop and apply novel methods to understand land surface processes through analyzing field observations and remote sensing data, as well as modeling using land surface models, Earth system models, statistical methods, machine learning and big data technologies."
        },
        "coupling": {
          "title": "Land-Atmosphere Coupling",
          "content": "Integrating the Common Land Model with regional/global atmospheric and Earth system models:",
          "models": [
            "GRAPES - Global and Regional Multiscale Advanced Prediction Model System",
            "RSM - Regional Spectral Model",
            "RegCM3 - Regional Climate Model Version 3",
            "CWRF - Climate Version of the Weather and Research Forecasting Modeling System",
            "FGOALS - Flexible Global Ocean-Atmosphere-Land System Model",
            "BNU-ESM - Beijing Normal University Earth System Model",
            "CAS-ESM - Chinese Academy of Sciences Earth System Model",
            "BCC-ESM - Beijing Climate Center Earth System Model",
            "SYCIM - Sun Yat-sen University Community Integrated Model"
          ]
        },
        "landData": {
          "title": "Land Data Development",
          "content": "We have developed multiple high-resolution land surface datasets as follows:",
          "datasets": [
            "Global deep-to-bedrock dataset for Earth system modeling",
            "Global dataset of soil, hydraulic and thermal energy parameters for Earth system modeling",
            "Global soil dataset for Earth system modeling",
            "China soil hydraulic parameter dataset modeled using surface moving functions",
            "China soil characteristic dataset for regional land surface process modeling",
            "China land cover and land use dataset",
            "LAI dataset for land surface and climate modeling",
            "Plant phenology (time-invariant vegetation parameters - morphological and physiological characteristics, time-varying vegetation parameters)",
            "High-resolution regional meteorological forcing dataset for land surface modeling"
          ]
        }
      },
      "cn": {
        "landModel": {
          "title": "土地模型开发",
          "subtitle": "1. 地表过程参数化",
          "focusText": "重点改进共同土地模型的以下部分：",
          "components": [
            "水文模块",
            "冰川模块",
            "湿地模块",
            "湖泊模块",
            "河流路由模块",
            "三维冠层辐射传输模块",
            "三维冠层湍流传输模块",
            "山坡辐射传输模块",
            "动态植被模块",
            "生物地球化学过程模块",
            "植物生理学模块",
            "植物物候模块",
            "作物模块",
            "城市冠层模块"
          ],
          "phenologyText": "重点探索叶芽萌发和落叶时间的稳健模型。该项目将基于实验方法、直接物候观测和遥感技术。中国拥有非常完善的物候观测网络，但数据用于建模的使用较为有限。"
        },
        "landProcess": {
          "subtitle": "2. 地表过程研究",
          "content": "我们通过分析实地观测和遥感数据，以及利用地表模型和地球系统模型、统计方法、机器学习和大数据技术等技术进行建模，开发并应用新颖的方法来理解地表过程。"
        },
        "coupling": {
          "title": "陆地-大气耦合",
          "content": "将共同土地模型与区域/全球大气及地球系统模型结合：",
          "models": [
            "GRAPES - 全球及区域多尺度高级预报模型系统",
            "RSM - 区域谱模型",
            "RegCM3 - 区域气候模型版本3",
            "CWRF - 天气与研究预报建模系统的气候版本",
            "FGOALS - 灵活全球海洋-大气-陆地系统模型",
            "BNU-ESM - 北京师范大学地球系统模型",
            "CAS-ESM - 中国科学院地球系统模型",
            "BCC-ESM - 北京气候中心地球系统模型",
            "SYCIM - 中山大学社区综合模型"
          ]
        },
        "landData": {
          "title": "土地数据开发",
          "content": "我们开发了多个高分辨率地表数据集，具体如下：",
          "datasets": [
            "地球系统建模的全球深度至基岩数据集",
            "用于地球系统建模的土壤、水力和热能参数的全球数据集",
            "用于地球系统建模的全球土壤数据集",
            "中国土壤水力参数数据集，采用地表移动函数建模",
            "中国土壤特征数据集用于区域地表过程建模",
            "中国土地覆盖与土地利用数据集",
            "LAI用于陆地表面和气候建模的数据集",
            "植物物候学（时间不变植被参数——形态和生理特性，时间变化植被参数）",
            "用于地表建模的高分辨率区域气象强迫数据集"
          ]
        }
      }
    }
  }',
  1
),
(
  'infrastructure',
  '{
    "version": 1,
    "intro": {
      "en": "Supporting our research with dedicated computing resources and essential software tools.",
      "cn": "为研究工作提供专用计算资源和必要的软件工具支持。"
    },
    "hardware": {
      "en": {
        "title": "Hardware and Facilities",
        "hpc": {
          "title": "High Performance Computer",
          "systems": [
            {
              "name": "SGI ALTIX 3700 BX2",
              "specs": [
                { "label": "Processor", "value": "160x1.5GHz Intel Itanium-2 CPU with 4MB on-chip cache" },
                { "label": "Memory", "value": "Two interactive nodes, each with 64 GB memory" },
                { "label": "Storage", "value": "2TB TP9300 RAID disk storage (2Gb fiber channel)" }
              ]
            },
            {
              "name": "Altix350",
              "specs": [
                { "label": "Processor", "value": "8x 1.4GHz Intel Itanium processors with 4MB on-chip cache" },
                { "label": "Memory", "value": "Two interactive nodes, each with 32 GB memory" },
                { "label": "Storage", "value": "500GB Ultra 350 storage" }
              ]
            }
          ]
        }
      },
      "cn": {
        "title": "硬件与设施",
        "hpc": {
          "title": "高性能计算机",
          "systems": [
            {
              "name": "SGI ALTIX 3700 BX2",
              "specs": [
                { "label": "处理器", "value": "160x1.5GHz Intel Itanium-2 CPU，配套4MB片上缓存" },
                { "label": "内存", "value": "两个交互节点，每个节点拥有64 GB内存" },
                { "label": "存储", "value": "2TB TP9300 RAID磁盘存储容量（2Gb光纤通道）" }
              ]
            },
            {
              "name": "Altix350",
              "specs": [
                { "label": "处理器", "value": "8颗1.4GHz Intel Itanium处理器，配备4MB片上缓存" },
                { "label": "内存", "value": "两个交互节点，每个节点内存为32 GB" },
                { "label": "存储", "value": "500GB Ultra 350存储" }
              ]
            }
          ]
        }
      }
    },
    "software": {
      "en": {
        "title": "System Software",
        "categories": [
          { "name": "Operating System", "items": ["SGI Advanced Linux Environment with SGI ProPack", "SUSE Linux Enterprise Server 9 (Novell)"] },
          { "name": "Network", "items": ["TCP/IP, NFS V2/V3", "DHCP, SNMP Management", "SNMP MIB, NIS/ONC+"] },
          { "name": "Server Software", "items": ["XFS 64-bit Journaling File System", "XVM Volume Manager", "CXFS Shared File System", "Performance Co-Pilot System and Network Monitoring", "SGI Cluster Manager for Linux", "DMF, TMF"] },
          { "name": "Compilers", "items": ["Intel Itanium Processor Family: C/C++, Fortran", "GNU Compiler: C, Fortran 77"] },
          { "name": "Tools", "items": ["C Libraries: MPT, Array Services, CPU Sets, SCSL, FFIO, Intel Math Kernel Library", "C Debuggers: Etnus TotalView, Intel idb, GNU gdb (with Fortran extensions)", "C Performance Analysis: Intel VTune, Intel Trace Analyzer, Intel Trace Collector, SGI Histx", "Interoperability: Samba Environment for PC", "Partitioning: 512P system partition with up to 256P partition size support"] }
        ]
      },
      "cn": {
        "title": "系统软件",
        "categories": [
          { "name": "操作系统", "items": ["SGI高级Linux环境，配合SGI ProPack", "SUSE Linux Enterprise Server 9 (Novell)"] },
          { "name": "网络", "items": ["TCP/IP、NFS V2/V3", "DHCP、SNMP管理", "SNMP MIB、NIS/ONC+"] },
          { "name": "服务器软件", "items": ["XFS 64位日志文件系统", "XVM卷管理器", "CXFS共享文件系统", "Performance Co-Pilot系统及网络监控", "Linux版SGI集群管理器", "DMF、TMF"] },
          { "name": "编译器", "items": ["Intel Itanium处理器家族：C/C++、Fortran", "GNU编译器：C、Fortran 77"] },
          { "name": "工具", "items": ["C库：MPT、数组服务、CPU集合、SCSL、FFIO和Intel数学内核库", "C调试器：Etnus TotalView、Intel idb、GNU gdb（含Fortran扩展）", "C性能分析：Intel VTune、Intel Trace Analyzer、Intel Trace Collector、SGI Histx", "互操作性：PC版Samba环境", "分区：支持最高分区大小为256P的512P系统分区"] }
        ]
      }
    },
    "userManuals": {
      "en": { "title": "User Manuals", "items": ["Linux", "F90", "GrADS", "NCL", "IDL"] },
      "cn": { "title": "用户手册", "items": ["Linux", "F90", "GrADS", "NCL", "IDL"] }
    }
  }',
  '{
    "version": 1,
    "intro": {
      "en": "Supporting our research with dedicated computing resources and essential software tools.",
      "cn": "为研究工作提供专用计算资源和必要的软件工具支持。"
    },
    "hardware": {
      "en": {
        "title": "Hardware and Facilities",
        "hpc": {
          "title": "High Performance Computer",
          "systems": [
            {
              "name": "SGI ALTIX 3700 BX2",
              "specs": [
                { "label": "Processor", "value": "160x1.5GHz Intel Itanium-2 CPU with 4MB on-chip cache" },
                { "label": "Memory", "value": "Two interactive nodes, each with 64 GB memory" },
                { "label": "Storage", "value": "2TB TP9300 RAID disk storage (2Gb fiber channel)" }
              ]
            },
            {
              "name": "Altix350",
              "specs": [
                { "label": "Processor", "value": "8x 1.4GHz Intel Itanium processors with 4MB on-chip cache" },
                { "label": "Memory", "value": "Two interactive nodes, each with 32 GB memory" },
                { "label": "Storage", "value": "500GB Ultra 350 storage" }
              ]
            }
          ]
        }
      },
      "cn": {
        "title": "硬件与设施",
        "hpc": {
          "title": "高性能计算机",
          "systems": [
            {
              "name": "SGI ALTIX 3700 BX2",
              "specs": [
                { "label": "处理器", "value": "160x1.5GHz Intel Itanium-2 CPU，配套4MB片上缓存" },
                { "label": "内存", "value": "两个交互节点，每个节点拥有64 GB内存" },
                { "label": "存储", "value": "2TB TP9300 RAID磁盘存储容量（2Gb光纤通道）" }
              ]
            },
            {
              "name": "Altix350",
              "specs": [
                { "label": "处理器", "value": "8颗1.4GHz Intel Itanium处理器，配备4MB片上缓存" },
                { "label": "内存", "value": "两个交互节点，每个节点内存为32 GB" },
                { "label": "存储", "value": "500GB Ultra 350存储" }
              ]
            }
          ]
        }
      }
    },
    "software": {
      "en": {
        "title": "System Software",
        "categories": [
          { "name": "Operating System", "items": ["SGI Advanced Linux Environment with SGI ProPack", "SUSE Linux Enterprise Server 9 (Novell)"] },
          { "name": "Network", "items": ["TCP/IP, NFS V2/V3", "DHCP, SNMP Management", "SNMP MIB, NIS/ONC+"] },
          { "name": "Server Software", "items": ["XFS 64-bit Journaling File System", "XVM Volume Manager", "CXFS Shared File System", "Performance Co-Pilot System and Network Monitoring", "SGI Cluster Manager for Linux", "DMF, TMF"] },
          { "name": "Compilers", "items": ["Intel Itanium Processor Family: C/C++, Fortran", "GNU Compiler: C, Fortran 77"] },
          { "name": "Tools", "items": ["C Libraries: MPT, Array Services, CPU Sets, SCSL, FFIO, Intel Math Kernel Library", "C Debuggers: Etnus TotalView, Intel idb, GNU gdb (with Fortran extensions)", "C Performance Analysis: Intel VTune, Intel Trace Analyzer, Intel Trace Collector, SGI Histx", "Interoperability: Samba Environment for PC", "Partitioning: 512P system partition with up to 256P partition size support"] }
        ]
      },
      "cn": {
        "title": "系统软件",
        "categories": [
          { "name": "操作系统", "items": ["SGI高级Linux环境，配合SGI ProPack", "SUSE Linux Enterprise Server 9 (Novell)"] },
          { "name": "网络", "items": ["TCP/IP、NFS V2/V3", "DHCP、SNMP管理", "SNMP MIB、NIS/ONC+"] },
          { "name": "服务器软件", "items": ["XFS 64位日志文件系统", "XVM卷管理器", "CXFS共享文件系统", "Performance Co-Pilot系统及网络监控", "Linux版SGI集群管理器", "DMF、TMF"] },
          { "name": "编译器", "items": ["Intel Itanium处理器家族：C/C++、Fortran", "GNU编译器：C、Fortran 77"] },
          { "name": "工具", "items": ["C库：MPT、数组服务、CPU集合、SCSL、FFIO和Intel数学内核库", "C调试器：Etnus TotalView、Intel idb、GNU gdb（含Fortran扩展）", "C性能分析：Intel VTune、Intel Trace Analyzer、Intel Trace Collector、SGI Histx", "互操作性：PC版Samba环境", "分区：支持最高分区大小为256P的512P系统分区"] }
        ]
      }
    },
    "userManuals": {
      "en": { "title": "User Manuals", "items": ["Linux", "F90", "GrADS", "NCL", "IDL"] },
      "cn": { "title": "用户手册", "items": ["Linux", "F90", "GrADS", "NCL", "IDL"] }
    }
  }',
  1
)
ON DUPLICATE KEY UPDATE
  `draft_content_json` = VALUES(`draft_content_json`),
  `published_content_json` = VALUES(`published_content_json`),
  `published` = VALUES(`published`);
