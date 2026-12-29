import argparse
from getpass import getpass

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.session import get_engine
from app.modules.auth.service import password_hasher, revoke_user_sessions
from app.modules.users.models import User


def read_password() -> str:
    password = getpass("Senha (mínimo de 12 caracteres): ")
    confirmation = getpass("Confirme a senha: ")
    if password != confirmation:
        raise SystemExit("As senhas não coincidem.")
    if len(password) < 12:
        raise SystemExit("A senha deve ter pelo menos 12 caracteres.")
    return password


def main() -> None:
    parser = argparse.ArgumentParser(description="Provisiona o administrador RushSpec.")
    parser.add_argument(
        "command", choices=("create", "reset-password"), nargs="?", default="create"
    )
    command = parser.parse_args().command
    email = input("E-mail do administrador: ").strip().lower()
    if "@" not in email or len(email) > 254:
        raise SystemExit("Informe um e-mail válido.")
    password = read_password()

    with Session(get_engine()) as session:
        with session.begin():
            user = session.scalar(select(User).where(User.email == email).with_for_update())
            if user is None:
                if command == "reset-password":
                    raise SystemExit("Não existe administrador com esse e-mail.")
                session.add(User(email=email, password_hash=password_hasher.hash(password)))
                print("Administrador criado.")
            else:
                if command == "create":
                    print("Administrador já existe. Use reset-password para redefinir a senha.")
                    return
                user.password_hash = password_hasher.hash(password)
                revoke_user_sessions(session, user)
                print("Senha redefinida e sessões encerradas.")


if __name__ == "__main__":
    main()
