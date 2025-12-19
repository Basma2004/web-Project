/* ============================
   MOBILE MENU
============================ */
const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');

if (menuToggle && navLinks) {
  menuToggle.addEventListener('click', () => {
    navLinks.classList.toggle('active');
  });
}

/* ============================
   FAQ
============================ */
document.querySelectorAll('.faq-question').forEach(btn => {
  btn.addEventListener('click', () => {
    btn.nextElementSibling.classList.toggle('open');
  });
});

/* ============================
   ACTIVE NAV LINK
============================ */
const currentPage = window.location.pathname.split('/').pop();
document.querySelectorAll('.nav-link').forEach(link => {
  if (link.getAttribute('href') === currentPage) {
    link.classList.add('active');
  }
});

/* ============================
   SMOOTH SCROLL
============================ */
document.querySelectorAll("a[href^='#']").forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    document.querySelector(link.getAttribute('href'))?.scrollIntoView({
      behavior: 'smooth'
    });
  });
});

/* ============================
   BOOK SEARCH (BACKEND)
============================ */
if (document.getElementById('searchInput')) {
  const API_URL = 'http://localhost:3000/api/books';
  const searchInput = document.getElementById('searchInput');
  const booksList = document.getElementById('booksList');
  const noResults = document.getElementById('noResults');

  let allBooks = [];

  // جلب البيانات من السيرفر
  async function fetchBooks() {
    try {
      const res = await fetch(API_URL);
      const data = await res.json();

      // ⚡ تأكدي أن اسم الأعمدة متوافق مع داتا بيز
      // مثال: data = [{ Id:1, Title:"Book1", Author:"Author1", Image:"img1.jpg" }, ...]
      allBooks = data;
      console.log("Books fetched:", allBooks);
      displayBooks(allBooks);
    } catch (err) {
      console.error("Error fetching books:", err);
    }
  }

  // عرض الكتب
  function displayBooks(books) {
    booksList.innerHTML = books.map(b => `
      <div class="book-card">
        <img src="${b.Image || 'assets/images/'}" alt="${b.Title}">
        <p class="book-title">${b.Title}</p>
        <p class="book-author">${b.Author}</p>
        <button onclick="location.href='book-details.html?id=${b.Id}'">View</button>

      </div>
    `).join('');

    noResults.style.display = books.length ? 'none' : 'block';
  }

  // البحث
  searchInput.addEventListener('input', () => {
    const q = searchInput.value.toLowerCase();
    const filtered = allBooks.filter(b =>
      b.Title.toLowerCase().includes(q) ||
      b.Author.toLowerCase().includes(q)
    );
    displayBooks(filtered);
  });

  fetchBooks();
}

/* ============================
   LOGIN
============================ */
const loginForm = document.getElementById('loginForm');
if (loginForm) {
  const errorMsg = document.getElementById('errorMsg');
  const loginBtn = loginForm.querySelector('button');

  loginForm.addEventListener('submit', async e => {
    e.preventDefault();

    errorMsg.textContent = '';
    loginBtn.disabled = true;

    try {
      const email = document.getElementById('email').value.trim();
      const password = document.getElementById('password').value.trim();

      if (!email || !password) {
        showError('Please fill all fields');
        return;
      }

      const res = await fetch('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.message || "Login failed");

      localStorage.setItem('token', data.token);
      const role = data.user.role;
      window.location.href = role === 'Admin' ? 'admin.html' : 'home.html';

    } catch (err) {
      showError(err.message);
    }
  });

  function showError(msg) {
    errorMsg.textContent = msg;
    loginBtn.disabled = false;
  }
}

if (window.location.pathname.includes('book-details.html')) {
  const params = new URLSearchParams(window.location.search);
  const bookId = params.get('id');

  const bookImage = document.getElementById('bookImage');
  const bookTitle = document.getElementById('bookTitle');
  const bookAuthor = document.getElementById('bookAuthor');
  const bookDesc = document.getElementById('bookDesc');
  const bookISBN = document.getElementById('bookISBN');
  const bookCategory = document.getElementById('bookCategory');
  const bookPublisher = document.getElementById('bookPublisher');
  const bookPages = document.getElementById('bookPages');
  const bookStatus = document.getElementById('bookStatus').querySelector('span');

  async function fetchBookDetails() {
    try {
      const res = await fetch(`http://localhost:3000/api/books/${bookId}`);
      const data = await res.json();

      bookImage.src = data.Image || 'assets/image/default.jpg';
      bookTitle.textContent = data.Title;
      bookAuthor.textContent = `by ${data.Author}`;
      bookDesc.textContent = data.Description || '';
      bookISBN.textContent = data.ISBN || 'N/A';
      bookCategory.textContent = data.Category || 'N/A';
      bookPublisher.textContent = data.Publisher || 'N/A';
      bookPages.textContent = data.Pages || 'N/A';
      bookStatus.textContent = data.Status || 'Unknown';

      // لون الحالة حسب النوع
      bookStatus.className = '';
      if(data.Status === 'Available') bookStatus.classList.add('status-available');
      else if(data.Status === 'Issued') bookStatus.classList.add('status-issued');
      else if(data.Status === 'Reserved') bookStatus.classList.add('status-reserved');

    } catch (err) {
      console.error(err);
      alert('Failed to load book details.');
    }
  }

  fetchBookDetails();
}
