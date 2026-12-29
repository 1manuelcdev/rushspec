"""Cria módulos, requisitos, contadores e critérios de aceitação."""

from collections.abc import Sequence

from alembic import op
import sqlalchemy as sa


revision: str = '0bcd8159aba9'
down_revision: str | Sequence[str] | None = '0002'
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_table('modules',
    sa.Column('id', sa.Integer(), sa.Identity(always=False), nullable=False),
    sa.Column('project_id', sa.Integer(), nullable=False),
    sa.Column('name', sa.String(length=200), nullable=False),
    sa.Column('description', sa.Text(), server_default='', nullable=False),
    sa.Column('position', sa.Integer(), nullable=False),
    sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.CheckConstraint('position > 0', name='ck_module_position_positive'),
    sa.ForeignKeyConstraint(['project_id'], ['projects.id'], ondelete='CASCADE'),
    sa.PrimaryKeyConstraint('id')
    )
    op.create_index(op.f('ix_modules_project_id'), 'modules', ['project_id'], unique=False)
    op.create_table('requirement_counters',
    sa.Column('project_id', sa.Integer(), nullable=False),
    sa.Column('type', sa.String(length=3), nullable=False),
    sa.Column('last_value', sa.Integer(), server_default='0', nullable=False),
    sa.CheckConstraint('last_value >= 0', name='ck_requirement_counter_last_value'),
    sa.CheckConstraint("type IN ('RF', 'RNF', 'RN')", name='ck_requirement_counter_type'),
    sa.ForeignKeyConstraint(['project_id'], ['projects.id'], ondelete='CASCADE'),
    sa.PrimaryKeyConstraint('project_id', 'type')
    )
    op.create_table('requirements',
    sa.Column('id', sa.Integer(), sa.Identity(always=False), nullable=False),
    sa.Column('project_id', sa.Integer(), nullable=False),
    sa.Column('module_id', sa.Integer(), nullable=True),
    sa.Column('identifier', sa.String(length=32), nullable=False),
    sa.Column('type', sa.String(length=3), nullable=False),
    sa.Column('sequence_number', sa.Integer(), nullable=False),
    sa.Column('title', sa.String(length=200), nullable=False),
    sa.Column('description', sa.Text(), server_default='', nullable=False),
    sa.Column('priority', sa.String(length=20), nullable=False),
    sa.Column('status', sa.String(length=30), nullable=False),
    sa.Column('created_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.Column('updated_at', sa.DateTime(timezone=True), server_default=sa.text('now()'), nullable=False),
    sa.CheckConstraint("priority IN ('low', 'medium', 'high', 'critical')", name='ck_requirement_priority'),
    sa.CheckConstraint("status IN ('draft', 'defined', 'in_progress', 'implemented', 'discarded')", name='ck_requirement_status'),
    sa.CheckConstraint("type IN ('RF', 'RNF', 'RN')", name='ck_requirement_type'),
    sa.CheckConstraint('sequence_number > 0', name='ck_requirement_sequence_positive'),
    sa.ForeignKeyConstraint(['module_id'], ['modules.id'], ondelete='SET NULL'),
    sa.ForeignKeyConstraint(['project_id'], ['projects.id'], ondelete='CASCADE'),
    sa.PrimaryKeyConstraint('id'),
    sa.UniqueConstraint('project_id', 'identifier', name='uq_requirement_identifier'),
    sa.UniqueConstraint('project_id', 'type', 'sequence_number', name='uq_requirement_sequence')
    )
    op.create_index(op.f('ix_requirements_module_id'), 'requirements', ['module_id'], unique=False)
    op.create_index(op.f('ix_requirements_project_id'), 'requirements', ['project_id'], unique=False)
    op.create_table('acceptance_criteria',
    sa.Column('id', sa.Integer(), sa.Identity(always=False), nullable=False),
    sa.Column('requirement_id', sa.Integer(), nullable=False),
    sa.Column('text', sa.Text(), nullable=False),
    sa.Column('position', sa.Integer(), nullable=False),
    sa.CheckConstraint('position > 0', name='ck_acceptance_criterion_position'),
    sa.CheckConstraint('length(trim(text)) > 0', name='ck_acceptance_criterion_text'),
    sa.ForeignKeyConstraint(['requirement_id'], ['requirements.id'], ondelete='CASCADE'),
    sa.PrimaryKeyConstraint('id'),
    sa.UniqueConstraint('requirement_id', 'position', name='uq_acceptance_criterion_position')
    )
    op.create_index(op.f('ix_acceptance_criteria_requirement_id'), 'acceptance_criteria', ['requirement_id'], unique=False)


def downgrade() -> None:
    op.drop_index(op.f('ix_acceptance_criteria_requirement_id'), table_name='acceptance_criteria')
    op.drop_table('acceptance_criteria')
    op.drop_index(op.f('ix_requirements_project_id'), table_name='requirements')
    op.drop_index(op.f('ix_requirements_module_id'), table_name='requirements')
    op.drop_table('requirements')
    op.drop_table('requirement_counters')
    op.drop_index(op.f('ix_modules_project_id'), table_name='modules')
    op.drop_table('modules')
