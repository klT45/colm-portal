import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Select, { SingleValue } from 'react-select';
import Country from 'country-state-city/lib/country';
import State from 'country-state-city/lib/state';
import { ICity, ICountry, IState } from 'country-state-city/lib/interface';
import countries from 'i18n-iso-countries';
import zhLocale from 'i18n-iso-countries/langs/zh.json';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import {
  compareLocalizedLocation,
  getLocalizedCityName,
  getLocalizedStateName,
  isMajorCity,
} from '../src/data/localizedLocations';
import { RoutePath } from '../types';

type LocaleText = {
  en: string;
  cn: string;
};

type CountryOption = {
  value: string;
  label: string;
  canonicalLabel: string;
  searchText: string;
  country: ICountry;
};

type StateOption = {
  value: string;
  label: string;
  canonicalLabel: string;
  searchText: string;
  state: IState;
};

type CityOption = {
  value: string;
  label: string;
  canonicalLabel: string;
  searchText: string;
  city: ICity;
  stateName?: string;
};

const ORGANIZATION_TYPES = [
  { value: '01', label: { en: 'Higher Education', cn: '高等教育' } },
  { value: '02', label: { en: 'Private Enterprise', cn: '私营企业' } },
  { value: '03', label: { en: 'Research Institution', cn: '科研机构' } },
  { value: '04', label: { en: 'Government Agency', cn: '政府机构' } },
  { value: '05', label: { en: 'Non-profit Organization', cn: '非营利组织' } },
] as const;

const IDENTITIES = [
  { value: '01', label: { en: 'Undergraduate Student', cn: '本科生' } },
  { value: '02', label: { en: "Master's Student", cn: '硕士研究生' } },
  { value: '03', label: { en: 'Doctoral Student', cn: '博士研究生' } },
  { value: '04', label: { en: 'Postdoctoral Researcher', cn: '博士后研究人员' } },
  { value: '05', label: { en: 'Other', cn: '其他' } },
] as const;

const REGISTER_TEXT: Record<string, LocaleText> = {
  title: { en: 'Register', cn: '注册' },
  signIn: { en: 'Already have an account? Sign in', cn: '已有账号？去登录' },
  username: { en: 'Username', cn: '用户名' },
  email: { en: 'Email', cn: '电子邮箱' },
  phone: { en: 'Phone (Optional)', cn: '手机号（可选）' },
  country: { en: 'Country', cn: '国家' },
  state: { en: 'State/Province (Optional)', cn: '州/省（可选）' },
  city: { en: 'Major City (Optional)', cn: '主要城市（可选）' },
  organization: { en: 'Organization', cn: '机构组织' },
  organizationType: { en: 'Organization Type', cn: '组织类型' },
  identity: { en: 'Identity', cn: '身份' },
  researchDirection: { en: 'Research Direction', cn: '研究方向' },
  password: { en: 'Password', cn: '密码' },
  confirmPassword: { en: 'Confirm Password', cn: '确认密码' },
  required: { en: 'Required', cn: '必填项' },
  selectCountry: { en: 'Select or search country', cn: '选择或搜索国家' },
  selectState: { en: 'Select or search state/province', cn: '选择或搜索州/省' },
  selectCity: { en: 'Select or search major city', cn: '选择或搜索主要城市' },
  noOptions: { en: 'No options found', cn: '没有找到选项' },
  chooseCountryFirst: { en: 'Please select a country first', cn: '请先选择国家' },
  loadingCities: { en: 'Loading cities...', cn: '正在加载城市...' },
  selectOrganizationType: { en: 'Please select organization type', cn: '请选择组织类型' },
  selectIdentity: { en: 'Please select identity', cn: '请选择身份' },
  submitting: { en: 'Submitting...', cn: '提交中...' },
  submit: { en: 'Register and Sign In', cn: '注册并登录' },
  enterUsername: { en: 'Please enter username', cn: '请输入用户名' },
  enterEmail: { en: 'Please enter email', cn: '请输入电子邮箱' },
  enterOrganization: { en: 'Please enter organization', cn: '请输入机构组织' },
  enterResearchDirection: { en: 'Please enter research direction', cn: '请输入研究方向' },
  enterPassword: { en: 'Please enter password', cn: '请输入密码' },
  enterPasswordAgain: { en: 'Please enter password again', cn: '请再次输入密码' },
  passwordMismatch: { en: 'Passwords do not match', cn: '两次输入的密码不一致' },
  registrationFailed: { en: 'Registration failed', cn: '注册失败' },
};

countries.registerLocale(zhLocale);

const SELECT_STYLES = {
  control: (base: any, state: any) => ({
    ...base,
    minHeight: 42,
    borderColor: state.isFocused ? '#2563eb' : '#cbd5e1',
    borderRadius: 0,
    boxShadow: state.isFocused ? '0 0 0 1px #2563eb' : 'none',
    '&:hover': {
      borderColor: state.isFocused ? '#2563eb' : '#94a3b8',
    },
  }),
  menuPortal: (base: any) => ({ ...base, zIndex: 80 }),
  option: (base: any, state: any) => ({
    ...base,
    backgroundColor: state.isSelected ? '#2563eb' : state.isFocused ? '#eff6ff' : 'white',
    color: state.isSelected ? 'white' : '#0f172a',
  }),
};

const getText = (key: keyof typeof REGISTER_TEXT, language: 'en' | 'cn') => REGISTER_TEXT[key][language];

const getCountryLabel = (country: ICountry, language: 'en' | 'cn') => {
  const localizedName = language === 'cn' ? countries.getName(country.isoCode, 'zh') : country.name;
  return `${country.flag ? `${country.flag} ` : ''}${localizedName || country.name}`;
};

export const Register: React.FC = () => {
  const navigate = useNavigate();
  const { register } = useAuth();
  const { language } = useLanguage();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedCountry, setSelectedCountry] = useState<CountryOption | null>(null);
  const [selectedState, setSelectedState] = useState<StateOption | null>(null);
  const [selectedCity, setSelectedCity] = useState<CityOption | null>(null);
  const [cityOptions, setCityOptions] = useState<CityOption[]>([]);
  const [isLoadingCities, setIsLoadingCities] = useState(false);
  const [organization, setOrganization] = useState('');
  const [organizationType, setOrganizationType] = useState('');
  const [identity, setIdentity] = useState('');
  const [researchDirection, setResearchDirection] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const menuPortalTarget = typeof document !== 'undefined' ? document.body : undefined;

  const countryOptions = useMemo<CountryOption[]>(() => {
    return Country.getAllCountries()
      .map((country) => {
        const localizedName = countries.getName(country.isoCode, 'zh') || '';
        const label = getCountryLabel(country, language);
        return {
          value: country.isoCode,
          label,
          canonicalLabel: country.name,
          searchText: `${label} ${country.name} ${localizedName} ${country.isoCode}`,
          country,
        };
      })
      .sort((a, b) => compareLocalizedLocation(a.label, b.label, language));
  }, [language]);

  const currentCountry = useMemo(() => (
    selectedCountry ? countryOptions.find((option) => option.value === selectedCountry.value) || selectedCountry : null
  ), [countryOptions, selectedCountry]);

  const stateOptions = useMemo<StateOption[]>(() => {
    if (!currentCountry) return [];

    return State.getStatesOfCountry(currentCountry.value)
      .map((state) => {
        const label = getLocalizedStateName(currentCountry.value, state.isoCode, state.name, language);
        return {
          value: state.isoCode,
          label,
          canonicalLabel: state.name,
          searchText: `${label} ${state.name} ${state.isoCode}`,
          state,
        };
      })
      .sort((a, b) => compareLocalizedLocation(a.label, b.label, language));
  }, [currentCountry, language]);

  const currentState = useMemo(() => (
    selectedState ? stateOptions.find((option) => option.value === selectedState.value) || selectedState : null
  ), [selectedState, stateOptions]);

  const stateNameByCode = useMemo(() => {
    return new Map(stateOptions.map((option) => [option.value, option]));
  }, [stateOptions]);

  useEffect(() => {
    let isCurrent = true;

    if (!currentCountry) {
      setCityOptions([]);
      setIsLoadingCities(false);
      return;
    }

    setIsLoadingCities(true);

    import('country-state-city/lib/city')
      .then((module) => {
        if (!isCurrent) return;

        const cityApi = module.default;
        const cityList = currentState
          ? cityApi.getCitiesOfState(currentCountry.value, currentState.value)
          : cityApi.getCitiesOfCountry(currentCountry.value) || [];

        const options = cityList
          .filter((city: ICity) => isMajorCity(currentCountry.value, city.name))
          .map((city: ICity) => {
            const stateOption = stateNameByCode.get(city.stateCode);
            const cityName = getLocalizedCityName(currentCountry.value, city.name, language);
            const label = stateOption && !currentState ? `${cityName}, ${stateOption.label}` : cityName;
            const canonicalLabel = stateOption && !currentState ? `${city.name}, ${stateOption.canonicalLabel}` : city.name;
            return {
              value: `${city.countryCode}-${city.stateCode}-${city.name}`,
              label,
              canonicalLabel,
              searchText: `${label} ${city.name} ${stateOption?.label || ''} ${stateOption?.canonicalLabel || ''} ${city.stateCode}`,
              city,
              stateName: stateOption?.canonicalLabel,
            };
          })
          .sort((a: CityOption, b: CityOption) => compareLocalizedLocation(a.label, b.label, language));

        setCityOptions(options);
      })
      .catch((err) => {
        console.error('[Register] Failed to load city data:', err);
        if (isCurrent) setCityOptions([]);
      })
      .finally(() => {
        if (isCurrent) setIsLoadingCities(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [currentCountry, currentState, language, stateNameByCode]);

  const currentCity = useMemo(() => (
    selectedCity ? cityOptions.find((option) => option.value === selectedCity.value) || selectedCity : null
  ), [cityOptions, selectedCity]);

  const getOrgTypeLabel = (item: typeof ORGANIZATION_TYPES[number]) => {
    return `${item.value}  ${item.label[language]}`;
  };

  const getIdentityLabel = (item: typeof IDENTITIES[number]) => {
    return `${item.value} ${item.label[language]}`;
  };

  const validate = () => {
    if (!username.trim()) return getText('enterUsername', language);
    if (!email.trim()) return getText('enterEmail', language);
    if (!currentCountry) return getText('selectCountry', language);
    if (!organization.trim()) return getText('enterOrganization', language);
    if (!organizationType) return getText('selectOrganizationType', language);
    if (!identity) return getText('selectIdentity', language);
    if (!researchDirection.trim()) return getText('enterResearchDirection', language);
    if (!password.trim()) return getText('enterPassword', language);
    if (!confirmPassword.trim()) return getText('enterPasswordAgain', language);
    if (confirmPassword !== password) return getText('passwordMismatch', language);
    return '';
  };

  const onCountryChange = (option: SingleValue<CountryOption>) => {
    setSelectedCountry(option ?? null);
    setSelectedState(null);
    setSelectedCity(null);
  };

  const onStateChange = (option: SingleValue<StateOption>) => {
    setSelectedState(option ?? null);
    setSelectedCity(null);
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const message = validate();
    if (message) {
      setError(message);
      return;
    }

    setIsSubmitting(true);
    try {
      const cityInfo = selectedCity
        ? (currentCity || selectedCity).canonicalLabel
        : currentState?.canonicalLabel;

      await register({
        username,
        email,
        phone: phone.trim() || undefined,
        country: currentCountry?.country.name || '',
        countryIso: currentCountry?.country.isoCode || '',
        city: cityInfo || undefined,
        organization,
        organizationType,
        identity,
        researchDirection,
        password,
      });

      navigate(RoutePath.DASHBOARD);
    } catch (err: any) {
      setError(err?.message || getText('registrationFailed', language));
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectNoOptions = () => (
    currentCountry ? getText('noOptions', language) : getText('chooseCountryFirst', language)
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-none border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between gap-4">
            <h1 className="text-2xl font-bold text-slate-900">{getText('title', language)}</h1>
            <button
              type="button"
              className="text-sm text-blue-600 hover:underline"
              onClick={() => navigate(RoutePath.LOGIN)}
            >
              {getText('signIn', language)}
            </button>
          </div>

          {error && (
            <div className="mt-4 rounded-none border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <form className="mt-6 grid grid-cols-1 gap-4" onSubmit={onSubmit}>
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                {getText('username', language)}
                <span className="ml-1 text-red-500" title={getText('required', language)}>*</span>
              </label>
              <input
                className="w-full rounded-none border border-slate-300 px-3 py-2"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={isSubmitting}
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                {getText('email', language)}
                <span className="ml-1 text-red-500" title={getText('required', language)}>*</span>
              </label>
              <input
                type="email"
                className="w-full rounded-none border border-slate-300 px-3 py-2"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isSubmitting}
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">{getText('phone', language)}</label>
              <input
                className="w-full rounded-none border border-slate-300 px-3 py-2"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                disabled={isSubmitting}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  {getText('country', language)}
                  <span className="ml-1 text-red-500" title={getText('required', language)}>*</span>
                </label>
                <Select<CountryOption>
                  classNamePrefix="location-select"
                  value={currentCountry}
                  options={countryOptions}
                  onChange={onCountryChange}
                  placeholder={getText('selectCountry', language)}
                  isDisabled={isSubmitting}
                  isClearable
                  menuPortalTarget={menuPortalTarget}
                  styles={SELECT_STYLES}
                  filterOption={(option, input) => option.data.searchText.toLowerCase().includes(input.toLowerCase())}
                  noOptionsMessage={() => getText('noOptions', language)}
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  {getText('state', language)}
                </label>
                <Select<StateOption>
                  classNamePrefix="location-select"
                  value={currentState}
                  options={stateOptions}
                  onChange={onStateChange}
                  placeholder={getText('selectState', language)}
                  isDisabled={isSubmitting || !currentCountry}
                  isClearable
                  menuPortalTarget={menuPortalTarget}
                  styles={SELECT_STYLES}
                  filterOption={(option, input) => option.data.searchText.toLowerCase().includes(input.toLowerCase())}
                  noOptionsMessage={selectNoOptions}
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">{getText('city', language)}</label>
                <Select<CityOption>
                  classNamePrefix="location-select"
                  value={currentCity}
                  options={cityOptions}
                  onChange={(option) => setSelectedCity(option ?? null)}
                  placeholder={getText('selectCity', language)}
                  isDisabled={isSubmitting || !currentCountry || isLoadingCities}
                  isLoading={isLoadingCities}
                  isClearable
                  menuPortalTarget={menuPortalTarget}
                  styles={SELECT_STYLES}
                  filterOption={(option, input) => option.data.searchText.toLowerCase().includes(input.toLowerCase())}
                  noOptionsMessage={() => (isLoadingCities ? getText('loadingCities', language) : selectNoOptions())}
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                {getText('organization', language)}
                <span className="ml-1 text-red-500" title={getText('required', language)}>*</span>
              </label>
              <input
                className="w-full rounded-none border border-slate-300 px-3 py-2"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                disabled={isSubmitting}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  {getText('organizationType', language)}
                  <span className="ml-1 text-red-500" title={getText('required', language)}>*</span>
                </label>
                <select
                  className="w-full rounded-none border border-slate-300 bg-white px-3 py-2"
                  value={organizationType}
                  onChange={(e) => setOrganizationType(e.target.value)}
                  disabled={isSubmitting}
                >
                  <option value="">{getText('selectOrganizationType', language)}</option>
                  {ORGANIZATION_TYPES.map((o) => (
                    <option key={o.value} value={o.value}>
                      {getOrgTypeLabel(o)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  {getText('identity', language)}
                  <span className="ml-1 text-red-500" title={getText('required', language)}>*</span>
                </label>
                <select
                  className="w-full rounded-none border border-slate-300 bg-white px-3 py-2"
                  value={identity}
                  onChange={(e) => setIdentity(e.target.value)}
                  disabled={isSubmitting}
                >
                  <option value="">{getText('selectIdentity', language)}</option>
                  {IDENTITIES.map((o) => (
                    <option key={o.value} value={o.value}>
                      {getIdentityLabel(o)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                {getText('researchDirection', language)}
                <span className="ml-1 text-red-500" title={getText('required', language)}>*</span>
              </label>
              <input
                className="w-full rounded-none border border-slate-300 px-3 py-2"
                value={researchDirection}
                onChange={(e) => setResearchDirection(e.target.value)}
                disabled={isSubmitting}
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                {getText('password', language)}
                <span className="ml-1 text-red-500" title={getText('required', language)}>*</span>
              </label>
              <input
                type="password"
                className="w-full rounded-none border border-slate-300 px-3 py-2"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isSubmitting}
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                {getText('confirmPassword', language)}
                <span className="ml-1 text-red-500" title={getText('required', language)}>*</span>
              </label>
              <input
                type="password"
                className="w-full rounded-none border border-slate-300 px-3 py-2"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={isSubmitting}
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 w-full rounded-none bg-blue-600 py-3 font-medium text-white transition-colors hover:bg-blue-700 disabled:bg-blue-400"
            >
              {isSubmitting ? getText('submitting', language) : getText('submit', language)}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
