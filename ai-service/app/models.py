# app/models.py
from sqlalchemy import Column, Integer, String, Text, Enum, ForeignKey, DateTime, DECIMAL, JSON, Boolean, Date, BigInteger
from sqlalchemy.orm import relationship
from app.database import Base
from datetime import datetime
import enum

class RoleEnum(str, enum.Enum):
    admin = "admin"
    coder = "coder"
    reviewer = "reviewer"

class GenderEnum(str, enum.Enum):
    male = "male"
    female = "female"

class SourceEnum(str, enum.Enum):
    upload = "upload"
    emr = "emr"

class StatusEnum(str, enum.Enum):
    uploaded = "uploaded"
    processing = "processing"
    ai_processing = "ai_processing"
    ai_completed = "ai_completed"
    finalized = "finalized"
    failed = "failed"

class CodeTypeEnum(str, enum.Enum):
    diagnosis = "diagnosis"
    procedure = "procedure"

class CodeSourceEnum(str, enum.Enum):
    ai = "ai"
    manual = "manual"

# Users
class User(Base):
    __tablename__ = "users"
    id = Column(BigInteger, primary_key=True, index=True, autoincrement=True)
    nip = Column(String(50), unique=True, index=True, nullable=False)
    name = Column(String(255), nullable=False)
    email = Column(String(255), nullable=False)
    password_hash = Column(String(255), nullable=False)
    role = Column(Enum(RoleEnum), nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)

    # Relationships
    uploaded_documents = relationship("Document", back_populates="uploader", foreign_keys="Document.upload_by")
    assigned_cases = relationship("CodingCase", back_populates="assignee")
    added_codes = relationship("FinalCode", back_populates="added_by_user")
    audit_logs = relationship("AuditLog", back_populates="user")

# Patients
class Patient(Base):
    __tablename__ = "patients"
    id = Column(BigInteger, primary_key=True, index=True, autoincrement=True)
    norm = Column(String(50), unique=True, index=True, nullable=False)
    name = Column(String(255), nullable=False)
    birth_date = Column(Date, nullable=False)
    gender = Column(Enum(GenderEnum), nullable=False)

    # Relationships
    documents = relationship("Document", back_populates="patient")

# Documents
class Document(Base):
    __tablename__ = "documents"
    id = Column(BigInteger, primary_key=True, index=True, autoincrement=True)
    patient_id = Column(BigInteger, ForeignKey("patients.id"), nullable=False, index=True)
    source = Column(Enum(SourceEnum), nullable=False)
    raw_text = Column(Text, nullable=False)
    upload_by = Column(BigInteger, ForeignKey("users.id"), nullable=False)
    status = Column(Enum(StatusEnum), default=StatusEnum.uploaded, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    patient = relationship("Patient", back_populates="documents")
    uploader = relationship("User", back_populates="uploaded_documents", foreign_keys=[upload_by])
    coding_case = relationship("CodingCase", back_populates="document", uselist=False)

# Coding Cases
class CodingCase(Base):
    __tablename__ = "coding_cases"
    id = Column(BigInteger, primary_key=True, index=True, autoincrement=True)
    document_id = Column(BigInteger, ForeignKey("documents.id"), unique=True, nullable=False, index=True)
    assigned_to = Column(BigInteger, ForeignKey("users.id"), nullable=True)
    status = Column(Enum(StatusEnum), default=StatusEnum.uploaded, nullable=False)
    finalized_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    document = relationship("Document", back_populates="coding_case")
    assignee = relationship("User", back_populates="assigned_cases")
    ai_recommendations = relationship("AIRecommendation", back_populates="coding_case", cascade="all, delete-orphan")
    final_codes = relationship("FinalCode", back_populates="coding_case", cascade="all, delete-orphan")
    ina_cbg_result = relationship("INACBGResult", back_populates="coding_case", uselist=False, cascade="all, delete-orphan")

# ICD Master
class ICDMaster(Base):
    __tablename__ = "icd_master"
    id = Column(BigInteger, primary_key=True, index=True, autoincrement=True)
    code = Column(String(20), unique=True, index=True, nullable=False)
    code_type = Column(Enum(CodeTypeEnum), nullable=False, index=True)
    description = Column(Text, nullable=False)
    category = Column(String(100), nullable=True)

# AI Recommendations
class AIRecommendation(Base):
    __tablename__ = "ai_recommendations"
    id = Column(BigInteger, primary_key=True, index=True, autoincrement=True)
    coding_case_id = Column(BigInteger, ForeignKey("coding_cases.id"), nullable=False, index=True)
    code = Column(String(20), nullable=False)
    code_type = Column(Enum(CodeTypeEnum), nullable=False)
    description = Column(Text, nullable=False)
    confidence = Column(DECIMAL(5, 3), nullable=False)
    evidence = Column(Text, nullable=False)
    highlight_start = Column(Integer, nullable=False)
    highlight_end = Column(Integer, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    coding_case = relationship("CodingCase", back_populates="ai_recommendations")

# Final Codes
class FinalCode(Base):
    __tablename__ = "final_codes"
    id = Column(BigInteger, primary_key=True, index=True, autoincrement=True)
    coding_case_id = Column(BigInteger, ForeignKey("coding_cases.id"), nullable=False, index=True)
    code = Column(String(20), nullable=False)
    code_type = Column(Enum(CodeTypeEnum), nullable=False)
    description = Column(Text, nullable=False)
    source = Column(Enum(CodeSourceEnum), nullable=False)
    added_by = Column(BigInteger, ForeignKey("users.id"), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    coding_case = relationship("CodingCase", back_populates="final_codes")
    added_by_user = relationship("User", back_populates="added_codes")

# INA-CBG Results
class INACBGResult(Base):
    __tablename__ = "ina_cbg_results"
    id = Column(BigInteger, primary_key=True, index=True, autoincrement=True)
    coding_case_id = Column(BigInteger, ForeignKey("coding_cases.id"), unique=True, nullable=False, index=True)
    cbgs_code = Column(String(20), nullable=False)
    cbgs_description = Column(Text, nullable=False)
    tariff = Column(DECIMAL(12, 2), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    coding_case = relationship("CodingCase", back_populates="ina_cbg_result")

# Audit Logs
class AuditLog(Base):
    __tablename__ = "audit_logs"
    id = Column(BigInteger, primary_key=True, index=True, autoincrement=True)
    user_id = Column(BigInteger, ForeignKey("users.id"), nullable=False, index=True)
    action = Column(String(100), nullable=False)
    entity_type = Column(String(50), nullable=False)
    entity_id = Column(BigInteger, nullable=False)
    old_value = Column(JSON, nullable=True)
    new_value = Column(JSON, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    user = relationship("User", back_populates="audit_logs")