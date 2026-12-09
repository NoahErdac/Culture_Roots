from unittest.mock import MagicMock, patch

import pytest
import requests

from app.utils.maps_api import generate_google_maps_url, get_coordinates
from app.utils.sanitization import sanitize_text
from app.utils.validators import validate_submission_payload


# --- validate_submission_payload ---

def test_validate_submission_payload_valid(valid_submission_payload):
    is_valid, message = validate_submission_payload(valid_submission_payload)
    assert is_valid is True
    assert message == "Valid"


@pytest.mark.parametrize(
    "missing_field",
    [
        "name",
        "food_narrative",
        "food_query",
        "history_narrative",
        "history_query",
        "culture_narrative",
        "culture_query",
    ],
)
def test_validate_submission_payload_missing_field(valid_submission_payload, missing_field):
    del valid_submission_payload[missing_field]
    is_valid, message = validate_submission_payload(valid_submission_payload)
    assert is_valid is False
    assert missing_field in message


@pytest.mark.parametrize("empty_value", ["", "   ", "\t\n"])
def test_validate_submission_payload_empty_or_whitespace_field(valid_submission_payload, empty_value):
    valid_submission_payload["food_narrative"] = empty_value
    is_valid, message = validate_submission_payload(valid_submission_payload)
    assert is_valid is False
    assert "food_narrative" in message


def test_validate_submission_payload_name_length_boundary(valid_submission_payload):
    valid_submission_payload["name"] = "A" * 100
    is_valid, message = validate_submission_payload(valid_submission_payload)
    assert is_valid is True
    assert message == "Valid"

    valid_submission_payload["name"] = "A" * 101
    is_valid, message = validate_submission_payload(valid_submission_payload)
    assert is_valid is False
    assert "too long" in message.lower()


# --- sanitize_text ---

def test_sanitize_text_strips_html_tags_and_whitespace():
    raw = "  <script>alert('xss')</script><b>Hello</b> <i>World</i>  "
    assert sanitize_text(raw) == "alert('xss')Hello World"


def test_sanitize_text_preserves_plain_text():
    assert sanitize_text("Lalibela, Ethiopia") == "Lalibela, Ethiopia"


def test_sanitize_text_handles_empty_and_none():
    assert sanitize_text("") == ""
    assert sanitize_text(None) is None


# --- generate_google_maps_url ---

def test_generate_google_maps_url_encodes_query():
    url = generate_google_maps_url("Gursha Ethiopian Restaurant, Grand Rapids, MI")
    assert url == (
        "https://www.google.com/maps/search/?api=1&query="
        "Gursha%20Ethiopian%20Restaurant%2C%20Grand%20Rapids%2C%20MI"
    )


# --- get_coordinates ---

def test_get_coordinates_success():
    mock_response = MagicMock()
    mock_response.status_code = 200
    mock_response.json.return_value = [{"lat": "12.0319", "lon": "39.0476"}]

    with patch("app.utils.maps_api.requests.get", return_value=mock_response) as mock_get:
        lat, lng = get_coordinates("Lalibela, Ethiopia")

    assert lat == pytest.approx(12.0319)
    assert lng == pytest.approx(39.0476)
    mock_get.assert_called_once()
    call_args, call_kwargs = mock_get.call_args
    assert "Lalibela%2C%20Ethiopia" in call_args[0]
    assert "User-Agent" in call_kwargs["headers"]
    assert call_kwargs["timeout"] == 5


def test_get_coordinates_empty_results():
    mock_response = MagicMock()
    mock_response.status_code = 200
    mock_response.json.return_value = []

    with patch("app.utils.maps_api.requests.get", return_value=mock_response):
        lat, lng = get_coordinates("Nonexistent Place XYZ")

    assert (lat, lng) == (None, None)


def test_get_coordinates_non_200_status():
    mock_response = MagicMock()
    mock_response.status_code = 503
    mock_response.json.return_value = []

    with patch("app.utils.maps_api.requests.get", return_value=mock_response):
        lat, lng = get_coordinates("Lalibela, Ethiopia")

    assert (lat, lng) == (None, None)


def test_get_coordinates_network_error():
    with patch(
        "app.utils.maps_api.requests.get",
        side_effect=requests.RequestException("Connection timed out"),
    ):
        lat, lng = get_coordinates("Lalibela, Ethiopia")

    assert (lat, lng) == (None, None)
