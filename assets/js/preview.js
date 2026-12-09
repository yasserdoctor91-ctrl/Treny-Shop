/**
 * Trendy Shop - Preview Renderer Module
 * Renders settings onto a DOM target container (index.html and edit.html live preview).
 */

import { UI_ICONS, getPlatformIcon } from './icons.js';
import { escapeHtml, copyToClipboard, showToast } from './utils.js';
import { TRENDY_LOGO_PATH } from './storage.js';

export function renderPreview(settings, containerElement) {
  if (!containerElement || !settings) return;

  applyThemeStyles(settings);

  const { brand, logo, profile, links } = settings;

  const isStaleLogo = (val) =>
    val.includes('eldoctor_logo') ||
    val.includes('el doctor logo') ||
    val.includes('748306877_') ||
    val.includes('image_faf14e8f');

  let avatarSrc = (profile && profile.avatar) || TRENDY_LOGO_PATH;
  if (isStaleLogo(avatarSrc)) {
    avatarSrc = TRENDY_LOGO_PATH;
  } else if (
    !avatarSrc.startsWith('http') &&
    !avatarSrc.startsWith('data:') &&
    !avatarSrc.startsWith('/') &&
    !avatarSrc.startsWith('assets/') &&
    !avatarSrc.startsWith('.')
  ) {
    avatarSrc = './' + avatarSrc;
  }

  let logoSrc = logo ? logo.url : '';
  if (isStaleLogo(logoSrc)) {
    logoSrc = TRENDY_LOGO_PATH;
  }

  const activeLinks = (links || []).filter(
    (l) => l.enabled && l.platform !== 'Website' && !(l.url && l.url.includes('doctor.drugza.net'))
  );

  const channelCountText = `${String(activeLinks.length).padStart(2, '0')} قنوات`;

  let linksHtml = '';
  if (activeLinks.length === 0) {
    linksHtml = `
      <div class="empty-state">
        <div class="empty-state-icon">${UI_ICONS.sparkler}</div>
        <p>لا توجد روابط متاحة حالياً.</p>
      </div>
    `;
  } else {
    linksHtml = activeLinks
      .map((link, idx) => {
        const isFeatured = Boolean(link.featured);
        const platformIcon = getPlatformIcon(link.platform);
        const isTelOrMailto = link.url && (link.url.startsWith('tel:') || link.url.startsWith('mailto:'));
        const staggerClass = `stagger-${(idx % 7) + 1}`;
        const subText = link.subtitle || link.badge || '';

        return `
          <a href="${escapeHtml(link.url)}"
             ${isTelOrMailto ? '' : 'target="_blank" rel="noopener noreferrer"'}
             class="link-card ${isFeatured ? 'link-card-featured' : ''} has-ripple animate-slide-up ${staggerClass}"
             data-link-id="${escapeHtml(link.id)}">
            <div class="link-card-icon">
              ${platformIcon}
            </div>
            <div class="link-card-content">
              <span class="link-card-label">${escapeHtml(link.label || link.platform)}</span>
              ${subText ? `<span class="link-card-subtitle">${escapeHtml(subText)}</span>` : ''}
            </div>
            <span class="link-card-arrow">${isTelOrMailto ? platformIcon : UI_ICONS.externalLink}</span>
          </a>
        `;
      })
      .join('');
  }

  const brandPhone = brand?.phone || '+20 10 21040010';
  const brandKicker = brand?.kicker || 'متجر تريندي الرسمي';

  containerElement.innerHTML = `
    <div class="boutique-stack">
      <section class="profile-hero">
        <div class="profile-hero-top">
          <div class="avatar-container">
            <img src="${escapeHtml(avatarSrc)}"
                 alt="${escapeHtml(brand.name || 'Trendy Shop')}"
                 class="profile-avatar"
                 referrerpolicy="no-referrer"
                 onerror="this.onerror=null; this.src='./logo.svg';" />
            ${logoSrc && logoSrc !== avatarSrc ? `
              <div class="brand-logo-badge">
                <img src="${escapeHtml(logoSrc)}" alt="Brand Logo" referrerpolicy="no-referrer" onerror="this.style.display='none';" />
              </div>
            ` : ''}
          </div>

          <div class="profile-identity">
            <span class="brand-kicker">${escapeHtml(brandKicker)}</span>
            <div class="brand-title-row">
              <h1 class="profile-name">${escapeHtml(brand.name || 'Trendy Shop')}</h1>
              ${profile.verified ? `<span class="verified-badge" title="حساب رسمي موثق">${UI_ICONS.verified}</span>` : ''}
            </div>
            ${brand.description ? `<p class="profile-bio">${escapeHtml(brand.description)}</p>` : ''}
            ${brand.website ? `
              <a href="${escapeHtml(brand.website)}" target="_blank" rel="noopener noreferrer" class="website-link-row">
                <span>${escapeHtml(brand.website.replace(/^https?:\/\//, ''))}</span>
                ${UI_ICONS.externalLink}
              </a>
            ` : ''}
          </div>
        </div>

        <div style="width: 100%; display: flex; flex-direction: column; gap: 10px;">
          <div class="boutique-meta-line">
            <span>أزياء وإكسسوارات</span>
            <span aria-hidden="true">·</span>
            <span>طلبات واتساب مباشرة</span>
            <span aria-hidden="true">·</span>
            <span>تحديثات يومية</span>
          </div>

          <div class="boutique-direct-line">
            <span class="boutique-phone-num">${escapeHtml(brandPhone)}</span>
            <button type="button" class="boutique-copy-phone-btn" data-copy-phone="${escapeHtml(brandPhone)}">
              ${UI_ICONS.copy}
              <span>نسخ الرقم</span>
            </button>
          </div>
        </div>
      </section>

      <section class="channels-column">
        <div class="channels-header">
          <h2 class="channels-title">القنوات الرسمية للمتجر</h2>
          <span class="channels-count">${channelCountText}</span>
        </div>

        <div class="links-list">
          ${linksHtml}
        </div>
      </section>
    </div>
  `;

  // Wire copy phone button
  const copyPhoneBtn = containerElement.querySelector('[data-copy-phone]');
  if (copyPhoneBtn) {
    copyPhoneBtn.addEventListener('click', async () => {
      const phone = copyPhoneBtn.getAttribute('data-copy-phone') || '+20 10 21040010';
      const cleanPhone = phone.replace(/\s+/g, '');
      const ok = await copyToClipboard(cleanPhone);
      if (ok) {
        showToast('تم نسخ رقم الواتساب بنجاح!', 'success');
      } else {
        showToast('تعذر نسخ الرقم', 'error');
      }
    });
  }

  // Attach ripple event listeners to link cards
  containerElement.querySelectorAll('.has-ripple').forEach((btn) => {
    btn.addEventListener('click', function (e) {
      const circle = document.createElement('span');
      const diameter = Math.max(btn.clientWidth, btn.clientHeight);
      const radius = diameter / 2;
      const rect = btn.getBoundingClientRect();

      circle.style.width = circle.style.height = `${diameter}px`;
      circle.style.left = `${e.clientX - rect.left - radius}px`;
      circle.style.top = `${e.clientY - rect.top - radius}px`;
      circle.classList.add('ripple-circle');

      const ripple = btn.getElementsByClassName('ripple-circle')[0];
      if (ripple) ripple.remove();

      btn.appendChild(circle);
    });
  });
}

/**
 * Applies color variables, font families, and theme mode cleanly without breaking Dark Mode.
 */
export function applyThemeStyles(settings) {
  const root = document.documentElement;
  const { theme, colors, typography } = settings;

  let activeMode = theme.mode;
  if (activeMode === 'auto') {
    activeMode = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  root.setAttribute('data-theme', activeMode);

  if (theme.preset && theme.preset !== 'custom') {
    root.setAttribute('data-theme-preset', theme.preset);
  } else {
    root.removeAttribute('data-theme-preset');
  }

  if (typography.rtl) {
    root.setAttribute('dir', 'rtl');
  } else {
    root.setAttribute('dir', 'ltr');
  }

  const customColorProps = [
    '--color-primary',
    '--color-secondary',
    '--color-accent',
    '--color-bg',
    '--color-bg-gradient',
    '--color-surface',
    '--card-bg',
    '--color-text',
    '--btn-bg',
    '--btn-text',
    '--btn-border',
    '--color-border',
    '--btn-hover'
  ];

  // Clear inline overrides in dark mode so [data-theme="dark"] CSS tokens stay crisp & high-contrast
  if (activeMode === 'dark') {
    customColorProps.forEach((prop) => root.style.removeProperty(prop));
  } else if (colors) {
    if (colors.primary) root.style.setProperty('--color-primary', colors.primary);
    if (colors.secondary) root.style.setProperty('--color-secondary', colors.secondary);
    if (colors.accent) root.style.setProperty('--color-accent', colors.accent);
    if (colors.background) {
      root.style.setProperty('--color-bg', colors.background);
      if (colors.background.toLowerCase() === '#ffeadb') {
        root.style.setProperty('--color-bg-gradient', 'linear-gradient(150deg, #ffeadb 0%, #fff5ee 52%, #f8e2d6 100%)');
      } else {
        root.style.setProperty('--color-bg-gradient', `linear-gradient(150deg, ${colors.background} 0%, #ffffff 100%)`);
      }
    }
    if (colors.surface) {
      root.style.setProperty('--color-surface', colors.surface);
      root.style.setProperty('--card-bg', colors.surface);
    }
    if (colors.text) root.style.setProperty('--color-text', colors.text);
    if (colors.buttonBg) root.style.setProperty('--btn-bg', colors.buttonBg);
    if (colors.buttonText) root.style.setProperty('--btn-text', colors.buttonText);
    if (colors.buttonBorder) {
      root.style.setProperty('--btn-border', colors.buttonBorder);
      root.style.setProperty('--color-border', colors.buttonBorder);
    }
    if (colors.buttonHover) root.style.setProperty('--btn-hover', colors.buttonHover);
  }

  if (typography.fontFamily) {
    root.style.setProperty('--font-family-base', `'${typography.fontFamily}', 'Cairo', sans-serif`);
    loadGoogleFont(typography.fontFamily);
  }

  if (typography.fontSize === 'small') {
    root.style.setProperty('--font-size-base', '14px');
  } else if (typography.fontSize === 'large') {
    root.style.setProperty('--font-size-base', '18px');
  } else {
    root.style.setProperty('--font-size-base', '16px');
  }
}

function loadGoogleFont(fontName) {
  if (!fontName) return;
  const fontId = 'google-font-' + fontName.toLowerCase().replace(/\s+/g, '-');
  if (document.getElementById(fontId)) return;

  const link = document.createElement('link');
  link.id = fontId;
  link.rel = 'stylesheet';
  link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(fontName)}:wght@400;500;600;700&display=swap`;
  document.head.appendChild(link);
}
