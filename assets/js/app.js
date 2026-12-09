/**
 * Trendy Shop - Main Public App Script (index.html)
 * Loads settings, renders public profile card, binds toolbar controls (Copy, Share, QR Modal, Theme Toggle).
 */

import { loadSettings, saveSettings, TRENDY_LOGO_PATH } from './storage.js';
import { renderPreview, applyThemeStyles } from './preview.js';
import { UI_ICONS } from './icons.js';
import { showToast, showModal, copyToClipboard, generateQRCodeCanvas } from './utils.js';

let currentSettings = null;

document.addEventListener('DOMContentLoaded', () => {
  initPublicPage();
});

function initPublicPage() {
  const container = document.getElementById('public-profile-card');
  if (!container) return;

  currentSettings = loadSettings();
  updateSeoTags(currentSettings);
  renderPreview(currentSettings, container);

  const refreshPublicPage = () => {
    currentSettings = loadSettings();
    updateSeoTags(currentSettings);
    renderPreview(currentSettings, container);
  };

  window.addEventListener('linkpage:settingsUpdated', (e) => {
    currentSettings = e.detail || loadSettings();
    updateSeoTags(currentSettings);
    renderPreview(currentSettings, container);
  });

  window.addEventListener('storage', refreshPublicPage);
  window.addEventListener('focus', refreshPublicPage);
  window.addEventListener('pageshow', refreshPublicPage);

  bindToolbarActions();
}

function updateSeoTags(settings) {
  if (!settings.seo) return;

  if (settings.seo.metaTitle) {
    document.title = settings.seo.metaTitle;
  } else if (settings.brand.name) {
    document.title = `${settings.brand.name} | متجر تريندي`;
  }

  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc && settings.seo.metaDescription) {
    metaDesc.setAttribute('content', settings.seo.metaDescription);
  }

  const metaKeywords = document.querySelector('meta[name="keywords"]');
  if (metaKeywords && settings.seo.keywords) {
    metaKeywords.setAttribute('content', settings.seo.keywords);
  }
}

function bindToolbarActions() {
  const copyBtn = document.getElementById('btn-copy-link');
  const shareBtn = document.getElementById('btn-share-page');
  const qrBtn = document.getElementById('btn-qr-code');
  const themeToggleBtn = document.getElementById('btn-theme-toggle');

  const currentUrl = window.location.href;

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const success = await copyToClipboard(currentUrl);
      if (success) {
        showToast('تم نسخ رابط الصفحة بنجاح!', 'success');
      } else {
        showToast('تعذر نسخ الرابط تلقائياً', 'error');
      }
    });
  }

  if (shareBtn) {
    shareBtn.addEventListener('click', async () => {
      if (navigator.share) {
        try {
          await navigator.share({
            title: document.title,
            text: 'تصفح الصفحة الرسمية لمتجر تريندي (Trendy Shop)!',
            url: currentUrl
          });
        } catch (err) {
          if (err.name !== 'AbortError') {
            fallbackShareModal(currentUrl);
          }
        }
      } else {
        fallbackShareModal(currentUrl);
      }
    });
  }

  if (qrBtn) {
    qrBtn.addEventListener('click', () => {
      openQrModal(currentUrl);
    });
  }

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const currentTheme = document.documentElement.getAttribute('data-theme');
      const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
      if (currentSettings) {
        currentSettings.theme.mode = newTheme;
        applyThemeStyles(currentSettings);
        saveSettings(currentSettings);
      } else {
        document.documentElement.setAttribute('data-theme', newTheme);
      }
      showToast(newTheme === 'dark' ? 'تم التبديل للوضع الليلي' : 'تم التبديل للوضع النهاري', 'info');
    });
  }
}

function fallbackShareModal(url) {
  showModal({
    title: 'مشاركة رابط Trendy Shop',
    content: `
      <p style="margin-bottom: 12px; direction: rtl; text-align: right;">شارك الصفحة الرسمية لمتجر تريندي مع أصدقائك أو عملائك:</p>
      <div style="display: flex; gap: 8px;">
        <input type="text" readonly value="${url}" class="form-input" id="share-modal-input" />
        <button class="btn btn-primary" id="share-modal-copy-btn">${UI_ICONS.copy} نسخ</button>
      </div>
    `,
    confirmText: 'إغلاق',
    cancelText: '',
    onConfirm: () => true
  });

  setTimeout(() => {
    const copyModalBtn = document.getElementById('share-modal-copy-btn');
    const input = document.getElementById('share-modal-input');
    if (copyModalBtn && input) {
      copyModalBtn.addEventListener('click', async () => {
        await copyToClipboard(url);
        showToast('تم نسخ الرابط بنجاح!', 'success');
      });
    }
  }, 50);
}

function openQrModal(url) {
  const logoForQr = currentSettings?.profile?.avatar || TRENDY_LOGO_PATH;
  showModal({
    title: 'رمز QR لـ Trendy Shop',
    content: `
      <div style="display: flex; flex-direction: column; align-items: center; gap: 16px; padding: 10px 0;">
        <p style="text-align: center; font-size: 0.95rem; color: var(--color-text-secondary); direction: rtl;">امسح رمز QR باستخدام كاميرا هاتفك لفتح صفحة متجر تريندي مباشرة.</p>
        <div style="display: flex; align-items: center; gap: 8px; margin-top: 2px;">
          <span style="font-size: 0.85rem; font-weight: 600; color: var(--color-text);">لون الرمز:</span>
          <button class="qr-color-btn" data-color="#85514f" style="width: 26px; height: 26px; border-radius: 50%; background: #85514f; border: 2px solid #ffffff; box-shadow: 0 0 0 2px #85514f; cursor: pointer;" title="روز داكن تريندي"></button>
          <button class="qr-color-btn" data-color="#cb9795" style="width: 26px; height: 26px; border-radius: 50%; background: #cb9795; border: 2px solid #ffffff; box-shadow: 0 1px 3px rgba(0,0,0,0.2); cursor: pointer;" title="وردي تريندي"></button>
          <button class="qr-color-btn" data-color="#5c3534" style="width: 26px; height: 26px; border-radius: 50%; background: #5c3534; border: 2px solid #ffffff; box-shadow: 0 1px 3px rgba(0,0,0,0.2); cursor: pointer;" title="بني كاكاو فاخر"></button>
          <button class="qr-color-btn" data-color="#2d1f1f" style="width: 26px; height: 26px; border-radius: 50%; background: #2d1f1f; border: 2px solid #ffffff; box-shadow: 0 1px 3px rgba(0,0,0,0.2); cursor: pointer;" title="داكن كلاسيكي"></button>
          <input type="color" id="qr-custom-color-picker" value="#85514f" style="width: 28px; height: 28px; border: none; border-radius: 50%; cursor: pointer; padding: 0; background: transparent;" title="تخصيص اللون" />
        </div>
        <div style="background: #ffffff; padding: 16px; border-radius: 18px; box-shadow: 0 8px 25px rgba(133,81,79,0.12); display: flex; justify-content: center; align-items: center; border: 1.5px solid #dfb6b5;">
          <canvas id="qr-modal-canvas"></canvas>
        </div>
        <button class="btn btn-secondary btn-sm" id="btn-download-qr" style="gap: 8px;">
          ${UI_ICONS.download} تحميل رمز QR كـ PNG
        </button>
      </div>
    `,
    confirmText: 'إغلاق',
    cancelText: '',
    onConfirm: () => true
  });

  setTimeout(() => {
    let selectedColor = '#85514f';
    const canvas = document.getElementById('qr-modal-canvas');
    const updateQr = () => {
      if (canvas) {
        generateQRCodeCanvas(url, canvas, 240, {
          color: selectedColor,
          bgColor: '#ffffff',
          showLogo: true,
          logoUrl: logoForQr
        });
      }
    };
    updateQr();

    document.querySelectorAll('.qr-color-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        selectedColor = e.currentTarget.getAttribute('data-color') || '#85514f';
        document.querySelectorAll('.qr-color-btn').forEach((b) => (b.style.boxShadow = '0 1px 3px rgba(0,0,0,0.2)'));
        e.currentTarget.style.boxShadow = `0 0 0 2px ${selectedColor}`;
        updateQr();
      });
    });

    const colorPicker = document.getElementById('qr-custom-color-picker');
    if (colorPicker) {
      colorPicker.addEventListener('input', (e) => {
        selectedColor = e.target.value;
        updateQr();
      });
    }

    const downloadBtn = document.getElementById('btn-download-qr');
    if (downloadBtn && canvas) {
      downloadBtn.addEventListener('click', () => {
        const link = document.createElement('a');
        link.download = 'trendy-shop-qr-code.png';
        link.href = canvas.toDataURL('image/png');
        link.click();
        showToast('تم تحميل صورة رمز QR بنجاح!', 'success');
      });
    }
  }, 50);
}
