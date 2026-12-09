import pytest

from app import create_app
from app.extensions import db
from app.models.culture import Country


class TestConfig:
    TESTING = True
    SECRET_KEY = "test-secret-key"
    SQLALCHEMY_DATABASE_URI = "sqlite:///:memory:"
    SQLALCHEMY_TRACK_MODIFICATIONS = False


@pytest.fixture
def app():
    """Create and configure a fresh Flask app with an in-memory SQLite database."""
    app = create_app(TestConfig)

    with app.app_context():
        db.create_all()
        yield app
        db.session.remove()
        db.drop_all()


@pytest.fixture
def client(app):
    """Flask test client bound to the test application."""
    return app.test_client()


@pytest.fixture
def valid_submission_payload():
    """Return a valid JSON payload for POST /api/submit."""
    return {
        "name": "Ethiopia",
        "food_narrative": "Eating Injera from one shared plate brings everyone together.",
        "food_query": "Gursha Ethiopian Restaurant, Grand Rapids, MI",
        "history_narrative": "Lalibela's rock-hewn churches are a testament to ancient architecture.",
        "history_query": "Lalibela, Ethiopia",
        "culture_narrative": "The Buna coffee ceremony is a cornerstone of Ethiopian hospitality.",
        "culture_query": "Ethiopian Orthodox Tewahedo Church",
    }


@pytest.fixture
def make_country(app):
    """Factory fixture to insert Country records into the test database."""
    def _make_country(**overrides):
        defaults = {
            "name": "Kenya",
            "status": "Pending",
            "food_narrative": "Nyama Choma at a weekend gathering is a cherished tradition.",
            "food_query": "East African Grocery, Kentwood, MI",
            "history_narrative": "The Maasai Mara represents a deep connection to the land.",
            "history_query": "Maasai Mara, Kenya",
            "culture_narrative": "Harambee defines our community spirit and mutual support.",
            "culture_query": "Kenyan Community Center",
            "latitude": -1.4061,
            "longitude": 35.0168,
        }
        defaults.update(overrides)
        country = Country(**defaults)
        db.session.add(country)
        db.session.commit()
        return country

    return _make_country
