import { brand, founder, inn, legal, vkMessages, socials, mailboxes, visualizer, services } from './data.mjs'
import { languages, messages } from './translations.mjs'

const portal = document.getElementById('portal')
const root = document.documentElement
const nav = ['social', 'catalog', 'about', 'shop']
const legalSections = ['privacy', 'permissions', 'terms', 'advertising']
const aliases = { apps: 'catalog', market: 'catalog', socials: 'social', news: 'social', ads: 'advertising', 'market/visualizer': 't-visual' }

function preference(key, value) {
  try {
    const name = 'trahtenberg-portal-' + key
    if (value === undefined) return localStorage.getItem(name)
    localStorage.setItem(name, value)
  } catch { /* The website works with browser storage disabled. */ }
}

function matchLanguage(value) {
  if (!value) return undefined
  const lower = value.toLowerCase()
  return Object.keys(languages).find(code => code.toLowerCase() === lower)
    || Object.keys(languages).find(code => code.split('-')[0] === lower.split('-')[0])
}

let language = matchLanguage(new URLSearchParams(location.search).get('lang'))
  || matchLanguage(preference('language'))
  || (navigator.languages || [navigator.language]).map(matchLanguage).find(Boolean)
  || 'ru'
let theme = preference('theme') === 'light' ? 'light' : 'dark'

function escape(value) {
  return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])
}

const t = key => escape(messages[language][key])
const iconPaths = {
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><ellipse cx="12" cy="12" rx="4" ry="9"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42m0-14.14-1.42 1.42m-11.3 11.3-1.42 1.42"/>',
  moon: '<path d="M21 13.2A9.2 9.2 0 0 1 10.8 3 9.2 9.2 0 1 0 21 13.2Z"/>',
  audio: '<path d="M3 12h2m3-4v8m4-12v16m4-12v8m3-4h2"/>',
  megaphone: '<path d="M4 10v4h4l9 4V6l-9 4H4Zm4 4 2 6m10-11 2-1m-2 7 2 1"/>',
  shield: '<path d="M12 22c5-2 8-6 8-11V5l-8-3-8 3v6c0 5 3 9 8 11Zm-3-10 2 2 4-4"/>',
  shop: '<path d="M5 8h14l2 13H3L5 8Zm4 2V6a3 3 0 0 1 6 0v4"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
}

function icon(name, classes = '') {
  return `<svg class="icon ${classes}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[name]}</svg>`
}

const image = (path, classes = '', lazy = true) => `<img class="${classes}" src="./portal/media/${path}" alt=""${lazy ? ' loading="lazy"' : ''} decoding="async">`
const navLink = key => `<a href="#${key}">${t(key)}</a>`
const button = (url, label) => `<a class="button" href="${escape(url)}">${label}</a>`

function hero() {
  return `<section class="hero" id="home">
    <h1 dir="ltr">TRAHTENBERG CORPORATION</h1>
    <p>${t('aboutIntro')}</p>
  </section>`
}

function sectionHeader(title, intro) {
  return `<div class="section-header"><h2>${t(title)}</h2>${intro ? `<p>${t(intro)}</p>` : ''}</div>`
}

function productCard({ id, name, type, label, icon: asset, links }) {
  const prettyLinks = links.map(([key, url]) => {
    const caption = key === 'RuStore' ? image('rustore.svg', 'button-icon') + 'RuStore' : t(key)
    return button(url, caption)
  })
  return `<article class="product surface" id="${id}">
    <div class="product-header">${image(asset, 'product-icon')}<div><small>${t(type)}</small>
    <h3>${escape(name)}</h3></div></div><p>${t(label)}</p>
    <div class="actions">${prettyLinks.join('')}</div>
  </article>`
}

function catalog() {
  return `<section class="section" id="catalog">${sectionHeader('catalog', 'catalogIntro')}
    ${productCard(visualizer)}
    <div class="service-section"><h3>${t('services')}</h3><div class="service-grid">${services.map(service =>
      `<a class="service surface" href="${escape(service.url)}"><span class="service-icon">${icon(service.icon)}</span>
        <span><strong>${escape(service.name)}</strong><small>${t(service.label)}</small></span></a>`).join('')}</div></div>
  </section>`
}

function socialCard(social) {
  const name = social.label ? t(social.label) : escape(social.title)
  const extension = social.icon === 'lemon8' ? 'webp' : 'svg'
  return `<a class="social-card" href="${escape(social.url)}">
    <span class="social-icon ${social.icon}">${image(social.icon + '.' + extension)}</span>
    <span><strong>${name}</strong><small><bdi>${escape(social.handle)}</bdi></small></span>

  </a>`
}

function communities() {
  return `<section class="section" id="social">${sectionHeader('social', 'socialIntro')}
    <div class="social-grid">${socials.map(socialCard).join('')}</div>
    <div class="mail-section" id="contact"><h3>${t('contact')}</h3><div class="mail-grid">${mailboxes.map(({ address, purpose }) =>
      `<a class="mail" href="mailto:${escape(address)}"><strong dir="ltr">${escape(address)}</strong><small>${t(purpose)}</small></a>`).join('')}</div></div>
  </section>`
}

function about() {
  return `<section class="section" id="about">${sectionHeader('about')}
    <div class="about-grid"><article class="surface information"><h3>${t('structure')}</h3><p>${t('structureBody')}</p></article>
    <article class="surface information"><h3>${t('projectsTitle')}</h3><p>${t('projectsBody')}</p></article>
    <article class="surface information"><h3>${t('workWithUs')}</h3><p>${t('workWithUsBody')}</p><div class="actions">${button('#contact', t('contact'))}</div></article></div>
  </section>`
}

function shop() {
  return `<section class="section" id="shop">${sectionHeader('shop')}
    <div class="shop surface"><span class="shop-icon">${icon('shop')}</span><div><h3>${t('subscriptions')}</h3><p>${t('shopStatus')}</p>
    <p>${t('shopContact')}</p><div class="actions">${button('#contact', t('contact'))}</div></div></div>
  </section>`
}

const paragraph = key => `<p>${t(key)}</p>`
const subsection = (title, body) => `<h3>${t(title)}</h3>${paragraph(body)}`
const docLinks = () => `<div class="actions">${button(legal, 'TRAHTENBERG LEGAL')}</div>`

function documents() {
  const content = {
    privacy: paragraph('privacyIntro') + subsection('siteScope', 'websiteData') + subsection('rights', 'requestData') + subsection('tidTitle', 'tidData') + docLinks(),
    permissions: paragraph('permissionsIntro') + subsection('t-visual', 'visualData') + subsection('tidTitle', 'tidData') + subsection('social', 'externalData') + docLinks(),
    terms: paragraph('termsIntro') + paragraph('termsBody') + paragraph('externalData') + docLinks(),
    advertising: paragraph('adsIntro') + subsection('adRules', 'adBody') + subsection('adRatesTitle', 'adRates') + paragraph('adPlacement')
      + `<div class="actions">${button(vkMessages, t('writeVk'))}</div>`,
  }
  return `<section class="documents" id="documents"><h2>${t('documents')}</h2>
    ${legalSections.map(key => `<details id="${key}" class="surface"><summary>${t(key)}${icon('plus', 'expand-icon')}${icon('minus', 'collapse-icon')}</summary>
      <div class="document-body">${content[key]}</div></details>`).join('')}
  </section>`
}

function footer() {
  return `<footer><div class="wrap footer-content">
    <section class="footer-details" id="details"><h2>${t('details')}</h2>
      <dl><div><dt>${t('seller')}</dt><dd><bdi lang="ru">${escape(founder)}</bdi></dd></div>
      <div><dt>${t('inn')}</dt><dd><bdi>${inn}</bdi></dd></div></dl>
    </section>
    ${documents()}
    <small class="footer-copy" dir="ltr">© ${brand}</small>
  </div></footer>`
}

function languagePanel() {
  return `<dialog class="language-dialog" id="language-dialog" aria-labelledby="language-title">
    <div class="language-header"><h2 id="language-title">${t('language')}</h2>
      <button class="tool-button" type="button" aria-label="${t('close')}" data-close-language>${icon('close')}</button></div>
    <div class="language-grid">${Object.entries(languages).map(([code, name]) =>
      `<button class="language-option" type="button" lang="${code}" dir="auto" data-language="${code}" aria-pressed="${code === language}">
        <span>${escape(name)}</span>${code === language ? icon('check') : ''}</button>`).join('')}</div>
  </dialog>`
}

function updateTheme() {
  root.dataset.theme = theme
  document.querySelector('meta[name=theme-color]').content = theme === 'dark' ? '#181818' : '#f5f5f5'
  document.getElementById('theme').innerHTML = icon(theme === 'dark' ? 'sun' : 'moon')
}

function render() {
  root.lang = language
  root.dir = language === 'ar-EG' ? 'rtl' : 'ltr'
  document.title = brand
  document.querySelector('meta[name=description]').content = messages[language].hero
  portal.innerHTML = `
    <a class="skip" href="#content">${t('skip')}</a>
    <header class="top"><div class="wrap top-row">
      <a class="brand" href="#home" aria-label="${brand}" dir="ltr"><span class="brand-mark" aria-hidden="true">T</span>
      <span><strong>TRAHTENBERG</strong><small>CORPORATION</small></span></a>
      <nav class="nav" aria-label="${t('navigation')}">${nav.map(navLink).join('')}</nav>
      <div class="controls">
        <button class="tool-button language-trigger" id="language-toggle" type="button" aria-haspopup="dialog" aria-controls="language-dialog" aria-label="${t('language')}">
          ${icon('globe')}<span>${escape(languages[language])}</span></button>
        <button class="tool-button" id="theme" type="button" aria-label="${t('theme')}" title="${t('theme')}"></button>
      </div>
    </div></header>
    <main class="wrap" id="content" tabindex="-1">${hero()}${communities()}${catalog()}${about()}${shop()}</main>
    ${footer()}${languagePanel()}`
  updateTheme()
}

function scrollToAnchor() {
  const hash = location.hash.replace(/^#\/?/, '')
  const name = Object.hasOwn(aliases, hash) ? aliases[hash] : hash
  for (const link of portal.querySelectorAll('.nav a')) {
    if (link.hash === '#' + name) link.setAttribute('aria-current', 'location')
    else link.removeAttribute('aria-current')
  }
  const target = document.getElementById(name)
  if (!target || !target.closest('main, footer')) return
  if (target instanceof HTMLDetailsElement) target.open = true
  target.scrollIntoView({ block: 'start' })
}

portal.addEventListener('click', event => {
  const button = event.target.closest('button')
  if (button?.id === 'theme') {
    theme = theme === 'dark' ? 'light' : 'dark'
    preference('theme', theme)
    updateTheme()
  }
  if (button?.id === 'language-toggle') document.getElementById('language-dialog').showModal()
  if (button?.hasAttribute('data-close-language') || event.target.id === 'language-dialog') {
    document.getElementById('language-dialog').close()
  }
  const picked = button?.dataset.language
  if (picked && Object.hasOwn(messages, picked)) {
    document.getElementById('language-dialog').close()
    language = picked
    preference('language', language)
    const url = new URL(location.href)
    url.searchParams.set('lang', language)
    history.replaceState(null, '', url)
    const open = Array.from(document.querySelectorAll('details[open]'), item => item.id)
    render()
    for (const id of open) document.getElementById(id).open = true
    scrollToAnchor()
    document.getElementById('language-toggle').focus({ preventScroll: true })
  }
  const anchor = event.target.closest('a[href^="#"]')
  if (anchor?.hash && anchor.hash === location.hash) scrollToAnchor()
})
window.addEventListener('hashchange', scrollToAnchor)
render()
scrollToAnchor()
