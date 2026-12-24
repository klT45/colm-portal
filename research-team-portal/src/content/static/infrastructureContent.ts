// Static infrastructure content layer for the Infrastructure page.
// This content is intentionally kept in the frontend for now because:
// 1. it behaves like reference documentation,
// 2. it is updated infrequently,
// 3. there is no backend editor workflow for this domain yet,
// 4. Phase 3 requires a clearly named static content layer when backend migration is deferred.

export interface HardwareDetail {
  title: string;
  specs: { label: string; value: string }[];
}

export interface SoftwareCategory {
  title: string;
  items: string[];
}

export const infrastructureContent = {
  en: {
    intro: 'Supporting our research with dedicated computing resources and essential software tools.',

    hardware: {
      title: 'Hardware & Facilities',
      hpc: {
        title: 'High Performance Computer',
        systems: [
          {
            name: 'SGI ALTIX 3700 BX2',
            specs: [
              { label: 'Processor', value: '160x1.5GHz Intel Itanium-2 CPU with 4MB on-chip cache' },
              { label: 'Memory', value: 'Two interactive nodes, each with 64 GB memory' },
              { label: 'Storage', value: '2TB TP9300 RAID disk storage (2Gb fiber channel)' },
            ],
          },
          {
            name: 'Altix350',
            specs: [
              { label: 'Processor', value: '8x 1.4GHz Intel Itanium processors with 4MB on-chip cache' },
              { label: 'Memory', value: 'Two interactive nodes, each with 32 GB memory' },
              { label: 'Storage', value: '500GB Ultra 350 storage' },
            ],
          },
        ],
      },
    },

    software: {
      title: 'System Software',
      categories: [
        {
          name: 'Operating System',
          items: [
            'SGI Advanced Linux Environment with SGI ProPack',
            'SUSE Linux Enterprise Server 9 (Novell)',
          ],
        },
        {
          name: 'Network',
          items: [
            'TCP/IP, NFS V2/V3',
            'DHCP, SNMP Management',
            'SNMP MIB, NIS/ONC+',
          ],
        },
        {
          name: 'Server Software',
          items: [
            'XFS 64-bit Journaling File System',
            'XVM Volume Manager',
            'CXFS Shared File System',
            'Performance Co-Pilot System and Network Monitoring',
            'SGI Cluster Manager for Linux',
            'DMF, TMF',
          ],
        },
        {
          name: 'Compilers',
          items: [
            'Intel Itanium Processor Family: C/C++, Fortran',
            'GNU Compiler: C, Fortran 77',
          ],
        },
        {
          name: 'Tools',
          items: [
            'C Libraries: MPT, Array Services, CPU Sets, SCSL, FFIO, Intel Math Kernel Library',
            'C Debuggers: Etnus TotalView, Intel idb, GNU gdb (with Fortran extensions)',
            'C Performance Analysis: Intel VTune, Intel Trace Analyzer, Intel Trace Collector, SGI Histx',
            'Interoperability: Samba Environment for PC',
            'Partitioning: 512P system partition with up to 256P partition size support',
          ],
        },
      ],
    },

    userManuals: {
      title: 'User Manuals',
      items: ['Linux', 'F90', 'GrADS', 'NCL', 'IDL'],
    },

    techCaps: {
      title: 'Technical Capabilities',
      hpc: {
        title: 'High Performance Computing',
        desc: 'Dedicated clusters for MPI-based parallel simulations.',
      },
      storage: {
        title: 'Distributed Storage',
        desc: 'Multi-tier storage architecture ensuring high IOPS.',
      },
      network: {
        title: 'High Bandwidth Network',
        desc: '100Gbps internal backbone for rapid data transfer.',
      },
    },
  },

  cn: {
    intro: '为研究工作提供专用计算资源和必要的软件工具支持。',

    hardware: {
      title: '硬件与设施',
      hpc: {
        title: '高性能计算机',
        systems: [
          {
            name: 'SGI ALTIX 3700 BX2',
            specs: [
              { label: '处理器', value: '160x1.5GHz Intel Itanium-2 CPU，配套4MB片上缓存' },
              { label: '内存', value: '两个交互节点，每个节点拥有64 GB内存' },
              { label: '存储', value: '2TB TP9300 RAID磁盘存储容量（2Gb光纤通道）' },
            ],
          },
          {
            name: 'Altix350',
            specs: [
              { label: '处理器', value: '8颗1.4GHz Intel Itanium处理器，配备4MB片上缓存' },
              { label: '内存', value: '两个交互节点，每个节点内存为32 GB' },
              { label: '存储', value: '500GB Ultra 350存储' },
            ],
          },
        ],
      },
    },

    software: {
      title: '系统软件',
      categories: [
        {
          name: '操作系统',
          items: [
            'SGI高级Linux环境，配合SGI ProPack',
            'SUSE Linux Enterprise Server 9 (Novell)',
          ],
        },
        {
          name: '网络',
          items: [
            'TCP/IP、NFS V2/V3',
            'DHCP、SNMP管理',
            'SNMP MIB、NIS/ONC+',
          ],
        },
        {
          name: '服务器软件',
          items: [
            'XFS 64位日志文件系统',
            'XVM卷管理器',
            'CXFS共享文件系统',
            'Performance Co-Pilot系统及网络监控',
            'Linux版SGI集群管理器',
            'DMF、TMF',
          ],
        },
        {
          name: '编译器',
          items: [
            'Intel Itanium处理器家族：C/C++、Fortran',
            'GNU编译器：C、Fortran 77',
          ],
        },
        {
          name: '工具',
          items: [
            'C库：MPT、数组服务、CPU集合、SCSL、FFIO和Intel数学内核库',
            'C调试器：Etnus TotalView、Intel idb、GNU gdb（含Fortran扩展）',
            'C性能分析：Intel VTune、Intel Trace Analyzer、Intel Trace Collector、SGI Histx',
            '互操作性：PC版Samba环境',
            '分区：支持最高分区大小为256P的512P系统分区',
          ],
        },
      ],
    },

    userManuals: {
      title: '用户手册',
      items: ['Linux', 'F90', 'GrADS', 'NCL', 'IDL'],
    },

    techCaps: {
      title: '技术能力',
      hpc: {
        title: '高性能计算',
        desc: '用于MPI并行模拟的专用集群。',
      },
      storage: {
        title: '分布式存储',
        desc: '确保高IOPS的多层存储架构。',
      },
      network: {
        title: '高带宽网络',
        desc: '用于快速数据传输的100Gbps内部骨干网。',
      },
    },
  },
};

export const getInfrastructureContent = (lang: 'en' | 'cn') => {
  return infrastructureContent[lang];
};
