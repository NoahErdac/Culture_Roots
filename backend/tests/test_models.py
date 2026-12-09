from datetime import datetime

import pytest
from sqlalchemy.exc import IntegrityError

from app.extensions import db
from app.models.culture import Country


def test_country_creation_and_defaults(app):
    country = Country(
        name="Ethiopia",
        food_narrative="Injera is shared from a single platter.",
        food_query="Gursha Ethiopian Restaurant, Grand Rapids, MI",
        history_narrative="Lalibela is famous for rock-hewn churches.",
        history_query="Lalibela, Ethiopia",
        culture_narrative="The Buna coffee ceremony welcomes guests.",
        culture_query="Ethiopian Orthodox Tewahedo Church",
    )
    db.session.add(country)
    db.session.commit()

    saved = db.session.get(Country, country.id)
    assert saved is not None
    assert saved.id is not None
    assert saved.name == "Ethiopia"
    assert saved.status == "Pending"
    assert saved.latitude is None
    assert saved.longitude is None
    assert isinstance(saved.created_at, datetime)


def test_country_to_dict(make_country):
    country = make_country(
        name="Japan",
        status="Approved",
        food_narrative="Ramen shops are neighborhood staples.",
        food_query="Ramen Shop, Tokyo",
        history_narrative="Kyoto preserves centuries of shrines and temples.",
        history_query="Kyoto, Japan",
        culture_narrative="Bowing expresses gratitude and respect.",
        culture_query="Meiji Shrine, Tokyo",
        latitude=35.0116,
        longitude=135.7681,
    )

    result = country.to_dict()
    assert result == {
        "id": country.id,
        "name": "Japan",
        "status": "Approved",
        "food_narrative": "Ramen shops are neighborhood staples.",
        "food_query": "Ramen Shop, Tokyo",
        "history_narrative": "Kyoto preserves centuries of shrines and temples.",
        "history_query": "Kyoto, Japan",
        "culture_narrative": "Bowing expresses gratitude and respect.",
        "culture_query": "Meiji Shrine, Tokyo",
        "latitude": 35.0116,
        "longitude": 135.7681,
    }
    assert "created_at" not in result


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
def test_country_non_nullable_fields_raise_integrity_error(app, missing_field):
    fields = {
        "name": "Kenya",
        "food_narrative": "Nyama Choma",
        "food_query": "Nairobi, Kenya",
        "history_narrative": "Maasai Mara",
        "history_query": "Maasai Mara, Kenya",
        "culture_narrative": "Harambee",
        "culture_query": "Kenyan Community Center",
    }
    fields[missing_field] = None

    db.session.add(Country(**fields))
    with pytest.raises(IntegrityError):
        db.session.commit()
    db.session.rollback()


def test_country_filter_by_status(make_country):
    make_country(name="Ethiopia", status="Approved")
    make_country(name="Kenya", status="Pending")
    make_country(name="Ghana", status="Rejected")

    approved = Country.query.filter_by(status="Approved").all()
    pending = Country.query.filter_by(status="Pending").all()
    rejected = Country.query.filter_by(status="Rejected").all()

    assert [c.name for c in approved] == ["Ethiopia"]
    assert [c.name for c in pending] == ["Kenya"]
    assert [c.name for c in rejected] == ["Ghana"]
