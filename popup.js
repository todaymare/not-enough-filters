const STORAGE_KEY = 'filters'

const input = document.getElementById('filterInput')
const addBtn = document.getElementById('addBtn')
const list = document.getElementById('filterList')
const emptyMsg = document.getElementById('emptyMsg')
const errorMsg = document.getElementById('errorMsg')

async function loadFilters() {
  const result = await chrome.storage.local.get(STORAGE_KEY)
  return result[STORAGE_KEY] || []
}

async function saveFilters(filters) {
  await chrome.storage.local.set({ [STORAGE_KEY]: filters })
}

function render(filters) {
  list.innerHTML = ''
  if (filters.length === 0) {
    emptyMsg.style.display = 'block'
    return
  }
  emptyMsg.style.display = 'none'
  for (const [i, f] of filters.entries()) {
    const li = document.createElement('li')
    li.className = 'filter-item'
    li.innerHTML = `<span>/${f}/</span><button class="remove" data-index="${i}">✕</button>`
    list.appendChild(li)
  }
}

function parseRegexInput(s) {
  const m = s.match(/^\/(.+)\/([gimsu]*)$/)
  if (m) return { pattern: m[1], flags: m[2] || '' }
  return { pattern: s, flags: '' }
}

async function addFilter() {
  const raw = input.value.trim()
  if (!raw) return

  const { pattern, flags } = parseRegexInput(raw)
  try {
    new RegExp(pattern, flags)
  } catch {
    errorMsg.style.display = 'block'
    return
  }

  errorMsg.style.display = 'none'
  const filters = await loadFilters()
  filters.push(raw)
  await saveFilters(filters)
  render(filters)
  input.value = ''
}

async function removeFilter(index) {
  const filters = await loadFilters()
  filters.splice(index, 1)
  await saveFilters(filters)
  render(filters)
}

addBtn.addEventListener('click', addFilter)
input.addEventListener('keydown', (e) => { if (e.key === 'Enter') addFilter() })
input.addEventListener('input', () => { errorMsg.style.display = 'none' })

list.addEventListener('click', (e) => {
  const btn = e.target.closest('.remove')
  if (btn) removeFilter(Number(btn.dataset.index))
})

;(async () => {
  const filters = await loadFilters()
  render(filters)
})()
