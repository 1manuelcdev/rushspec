from __future__ import annotations

from datetime import datetime

from sqlalchemy import (
    CheckConstraint,
    DateTime,
    ForeignKey,
    Identity,
    Integer,
    String,
    Text,
    UniqueConstraint,
    func,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.base import Base


class RequirementCounter(Base):
    __tablename__ = "requirement_counters"
    __table_args__ = (
        CheckConstraint("last_value >= 0", name="ck_requirement_counter_last_value"),
        CheckConstraint(
            "type IN ('RF', 'RNF', 'RN')", name="ck_requirement_counter_type"
        ),
    )

    project_id: Mapped[int] = mapped_column(
        ForeignKey("projects.id", ondelete="CASCADE"), primary_key=True
    )
    type: Mapped[str] = mapped_column(String(3), primary_key=True)
    last_value: Mapped[int] = mapped_column(Integer, default=0, server_default="0")


class Requirement(Base):
    __tablename__ = "requirements"
    __table_args__ = (
        UniqueConstraint(
            "project_id", "type", "sequence_number", name="uq_requirement_sequence"
        ),
        UniqueConstraint("project_id", "identifier", name="uq_requirement_identifier"),
        CheckConstraint("sequence_number > 0", name="ck_requirement_sequence_positive"),
        CheckConstraint(
            "type IN ('RF', 'RNF', 'RN')", name="ck_requirement_type"
        ),
        CheckConstraint(
            "priority IN ('low', 'medium', 'high', 'critical')",
            name="ck_requirement_priority",
        ),
        CheckConstraint(
            "status IN ('draft', 'defined', 'in_progress', 'implemented', 'discarded')",
            name="ck_requirement_status",
        ),
    )

    id: Mapped[int] = mapped_column(Identity(), primary_key=True)
    project_id: Mapped[int] = mapped_column(
        ForeignKey("projects.id", ondelete="CASCADE"), index=True
    )
    module_id: Mapped[int | None] = mapped_column(
        ForeignKey("modules.id", ondelete="SET NULL"), index=True
    )
    identifier: Mapped[str] = mapped_column(String(32))
    type: Mapped[str] = mapped_column(String(3))
    sequence_number: Mapped[int] = mapped_column(Integer)
    title: Mapped[str] = mapped_column(String(200))
    description: Mapped[str] = mapped_column(Text, default="", server_default="")
    priority: Mapped[str] = mapped_column(String(20))
    status: Mapped[str] = mapped_column(String(30))
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )
    acceptance_criteria: Mapped[list[AcceptanceCriterion]] = relationship(
        back_populates="requirement",
        cascade="all, delete-orphan",
        order_by="AcceptanceCriterion.position",
    )


class AcceptanceCriterion(Base):
    __tablename__ = "acceptance_criteria"
    __table_args__ = (
        UniqueConstraint(
            "requirement_id", "position", name="uq_acceptance_criterion_position"
        ),
        CheckConstraint("position > 0", name="ck_acceptance_criterion_position"),
        CheckConstraint("length(trim(text)) > 0", name="ck_acceptance_criterion_text"),
    )

    id: Mapped[int] = mapped_column(Identity(), primary_key=True)
    requirement_id: Mapped[int] = mapped_column(
        ForeignKey("requirements.id", ondelete="CASCADE"), index=True
    )
    text: Mapped[str] = mapped_column(Text)
    position: Mapped[int] = mapped_column(Integer)
    requirement: Mapped[Requirement] = relationship(back_populates="acceptance_criteria")
