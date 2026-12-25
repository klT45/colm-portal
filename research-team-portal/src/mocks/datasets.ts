import type { Dataset } from '../types/dataset';

export const MOCK_DATASETS: Dataset[] = [
  {
    id: 'ds-landbench-001',
    name: 'LANDBENCH Soil Moisture Dataset',
    description: 'High-resolution soil moisture data from LANDBENCH project - volumetric soil water layer',
    longDescription: `The LANDBENCH Soil Moisture Dataset provides high-quality volumetric soil water layer observations derived from the LANDBENCH project. This dataset is specifically designed for land surface model benchmarking and validation studies.`,
    version: '1.0',
    accessLevel: 'Public',
    imageUrl: '/images/datasets/soil-moisture.jpg',
    introImageUrl: '/swvl1_in_1_volumetric_soil_water_layer_1.png',
    meta: {
      startYear: 2020,
      endYear: 2020,
      minLat: -90,
      maxLat: 90,
      minLon: -180,
      maxLon: 180,
      regions: ['Global']
    },
    features: [
      'Global coverage at 0.4° resolution',
      'Daily temporal resolution',
      'NetCDF format (.nc)',
      'Quality controlled and validated'
    ],
    resolution: '0.4°',
    format: 'NetCDF4',
    updateFrequency: 'Static (Sample)',
    citation: 'LANDBENCH Project (2024). LANDBENCH Soil Moisture Dataset v1.0',
    publication: {
      references: [
        'LANDBENCH Project (2024). LANDBENCH Soil Moisture Dataset v1.0'
      ],
      doi: '10.5281/zenodo.1234567',
      license: 'CC BY 4.0',
      publishedAt: '2024-05-01',
      updatedAt: '2025-01-15'
    },
    downloadUrl: '/nc_file/1_volumetric_soil_water_layer_1.nc',
    visualizationUrl: '/visualization/',
    variables: [
      { id: 'var-volumetric-soil-water-layer', name: 'volumetric_soil_water_layer', description: 'Volumetric Soil Water Layer', unit: 'm³/m³' }
    ],
    files: [
      { id: 'f-landbench-001', variableId: 'volumetric_soil_water_layer', year: 2020, filename: '1_volumetric_soil_water_layer_1.nc', size: 189751201, format: 'NC', downloadUrl: '/nc_file/1_volumetric_soil_water_layer_1.nc' }
    ]
  },
  {
    id: 'ds-001',
    name: 'Global Soil Moisture Dataset',
    description: 'Global soil moisture data from 1980 to 2023',
    longDescription: 'This dataset provides comprehensive global soil moisture observations derived from satellite remote sensing and ground-based measurements.',
    version: '2.1',
    accessLevel: 'Public',
    imageUrl: '/images/datasets/soil-moisture.jpg',
    meta: {
      startYear: 1980,
      endYear: 2023,
      minLat: -90,
      maxLat: 90,
      minLon: -180,
      maxLon: 180,
      regions: ['Global']
    },
    features: [
      'High spatial resolution (0.1 degree)',
      'Daily temporal resolution',
      'Multi-source data fusion',

      'Quality control flags'
    ],
    resolution: '0.1°',
    format: 'NetCDF4',
    updateFrequency: 'Monthly',
    citation: 'Research Team et al. (2024). Global Soil Moisture Dataset v2.1',
    publication: {
      references: [
        'Research Team et al. (2024). Global Soil Moisture Dataset v2.1'
      ],
      doi: '10.1234/global-sm.v2.1',
      license: 'CC BY-NC 4.0',
      publishedAt: '2024-02-10',
      updatedAt: '2024-11-30'
    },
    downloadUrl: '/downloads/soil-moisture-v2.1.zip',
    visualizationUrl: '/visualization/',
    variables: [
      { id: 'var-swvl', name: 'SWVL', description: 'Volumetric Soil Water Layer', unit: 'm³/m³' },
      { id: 'var-sm', name: 'SM', description: 'Soil Moisture', unit: 'kg/m²' }
    ],
    files: [
      { id: 'f1', variableId: 'SWVL', year: 2020, filename: 'SWVL_2020.nc', size: 125000000, format: 'NC', downloadUrl: '/downloads/SWVL_2020.nc' }
    ]
  }
];
