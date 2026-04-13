from sqlalchemy import Column, Integer, String, Float, Date, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base


class Receipt(Base):
    __tablename__ = "receipts"

    id = Column(Integer, primary_key=True, autoincrement=True)
    store_name = Column(String, nullable=False)
    date = Column(Date, nullable=False)
    total_amount = Column(Float, nullable=False)
    category = Column(String, nullable=True)
    image_path = Column(String, nullable=True)
    raw_json = Column(Text, nullable=True)           # LLM 출력 원본 (감사 목적)
    created_at = Column(DateTime, server_default=func.now())

    items = relationship(
        "ReceiptItem",
        back_populates="receipt",
        cascade="all, delete-orphan",
    )


class ReceiptItem(Base):
    __tablename__ = "receipt_items"

    id = Column(Integer, primary_key=True, autoincrement=True)
    receipt_id = Column(Integer, ForeignKey("receipts.id", ondelete="CASCADE"), nullable=False)
    item_name = Column(String, nullable=False)
    quantity = Column(Integer, default=1)
    unit_price = Column(Float, nullable=False)
    total_price = Column(Float, nullable=False)      # quantity × unit_price

    receipt = relationship("Receipt", back_populates="items")
