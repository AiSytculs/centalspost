import os
import random
import datetime
from flask import Flask, request, jsonify
from flask_sqlalchemy import SQLAlchemy
from dotenv import load_dotenv

# Загружаем переменные окружения из файла .env
load_dotenv()

DB_USER = os.getenv("DB_USER", "root")
DB_PASSWORD = os.getenv("DB_PASSWORD", "")
DB_HOST = os.getenv("DB_HOST", "localhost")
DB_NAME = os.getenv("DB_NAME", "esmsic_db")

app = Flask(__name__)

# Настройка подключения к MySQL через PyMySQL
app.config['SQLALCHEMY_DATABASE_URI'] = f"mysql+pymysql://{DB_USER}:{DB_PASSWORD}@{DB_HOST}:3306/{DB_NAME}"
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)

# --- ORM Модели SQLAlchemy (Таблицы MySQL) ---

class UserModel(db.Model):
    __tablename__ = "users"
    
    id = db.Column(db.String(50), primary_key=True, index=True)
    display_name = db.Column(db.String(100), nullable=False)
    account_type = db.Column(db.String(20), nullable=False) # individual, ip, too
    is_verified = db.Column(db.Boolean, default=False)
    coins_balance = db.Column(db.Integer, default=1250)
    tenge_balance = db.Column(db.Integer, default=0)
    monthly_postpaid_debt = db.Column(db.Integer, default=0)
    daily_words_used = db.Column(db.Integer, default=0)
    daily_requests_used = db.Column(db.Integer, default=0)

class MessageModel(db.Model):
    __tablename__ = "messages"
    
    id = db.Column(db.String(50), primary_key=True, index=True)
    sender = db.Column(db.String(50), nullable=False)
    recipient = db.Column(db.String(50), nullable=False)
    msg_type = db.Column(db.String(20), default="notify")
    text = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.datetime.utcnow)
    unread = db.Column(db.Boolean, default=True)

# Автоматически создаем таблицы в базе данных при старте
with app.app_context():
    db.create_all()

# --- Вспомогательные функции ---

def generate_unique_id() -> str:
    """Генерация уникального индекса формата CEM-XXX-XXX-X с проверкой в MySQL"""
    while True:
        part1 = random.randint(100, 999)
        part2 = random.randint(100, 999)
        part3 = random.randint(1, 9)
        new_id = f"CEM-{part1}-{part2}-{part3}"
        
        exists = UserModel.query.filter_by(id=new_id).first()
        if not exists:
            return new_id

# --- Эндпоинты API ---

@app.route('/api/register', methods=['POST'])
def register_user():
    data = request.get_json() or {}
    display_name = data.get('displayName')
    account_type = data.get('accountType', 'individual')

    if not display_name or len(display_name.strip()) < 2:
        return jsonify({"success": False, "error": "Имя пользователя слишком короткое"}), 400

    if account_type not in ['individual', 'ip', 'too']:
        return jsonify({"success": False, "error": "Неверный тип аккаунта"}), 400

    try:
        user_id = generate_unique_id()
        is_too = (account_type == 'too')

        new_user = UserModel(
            id=user_id,
            display_name=display_name.strip(),
            account_type=account_type,
            is_verified=is_too,
            coins_balance=1250 if not is_too else 0
        )

        db.session.add(new_user)
        db.session.commit()

        return jsonify({
            "success": True,
            "user": {
                "id": new_user.id,
                "displayName": new_user.display_name,
                "accountType": new_user.account_type,
                "isVerified": new_user.is_verified,
                "coinsBalance": new_user.coins_balance
            }
        }), 201

    except Exception as e:
        db.session.rollback()
        return jsonify({"success": False, "error": str(e)}), 500

@app.route('/api/messages/<user_id>', methods=['GET'])
def get_messages(user_id):
    try:
        msgs = MessageModel.query.filter(
            (MessageModel.recipient == user_id) | (MessageModel.sender == user_id)
        ).order_by(MessageModel.created_at.desc()).all()

        result = []
        for m in msgs:
            result.append({
                "id": m.id,
                "sender": m.sender,
                "recipient": m.recipient,
                "type": m.msg_type,
                "text": m.text,
                "time": m.created_at.strftime("%H:%M"),
                "timestamp": int(m.created_at.timestamp() * 1000),
                "unread": m.unread
            })

        return jsonify({"success": True, "messages": result}), 200

    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500

@app.route('/api/send', methods=['POST'])
def send_message():
    data = request.get_json() or {}
    recipient = data.get('recipient')
    text = data.get('text')
    sender = data.get('sender')
    msg_type = data.get('type', 'notify')

    if not recipient or not text or not sender:
        return jsonify({"success": False, "error": "Обязательные поля заполнены неверно"}), 400

    try:
        msg_id = f"MSG-{int(datetime.datetime.utcnow().timestamp() * 1000)}"
        new_msg = MessageModel(
            id=msg_id,
            sender=sender.strip(),
            recipient=recipient.strip(),
            msg_type=msg_type,
            text=text.strip()
        )

        db.session.add(new_msg)
        db.session.commit()

        return jsonify({
            "success": True,
            "data": {
                "id": msg_id,
                "sender": sender,
                "recipient": recipient,
                "type": msg_type,
                "text": text,
                "unread": True
            }
        }), 201

    except Exception as e:
        db.session.rollback()
        return jsonify({"success": False, "error": str(e)}), 500

if __name__ == '__main__':
    app.run(host='127.0.0.1', port=8000, debug=True)