const API_URL = "http://localhost:5000";

const panels = {
    register: document.getElementById('register-form'),
    login: document.getElementById('login-form'),
    user: document.getElementById('user-form')
};

const registerError = document.getElementById('register-error');
const loginError = document.getElementById('login-error')
const greetingEl = document.getElementById('greeting');

function ShowPanel (name) {
    Object.values(panels).forEach(panel => {
        panel.hidden = true
    })
    panels[name].hidden = false

    registerError.hidden = true;
    registerError.textContent = '';
    loginError.hidden = true;
    loginError.textContent = '';
}

function showUser (data) {
    const username = typeof data === 'string'
    ? data
    : (data.user || data.username || data.name || '');

    greetingEl.textContent = `Привет ${username}`
    ShowPanel('user')
}

async function fetchCurrentUser(token) {
    const res = await fetch(`${API_URL}/user/current`,{
        method: 'GET',
        headers: {
            'Authorization': `Bearer: ${token}`
        }
    })
    if (!res.ok) {
        throw new Error('Unauthorized');
    }

    return res.json();
}
async function init() {
    const token = localStorage.getItem('token')

    if (!token) {
        ShowPanel('register');
        return;
    }

    try {
        const userData = await fetchCurrentUser(token)
        showUser(userData);
    } catch {
        localStorage.removeItem('token')
        ShowPanel('register')
    }
}

document.getElementById('register').addEventListener('submit', async (e) => {
    e.preventDefault();
    registerError.hidden = true;

    const payload = Object.fromEntries(new FormData(e.target))

    try {
        const res = await fetch(`${API_URL}/user/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json'},
            body: JSON.stringify(payload)
        })
        e.target.reset()
        ShowPanel('login')
    } catch {
        registerError.textContent = 'Регистрация не удалась'
        registerError.hidden = false
    }
})

document.getElementById('login').addEventListener('submit', async (e) =>{
    e.preventDefault()
    loginError.hidden = true

    const payload = Object.fromEntries(new FormData(e.target))

    try {
        const res = await fetch(`${API_URL}/user/login`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        })
        const data = await res.json()
        const token = data.token || data.access_token;

        localStorage.setItem('token', token)
        e.target.reset()

        if (data.user || data.username || data.name) {
            showUser(data)
        } else {
            const userData = await fetchCurrentUser(token)
            showUser(userData)
        }
    } catch{
        loginError.textContent = 'ошибка авторизации'
        loginError.hidden = false
    }
})

document.getElementById('logout').addEventListener('click', async () => {
    const token = localStorage.getItem('token')

    try {
        await fetch(`${API_URL}/user/logout`, {
            method: 'POST',
            headers: {
                "Authorization": `Bearer: ${token}`
            }
        })
    } finally {
        localStorage.removeItem('token')
        ShowPanel('register')
    }
})

document.getElementById('to-login').addEventListener('click', (e) => {
    e.preventDefault()
    ShowPanel('login')
})

document.getElementById('to-register').addEventListener('click', (e) => {
    e.preventDefault()
    ShowPanel('register')
})

init()