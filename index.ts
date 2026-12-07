document.addEventListener('DOMContentLoaded', () => {
    const STORAGE_USER_KEY = 'esmsic_user_profile';
    const STORAGE_MESSAGES_KEY = 'esmsic_messages';

    function getOrCreateUser() {
        const raw = localStorage.getItem(STORAGE_USER_KEY);
        if (raw) {
            try {
                return JSON.parse(raw);
            } catch (e) {
                console.error("Ошибка чтения профиля", e);
            }
        }

        const defaultUser = {
            id: 'CEM-829-104-7',
            displayName: 'Алихан Куанышев',
            accountType: 'individual',
            isVerified: true,
            coinsBalance: 1250,
            tengeBalance: 0,
            monthlyPostpaidDebt: 0,
            dailyWordsUsed: 140,
            dailyRequestsUsed: 3
        };

        localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(defaultUser));
        return defaultUser;
    }

    const user = getOrCreateUser();

    const accountIdText = document.getElementById('account-id-text');
    if (accountIdText) {
        accountIdText.textContent = user.id;
    }

    const copyIdBtn = document.getElementById('copy-id-btn');
    if (copyIdBtn && accountIdText) {
        copyIdBtn.addEventListener('click', () => {
            const textToCopy = accountIdText.textContent || '';
            navigator.clipboard.writeText(textToCopy).then(() => {
                alert(`ID аккаунта (${textToCopy}) скопирован в буфер обмена!`);
            }).catch(err => {
                console.error('Ошибка копирования: ', err);
            });
        });
    }

    // Форма быстрой отправки с приведением типов для TS
    const sendBtn = document.getElementById('send-notification-btn');
    const recipientInput = document.getElementById('recipient-id') as HTMLInputElement | null;
    const messageTextarea = document.getElementById('message-text') as HTMLTextAreaElement | null;
    const eventTypeSelect = document.getElementById('event-type') as HTMLSelectElement | null;

    if (sendBtn && recipientInput && messageTextarea) {
        sendBtn.addEventListener('click', (e: MouseEvent) => {
            e.preventDefault();

            const recipient = recipientInput.value.trim();
            const text = messageTextarea.value.trim();
            const eventType = eventTypeSelect ? eventTypeSelect.value : 'notify';

            if (!recipient) {
                alert('Пожалуйста, введите ID получателя (например, CEM-412-890-3)');
                recipientInput.focus();
                return;
            }

            if (!text) {
                alert('Пожалуйста, введите текст сообщения');
                messageTextarea.focus();
                return;
            }

            const newMessage = {
                id: 'MSG-' + Date.now(),
                sender: user.id,
                senderName: user.displayName,
                recipient: recipient,
                type: eventType,
                text: text,
                time: 'Только что',
                timestamp: Date.now(),
                unread: true
            };

            let savedMessages: any[] = [];
            try {
                const rawMsgs = localStorage.getItem(STORAGE_MESSAGES_KEY);
                if (rawMsgs) {
                    savedMessages = JSON.parse(rawMsgs);
                }
            } catch (err) {
                console.error("Ошибка чтения сообщений", err);
            }

            savedMessages.unshift(newMessage);
            localStorage.setItem(STORAGE_MESSAGES_KEY, JSON.stringify(savedMessages));

            alert(`Сообщение успешно отправлено в систему для ${recipient}!`);

            recipientInput.value = '';
            messageTextarea.value = '';
        });
    }

    const musicToggle = document.getElementById('bg-music-toggle') as HTMLInputElement | null;
    if (musicToggle) {
        musicToggle.addEventListener('change', (e: Event) => {
            const target = e.target as HTMLInputElement;
            if (target && target.checked) {
                console.log('Фоновая музыка включена');
            } else {
                console.log('Фоновая музыка выключена');
            }
        });
    }
});