// 地名翻译工具
// 如果翻译文件存在，使用预翻译的数据；否则返回原名

interface TranslationData {
  id: number;
  name: string;
  name_zh: string;
  iso2?: string;
  iso3?: string;
  countryId?: number;
  stateId?: number;
}

interface LocationTranslations {
  version: string;
  generatedAt: string;
  countries: Record<number, TranslationData>;
  states: Record<number, TranslationData>;
  cities: Record<number, TranslationData>;
  stats: {
    totalCountries: number;
    totalStates: number;
    totalCities: number;
  };
}

let translationsData: LocationTranslations | null = null;

// 尝试加载翻译数据
async function loadTranslations(): Promise<LocationTranslations | null> {
  if (translationsData) {
    return translationsData;
  }

  try {
    // 尝试导入翻译文件
    const module = await import('../data/locationTranslations.json');
    translationsData = module.default as LocationTranslations;
    console.log('[LocationTranslations] Loaded translations:', translationsData.stats);
    return translationsData;
  } catch (error) {
    console.warn('[LocationTranslations] Translation file not found, will use original names');
    return null;
  }
}

// 获取国家翻译
export async function getCountryTranslation(id: number, originalName: string): Promise<string> {
  const data = await loadTranslations();
  if (data && data.countries[id]) {
    return data.countries[id].name_zh;
  }
  return originalName;
}

// 获取州/省翻译
export async function getStateTranslation(id: number, originalName: string): Promise<string> {
  const data = await loadTranslations();
  if (data && data.states[id]) {
    return data.states[id].name_zh;
  }
  return originalName;
}

// 获取城市翻译
export async function getCityTranslation(id: number, originalName: string): Promise<string> {
  const data = await loadTranslations();
  if (data && data.cities[id]) {
    return data.cities[id].name_zh;
  }
  return originalName;
}

// 批量获取国家翻译
export async function getCountriesTranslations(countries: any[]): Promise<Record<number, string>> {
  const data = await loadTranslations();
  const result: Record<number, string> = {};
  
  countries.forEach(country => {
    if (data && data.countries[country.id]) {
      result[country.id] = data.countries[country.id].name_zh;
    } else {
      result[country.id] = country.name;
    }
  });
  
  return result;
}

// 批量获取州/省翻译
export async function getStatesTranslations(states: any[]): Promise<Record<number, string>> {
  const data = await loadTranslations();
  const result: Record<number, string> = {};
  
  states.forEach(state => {
    if (data && data.states[state.id]) {
      result[state.id] = data.states[state.id].name_zh;
    } else {
      result[state.id] = state.name;
    }
  });
  
  return result;
}

// 批量获取城市翻译
export async function getCitiesTranslations(cities: any[]): Promise<Record<number, string>> {
  const data = await loadTranslations();
  const result: Record<number, string> = {};
  
  cities.forEach(city => {
    if (data && data.cities[city.id]) {
      result[city.id] = data.cities[city.id].name_zh;
    } else {
      result[city.id] = city.name;
    }
  });
  
  return result;
}

// 获取翻译统计信息
export async function getTranslationStats() {
  const data = await loadTranslations();
  return data?.stats || null;
}
