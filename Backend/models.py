from pydantic import BaseModel, Field

# what each request must send


class Email(BaseModel):
    email: str


class Signup(Email):
    full_name: str
    workspace_name: str
    password: str = Field(min_length=12, max_length=72)


class Login(Email):
    password: str = Field(max_length=72)


class Otp(Email):
    code: str


class ResetPassword(BaseModel):
    token: str  # the long token from the email link
    new_password: str = Field(min_length=12, max_length=72)
