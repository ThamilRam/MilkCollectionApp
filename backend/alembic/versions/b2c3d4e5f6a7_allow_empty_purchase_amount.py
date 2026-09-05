"""allow empty purchase amounts

Revision ID: b2c3d4e5f6a7
Revises: a1b2c3d4e5f6
Create Date: 2026-08-22 00:00:00.000000

"""
from alembic import op


revision = "b2c3d4e5f6a7"
down_revision = "a1b2c3d4e5f6"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.alter_column("purchase_records", "amount", nullable=True)


def downgrade() -> None:
    op.alter_column("purchase_records", "amount", nullable=False)