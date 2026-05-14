const STORAGE_KEY = 'filters'
let filters = []

function parseRegexInput(s) {
  const m = s.match(/^\/(.+)\/([gimsu]*)$/)
  if (m) return { pattern: m[1], flags: m[2] || '' }
  return { pattern: s, flags: '' }
}

function compileFilters(raw) {
  return raw.map((s) => {
    const { pattern, flags } = parseRegexInput(s)
    try { return new RegExp(pattern, flags) } catch { return null }
  }).filter(Boolean)
}

function tweetMatches(tweetEl) {
  const textEl = tweetEl.querySelector('div[data-testid="tweetText"]')
  if (!textEl) return false
  const text = textEl.textContent
  return filters.some((re) => re.test(text))
}

function removeMatching() {
  const articles = document.querySelectorAll('article')
  for (const el of articles) {
    if (tweetMatches(el)) el.remove()
  }
}

function observe(container) {
  const observer = new MutationObserver(() => removeMatching())
  observer.observe(container, { childList: true, subtree: true })
  return observer
}

async function init() {
  const result = await chrome.storage.local.get(STORAGE_KEY)
  filters = compileFilters(result[STORAGE_KEY] || [])

  removeMatching()
  observe(document.body)
}

chrome.storage.onChanged.addListener((changes) => {
  if (changes[STORAGE_KEY]) {
    filters = compileFilters(changes[STORAGE_KEY].newValue || [])
    removeMatching()
  }
})

init()
