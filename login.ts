// Интерфейс для данных входа
interface LoginData {
    username: string;
    password: string;
}

// Функция авторизации
async function handleLogin(): Promise<void> {
    const usernameInput = document.getElementById('loginUsername') as HTMLInputElement;
    const passwordInput = document.getElementById('loginPassword') as HTMLInputElement;

    const username = usernameInput.value.trim();
    const password = passwordInput.value.trim();

    // Проверяем, что оба поля заполнены
    if (!username || !password) {
        alert('Пожалуйста, введите имя пользователя и пароль!');
        return;
    }

    const loginData: LoginData = { username, password };

    try {
        // Отправка данных на Python-сервер
        const response = await fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(loginData)
        });

        const result = await response.json();
        
        if (result.success) {
            alert('Успешный вход!');
            // Здесь можно сделать перенаправление в личный кабинет
        } else {
            alert('Ошибка входа: ' + (result.message || 'Неверные данные'));
        }
    } catch (error) {
        console.error('Ошибка соединения с сервером:', error);
        alert('Не удалось подключиться к серверу.');
    }
}

// Привязываем событие клика к кнопке входа
document.getElementById('loginBtn')?.addEventListener('click', handleLogin);