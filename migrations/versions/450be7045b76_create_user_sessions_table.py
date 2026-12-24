
"""create initial application tables

Revision ID: 450be7045b76
Revises:
Create Date: 2026-11-28 22:56:28.941842
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = '450be7045b76'
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:

    # 1. Users table
    op.create_table(
        'users',
        sa.Column('user_id', sa.Integer(), sa.Identity(always=True), primary_key=True),
        sa.Column('username', sa.String(length=50), nullable=False, unique=True),
        sa.Column('password', sa.String(length=250), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=True),
        sa.Column('is_active', sa.Boolean(), server_default=sa.true(), nullable=False)
    )

    # 2. Posts table
    op.create_table(
        'posts',
        sa.Column('post_id', sa.Integer(), sa.Identity(always=True), primary_key=True),
        sa.Column('content', sa.Text(), nullable=False),
        sa.Column('user_id', sa.Integer(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=True),
        sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=True),
        sa.ForeignKeyConstraint(['user_id'], ['users.user_id'], ondelete='CASCADE')
    )

    # 3. Comments table
    op.create_table(
        'comments',
        sa.Column('comment_id', sa.Integer(), sa.Identity(always=True), primary_key=True),
        sa.Column('comment_content', sa.Text(), nullable=False),
        sa.Column('post_id', sa.Integer(), nullable=False),
        sa.Column('user_id', sa.Integer(), nullable=False),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.ForeignKeyConstraint(['post_id'], ['posts.post_id'], ondelete='CASCADE'),
        sa.ForeignKeyConstraint(['user_id'], ['users.user_id'], ondelete='CASCADE')
    )

    # 4. User sessions table
    op.create_table(
        'user_sessions',
        sa.Column('session_id', sa.Integer(), sa.Identity(always=True), primary_key=True),
        sa.Column('user_id', sa.Integer(), nullable=False),
        sa.Column('token_hash', sa.String(length=64), nullable=False, unique=True),
        sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
        sa.Column('expires_at', sa.DateTime(timezone=True), nullable=False),
        sa.Column('is_revoked', sa.Boolean(), server_default=sa.false(), nullable=False),
        sa.ForeignKeyConstraint(['user_id'], ['users.user_id'], ondelete='CASCADE')
    )


def downgrade() -> None:

    # Drop tables in reverse dependency order
    op.drop_table('user_sessions')
    op.drop_table('comments')
    op.drop_table('posts')
    op.drop_table('users')
