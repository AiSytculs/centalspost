interface RecoveryData {
    username: string;
    email: string;
    securityId: string;
    action: 'login_only' | 'change_pass';
    newPassword?: string;
}

// Получаем элементы интерфейса
const radioLoginOnly = document.getElementById('radioLoginOnly') as HTMLInputElement;
const radioChangePass = document.getElementById('radioChangePass') as HTMLInputElement;
const newPasswordContainer = document.getElementById('newPasswordContainer') as HTMLElement;

// Динамически показываем или скрываем поле нового пароля в зависимости от выбора
function updateActionUI(): void {
    if (radioChangePass.checked) {
        newPasswordContainer.style.display = 'block';
    } else {
        newPasswordContainer.style.display = 'none';
    }
}

radioLoginOnly?.addEventListener('change', updateActionUI);
radioChangePass?.addEventListener('change', updateActionUI);

// Основная функция отправки формы восстановления
async function handleRecovery(): Promise<void> {
    const usernameInput = document.getElementById('recoveryUsername') as HTMLInputElement;
    const emailInput = document.getElementById('recoveryEmail') as HTMLInputElement;
    const securityIdInput = document.getElementById('securityId') as HTMLInputElement;
    const newPasswordInput = document.getElementById('newPassword') as HTMLInputElement;

    const username = usernameInput.value.trim();
    const email = emailInput.value.trim();
    const securityId = securityIdInput.value.trim();
    const action = radioChangePass.checked ? 'change_pass' : 'login_only';

    // Базовая валидация
    if (!username || !email || !securityId) {
        alert('Заполните все обязательные поля!');
        return;
    }

    const recoveryData: RecoveryData = {
        username,
        email,
        securityId,
        action
    };

    // Если выбрана смена пароля, проверяем его наличие
    if (action === 'change_pass') {
        const newPassword = newPasswordInput.value.trim();
        if (!newPassword || newPassword.length < 6) {
            alert('Введите новый пароль (минимум 6 символов)!');
            return;
        }
        recoveryData.newPassword = newPassword;
    }

    try {
        const response = await fetch('/api/recover', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(recoveryData)
        });

        const result = await response.json();

        if (result.success) {
            alert('Успешно! Доступ восстановлен.');
            // Перенаправление на главную или в профиль
        } else {
            alert('Ошибка: ' + (result.message || 'Неверные данные или Security-ID'));
        }
    } catch (error) {
        console.error('Ошибка сервера:', error);
        alert('Не удалось связаться с сервером.');
    }
}

document.getElementById('recoverBtn')?.addEventListener('click', handleRecovery);