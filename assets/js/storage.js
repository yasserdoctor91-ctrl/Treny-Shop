/**
 * Trendy Shop - Storage Module
 * Manages LocalStorage persistence, defaults, export, and import.
 */

const STORAGE_KEY = 'linkpage_settings_trendy_v3';
const LEGACY_STORAGE_KEYS = [
  'linkpage_settings_trendy_v2',
  'linkpage_settings_trendy_v1',
  'linkpage_settings_kady_v6',
  'linkpage_settings_kady_v5',
  'linkpage_settings_kady_v4',
  'linkpage_settings_kady_v3',
  'linkpage_settings_kady_v2',
  'linkpage_settings_kady_v1',
  'linkpage_settings'
];

export const TRENDY_LOGO_PATH = '/assets/aistudio/trendy_logo_transparent.png';

export const DEFAULT_SETTINGS = {
  brand: {
    name: 'Trendy Shop',
    kicker: 'متجر تريندي الرسمي',
    description: 'وجهتكِ للأناقة العصرية والإطلالات المميزة — تابعي أحدث التشكيلات وتواصلي معنا مباشرة عبر منصاتنا الرسمية.',
    phone: '+20 10 21040010',
    website: ''
  },
  logo: {
    url: TRENDY_LOGO_PATH,
    badgeText: ''
  },
  profile: {
    avatar: TRENDY_LOGO_PATH,
    badge: '',
    verified: true
  },
  theme: {
    mode: 'light', // 'light', 'dark', 'auto'
    preset: 'clean-minimalism',
    glassmorphism: true,
    glassBlur: '14px'
  },
  colors: {
    primary: '#cb9795',
    secondary: '#dfb6b5',
    background: '#ffeadb',
    surface: '#ffffff',
    text: '#2d1f1f',
    textSecondary: '#684f4e',
    buttonBg: '#ffffff',
    buttonText: '#2d1f1f',
    buttonBorder: '#dfb6b5',
    buttonHover: '#fff4ec',
    accent: '#cb9795'
  },
  typography: {
    fontFamily: 'Cairo',
    fontSize: 'medium',
    fontWeight: '500',
    rtl: true
  },
  auth: {
    username: 'admin',
    password: 'admin123',
    enabled: true
  },
  links: [
    {
      id: 'l_wa',
      platform: 'WhatsApp',
      label: 'واتس اب',
      subtitle: '+20 10 21040010 · طلبات واستفسارات فورية',
      url: 'https://wa.me/201021040010',
      enabled: true,
      featured: true,
      badge: ''
    },
    {
      id: 'l_fb',
      platform: 'Facebook',
      label: 'فيس بوك',
      subtitle: 'الصفحة الرسمية لمتجر تريندي',
      url: 'https://web.facebook.com/profile.php?id=61591994186573',
      enabled: true,
      featured: false,
      badge: ''
    },
    {
      id: 'l_ig',
      platform: 'Instagram',
      label: 'انستغرام',
      subtitle: '@trendy__shop66 · أحدث التشكيلات والقطع المختارة',
      url: 'https://www.instagram.com/trendy__shop66?utm_source=ig_web_button_share_sheet&avpt=ZDNlZDc0MzIxNw==',
      enabled: true,
      featured: false,
      badge: ''
    },
    {
      id: 'l_tiktok',
      platform: 'TikTok',
      label: 'تيك توك',
      subtitle: '@trendyeg1 · فيديوهات وتنسيقات يومية',
      url: 'https://www.tiktok.com/@trendyeg1?is_from_webapp=1&sender_device=pc',
      enabled: true,
      featured: false,
      badge: ''
    },
    {
      id: 'l_map',
      platform: 'Google Maps',
      label: 'العنوان',
      subtitle: 'الاتجاهات والموقع عبر خرائط جوجل',
      url: 'https://maps.app.goo.gl/3mDpUtWZTbQUMs136',
      enabled: true,
      featured: false,
      badge: ''
    }
  ],
  seo: {
    metaTitle: 'Trendy Shop | متجر تريندي',
    metaDescription: 'الصفحة الرسمية لمتجر تريندي (Trendy Shop) - تواصل معنا عبر واتس اب، فيس بوك، انستغرام، تيك توك، أو تفضل بزيارتنا.',
    keywords: 'Trendy Shop, متجر تريندي, تريندي شوب, أزياء, تسوق, ملابس, مصر'
  },
  qr: {
    color: '#85514f',
    bgColor: '#ffffff',
    showLogo: true
  }
};

let inMemorySettings = null;

function cloneDefaults() {
  return JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
}

function isLegacyBrandPayload(parsed) {
  const brandName = parsed?.brand?.name || '';
  const hasOldMapLabel = Array.isArray(parsed?.links) && parsed.links.some((l) => l.label === 'موقع المتجر على الخريطة');
  return (
    brandName === 'Kady' ||
    brandName.includes('El Doctor') ||
    parsed?.colors?.background === '#FFDADA' ||
    parsed?.colors?.background === '#b8326a' ||
    hasOldMapLabel
  );
}

function mergeWithDefaults(parsed) {
  if (!parsed || typeof parsed !== 'object' || isLegacyBrandPayload(parsed)) {
    return cloneDefaults();
  }

  const defaults = cloneDefaults();
  const merged = {
    ...defaults,
    ...parsed,
    brand: { ...defaults.brand, ...(parsed.brand || {}) },
    logo: { ...defaults.logo, ...(parsed.logo || {}) },
    profile: { ...defaults.profile, ...(parsed.profile || {}) },
    theme: { ...defaults.theme, ...(parsed.theme || {}) },
    colors: { ...defaults.colors, ...(parsed.colors || {}) },
    typography: { ...defaults.typography, ...(parsed.typography || {}) },
    seo: { ...defaults.seo, ...(parsed.seo || {}) },
    auth: { ...defaults.auth, ...(parsed.auth || {}) },
    qr: { ...defaults.qr, ...(parsed.qr || {}) },
    links: Array.isArray(parsed.links) && parsed.links.length > 0 ? parsed.links : defaults.links
  };

  const isStaleLogo = (val) =>
    !val ||
    val.includes('eldoctor_logo') ||
    val.includes('el doctor logo') ||
    val.includes('748306877_') ||
    val.includes('image_faf14e8f');

  if (isStaleLogo(merged.logo.url)) {
    merged.logo.url = TRENDY_LOGO_PATH;
  }
  if (isStaleLogo(merged.profile.avatar)) {
    merged.profile.avatar = TRENDY_LOGO_PATH;
  }

  return merged;
}

/**
 * Load settings from LocalStorage, SessionStorage, or window.name fallback
 */
export function loadSettings() {
  let loadedRaw = null;

  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) loadedRaw = data;
  } catch (e) {
    console.warn('LocalStorage read restricted:', e);
  }

  if (!loadedRaw) {
    try {
      const data = sessionStorage.getItem(STORAGE_KEY);
      if (data) loadedRaw = data;
    } catch (e) {
      console.warn('SessionStorage read restricted:', e);
    }
  }

  if (!loadedRaw) {
    try {
      if (window.name && window.name.startsWith('linkpage_data_trendy:')) {
        loadedRaw = window.name.substring('linkpage_data_trendy:'.length);
      }
    } catch (e) {
      console.warn('window.name read restricted:', e);
    }
  }

  if (loadedRaw) {
    try {
      const parsed = JSON.parse(loadedRaw);
      const merged = mergeWithDefaults(parsed);
      inMemorySettings = merged;
      return merged;
    } catch (e) {
      console.error('Error parsing stored settings:', e);
    }
  }

  // Clear legacy Kady keys silently if present
  try {
    LEGACY_STORAGE_KEYS.forEach((key) => localStorage.removeItem(key));
  } catch (e) {}

  return inMemorySettings ? JSON.parse(JSON.stringify(inMemorySettings)) : cloneDefaults();
}

/**
 * Save settings to LocalStorage, SessionStorage, and window.name
 */
export function saveSettings(settings) {
  inMemorySettings = JSON.parse(JSON.stringify(settings));
  const jsonStr = JSON.stringify(settings);

  try {
    localStorage.setItem(STORAGE_KEY, jsonStr);
  } catch (e) {
    console.warn('LocalStorage save restricted:', e);
  }

  try {
    sessionStorage.setItem(STORAGE_KEY, jsonStr);
  } catch (e) {
    console.warn('SessionStorage save restricted:', e);
  }

  try {
    window.name = 'linkpage_data_trendy:' + jsonStr;
  } catch (e) {
    console.warn('window.name save restricted:', e);
  }

  try {
    window.dispatchEvent(new CustomEvent('linkpage:settingsUpdated', { detail: settings }));
  } catch (e) {}

  return true;
}

/**
 * Reset settings back to default
 */
export function resetSettings() {
  const defaults = cloneDefaults();
  inMemorySettings = defaults;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (e) {}
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch (e) {}
  try {
    if (window.name && window.name.startsWith('linkpage_data_trendy:')) {
      window.name = '';
    }
  } catch (e) {}
  window.dispatchEvent(new CustomEvent('linkpage:settingsUpdated', { detail: defaults }));
  return defaults;
}

/**
 * Export settings as JSON download
 */
export function exportSettings(settings) {
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(settings, null, 2));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute("href", dataStr);
  downloadAnchor.setAttribute("download", `trendy-shop-config-${new Date().toISOString().slice(0, 10)}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

/**
 * Import settings from JSON string
 */
export function importSettings(jsonString) {
  try {
    const parsed = JSON.parse(jsonString);
    if (!parsed || typeof parsed !== 'object') {
      throw new Error('Invalid JSON structure');
    }
    const merged = mergeWithDefaults(parsed);
    saveSettings(merged);
    return { success: true, settings: merged };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

let memoryAuthSession = false;

const AUTH_SESSION_KEY = 'linkpage_editor_auth_session';

export function isEditorAuthenticated() {
  try {
    return sessionStorage.getItem(AUTH_SESSION_KEY) === 'true' || memoryAuthSession;
  } catch (e) {
    return memoryAuthSession;
  }
}

export function verifyCredentials(inputUsername, inputPassword) {
  const settings = loadSettings();
  const validUsername = (settings.auth?.username || DEFAULT_SETTINGS.auth.username).trim();
  const validPassword = (settings.auth?.password || DEFAULT_SETTINGS.auth.password).trim();

  return (inputUsername || '').trim() === validUsername && (inputPassword || '').trim() === validPassword;
}

export function loginEditorSession() {
  memoryAuthSession = true;
  try {
    sessionStorage.setItem(AUTH_SESSION_KEY, 'true');
  } catch (e) {
    console.warn('sessionStorage restricted:', e);
  }
}

export function logoutEditorSession() {
  memoryAuthSession = false;
  try {
    sessionStorage.removeItem(AUTH_SESSION_KEY);
  } catch (e) {
    console.warn('sessionStorage restricted:', e);
  }
}
