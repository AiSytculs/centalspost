"use strict";
let tempData = {};
function toStepTwo() {
    const usernameInput = document.getElementById('username');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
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
async function submitAll() {
    const codeInput = document.getElementById('code');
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
    }
    catch (error) {
        console.error('ERROR', error);
    }
}
document.getElementById('sendCodeBtn')?.addEventListener('click', toStepTwo);
document.getElementById('verifyBtn')?.addEventListener('click', submitAll);
