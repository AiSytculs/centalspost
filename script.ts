interface UserData {
    username?: string;
    email?: string;
    password?: string;
    code?: string;
}

let tempData: UserData = {};

function toStepTwo(): void {
    const usernameInput = document.getElementById('username') as HTMLInputElement;
    const emailInput = document.getElementById('email') as HTMLInputElement;
    const passwordInput = document.getElementById('password') as HTMLInputElement;

    const email = emailInput.value;
    const password = passwordInput.value;
    const username = usernameInput.value;

    if (!email.includes('@') || !password) {
        alert('Заполните все поля правильно!');
        return;
    }

    tempData = { username, email, password };

    const stepOne = document.getElementById('stepOne');
    const stepTwo = document.getElementById('stepTwo');

    if (stepOne && stepTwo) {
        stepOne.style.display = 'none';
        stepTwo.style.display = 'block';
    }
}

async function submitAll(): Promise<void> {
    const codeInput = document.getElementById('code') as HTMLInputElement;
    const code = codeInput.value;

    if (!code) {
        alert('Введите код из письма!');
        return;
    }

    tempData.code = code;

    try {
        const response = await fetch('/api/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(tempData)
        });

    const result = await response.json();
    alert('Успешно:' + JSON.stringify(result));
    } catch(error) {
        console.error('ERROR', error);
    }
}

document.getElementById('sendCodeBtn')?.addEventListener('click', toStepTwo);
document.getElementById('verifyBtn')?.addEventListener('click', submitAll);