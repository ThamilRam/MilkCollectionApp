"""prevent duplicate daily entries per customer date and session

Revision ID: a1b2c3d4e5f6
Revises: 9f0a1b2c3d4e
Create Date: 2026-08-21 00:00:00.000000

"""
from alembic import op


revision = "a1b2c3d4e5f6"
down_revision = "9f0a1b2c3d4e"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_unique_constraint(
        "uq_daily_entry_customer_date_session",
        "daily_entries",
        ["customer_id", "date", "session"],
    )


def downgrade() -> None:
    op.drop_constraint(
        "uq_daily_entry_customer_date_session",
        "daily_entries",
        type_="unique",
    )