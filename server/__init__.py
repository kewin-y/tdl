import os
from flask import Flask
from flask_cors import CORS

def create_app():
    app = Flask(__name__, instance_relative_config=True)
    CORS(app)

    # NOTE: Python/Flask backend is currently unneeded as the client preforms CRUD operations using Supabase's API
    # However, this is kept for legacy purposes in case more complex logic is required
    from . import db

    return app
