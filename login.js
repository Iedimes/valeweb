fetch('api.php?action=get_config')
    .then(res => res.json())
    .then(config => {
        window.config = config;
    })
    .catch(() => {});

function doLogin() {
    const user = document.getElementById('username').value.trim();
    const pass = document.getElementById('password').value;
    const error = document.getElementById('login-error');
    
    if (!window.config) {
        error.textContent = 'Error de conexión';
        error.style.display = 'block';
        return;
    }
    
    if (user === 'admin' && pass === window.config.admin_password) {
        sessionStorage.setItem('admin_logged', 'true');
        sessionStorage.setItem('admin_user', user);
        window.location.href = 'admin.html';
    } else {
        error.textContent = 'Usuario o contraseña incorrectos';
        error.style.display = 'block';
    }
}