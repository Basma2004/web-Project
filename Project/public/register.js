const registerForm = document.getElementById('registerForm');
const message = document.getElementById('message');

registerForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const fullName = document.getElementById('fullName').value.trim();
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value.trim();
  const role = document.getElementById('role').value;

  if (!fullName || !email || !password || !role) {
    message.textContent = 'Please fill all fields';
    message.style.color = 'red';
    return;
  }

  try {
    const res = await fetch('http://localhost:3000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fullName, email, password, role })
    });

    const data = await res.json();

    if (!res.ok) throw new Error(data.message);

    message.textContent = 'Registration successful! Redirecting to login...';
    message.style.color = 'green';

    setTimeout(() => {
      window.location.href = 'login.html';
    }, 1500);

  } catch (err) {
    message.textContent = err.message;
    message.style.color = 'red';
  }
});
