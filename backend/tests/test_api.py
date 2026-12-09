from unittest.mock import patch

import pytest

from app.extensions import db
from app.models.culture import Country


# --- Health Check & CORS ---

def test_health_check(client):
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.get_json() == {
        "status": "healthy",
        "database": "PostgreSQL configured",
    }


def test_cors_headers_on_api_routes(client):
    response = client.get("/api/countries", headers={"Origin": "http://localhost:3000"})
    assert response.status_code == 200
    assert response.headers.get("Access-Control-Allow-Origin") in ("*", "http://localhost:3000")


# --- Public API: GET /api/countries ---

def test_get_countries_empty_database(client):
    response = client.get("/api/countries")
    assert response.status_code == 200
    assert response.get_json() == []


def test_get_countries_returns_only_approved_with_map_urls(client, make_country):
    approved = make_country(
        name="Ethiopia",
        status="Approved",
        food_query="Gursha Ethiopian Restaurant, Grand Rapids, MI",
        history_query="Lalibela, Ethiopia",
        culture_query="Ethiopian Orthodox Tewahedo Church",
        latitude=12.0319,
        longitude=39.0476,
    )
    make_country(name="Kenya", status="Pending")
    make_country(name="Ghana", status="Rejected")

    response = client.get("/api/countries")
    assert response.status_code == 200

    data = response.get_json()
    assert len(data) == 1

    entry = data[0]
    assert entry["id"] == approved.id
    assert entry["name"] == "Ethiopia"
    assert entry["status"] == "Approved"
    assert entry["latitude"] == pytest.approx(12.0319)
    assert entry["longitude"] == pytest.approx(39.0476)
    assert entry["food_map_url"] == (
        "https://www.google.com/maps/search/?api=1&query="
        "Gursha%20Ethiopian%20Restaurant%2C%20Grand%20Rapids%2C%20MI"
    )
    assert entry["history_map_url"] == (
        "https://www.google.com/maps/search/?api=1&query=Lalibela%2C%20Ethiopia"
    )
    assert entry["culture_map_url"] == (
        "https://www.google.com/maps/search/?api=1&query="
        "Ethiopian%20Orthodox%20Tewahedo%20Church"
    )


# --- Contribute API: POST /api/submit ---

def test_submit_country_success(client, app, valid_submission_payload):
    with patch(
        "app.api.contribute_api.get_coordinates",
        return_value=(12.0319, 39.0476),
    ) as mock_geocode:
        response = client.post("/api/submit", json=valid_submission_payload)

    assert response.status_code == 201
    body = response.get_json()
    assert body["message"] == "Submission received and is pending moderation."
    assert isinstance(body["id"], int)
    mock_geocode.assert_called_once_with(valid_submission_payload["history_query"])

    with app.app_context():
        saved = db.session.get(Country, body["id"])
        assert saved is not None
        assert saved.name == "Ethiopia"
        assert saved.status == "Pending"
        assert saved.latitude == pytest.approx(12.0319)
        assert saved.longitude == pytest.approx(39.0476)

    # Pending submission must not be exposed on the public endpoint yet
    public_resp = client.get("/api/countries")
    assert public_resp.get_json() == []


def test_submit_country_enforces_pending_status(client, app, valid_submission_payload):
    valid_submission_payload["status"] = "Approved"

    with patch("app.api.contribute_api.get_coordinates", return_value=(None, None)):
        response = client.post("/api/submit", json=valid_submission_payload)

    assert response.status_code == 201
    submission_id = response.get_json()["id"]

    with app.app_context():
        saved = db.session.get(Country, submission_id)
        assert saved.status == "Pending"


def test_submit_country_sanitizes_html_fields(client, app, valid_submission_payload):
    valid_submission_payload["name"] = " <b>Ethiopia</b> "
    valid_submission_payload["food_narrative"] = "<script>evil()</script>Great injera!"
    valid_submission_payload["history_query"] = "<div>Lalibela, Ethiopia</div>"

    with patch("app.api.contribute_api.get_coordinates", return_value=(12.0, 39.0)):
        response = client.post("/api/submit", json=valid_submission_payload)

    assert response.status_code == 201
    submission_id = response.get_json()["id"]

    with app.app_context():
        saved = db.session.get(Country, submission_id)
        assert saved.name == "Ethiopia"
        assert saved.food_narrative == "evil()Great injera!"
        assert saved.history_query == "Lalibela, Ethiopia"


def test_submit_country_handles_failed_geocoding(client, app, valid_submission_payload):
    with patch("app.api.contribute_api.get_coordinates", return_value=(None, None)):
        response = client.post("/api/submit", json=valid_submission_payload)

    assert response.status_code == 201
    submission_id = response.get_json()["id"]

    with app.app_context():
        saved = db.session.get(Country, submission_id)
        assert saved.latitude is None
        assert saved.longitude is None


def test_submit_country_missing_field_returns_400(client, valid_submission_payload):
    del valid_submission_payload["history_query"]

    response = client.post("/api/submit", json=valid_submission_payload)
    assert response.status_code == 400
    assert "history_query" in response.get_json()["error"]


def test_submit_country_whitespace_field_returns_400(client, valid_submission_payload):
    valid_submission_payload["culture_narrative"] = "   "

    response = client.post("/api/submit", json=valid_submission_payload)
    assert response.status_code == 400
    assert "culture_narrative" in response.get_json()["error"]


def test_submit_country_name_too_long_returns_400(client, valid_submission_payload):
    valid_submission_payload["name"] = "X" * 101

    response = client.post("/api/submit", json=valid_submission_payload)
    assert response.status_code == 400
    assert "too long" in response.get_json()["error"].lower()
