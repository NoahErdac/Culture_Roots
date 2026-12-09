from unittest.mock import patch

import pytest

from app.extensions import db
from app.models.culture import Country


# --- GET /api/admin/pending ---

def test_get_pending_empty(client):
    response = client.get("/api/admin/pending")
    assert response.status_code == 200
    assert response.get_json() == []


def test_get_pending_returns_only_pending_submissions(client, make_country):
    p1 = make_country(name="Ethiopia", status="Pending")
    p2 = make_country(name="Kenya", status="Pending")
    make_country(name="Ghana", status="Approved")
    make_country(name="Nigeria", status="Rejected")

    response = client.get("/api/admin/pending")
    assert response.status_code == 200

    data = response.get_json()
    assert len(data) == 2
    assert {item["id"] for item in data} == {p1.id, p2.id}
    assert all(item["status"] == "Pending" for item in data)


# --- PUT /api/admin/review/<id> ---

def test_review_submission_approve(client, app, make_country):
    pending = make_country(name="Ethiopia", status="Pending")

    response = client.put(
        f"/api/admin/review/{pending.id}",
        json={"status": "Approved"},
    )
    assert response.status_code == 200
    assert response.get_json() == {
        "message": f"Submission {pending.id} marked as Approved."
    }

    with app.app_context():
        updated = db.session.get(Country, pending.id)
        assert updated.status == "Approved"

    assert client.get("/api/admin/pending").get_json() == []
    approved_list = client.get("/api/countries").get_json()
    assert len(approved_list) == 1
    assert approved_list[0]["id"] == pending.id


def test_review_submission_reject(client, app, make_country):
    pending = make_country(name="Kenya", status="Pending")

    response = client.put(
        f"/api/admin/review/{pending.id}",
        json={"status": "Rejected"},
    )
    assert response.status_code == 200
    assert response.get_json() == {
        "message": f"Submission {pending.id} marked as Rejected."
    }

    with app.app_context():
        updated = db.session.get(Country, pending.id)
        assert updated.status == "Rejected"

    assert client.get("/api/admin/pending").get_json() == []
    assert client.get("/api/countries").get_json() == []


@pytest.mark.parametrize("bad_status", ["Pending", "Deleted", "", None, "approved"])
def test_review_submission_invalid_status_returns_400(client, app, make_country, bad_status):
    pending = make_country(name="Kenya", status="Pending")

    response = client.put(
        f"/api/admin/review/{pending.id}",
        json={"status": bad_status},
    )
    assert response.status_code == 400
    assert response.get_json() == {"error": "Invalid status."}

    with app.app_context():
        unchanged = db.session.get(Country, pending.id)
        assert unchanged.status == "Pending"


def test_review_submission_nonexistent_id_returns_404(client):
    response = client.put("/api/admin/review/99999", json={"status": "Approved"})
    assert response.status_code == 404


# --- End-to-End Moderation Workflow ---

def test_full_submission_to_approval_workflow(client, valid_submission_payload):
    with patch("app.api.contribute_api.get_coordinates", return_value=(12.0319, 39.0476)):
        submit_resp = client.post("/api/submit", json=valid_submission_payload)

    assert submit_resp.status_code == 201
    submission_id = submit_resp.get_json()["id"]

    # Visible in moderation queue, hidden from public countries
    pending = client.get("/api/admin/pending").get_json()
    assert len(pending) == 1
    assert pending[0]["id"] == submission_id
    assert client.get("/api/countries").get_json() == []

    # Moderator approves the submission
    approve_resp = client.put(
        f"/api/admin/review/{submission_id}",
        json={"status": "Approved"},
    )
    assert approve_resp.status_code == 200

    # Removed from moderation queue, now visible publicly with map URLs
    assert client.get("/api/admin/pending").get_json() == []
    countries = client.get("/api/countries").get_json()
    assert len(countries) == 1
    assert countries[0]["id"] == submission_id
    assert countries[0]["name"] == "Ethiopia"
    assert "food_map_url" in countries[0]
    assert "history_map_url" in countries[0]
    assert "culture_map_url" in countries[0]
