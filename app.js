const input = document.getElementById('input')
const div = document.getElementById('visiter')

let users = JSON.parse(localStorage.getItem('users')) || []

function submite() {
    const names = document.getElementById('names').value.trim()
    const phone = document.getElementById('phone').value.trim()
    if (!names || !phone) return

    const nextId = users.length
        ? Math.max(0, ...users.map(user => user.id)) + 1
        : 1

    users.push({
        id: nextId,
        fullName: names,
        phone_num: phone
    })

    localStorage.setItem('users', JSON.stringify(users))
}

function renderVisitors() {
    if (!div) return

    div.replaceChildren()
    const search = input ? input.value.trim().toLowerCase() : ''

    users = JSON.parse(localStorage.getItem('users')) || []
    users.forEach(user => {
        if (
            search &&
            !user.fullName.toLowerCase().includes(search) &&
            !user.phone_num.includes(search)
        ) return

        const row = document.createElement('p')
        row.textContent = `${user.id}: ${user.fullName} - ${user.phone_num} `

        const button = document.createElement('button')
        button.textContent = 'Видалити'
        button.onclick = () => {
            if (!confirm(`Видалити ${user.fullName}?`)) return

            users = users.filter(item => item.id !== user.id)
            localStorage.setItem('users', JSON.stringify(users))
            renderVisitors()
        }

        row.appendChild(button)
        div.appendChild(row)
    })
}

if (input) {
    input.addEventListener('input', renderVisitors)
}
renderVisitors()


// -----------------BOOKS-------------------
function addBook() {
    const poster = document.getElementById('poster')
    if (!poster) return

    const title = document.getElementById('title').value.trim()
    const author = document.getElementById('author').value.trim()
    const year = document.getElementById('year').value.trim()
    const publisher = document.getElementById('publisher').value.trim()
    const pages = document.getElementById('pages').value.trim()

    if (!title || !author || !year || !publisher || !pages) {
        alert('Заповніть всі дані про книгу')
        return
    }

    const box = window.parent.document.getElementById('books')
    if (!box) return

    const posterFile = poster.files[0]

    if (posterFile) {
        const reader = new FileReader()
        reader.onload = () => {
            saveBook(reader.result)
        }
        reader.readAsDataURL(posterFile)
    } else {
        saveBook('')
    }

    function saveBook(posterData) {
        const books = JSON.parse(localStorage.getItem('books')) || []
        const nextId = books.length
            ? Math.max(0, ...books.map(book => book.id)) + 1
            : 1

        books.push({
            id: nextId,
            poster: posterData,
            title,
            author,
            year,
            publisher,
            pages,
            issued: false
        })

        localStorage.setItem('books', JSON.stringify(books))
        poster.form.reset()
        renderBooks()
    }
}

function renderBooks() {
    const box = window.parent.document.getElementById('books')
    if (!box) return

    box.replaceChildren()
    const books = JSON.parse(localStorage.getItem('books')) || []
    const searchInput = window.parent.document.getElementById('book-search')
    const search = searchInput ? searchInput.value.toLowerCase().trim() : ''
    const makeDetail = (label, value) => {
        const row = document.createElement('p')
        const labelText = document.createElement('span')
        const valueText = document.createElement('span')

        labelText.className = 'book-detail-label'
        labelText.textContent = `${label}: `
        valueText.className = 'book-detail-value'
        valueText.textContent = value
        row.append(labelText, valueText)
        return row
    }

    books.forEach(bookData => {
        const text = (
            bookData.title + ' ' +
            bookData.author + ' ' +
            bookData.year + ' ' +
            bookData.publisher
        ).toLowerCase()

        if (search && !text.includes(search)) return

        const book = document.createElement('div')

        if (bookData.poster) {
            const poster = document.createElement('img')
            poster.src = bookData.poster
            poster.alt = bookData.title
            book.appendChild(poster)
        }

        const title = document.createElement('h3')
        title.textContent = bookData.title

        const author = makeDetail('Автор', bookData.author)
        const year = makeDetail('Рік', bookData.year)
        const publisher = makeDetail('Видавництво', bookData.publisher)
        const pages = makeDetail('Сторінок', bookData.pages)

        const issueLink = document.createElement('a')
        issueLink.href = './cards.html'
        issueLink.className = 'open-modal-btn'
        issueLink.textContent = 'Видати'

        const issuedRow = document.createElement('div')
        issuedRow.className = 'issued-row'
        issuedRow.appendChild(issueLink)

        const deleteButton = document.createElement('button')
        deleteButton.textContent = 'Видалити'
        deleteButton.onclick = () => {
            if (!confirm(`Видалити ${bookData.title}?`)) return

            const current = JSON.parse(localStorage.getItem('books')) || []
            localStorage.setItem(
                'books',
                JSON.stringify(current.filter(item => item.id !== bookData.id))
            )
            renderBooks()
        }

        book.append(title, author, year, publisher, pages, issuedRow, deleteButton)
        box.appendChild(book)
    })
}

renderBooks()

const bookSearch = window.parent.document.getElementById('book-search')
if (bookSearch) {
    bookSearch.addEventListener('input', renderBooks)
}

function getTopFive(cards, idField, catalog, nameField) {
    const counts = new Map()

    cards.forEach(card => {
        const id = Number(card[idField])
        counts.set(id, (counts.get(id) || 0) + 1)
    })

    return [...counts]
        .map(([id, count]) => {
            const item = catalog.find(entry => Number(entry.id) === id)
            return item ? { name: item[nameField], count } : null
        })
        .filter(item => item !== null)
        .sort((first, second) => second.count - first.count)
        .slice(0, 5)
}

function renderRanking(list, entries) {
    list.replaceChildren()

    if (entries.length === 0) {
        const emptyMessage = document.createElement('li')
        emptyMessage.textContent = 'Поки що немає даних про видачі'
        list.appendChild(emptyMessage)
        return
    }

    entries.forEach(entry => {
        const item = document.createElement('li')
        item.textContent = `${entry.name} — кількість видач: ${entry.count}`
        list.appendChild(item)
    })
}

function renderStatistics() {
    const popularBooksList = document.getElementById('popular-books')
    const activeVisitorsList = document.getElementById('active-visitors')
    if (!popularBooksList || !activeVisitorsList) return

    const cards = JSON.parse(localStorage.getItem('cards')) || []
    const books = JSON.parse(localStorage.getItem('books')) || []
    const visitors = JSON.parse(localStorage.getItem('users')) || []

    renderRanking(popularBooksList, getTopFive(cards, 'bookId', books, 'title'))
    renderRanking(activeVisitorsList, getTopFive(cards, 'visitorId', visitors, 'fullName'))
}

renderStatistics()


// -----------------CARDS-------------------
const issueForm = document.getElementById('issue-form')
const cardsBody = document.getElementById('cards-table-body')

if (issueForm && cardsBody) {
    const visitorSelect = document.getElementById('visitor-select')
    const bookSelect = document.getElementById('book-select')
    const openButton = document.getElementById('open-issue-form')
    const issueButton = document.getElementById('issue-book')

    openButton.onclick = () => {
        issueForm.classList.toggle('is-open')
    }

    const today = () => {
        const date = new Date()
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
    }

    function fillSelects() {
        const visitors = JSON.parse(localStorage.getItem('users')) || []
        const books = JSON.parse(localStorage.getItem('books')) || []

        visitorSelect.innerHTML = '<option value="">Оберіть відвідувача</option>'
        visitors.forEach(visitor => {
            visitorSelect.add(new Option(visitor.fullName, visitor.id))
        })

        bookSelect.innerHTML = '<option value="">Оберіть книгу</option>'
        books.forEach(book => {
            bookSelect.add(new Option(book.title, book.id))
        })
    }

    function renderCards() {
        const cards = JSON.parse(localStorage.getItem('cards')) || []
        const visitors = JSON.parse(localStorage.getItem('users')) || []
        const books = JSON.parse(localStorage.getItem('books')) || []

        cardsBody.replaceChildren()
        cards.forEach(card => {
            const visitor = visitors.find(item => item.id === card.visitorId)
            const book = books.find(item => item.id === card.bookId)
            const row = document.createElement('tr')

            const values = [
                card.id,
                visitor ? visitor.fullName : '—',
                book ? book.title : '—',
                card.issueDate,
                card.returnDate || '—'
            ]

            values.forEach(value => {
                const cell = document.createElement('td')
                cell.textContent = value
                row.appendChild(cell)
            })

            const action = document.createElement('td')
            if (!card.returnDate) {
                const returnButton = document.createElement('button')
                returnButton.textContent = 'Забрати'
                returnButton.dataset.cardId = card.id
                action.appendChild(returnButton)
            }

            const deleteButton = document.createElement('button')
            deleteButton.textContent = 'Видалити'
            deleteButton.dataset.deleteCard = card.id
            deleteButton.disabled = !card.returnDate
            action.appendChild(deleteButton)

            row.appendChild(action)
            cardsBody.appendChild(row)
        })
    }

    issueButton.onclick = () => {
        if (!visitorSelect.value || !bookSelect.value) {
            alert('Оберіть відвідувача та книгу')
            return
        }

        const cards = JSON.parse(localStorage.getItem('cards')) || []
        const books = JSON.parse(localStorage.getItem('books')) || []
        const book = books.find(item => item.id === Number(bookSelect.value))
        if (!book) return

        cards.push({
            id: cards.length ? Math.max(...cards.map(card => card.id)) + 1 : 1,
            visitorId: Number(visitorSelect.value),
            bookId: book.id,
            issueDate: today(),
            returnDate: ''
        })

        localStorage.setItem('cards', JSON.stringify(cards))
        fillSelects()
        renderCards()
    }

    cardsBody.onclick = event => {
        const button = event.target.closest('[data-card-id], [data-delete-card]')
        if (!button) return

        const cards = JSON.parse(localStorage.getItem('cards')) || []
        if (button.dataset.deleteCard) {
            const card = cards.find(item => String(item.id) === button.dataset.deleteCard)
            if (!card || !card.returnDate) return
            if (!confirm('Видалити повернену картку?')) return
            localStorage.setItem(
                'cards',
                JSON.stringify(cards.filter(item => String(item.id) !== button.dataset.deleteCard))
            )
            renderCards()
            return
        }

        const card = cards.find(item => item.id === Number(button.dataset.cardId))
        if (!card || card.returnDate) return

        card.returnDate = today()

        localStorage.setItem('cards', JSON.stringify(cards))
        fillSelects()
        renderCards()
    }

    fillSelects()
    renderCards()
}



const cit = document.getElementById('cit')
const author = document.getElementById('author')
const changeQuote = document.getElementById('change-quote')

if (cit && author && changeQuote) {
    function showQuote() {
        fetch('https://dummyjson.com/quotes')
            .then(response => response.json())
            .then(data => {
                const quote = data.quotes[Math.floor(Math.random() * data.quotes.length)]
                author.textContent = 'Автор: ' + quote.author
                cit.textContent = 'Цитата: перекладається...'

                fetch('https://api.mymemory.translated.net/get?q=' + encodeURIComponent(quote.quote) + '&langpair=en%7Cuk')
                    .then(response => response.json())
                    .then(data => cit.textContent = 'Цитата: ' + data.responseData.translatedText)
            })
    }

    changeQuote.onclick = showQuote
    showQuote()
}